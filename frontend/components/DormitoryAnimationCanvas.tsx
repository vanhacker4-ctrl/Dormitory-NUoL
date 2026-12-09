import { useEffect, useRef } from "react";
import type { CameraPresetId, FloorNumber } from "../types/dormitory";

export const TOTAL_ANIMATION_FRAMES = 50;

const PRESET_FRAME_MAP: Record<Exclude<CameraPresetId, "scroll">, number> = {
  overview: 0, // Frame 001: Exterior 3D NUOL Dormitory building
  transition: 14, // Frame 015: Exterior & structural cutaway transition
  floors: 24, // Frame 025: Exploded Floor 1 (101-120), Floor 2 (201-220), Floor 3 (301-320)
  room: 49, // Frame 050: Detailed 3D Room with Bathroom 1, Bed 1, Bed 2, Bed 3
};

const FLOOR_FRAME_MAP: Record<FloorNumber, number> = {
  1: 23,
  2: 24,
  3: 25,
};

function getFrameUrl(zeroBasedIndex: number): string {
  const num = String(zeroBasedIndex + 1).padStart(3, "0");
  return `/ezgif-frame-${num}.webp`;
}

interface DormitoryAnimationCanvasProps {
  activePreset: CameraPresetId;
  activeFloor: FloorNumber | null;
  manualFrame: number | null;
  scrollProgressRef: React.MutableRefObject<number>;
  onFrameChange?: (oneBasedFrame: number) => void;
  onLoadProgress?: (loadedCount: number) => void;
}

export default function DormitoryAnimationCanvas({
  activePreset,
  activeFloor,
  manualFrame,
  scrollProgressRef,
  onFrameChange,
  onLoadProgress,
}: DormitoryAnimationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<Array<HTMLImageElement | null>>(
    Array.from({ length: TOTAL_ANIMATION_FRAMES }, () => null)
  );
  const presetRef = useRef<CameraPresetId>(activePreset);
  const floorRef = useRef<FloorNumber | null>(activeFloor);
  const manualFrameRef = useRef<number | null>(manualFrame);
  const onFrameChangeRef = useRef(onFrameChange);
  const onLoadProgressRef = useRef(onLoadProgress);
  const needsRedrawRef = useRef(true);
  const wakeLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    presetRef.current = activePreset;
    needsRedrawRef.current = true;
    wakeLoopRef.current?.();
  }, [activePreset]);

  useEffect(() => {
    floorRef.current = activeFloor;
    needsRedrawRef.current = true;
    wakeLoopRef.current?.();
  }, [activeFloor]);

  useEffect(() => {
    manualFrameRef.current = manualFrame;
    needsRedrawRef.current = true;
    wakeLoopRef.current?.();
  }, [manualFrame]);

  useEffect(() => {
    onFrameChangeRef.current = onFrameChange;
  }, [onFrameChange]);

  useEffect(() => {
    onLoadProgressRef.current = onLoadProgress;
  }, [onLoadProgress]);

  // Preload all 50 PNG frames cleanly (priority milestones first, then full sequence)
  useEffect(() => {
    let cancelled = false;
    let loadedCount = 0;

    const priorityIndices = [0, 9, 17, 24, 32, 39, 49];
    const remainingIndices = Array.from(
      { length: TOTAL_ANIMATION_FRAMES },
      (_, i) => i
    ).filter((i) => !priorityIndices.includes(i));
    const queue = [...priorityIndices, ...remainingIndices];

    let cursor = 0;
    const concurrency = 6;

    const loadNext = () => {
      if (cancelled || cursor >= queue.length) return;
      const idx = queue[cursor++];
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (cancelled) return;
        framesRef.current[idx] = img;
        loadedCount += 1;
        needsRedrawRef.current = true;
        wakeLoopRef.current?.();
        onLoadProgressRef.current?.(loadedCount);
        loadNext();
      };
      img.onerror = () => {
        if (cancelled) return;
        loadNext();
      };
      img.src = getFrameUrl(idx);
    };

    for (let w = 0; w < concurrency; w++) {
      loadNext();
    }

    return () => {
      cancelled = true;
    };
  }, []);

  // Main high-DPI aspect-ratio-preserving scroll-synchronized render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let viewportW = window.innerWidth;
    let viewportH = window.innerHeight;

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewportW = window.innerWidth;
      viewportH = window.innerHeight;
      canvas.width = Math.max(1, Math.round(viewportW * dpr));
      canvas.height = Math.max(1, Math.round(viewportH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      needsRedrawRef.current = true;
    };

    syncCanvasSize();
    window.addEventListener("resize", syncCanvasSize);

    const findNearestLoaded = (targetIdx: number): HTMLImageElement | null => {
      const frames = framesRef.current;
      if (frames[targetIdx]) return frames[targetIdx];
      for (let offset = 1; offset < TOTAL_ANIMATION_FRAMES; offset++) {
        if (targetIdx - offset >= 0 && frames[targetIdx - offset]) {
          return frames[targetIdx - offset];
        }
        if (
          targetIdx + offset < TOTAL_ANIMATION_FRAMES &&
          frames[targetIdx + offset]
        ) {
          return frames[targetIdx + offset];
        }
      }
      return null;
    };

    const drawCoverFrame = (img: HTMLImageElement, alpha: number) => {
      const imgW = img.naturalWidth || 1280;
      const imgH = img.naturalHeight || 720;
      // Preserve original aspect ratio while filling full screen edge-to-edge
      const scale = Math.max(viewportW / imgW, viewportH / imgH);
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      const drawX = (viewportW - drawW) * 0.5;
      const drawY = (viewportH - drawH) * 0.5;

      ctx.globalAlpha = alpha;
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    };

    let currentFloat = 0;
    let lastDrawnFloat = -1;
    let lastReportedFrame = -1;
    let lastNow = performance.now();
    let rafId = 0;

    const renderLoop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      // Determine target frame index (0 .. 49)
      let targetFloat: number;
      if (manualFrameRef.current !== null) {
        targetFloat = Math.max(
          0,
          Math.min(TOTAL_ANIMATION_FRAMES - 1, manualFrameRef.current)
        );
      } else if (presetRef.current !== "scroll") {
        if (presetRef.current === "floors" && floorRef.current !== null) {
          targetFloat = FLOOR_FRAME_MAP[floorRef.current];
        } else {
          targetFloat = PRESET_FRAME_MAP[presetRef.current];
        }
      } else {
        targetFloat =
          scrollProgressRef.current * (TOTAL_ANIMATION_FRAMES - 1);
      }

      const damp = 1 - Math.exp(-11 * dt);
      currentFloat += (targetFloat - currentFloat) * damp;
      if (Math.abs(targetFloat - currentFloat) < 0.004) {
        currentFloat = targetFloat;
      }

      const clamped = Math.max(
        0,
        Math.min(TOTAL_ANIMATION_FRAMES - 1, currentFloat)
      );
      const reported = Math.round(clamped) + 1;
      if (reported !== lastReportedFrame) {
        lastReportedFrame = reported;
        onFrameChangeRef.current?.(reported);
      }

      if (
        needsRedrawRef.current ||
        Math.abs(clamped - lastDrawnFloat) > 0.003
      ) {
        const idxA = Math.floor(clamped);
        const idxB = Math.min(TOTAL_ANIMATION_FRAMES - 1, idxA + 1);
        const frac = clamped - idxA;

        const imgA = findNearestLoaded(idxA);
        const imgB = framesRef.current[idxB];

        if (imgA) {
          ctx.globalAlpha = 1;
          drawCoverFrame(imgA, 1);

          if (imgB && idxB !== idxA && frac > 0.015) {
            drawCoverFrame(imgB, frac);
          }
          ctx.globalAlpha = 1;
          lastDrawnFloat = clamped;
          needsRedrawRef.current = false;
        }
      }

      const settled =
        !needsRedrawRef.current &&
        Math.abs(targetFloat - currentFloat) < 0.004 &&
        (lastDrawnFloat < 0 || Math.abs(clamped - lastDrawnFloat) <= 0.003);

      if (settled) {
        rafId = 0;
        return;
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    const wakeLoop = () => {
      if (rafId === 0) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(renderLoop);
      }
    };

    const handleScrollWake = () => {
      wakeLoop();
    };
    const handleResizeWake = () => {
      syncCanvasSize();
      wakeLoop();
    };

    wakeLoopRef.current = wakeLoop;
    window.removeEventListener("resize", syncCanvasSize);
    window.addEventListener("resize", handleResizeWake, { passive: true });
    window.addEventListener("scroll", handleScrollWake, { passive: true });
    rafId = requestAnimationFrame(renderLoop);

    return () => {
      wakeLoopRef.current = null;
      if (rafId !== 0) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResizeWake);
      window.removeEventListener("scroll", handleScrollWake);
    };
  }, [scrollProgressRef]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen overflow-hidden bg-transparent"
      style={{ zIndex: 0 }}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        style={{ zIndex: 0 }}
      />
    </div>
  );
}

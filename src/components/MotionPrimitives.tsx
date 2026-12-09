import { useEffect, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

export const MOTION_TIMING = {
  charDelayMs: 36, // 30–50ms per character
  wordStagger: 0.13, // 100–180ms stagger
  headingDuration: 0.65, // 500–900ms
  paragraphDuration: 0.85, // 700–1200ms
  cardStagger: 0.12, // 100–150ms
  sectionDuration: 0.72, // 600–900ms
  ease: [0.22, 1, 0.36, 1] as const,
};

export const VIEWPORT_CONFIG = {
  once: true,
  amount: 0.16,
} as const;

export const cardGridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: MOTION_TIMING.cardStagger,
      delayChildren: 0.08,
    },
  },
};

export const cardItemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_TIMING.sectionDuration,
      ease: MOTION_TIMING.ease,
    },
  },
};

export const lineItemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_TIMING.paragraphDuration,
      ease: MOTION_TIMING.ease,
    },
  },
};

interface WordRevealTextProps {
  text: string;
  accentText?: string;
  as?: "h1" | "h2" | "h3";
  mode?: "mount" | "inView";
  delay?: number;
  wordStagger?: number;
  className?: string;
  accentClassName?: string;
}

export function WordRevealText({
  text,
  accentText,
  as = "h2",
  mode = "inView",
  delay = 0,
  wordStagger = MOTION_TIMING.wordStagger,
  className = "",
  accentClassName = "",
}: WordRevealTextProps) {
  const shouldReduce = useReducedMotion();
  const primaryWords = text.trim().split(/\s+/);
  const accentWords = accentText ? accentText.trim().split(/\s+/) : [];

  if (shouldReduce) {
    const Tag = as;
    return (
      <Tag className={className}>
        {text}
        {accentText ? (
          <>
            {" "}
            <span className={accentClassName}>{accentText}</span>
          </>
        ) : null}
      </Tag>
    );
  }

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: wordStagger,
        delayChildren: delay,
      },
    },
  };

  const wordVariants: Variants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: MOTION_TIMING.headingDuration,
        ease: MOTION_TIMING.ease,
      },
    },
  };

  const MotionTag =
    as === "h1" ? motion.h1 : as === "h3" ? motion.h3 : motion.h2;

  return (
    <MotionTag
      variants={containerVariants}
      initial="hidden"
      {...(mode === "mount"
        ? { animate: "visible" }
        : { whileInView: "visible", viewport: VIEWPORT_CONFIG })}
      className={className}
    >
      {primaryWords.map((word, idx) => (
        <motion.span
          key={`w-${idx}-${word}`}
          variants={wordVariants}
          className="mr-[0.26em] inline-block will-change-transform"
        >
          {word}
        </motion.span>
      ))}
      {accentWords.length > 0 ? (
        <span className={accentClassName}>
          {accentWords.map((word, idx) => (
            <motion.span
              key={`aw-${idx}-${word}`}
              variants={wordVariants}
              className="mr-[0.26em] inline-block will-change-transform"
            >
              {word}
            </motion.span>
          ))}
        </span>
      ) : null}
    </MotionTag>
  );
}

interface TypewriterSubtitleProps {
  text: string;
  startDelayMs?: number;
  charDelayMs?: number;
  className?: string;
}

export function TypewriterSubtitle({
  text,
  startDelayMs = 420,
  charDelayMs = MOTION_TIMING.charDelayMs,
  className = "",
}: TypewriterSubtitleProps) {
  const shouldReduce = useReducedMotion();
  const [visibleChars, setVisibleChars] = useState<number>(
    shouldReduce ? text.length : 0
  );

  useEffect(() => {
    if (shouldReduce) {
      setVisibleChars(text.length);
      return;
    }

    setVisibleChars(0);
    let intervalId: number | null = null;
    const startTimer = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        setVisibleChars((prev) => {
          if (prev >= text.length) {
            if (intervalId !== null) window.clearInterval(intervalId);
            return prev;
          }
          return prev + 1;
        });
      }, charDelayMs);
    }, startDelayMs);

    return () => {
      window.clearTimeout(startTimer);
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, [text, startDelayMs, charDelayMs, shouldReduce]);

  const isDone = visibleChars >= text.length;

  return (
    <p aria-label={text} className={className}>
      <span>{text.slice(0, visibleChars)}</span>
      {!shouldReduce && !isDone ? (
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block h-[1em] w-[2px] animate-pulse bg-cyan-600 align-middle dark:bg-cyan-300"
        />
      ) : null}
    </p>
  );
}

interface SequentialParagraphProps {
  lines: string[];
  mode?: "mount" | "inView";
  delay?: number;
  className?: string;
  lineClassName?: string;
}

export function SequentialParagraph({
  lines,
  mode = "inView",
  delay = 0.2,
  className = "",
  lineClassName = "",
}: SequentialParagraphProps) {
  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.16,
        delayChildren: delay,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      {...(mode === "mount"
        ? { animate: "visible" }
        : { whileInView: "visible", viewport: VIEWPORT_CONFIG })}
      className={className}
    >
      {lines.map((line, idx) => (
        <motion.p
          key={`line-${idx}`}
          variants={lineItemVariants}
          className={lineClassName}
        >
          {line}
        </motion.p>
      ))}
    </motion.div>
  );
}

interface NuolLogoProps {
  size?: "xs" | "sm" | "md" | "lg";
  variant?: "medallion" | "bare";
  shape?: "rounded" | "circle";
  alt?: string;
  className?: string;
}

const SIZE_DIMENSIONS: Record<NonNullable<NuolLogoProps["size"]>, string> = {
  xs: "h-6 w-6 p-0.5",
  sm: "h-9 w-9 p-1",
  md: "h-11 w-11 p-1",
  lg: "h-14 w-14 p-1.5",
};

const ROUNDED_RADII: Record<NonNullable<NuolLogoProps["size"]>, string> = {
  xs: "rounded-lg",
  sm: "rounded-xl",
  md: "rounded-2xl",
  lg: "rounded-2xl",
};

/**
 * Official National University of Laos (NUOL) emblem wrapper with consistent sizing
 * and high-contrast medallion framing across both light and dark glass surfaces.
 */
export default function NuolLogo({
  size = "sm",
  variant = "medallion",
  shape = "rounded",
  alt = "",
  className = "",
}: NuolLogoProps) {
  const isDecorative = alt.length === 0;
  const radiusClass = shape === "circle" ? "rounded-full" : ROUNDED_RADII[size];
  const surfaceClasses =
    variant === "medallion"
      ? "bg-white/95 ring-1 ring-amber-500/45 shadow-sm dark:bg-slate-100/95 dark:ring-amber-400/50"
      : "";

  return (
    <span
      aria-hidden={isDecorative || undefined}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden ${SIZE_DIMENSIONS[size]} ${radiusClass} ${surfaceClasses} ${className}`}
    >
      <img
        src="/nuol-logo.png"
        alt={alt}
        loading="eager"
        decoding="async"
        className="h-full w-full object-contain select-none"
      />
    </span>
  );
}

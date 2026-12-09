import { getInitials } from "../../utils/security";

interface StudentAvatarProps {
  src?: string;
  name: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES: Record<NonNullable<StudentAvatarProps["size"]>, string> = {
  sm: "h-9 w-9 text-xs",
  md: "h-12 w-12 text-sm",
  lg: "h-20 w-20 text-xl",
};

export default function StudentAvatar({
  src,
  name,
  size = "md",
}: StudentAvatarProps) {
  const sizeClass = SIZE_CLASSES[size];

  if (src && src.trim().length > 0) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizeClass} shrink-0 rounded-2xl object-cover ring-2 ring-amber-500/40 dark:ring-amber-300/40`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${sizeClass} font-display flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/25 via-cyan-500/20 to-slate-900/10 font-bold text-slate-950 ring-1 ring-amber-500/45 dark:from-amber-400/25 dark:via-cyan-400/20 dark:to-slate-900/60 dark:text-amber-100 dark:ring-amber-300/45`}
    >
      {getInitials(name)}
    </div>
  );
}

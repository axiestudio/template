import { cn } from "@/lib/cn";

const CSS = `
@keyframes stealth-skeleton-in { from { opacity: 0; } }
@keyframes stealth-bone-shimmer { from { background-position: -100vw 0; } to { background-position: 100vw 0; } }
@keyframes stealth-bone-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
.stealth-skeleton { animation: stealth-skeleton-in 240ms cubic-bezier(0.25, 1, 0.5, 1) both; }
@layer components {
  .stealth-bone { display: block; background-color: color-mix(in oklab, var(--fg) 7%, transparent); }
  .stealth-block { width: 100%; height: 96px; border-radius: 8px; }
  .stealth-circle { flex-shrink: 0; border-radius: 9999px; }
}
[data-animation="shimmer"] .stealth-bone {
  background-image: linear-gradient(100deg, transparent 38%, color-mix(in oklab, var(--fg) 9%, transparent) 50%, transparent 62%);
  background-size: 100vw 100%;
  background-repeat: no-repeat;
  background-attachment: fixed;
  animation: stealth-bone-shimmer 2.8s linear infinite;
}
[data-animation="pulse"] .stealth-bone { animation: stealth-bone-pulse 2.4s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .stealth-skeleton .stealth-bone { animation: none !important; background-image: none !important; }
}
`;

export type SkeletonAnimation = "shimmer" | "pulse" | "static";

export type SkeletonProps = React.ComponentProps<"div"> & {
  animation: SkeletonAnimation;
  label: string;
};

export function Skeleton({ animation, label, className, children, ...rest }: SkeletonProps) {
  return (
    <div aria-busy="true" data-animation={animation} className={cn("stealth-skeleton", className)} {...rest}>
      <style href="stealth-skeleton" precedence="default">{CSS}</style>
      <span className="sr-only">{label}</span>
      <div aria-hidden className="contents">{children}</div>
    </div>
  );
}

export function SkeletonLine({
  width,
  className,
  style,
  ...rest
}: Omit<React.ComponentProps<"span">, "children"> & { width: string | number }) {
  const resolvedWidth = typeof width === "number" ? `${width}px` : width;
  return (
    <span className={cn("block max-w-full", className)} style={{ width: resolvedWidth, ...style }} {...rest}>
      <span className="flex h-[1lh] w-full items-center">
        <span className="stealth-bone h-[0.72em] w-full rounded-[3px]" />
      </span>
    </span>
  );
}

export function SkeletonCircle({
  size,
  className,
  style,
  ...rest
}: Omit<React.ComponentProps<"span">, "children"> & { size: number }) {
  return <span className={cn("stealth-bone stealth-circle", className)} style={{ width: size, height: size, ...style }} {...rest} />;
}

export function SkeletonBlock({ className, ...rest }: Omit<React.ComponentProps<"span">, "children">) {
  return <span className={cn("stealth-bone stealth-block", className)} {...rest} />;
}

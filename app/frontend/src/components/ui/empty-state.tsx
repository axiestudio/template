import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { ease } from "@/lib/motion";

export type EmptyStateVariant = "default" | "first-use" | "no-results" | "inbox-zero";

export type EmptyStateProps = Omit<React.ComponentProps<"div">, "title" | "heading"> & {
  variant: EmptyStateVariant;
  heading: React.ReactNode;
  description?: React.ReactNode;
  icon: React.ReactNode;
  children?: React.ReactNode;
  size: "sm" | "md";
  headingLevel: 2 | 3 | 4;
};

export function EmptyState({
  variant,
  heading,
  description,
  icon,
  children,
  size,
  headingLevel,
  className,
  ...rest
}: EmptyStateProps) {
  const reduce = Boolean(useReducedMotion());
  const H = `h${headingLevel}` as const;
  const sm = size === "sm";
  const showIcon = icon !== null;
  const showDescription = description !== undefined;
  const showChildren = children !== undefined;
  const still = { y: { duration: 0 }, scale: { duration: 0 }, filter: { duration: 0 } };
  const rise = (i: number) => ({
    initial: { opacity: 0, y: 6, filter: "blur(2px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: reduce
      ? { duration: 0.2, delay: i * 0.03, ...still }
      : { duration: 0.42, ease: ease.out, delay: 0.06 + i * 0.05 },
  });

  return (
    <div
      role="status"
      data-variant={variant}
      data-size={size}
      className={cn(
        "flex w-full flex-col items-center justify-center text-center",
        sm ? "gap-3 px-4 py-6" : "gap-4 px-6 py-10",
        variant === "first-use" && "rounded-xl border border-dashed border-line-2",
        className,
      )}
      {...rest}
    >
      {showIcon && (
        <motion.div
          aria-hidden
          initial={{ opacity: 0, y: 6, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={reduce ? { duration: 0.2, ...still } : { duration: 0.46, ease: ease.out }}
          className={cn(
            "relative grid shrink-0 place-items-center border bg-raised shadow-[var(--shadow)]",
            sm ? "size-8 rounded-lg [&_svg]:size-4" : "size-10 rounded-xl [&_svg]:size-5",
            variant === "inbox-zero" ? "border-success/25 text-success" : "border-line-2 text-fg-2",
          )}
        >
          {icon}
        </motion.div>
      )}

      <div className={cn("flex max-w-[34ch] flex-col", sm ? "gap-0.5" : "gap-1")}>
        <motion.div {...rise(1)}>
          <H
            className={cn(
              "text-balance font-medium text-fg",
              sm ? "text-[13px] tracking-[-0.006em]" : "text-[14.5px] tracking-[-0.015em]",
            )}
          >
            {heading}
          </H>
        </motion.div>
        {showDescription && (
          <motion.p
            {...rise(2)}
            className={cn("text-pretty text-fg-3", sm ? "text-[12px] leading-[17px]" : "text-[12.5px] leading-[19px]")}
          >
            {description}
          </motion.p>
        )}
      </div>

      {showChildren && (
        <motion.div {...rise(3)} className={cn("flex flex-wrap items-center justify-center gap-2", !sm && "pt-1")}>
          {children}
        </motion.div>
      )}
    </div>
  );
}

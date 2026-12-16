import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { changeDirection, formatChangePercent, type ChangeDirection } from "@/lib/format";
import { cn } from "@/lib/utils";

const PLAIN_TONE: Record<ChangeDirection, string> = {
  up: "text-up",
  down: "text-down",
  flat: "text-muted-text",
};

const BADGE_TONE: Record<ChangeDirection, string> = {
  up: "border-up/25 bg-up/10 text-up",
  down: "border-down/25 bg-down/10 text-down",
  flat: "border-border bg-surface-2 text-muted-text",
};

export function ChangeIndicator({
  changePercent,
  absolute,
  variant,
  className,
}: {
  changePercent: number;
  absolute?: string;
  variant: "plain" | "badge";
  className?: string;
}) {
  const direction = changeDirection(changePercent);
  const icon =
    direction === "up" ? (
      <ArrowUpRight className="size-3 shrink-0" aria-hidden />
    ) : direction === "down" ? (
      <ArrowDownRight className="size-3 shrink-0" aria-hidden />
    ) : null;
  return (
    <span
      className={cn(
        "tabular inline-flex items-center gap-0.5 whitespace-nowrap text-[11px] font-medium leading-4",
        variant === "badge" ? cn("rounded-sm border px-1.5 py-0.5", BADGE_TONE[direction]) : PLAIN_TONE[direction],
        className,
      )}
    >
      {icon}
      {absolute ? `${absolute} ` : ""}
      {formatChangePercent(changePercent)}
    </span>
  );
}

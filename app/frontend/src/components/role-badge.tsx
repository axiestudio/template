import type { RoleName } from "@corbi/domain";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const ROLE_LABEL: Record<RoleName, string> = {
  admin: "Admin",
  analyst: "Analyst",
  viewer: "Viewer",
};

const ROLE_STYLE: Record<RoleName, string> = {
  admin: "border-primary/50 bg-primary/15 text-[var(--brand-link)]",
  analyst: "border-up/40 bg-up/10 text-up",
  viewer: "border-border bg-surface-2 text-muted-text",
};

const ROLE_DOT: Record<RoleName, string> = {
  admin: "bg-[var(--brand-link)]",
  analyst: "bg-up",
  viewer: "bg-muted-text",
};

export function RoleBadge({ role, className }: { role: RoleName; className?: string }) {
  return (
    <Badge variant="outline" className={cn("h-5 gap-1 rounded-sm px-1.5 font-medium", ROLE_STYLE[role], className)}>
      <span className={cn("size-1.5 shrink-0 rounded-full", ROLE_DOT[role])} aria-hidden />
      {ROLE_LABEL[role]}
    </Badge>
  );
}

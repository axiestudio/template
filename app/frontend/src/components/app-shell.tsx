import { useEffect, useState, useSyncExternalStore } from "react";
import type { PermissionMap, SessionUser } from "@corbi/domain";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ChevronDown, ChevronRight, LayoutDashboard, LogOut, Search, Settings, Users } from "lucide-react";
import { RoleBadge } from "@/components/role-badge";
import { SymbolSwitcher } from "@/components/symbol-switcher";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { initialsOf } from "@/lib/initials";
import { hasUiPermission } from "@/lib/permissions";
import { instrumentsQueryOptions } from "@/lib/queries";
import { getSelectedSymbol, setSelectedSymbol, subscribeSelectedSymbol } from "@/lib/symbol-store";
import { useSignOut } from "@/lib/use-sign-out";
import { cn } from "@/lib/utils";

type NavTarget = "/dashboard" | "/settings" | "/users";

const NAV_ITEMS: { to: NavTarget; label: string; icon: React.ReactNode }[] = [
  { to: "/dashboard", label: "Dashboard", icon: <LayoutDashboard className="size-4" aria-hidden /> },
  { to: "/settings", label: "Settings", icon: <Settings className="size-4" aria-hidden /> },
  { to: "/users", label: "Users", icon: <Users className="size-4" aria-hidden /> },
];

function pageLabelFor(pathname: string): string {
  if (pathname === "/dashboard") return "Dashboard";
  if (pathname === "/settings") return "Settings";
  if (pathname === "/users") return "Users";
  throw new Error(`Unknown app route: ${pathname}`);
}

function NavItem({ to, label, active, icon }: { to: NavTarget; label: string; active: boolean; icon: React.ReactNode }) {
  return (
    <Link
      to={to}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex h-9 items-center gap-2.5 rounded-r-sm border-l-2 pl-2.5 pr-2 text-[13px] no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "border-primary bg-surface-2 font-medium text-foreground"
          : "border-transparent text-muted-text hover:bg-surface-2 hover:text-foreground",
      )}
    >
      <span
        className={cn(
          "grid size-4 place-items-center",
          active ? "text-[var(--brand-link)]" : "text-muted-text group-hover:text-foreground",
        )}
      >
        {icon}
      </span>
      <span className="truncate">{label}</span>
      {active ? <span className="ml-auto size-1.5 shrink-0 rounded-full bg-primary" aria-hidden /> : null}
    </Link>
  );
}

function MobileNavLink({
  to,
  label,
  active,
  icon,
}: {
  to: NavTarget;
  label: string;
  active: boolean;
  icon: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            to={to}
            aria-label={label}
            aria-current={active ? "page" : undefined}
            className={cn(
              "grid size-9 place-items-center rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "bg-surface-2 text-foreground"
                : "text-muted-text hover:bg-surface-2 hover:text-foreground",
            )}
          >
            {icon}
          </Link>
        }
      />
      <TooltipContent side="bottom" sideOffset={6} align="center">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

export function AppShell({
  user,
  permissions,
  children,
}: {
  user: SessionUser;
  permissions: PermissionMap;
  children: React.ReactNode;
}) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const { signOut, pending } = useSignOut();
  const instrumentsQuery = useQuery(instrumentsQueryOptions);
  const storedSymbol = useSyncExternalStore(subscribeSelectedSymbol, getSelectedSymbol, getSelectedSymbol);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const canListUsers = hasUiPermission(permissions, "user", "list");
  const initials = initialsOf(user.name);
  const pageLabel = pageLabelFor(pathname);
  const visibleNav = NAV_ITEMS.filter((item) => {
    if (item.to !== "/users") {
      return true;
    }
    return canListUsers;
  });

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSwitcherOpen((current) => !current);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleSymbolSelect(symbol: string) {
    setSelectedSymbol(symbol);
    setSwitcherOpen(false);
    if (pathname !== "/dashboard") {
      void navigate({ to: "/dashboard" });
    }
  }

  return (
    <div className="flex h-dvh min-h-0 overflow-hidden bg-background text-foreground">
      <aside className="hidden w-56 shrink-0 flex-col border-r border-border bg-surface md:flex">
        <div className="flex h-12 shrink-0 items-center gap-2.5 border-b border-border px-3">
          <img src="/brand/corbi-icon.svg" alt="" className="size-7" />
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-heading text-heading font-semibold leading-5 tracking-tight">Corbi</span>
            <span className="truncate text-[10px] uppercase tracking-[0.14em] text-muted-text">Trading workspace</span>
          </div>
        </div>
        <nav aria-label="Primary" className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-2">
          <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-text">Workspace</p>
          {visibleNav.map((item) => (
            <NavItem
              key={item.to}
              to={item.to}
              label={item.label}
              active={pathname === item.to}
              icon={item.icon}
            />
          ))}
        </nav>
        <div className="shrink-0 border-t border-border px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-caption text-muted-text">Corbi Trading</p>
            <span className="inline-flex shrink-0 items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-muted-text">
              <span className="size-1.5 rounded-full bg-up" aria-hidden />
              Local
            </span>
          </div>
          <p className="tabular text-[11px] leading-4 text-muted-text">v0.1 foundation</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border bg-surface px-2.5 sm:gap-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <img src="/brand/corbi-icon.svg" alt="" className="size-5 shrink-0 md:hidden" />
            <nav aria-label="Mobile primary" className="flex items-center gap-1 md:hidden">
              {visibleNav.map((item) => (
                <MobileNavLink
                  key={item.to}
                  to={item.to}
                  label={item.label}
                  active={pathname === item.to}
                  icon={item.icon}
                />
              ))}
            </nav>
            <div className="hidden min-w-0 items-center gap-1.5 md:flex">
              <span className="shrink-0 text-caption text-muted-text">Workspace</span>
              <ChevronRight className="size-3.5 shrink-0 text-muted-text" aria-hidden />
              <span className="truncate text-body font-medium text-foreground">{pageLabel}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSwitcherOpen(true)}
              aria-label="Search symbols"
              className="hidden h-8 items-center gap-2 rounded-sm border border-border bg-background px-2 text-xs text-muted-text transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:inline-flex"
            >
              <Search className="size-3.5 shrink-0" aria-hidden />
              <span className="whitespace-nowrap">Search symbols</span>
              <kbd className="rounded-sm border border-border bg-surface-2 px-1 font-sans text-[10px] leading-4 text-muted-text">
                Ctrl K
              </kbd>
            </button>
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    aria-label="Search symbols"
                    onClick={() => setSwitcherOpen(true)}
                    className="grid size-9 place-items-center rounded-sm text-muted-text transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
                  >
                    <Search className="size-4" aria-hidden />
                  </button>
                }
              />
              <TooltipContent side="bottom" sideOffset={6} align="center">
                Search symbols
              </TooltipContent>
            </Tooltip>
            <RoleBadge role={user.role} className="hidden sm:inline-flex" />
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Account menu"
                className="inline-flex h-9 items-center gap-2 rounded-sm px-1.5 text-xs text-foreground outline-none transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring sm:h-8"
              >
                <span className="grid size-6 place-items-center rounded-full border border-border bg-background text-[11px] font-semibold text-[var(--brand-link)]">
                  {initials}
                </span>
                <span className="hidden max-w-44 truncate font-medium sm:inline">{user.name}</span>
                <ChevronDown className="size-3.5 text-muted-text" aria-hidden />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" alignOffset={0} side="bottom" sideOffset={8} className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-2 py-1.5">
                    <span className="block truncate text-xs font-medium text-foreground">{user.name}</span>
                    <span className="block truncate text-caption font-normal text-muted-text">{user.email}</span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="default"
                  onClick={() => {
                    void navigate({ to: "/settings" });
                  }}
                >
                  <Settings className="size-4" aria-hidden />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" disabled={pending} onClick={() => void signOut()}>
                  <LogOut className="size-4" aria-hidden />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>

      {instrumentsQuery.data ? (
        <SymbolSwitcher
          open={switcherOpen}
          onOpenChange={setSwitcherOpen}
          instruments={instrumentsQuery.data.instruments}
          selectedSymbol={storedSymbol ? storedSymbol : ""}
          onSelect={handleSymbolSelect}
        />
      ) : null}
    </div>
  );
}

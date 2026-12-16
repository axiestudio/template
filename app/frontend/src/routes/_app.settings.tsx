import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import type { AppResource } from "@corbi/domain";
import { Clock, LogOut, ShieldCheck } from "lucide-react";
import { RoleBadge } from "@/components/role-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { initialsOf } from "@/lib/initials";
import { meQueryOptions } from "@/lib/queries";
import { useSignOut } from "@/lib/use-sign-out";

export const Route = createFileRoute("/_app/settings")({
  component: SettingsPage,
});

const PERMISSION_RESOURCES: AppResource[] = ["dashboard", "chart", "settings", "user"];

function SettingsPage() {
  const sessionQuery = useQuery(meQueryOptions);
  const { signOut, pending } = useSignOut();
  const session = sessionQuery.data;
  if (!session) {
    return (
      <div className="grid min-h-[320px] place-items-center p-3 sm:p-5">
        <Spinner variant="ring" size="md" label="Loading settings" delay={0} />
      </div>
    );
  }
  const { user, session: authSession, permissions } = session;
  const permissionRows = PERMISSION_RESOURCES.map((resource) => ({
    resource,
    actions: permissions[resource],
  }));

  return (
    <div className="flex flex-col gap-4 p-3 sm:p-5">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h1 className="font-heading text-title font-semibold tracking-tight text-foreground">Settings</h1>
          <p className="text-caption text-muted-text">Account, permissions, and session.</p>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card size="default" className="gap-0 rounded-lg border border-border bg-surface py-0 shadow-none">
          <CardHeader className="gap-1 border-b border-border px-4 py-3">
            <h2 className="font-heading text-heading font-semibold leading-6 text-foreground">Profile</h2>
            <p className="text-caption text-muted-text">Signed-in account and role permissions.</p>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 px-4 py-4">
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-background text-subheading font-semibold text-[var(--brand-link)]"
              >
                {initialsOf(user.name)}
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="truncate text-body font-medium text-foreground">{user.name}</p>
                <p className="truncate text-caption text-muted-text">{user.email}</p>
              </div>
              <RoleBadge role={user.role} className="ml-auto shrink-0" />
            </div>

            <div className="border-t border-border pt-3">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-muted-text" aria-hidden />
                <h3 className="font-heading text-subheading font-semibold text-foreground">Permissions</h3>
              </div>
              <ul className="mt-2 flex flex-col gap-1.5">
                {permissionRows.map((row) => (
                  <li
                    key={row.resource}
                    className="flex items-center justify-between gap-3 rounded-sm border border-border bg-background px-2 py-1.5"
                  >
                    <span className="text-caption capitalize text-muted-text">{row.resource}</span>
                    <span className="flex shrink-0 flex-wrap items-center justify-end gap-1">
                      {row.actions.length > 0 ? (
                        row.actions.map((action) => (
                          <span
                            key={action}
                            className="inline-flex h-5 items-center rounded-sm border border-border bg-surface-2 px-1.5 font-mono text-[10px] uppercase tracking-wide text-foreground"
                          >
                            {action}
                          </span>
                        ))
                      ) : (
                        <span className="text-[10px] uppercase tracking-wide text-muted-text">None</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card size="default" className="gap-0 rounded-lg border border-border bg-surface py-0 shadow-none">
          <CardHeader className="gap-1 border-b border-border px-4 py-3">
            <h2 className="font-heading text-heading font-semibold leading-6 text-foreground">Session</h2>
            <p className="text-caption text-muted-text">Current browser session details.</p>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 px-4 py-4">
            <dl className="grid grid-cols-[88px_1fr] items-center gap-x-3 gap-y-2.5 text-caption">
              <dt className="text-muted-text">Session</dt>
              <dd className="truncate font-mono text-[11px] text-foreground" title={authSession.id}>
                {authSession.id}
              </dd>
              <dt className="text-muted-text">Expires</dt>
              <dd className="flex items-center gap-1.5 text-foreground">
                <Clock className="size-3.5 shrink-0 text-muted-text" aria-hidden />
                <span className="tabular truncate">{new Date(authSession.expiresAt).toLocaleString()}</span>
              </dd>
            </dl>
            <Separator orientation="horizontal" />
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 flex-col">
                <p className="text-body text-foreground">Sign out of Corbi</p>
                <p className="text-caption text-muted-text">End this browser session.</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="default"
                className="shrink-0 gap-1.5 rounded-sm"
                disabled={pending}
                onClick={() => void signOut()}
              >
                {pending ? <Spinner variant="ring" size="sm" label="" delay={0} /> : <LogOut className="size-3.5" aria-hidden />}
                Sign out
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card size="default" className="gap-0 rounded-lg border border-border bg-surface py-0 shadow-none">
        <CardHeader className="gap-1 border-b border-border px-4 py-3">
          <h2 className="font-heading text-heading font-semibold leading-6 text-foreground">Shortcuts</h2>
          <p className="text-caption text-muted-text">Keyboard shortcuts across the workspace.</p>
        </CardHeader>
        <CardContent className="px-4 py-4">
          <ul className="grid gap-1.5 sm:grid-cols-2">
            <li className="flex items-center justify-between gap-3 rounded-sm border border-border bg-background px-2.5 py-2">
              <span className="text-caption text-muted-text">Search symbols</span>
              <kbd className="rounded-sm border border-border bg-surface-2 px-1.5 py-0.5 font-sans text-[10px] leading-4 text-foreground">
                Ctrl K
              </kbd>
            </li>
            <li className="flex items-center justify-between gap-3 rounded-sm border border-border bg-background px-2.5 py-2">
              <span className="text-caption text-muted-text">Focus symbol search (dashboard)</span>
              <kbd className="rounded-sm border border-border bg-surface-2 px-1.5 py-0.5 font-sans text-[10px] leading-4 text-foreground">
                /
              </kbd>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

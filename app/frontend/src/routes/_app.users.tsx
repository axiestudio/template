import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import type { RoleName, UserSummary } from "@corbi/domain";
import { AlertTriangle, Search, SearchX, ShieldAlert, X } from "lucide-react";
import { RoleBadge } from "@/components/role-badge";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton, SkeletonLine } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { initialsOf } from "@/lib/initials";
import { hasUiPermission } from "@/lib/permissions";
import { meQueryOptions, updateUserRole, usersQueryOptions } from "@/lib/queries";
import { useDebouncedValue } from "@/lib/use-debounced-value";

export const Route = createFileRoute("/_app/users")({
  component: UsersPage,
});

const ROLE_LABELS: Record<RoleName, string> = {
  admin: "Admin",
  analyst: "Analyst",
  viewer: "Viewer",
};

const ROLE_OPTIONS: { value: RoleName; label: string }[] = [
  { value: "admin", label: ROLE_LABELS.admin },
  { value: "analyst", label: ROLE_LABELS.analyst },
  { value: "viewer", label: ROLE_LABELS.viewer },
];

function parseRoleValue(value: string): RoleName | null {
  if (value === "admin" || value === "analyst" || value === "viewer") {
    return value;
  }
  return null;
}

function RoleControl({
  user,
  onSelect,
  className,
}: {
  user: UserSummary;
  onSelect: (user: UserSummary, value: string) => void;
  className: string;
}) {
  return (
    <Select
      value={user.role}
      onValueChange={(value) => {
        if (typeof value === "string") {
          onSelect(user, value);
        }
      }}
    >
      <SelectTrigger size="sm" className={className} aria-label={`Role for ${user.name}`}>
        <SelectValue>
          {(value) => {
            if (typeof value === "string") {
              const role = parseRoleValue(value);
              if (role !== null) {
                return ROLE_LABELS[role];
              }
            }
            throw new Error(`Unsupported role value: ${String(value)}`);
          }}
        </SelectValue>
      </SelectTrigger>
      <SelectContent side="bottom" sideOffset={4} align="end" alignOffset={0} alignItemWithTrigger={false}>
        {ROLE_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function UsersPage() {
  const meQuery = useQuery(meQueryOptions);
  const me = meQuery.data;
  if (!me) {
    return <UsersSkeleton />;
  }
  const canListUsers = hasUiPermission(me.permissions, "user", "list");
  if (!canListUsers) {
    return <AccessDenied />;
  }
  return <UsersDirectory currentUserId={me.user.id} />;
}

function AccessDenied() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-16 text-center">
      <ShieldAlert className="size-8 text-down" aria-hidden />
      <h1 className="font-heading text-title font-semibold tracking-tight text-foreground">Access denied</h1>
      <p className="text-body text-muted-text">Your role does not include user administration permissions.</p>
      <Link to="/dashboard" className={buttonVariants({ variant: "default", size: "default" })}>
        Back to dashboard
      </Link>
    </div>
  );
}

function UsersSkeleton() {
  return (
    <div className="flex flex-col gap-4 p-3 sm:p-5">
      <h1 className="font-heading text-title font-semibold tracking-tight text-foreground">Users</h1>
      <Skeleton animation="shimmer" label="Loading users" className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4">
        <SkeletonLine width="24%" className="text-heading" />
        {Array.from({ length: 5 }, (_, index) => (
          <SkeletonLine key={index} width="72%" className="text-body" />
        ))}
      </Skeleton>
    </div>
  );
}

function UsersDirectory({ currentUserId }: { currentUserId: string }) {
  const usersQuery = useQuery(usersQueryOptions);
  const queryClient = useQueryClient();
  const [pending, setPending] = useState<{ user: UserSummary; role: RoleName } | null>(null);
  const [filter, setFilter] = useState("");
  const debouncedFilter = useDebouncedValue(filter, 120);
  const mutation = useMutation({
    mutationFn: async (change: { userId: string; role: RoleName }) =>
      updateUserRole(change.userId, change.role),
    onSuccess: async (result) => {
      toast.success(`${result.user.name} is now ${result.user.role}.`);
      setPending(null);
      await queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      await queryClient.invalidateQueries({ queryKey: ["me"] });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  function handleRoleSelect(user: UserSummary, value: string) {
    const role = parseRoleValue(value);
    if (role === null) {
      throw new Error(`Unsupported role: ${value}`);
    }
    if (role === user.role) {
      return;
    }
    setPending({ user, role });
  }

  const users = usersQuery.data ? usersQuery.data.users : [];
  const needle = debouncedFilter.trim().toLowerCase();
  const filteredUsers = users.filter((user) => {
    const searchable = `${user.name} ${user.email} ${user.role}`.toLowerCase();
    return searchable.includes(needle);
  });
  const pendingName = pending ? pending.user.name : "this user";
  const pendingEmail = pending ? pending.user.email : "";
  const pendingRole = pending ? pending.role : "viewer";
  const dialogDescription = pending
    ? `Set ${pendingName} (${pendingEmail}) to ${pendingRole}. Their permissions update immediately.`
    : "No role change selected.";

  return (
    <div className="flex flex-col gap-4 p-3 sm:p-5">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h1 className="font-heading text-title font-semibold tracking-tight text-foreground">Users</h1>
          <p className="text-caption text-muted-text">Workspace accounts and role-based access.</p>
        </div>
      </header>

      <Card size="default" className="gap-0 rounded-lg border border-border bg-surface py-0 shadow-none">
        <CardHeader className="gap-2.5 border-b border-border px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-heading font-semibold leading-6 text-foreground">Directory</h2>
            <span className="tabular rounded-sm border border-border bg-background px-1.5 py-0.5 text-[11px] leading-4 text-muted-text">
              {filteredUsers.length}
            </span>
          </div>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-text"
              aria-hidden
            />
            <Input
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Filter by name, email, or role"
              aria-label="Filter users"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              className="h-10 rounded-sm bg-background pl-8! pr-10! text-xs lg:h-8 lg:pr-8!"
            />
            {filter.length > 0 ? (
              <button
                type="button"
                aria-label="Clear filter"
                onClick={() => setFilter("")}
                className="absolute right-1 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-sm text-muted-text transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:size-6"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            ) : null}
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 px-4 py-4">
          {usersQuery.isPending ? (
            <Skeleton animation="shimmer" label="Loading users" className="flex flex-col gap-2">
              {Array.from({ length: 4 }, (_, index) => (
                <SkeletonLine key={index} width="80%" className="text-body" />
              ))}
            </Skeleton>
          ) : null}

          {usersQuery.isError ? (
            <Alert variant="destructive" className="rounded-sm">
              <AlertTriangle className="size-4" aria-hidden />
              <AlertDescription>{usersQuery.error.message}</AlertDescription>
              <Button type="button" variant="outline" size="sm" onClick={() => void usersQuery.refetch()}>
                Retry
              </Button>
            </Alert>
          ) : null}

          {usersQuery.data ? (
            users.length === 0 ? (
              <EmptyState
                variant="first-use"
                heading="No users yet"
                description="Accounts appear here once the workspace administrator seeds them."
                icon={null}
                size="md"
                headingLevel={3}
              />
            ) : filteredUsers.length === 0 ? (
              <EmptyState
                variant="no-results"
                heading="No users match"
                description="Try a name, email, or role."
                icon={<SearchX className="size-5" />}
                size="sm"
                headingLevel={3}
                className="px-2 py-6"
              >
                <Button type="button" variant="outline" size="sm" onClick={() => setFilter("")}>
                  Clear search
                </Button>
              </EmptyState>
            ) : (
              <>
                <div className="hidden overflow-x-auto rounded-md border border-border lg:block">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-background/60">
                        <TableHead className="text-caption text-muted-text">User</TableHead>
                        <TableHead className="text-caption text-muted-text">Email</TableHead>
                        <TableHead className="text-caption text-muted-text">Role</TableHead>
                        <TableHead className="text-right text-caption text-muted-text">Change role</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span
                                aria-hidden
                                className="grid size-6 shrink-0 place-items-center rounded-full border border-border bg-background text-[10px] font-semibold text-[var(--brand-link)]"
                              >
                                {initialsOf(user.name)}
                              </span>
                              <span className="truncate font-medium text-foreground">{user.name}</span>
                              {user.id === currentUserId ? (
                                <span className="shrink-0 text-caption text-muted-text">(you)</span>
                              ) : null}
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-text">{user.email}</TableCell>
                          <TableCell>
                            <RoleBadge role={user.role} />
                          </TableCell>
                          <TableCell className="text-right">
                            <RoleControl user={user} onSelect={handleRoleSelect} className="ml-auto w-28 rounded-sm" />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <ul className="flex flex-col gap-2 lg:hidden">
                  {filteredUsers.map((user) => (
                    <li key={user.id} className="rounded-md border border-border bg-background p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            aria-hidden
                            className="grid size-9 shrink-0 place-items-center rounded-full border border-border bg-surface text-[11px] font-semibold text-[var(--brand-link)]"
                          >
                            {initialsOf(user.name)}
                          </span>
                          <div className="flex min-w-0 flex-col">
                            <span className="flex min-w-0 items-center gap-1.5">
                              <span className="truncate text-body font-medium text-foreground">{user.name}</span>
                              {user.id === currentUserId ? (
                                <span className="shrink-0 text-caption text-muted-text">(you)</span>
                              ) : null}
                            </span>
                            <span className="truncate text-caption text-muted-text">{user.email}</span>
                          </div>
                        </div>
                        <RoleBadge role={user.role} className="shrink-0" />
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2.5">
                        <span className="text-caption text-muted-text">Change role</span>
                        <RoleControl
                          user={user}
                          onSelect={handleRoleSelect}
                          className="h-10! w-32 rounded-sm lg:h-7!"
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )
          ) : null}
        </CardContent>
      </Card>

      <AlertDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPending(null);
          }
        }}
      >
        <AlertDialogContent size="default">
          <AlertDialogHeader>
            <AlertDialogTitle>Change role?</AlertDialogTitle>
            <AlertDialogDescription>{dialogDescription}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="outline" size="default" disabled={mutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <Button
              type="button"
              variant="default"
              size="default"
              disabled={mutation.isPending}
              onClick={() => {
                if (pending === null) {
                  return;
                }
                mutation.mutate({ userId: pending.user.id, role: pending.role });
              }}
            >
              {mutation.isPending ? (
                <>
                  <Spinner variant="ring" size="sm" label="" delay={0} />
                  <span>Saving…</span>
                </>
              ) : (
                "Confirm role"
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

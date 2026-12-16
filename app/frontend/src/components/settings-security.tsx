import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Eye, EyeOff, KeyRound, Laptop, LogOut, ShieldCheck, Smartphone } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton, SkeletonLine } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { authClient } from "@/lib/auth-client";
import { meQueryOptions } from "@/lib/queries";

const MIN_PASSWORD_LENGTH = 8;

type RevokeTarget = { kind: "others" } | { kind: "session"; token: string; label: string };

type SessionRow = Awaited<ReturnType<typeof authClient.listSessions>>["data"][number];

function deviceLabel(userAgent: string | null | undefined): string {
  if (!userAgent) {
    return "Unknown device";
  }
  const browser = userAgent.includes("Edg/")
    ? "Edge"
    : userAgent.includes("Chrome/")
      ? "Chrome"
      : userAgent.includes("Firefox/")
        ? "Firefox"
        : userAgent.includes("Safari/")
          ? "Safari"
          : "Browser";
  const platform = userAgent.includes("Windows")
    ? "Windows"
    : userAgent.includes("Mac OS")
      ? "macOS"
      : userAgent.includes("Android")
        ? "Android"
        : userAgent.includes("iPhone") || userAgent.includes("iPad")
          ? "iOS"
          : userAgent.includes("Linux")
            ? "Linux"
            : "Unknown OS";
  return `${browser} · ${platform}`;
}

function isMobileAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) {
    return false;
  }
  for (const marker of ["Android", "iPhone", "iPad"]) {
    if (userAgent.includes(marker)) {
      return true;
    }
  }
  return false;
}

function formatDate(value: Date | string): string {
  return new Date(value).toLocaleString();
}

function SessionDevice({ session }: { session: SessionRow }) {
  const Icon = isMobileAgent(session.userAgent) ? Smartphone : Laptop;
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-sm border border-border bg-background text-muted-text">
      <Icon className="size-4" aria-hidden />
    </span>
  );
}

export function SettingsSecurity() {
  const me = useQuery(meQueryOptions);
  const queryClient = useQueryClient();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [currentError, setCurrentError] = useState<string | undefined>(undefined);
  const [newError, setNewError] = useState<string | undefined>(undefined);
  const [confirmError, setConfirmError] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingRevoke, setPendingRevoke] = useState<RevokeTarget | null>(null);

  if (!me.data) {
    throw new Error("Settings requires a signed-in session.");
  }
  const currentSessionId = me.data.session.id;
  const passwordType = passwordVisible ? "text" : "password";

  const sessionsQuery = useQuery({
    queryKey: ["auth", "sessions"],
    queryFn: async () => {
      const result = await authClient.listSessions();
      if (result.error) {
        const message = result.error.message;
        if (!message) {
          throw new Error("Unable to load sessions.");
        }
        throw new Error(message);
      }
      return result.data;
    },
  });

  const passwordMutation = useMutation({
    mutationFn: async (values: { currentPassword: string; newPassword: string }) => {
      const result = await authClient.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        revokeOtherSessions: true,
      });
      if (result.error) {
        const message = result.error.message;
        if (!message) {
          throw new Error("Unable to update the password.");
        }
        throw new Error(message);
      }
    },
    onSuccess: async () => {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFormError(null);
      toast.success("Password updated. Other sessions were signed out.");
      await queryClient.invalidateQueries({ queryKey: ["auth", "sessions"] });
    },
    onError: (error) => {
      setFormError(error.message);
    },
  });

  const revokeMutation = useMutation({
    mutationFn: async (target: RevokeTarget) => {
      if (target.kind === "others") {
        const result = await authClient.revokeOtherSessions();
        if (result.error) {
          const message = result.error.message;
          if (!message) {
            throw new Error("Unable to sign out the other sessions.");
          }
          throw new Error(message);
        }
        return "Other sessions signed out.";
      }
      const result = await authClient.revokeSession({ token: target.token });
      if (result.error) {
        const message = result.error.message;
        if (!message) {
          throw new Error("Unable to sign out the session.");
        }
        throw new Error(message);
      }
      return `${target.label} signed out.`;
    },
    onSuccess: async (message) => {
      setPendingRevoke(null);
      toast.success(message);
      await queryClient.invalidateQueries({ queryKey: ["auth", "sessions"] });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  function handlePasswordSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (passwordMutation.isPending) {
      return;
    }
    let nextCurrentError: string | undefined = undefined;
    if (currentPassword.length === 0) {
      nextCurrentError = "Enter your current password.";
    }
    let nextNewError: string | undefined = undefined;
    if (newPassword.length === 0) {
      nextNewError = "Enter a new password.";
    } else if (newPassword.length < MIN_PASSWORD_LENGTH) {
      nextNewError = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    } else if (newPassword === currentPassword) {
      nextNewError = "Choose a password different from the current one.";
    }
    let nextConfirmError: string | undefined = undefined;
    if (confirmPassword.length === 0) {
      nextConfirmError = "Confirm the new password.";
    } else if (confirmPassword !== newPassword) {
      nextConfirmError = "Passwords do not match.";
    }
    setCurrentError(nextCurrentError);
    setNewError(nextNewError);
    setConfirmError(nextConfirmError);
    setFormError(null);
    if (
      nextCurrentError !== undefined ||
      nextNewError !== undefined ||
      nextConfirmError !== undefined
    ) {
      return;
    }
    passwordMutation.mutate({ currentPassword, newPassword });
  }

  const sessions = sessionsQuery.data;
  const otherSessionCount = sessions
    ? sessions.filter((session) => session.id !== currentSessionId).length
    : 0;

  return (
    <Card size="default" className="border-border bg-surface shadow-none">
      <CardHeader className="gap-1">
        <h2 className="font-heading text-heading font-semibold leading-6 text-foreground">Security</h2>
        <p className="text-caption text-muted-text">Password and signed-in devices for this account.</p>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <section aria-labelledby="password-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h3
              id="password-heading"
              className="flex items-center gap-1.5 font-heading text-subheading font-semibold text-foreground"
            >
              <KeyRound className="size-3.5 text-muted-text" aria-hidden />
              Password
            </h3>
            <Tooltip>
              <TooltipTrigger
                type="button"
                aria-label={passwordVisible ? "Hide passwords" : "Show passwords"}
                aria-pressed={passwordVisible}
                onClick={() => setPasswordVisible(!passwordVisible)}
                className="grid size-7 place-items-center rounded-sm text-muted-text transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {passwordVisible ? <EyeOff className="size-3.5" aria-hidden /> : <Eye className="size-3.5" aria-hidden />}
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={6} align="end">
                {passwordVisible ? "Hide passwords" : "Show passwords"}
              </TooltipContent>
            </Tooltip>
          </div>
          <form onSubmit={handlePasswordSubmit} noValidate className="flex flex-col gap-3">
            {formError ? (
              <Alert variant="destructive" className="py-2">
                <AlertCircle aria-hidden />
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="current-password" className="text-caption text-muted-text">
                  Current password
                </Label>
                <Input
                  id="current-password"
                  name="current-password"
                  type={passwordType}
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => {
                    setCurrentPassword(event.target.value);
                    if (currentError !== undefined) {
                      setCurrentError(undefined);
                    }
                  }}
                  aria-invalid={currentError ? true : undefined}
                  aria-describedby={currentError ? "current-password-error" : undefined}
                  className="h-9 bg-background"
                />
                {currentError ? (
                  <p id="current-password-error" role="alert" className="text-caption text-destructive">
                    {currentError}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="new-password" className="text-caption text-muted-text">
                  New password
                </Label>
                <Input
                  id="new-password"
                  name="new-password"
                  type={passwordType}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => {
                    setNewPassword(event.target.value);
                    if (newError !== undefined) {
                      setNewError(undefined);
                    }
                  }}
                  aria-invalid={newError ? true : undefined}
                  aria-describedby={newError ? "new-password-error" : "new-password-hint"}
                  className="h-9 bg-background"
                />
                {newError ? (
                  <p id="new-password-error" role="alert" className="text-caption text-destructive">
                    {newError}
                  </p>
                ) : (
                  <p id="new-password-hint" className="text-caption text-muted-text">
                    At least {MIN_PASSWORD_LENGTH} characters.
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="confirm-password" className="text-caption text-muted-text">
                  Confirm new password
                </Label>
                <Input
                  id="confirm-password"
                  name="confirm-password"
                  type={passwordType}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    if (confirmError !== undefined) {
                      setConfirmError(undefined);
                    }
                  }}
                  aria-invalid={confirmError ? true : undefined}
                  aria-describedby={confirmError ? "confirm-password-error" : undefined}
                  className="h-9 bg-background"
                />
                {confirmError ? (
                  <p id="confirm-password-error" role="alert" className="text-caption text-destructive">
                    {confirmError}
                  </p>
                ) : null}
              </div>
            </div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-caption text-muted-text">Other sessions are signed out after a change.</p>
              <Button type="submit" variant="default" size="default" disabled={passwordMutation.isPending}>
                {passwordMutation.isPending ? (
                  <>
                    <Spinner variant="ring" size="sm" label="" delay={0} />
                    <span>Updating…</span>
                  </>
                ) : (
                  "Update password"
                )}
              </Button>
            </div>
          </form>
        </section>

        <Separator orientation="horizontal" />

        <section aria-labelledby="sessions-heading" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              id="sessions-heading"
              className="flex items-center gap-1.5 font-heading text-subheading font-semibold text-foreground"
            >
              <ShieldCheck className="size-3.5 text-muted-text" aria-hidden />
              Sessions
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={otherSessionCount === 0 ? true : revokeMutation.isPending}
              onClick={() => setPendingRevoke({ kind: "others" })}
            >
              <LogOut className="size-3.5" aria-hidden />
              Sign out other sessions
            </Button>
          </div>

          {sessionsQuery.isPending ? (
            <Skeleton animation="shimmer" label="Loading sessions" className="flex flex-col gap-2">
              {Array.from({ length: 2 }, (_, index) => (
                <SkeletonLine key={index} width="86%" className="text-body" />
              ))}
            </Skeleton>
          ) : null}

          {sessionsQuery.isError ? (
            <Alert variant="destructive">
              <AlertCircle aria-hidden />
              <AlertDescription>{sessionsQuery.error.message}</AlertDescription>
              <Button type="button" variant="outline" size="sm" onClick={() => void sessionsQuery.refetch()}>
                Retry
              </Button>
            </Alert>
          ) : null}

          {sessions ? (
            <ul className="flex flex-col divide-y divide-border rounded-sm border border-border">
              {sessions.map((session) => {
                const isCurrent = session.id === currentSessionId;
                const label = deviceLabel(session.userAgent);
                return (
                  <li key={session.id} className="flex flex-wrap items-center gap-3 px-3 py-2.5">
                    <SessionDevice session={session} />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex items-center gap-1.5 text-body text-foreground">
                        <span className="truncate">{label}</span>
                        {isCurrent ? (
                          <Badge variant="outline" className="border-up/40 bg-up/10 text-up">
                            This device
                          </Badge>
                        ) : null}
                      </span>
                      <span className="truncate text-caption text-muted-text" title={session.userAgent ? session.userAgent : undefined}>
                        {session.ipAddress ? `${session.ipAddress} · ` : ""}
                        Started {formatDate(session.createdAt)} · expires {formatDate(session.expiresAt)}
                      </span>
                    </div>
                    {isCurrent ? (
                      <span className="text-caption text-muted-text">Active now</span>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={revokeMutation.isPending}
                        onClick={() => setPendingRevoke({ kind: "session", token: session.token, label })}
                      >
                        Sign out
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : null}
        </section>
      </CardContent>

      {pendingRevoke ? (
        <AlertDialog
          open={true}
          onOpenChange={(open) => {
            if (!open) {
              setPendingRevoke(null);
            }
          }}
        >
          <AlertDialogContent size="default">
            <AlertDialogHeader>
              <AlertDialogTitle>
                {pendingRevoke.kind === "others" ? "Sign out other sessions?" : "Sign out this session?"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {pendingRevoke.kind === "others"
                  ? "Every session except this device will be signed out immediately."
                  : `${pendingRevoke.label} will be signed out immediately.`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel variant="outline" size="default" disabled={revokeMutation.isPending}>
                Cancel
              </AlertDialogCancel>
              <Button
                type="button"
                variant="default"
                size="default"
                disabled={revokeMutation.isPending}
                onClick={() => revokeMutation.mutate(pendingRevoke)}
              >
                {revokeMutation.isPending ? (
                  <>
                    <Spinner variant="ring" size="sm" label="" delay={0} />
                    <span>Signing out…</span>
                  </>
                ) : (
                  "Confirm sign out"
                )}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}
    </Card>
  );
}

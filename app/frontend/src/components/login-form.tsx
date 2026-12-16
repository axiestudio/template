import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/sonner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { authClient } from "@/lib/auth-client";

type SignInResult = Awaited<ReturnType<typeof authClient.signIn.email>>;

function friendlyAuthError(message: string): string {
  const normalized = message.toLowerCase();
  if (normalized.includes("origin")) {
    return "This page's address is not trusted by the API. Open http://localhost:5173 and check FRONTEND_ORIGIN in .env.";
  }
  if (
    normalized.includes("failed to fetch") ||
    normalized.includes("network") ||
    normalized.includes("load failed") ||
    normalized.includes("timeout") ||
    normalized.includes("unexpected token") ||
    normalized.includes("json")
  ) {
    return "Cannot reach the Corbi API on http://localhost:4000. Start the backend with npm run dev:backend and try again.";
  }
  if (normalized.includes("invalid email or password")) {
    return "Invalid email or password. Use the admin credentials configured in .env.";
  }
  return message;
}

function emailErrorFor(value: string): string | undefined {
  const normalized = value.trim().toLowerCase();
  if (normalized.length === 0) {
    return "Enter your email address.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    return "Enter a valid email address.";
  }
  return undefined;
}

function passwordErrorFor(value: string): string | undefined {
  if (value.length === 0) {
    return "Enter your password.";
  }
  return undefined;
}

async function signInWithTimeout(email: string, password: string): Promise<SignInResult> {
  let timeoutId: number | undefined = undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timeoutId = window.setTimeout(() => {
      reject(new Error("Request timeout"));
    }, 12000);
  });
  try {
    return await Promise.race([authClient.signIn.email({ email, password }), timeout]);
  } finally {
    if (timeoutId !== undefined) {
      window.clearTimeout(timeoutId);
    }
  }
}

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const passwordType = passwordVisible ? "text" : "password";
  const showCapsWarning = capsLockOn && passwordFocused && !passwordVisible;

  function handlePasswordKey(event: React.KeyboardEvent<HTMLInputElement>) {
    setCapsLockOn(event.getModifierState("CapsLock"));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    const nextEmailError = emailErrorFor(normalizedEmail);
    const nextPasswordError = passwordErrorFor(password);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    if (nextEmailError !== undefined || nextPasswordError !== undefined) {
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      const result = await signInWithTimeout(normalizedEmail, password);
      if (result.error) {
        const rawMessage = result.error.message;
        if (rawMessage === undefined || rawMessage.length === 0) {
          throw new Error("Sign-in failed without an error message.");
        }
        setFormError(friendlyAuthError(rawMessage));
        return;
      }
      if (!result.data) {
        throw new Error("Sign-in returned no session.");
      }
      queryClient.removeQueries({ queryKey: ["me"] });
      await navigate({ to: "/dashboard" });
      toast.success("Signed in.");
    } catch (error) {
      if (error instanceof Error) {
        setFormError(friendlyAuthError(error.message));
      } else {
        throw error;
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card size="default" className="w-full gap-0 rounded-lg border border-border-strong/70 bg-surface py-0 shadow-none">
      <CardHeader className="gap-1.5 border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-sm border border-border bg-background text-[var(--brand-link)]">
            <Lock className="size-4" aria-hidden />
          </span>
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-text">
            Workspace access
          </span>
        </div>
        <h1 className="font-heading text-title font-semibold tracking-tight text-foreground">Sign in to Corbi</h1>
        <p className="text-caption text-muted-text">Use your workspace credentials.</p>
      </CardHeader>
      <CardContent className="px-5 py-4">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {formError ? (
            <Alert variant="destructive" aria-live="assertive" className="rounded-sm py-2.5">
              <AlertCircle aria-hidden />
              <AlertTitle className="text-xs font-medium">Sign in failed</AlertTitle>
              <AlertDescription className="text-caption leading-4">{formError}</AlertDescription>
            </Alert>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email" className="text-caption text-muted-text">
              Email
            </Label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-text"
                aria-hidden
              />
              <Input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                autoFocus
                disabled={submitting}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (emailError !== undefined) {
                    setEmailError(undefined);
                  }
                }}
                onBlur={() => {
                  if (email.length > 0) {
                    setEmailError(emailErrorFor(email));
                  }
                }}
                aria-invalid={emailError ? true : undefined}
                aria-describedby={emailError ? "email-error" : undefined}
                className="h-10 rounded-sm bg-background pl-9! text-body"
                placeholder="name@company.com"
              />
            </div>
            {emailError ? (
              <p id="email-error" role="alert" className="flex items-center gap-1.5 text-caption text-destructive">
                <AlertCircle className="size-3.5 shrink-0" aria-hidden />
                {emailError}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password" className="text-caption text-muted-text">
              Password
            </Label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-text"
                aria-hidden
              />
              <Input
                id="password"
                name="password"
                type={passwordType}
                autoComplete="current-password"
                autoCapitalize="none"
                spellCheck={false}
                disabled={submitting}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (passwordError !== undefined) {
                    setPasswordError(undefined);
                  }
                }}
                onKeyDown={handlePasswordKey}
                onKeyUp={handlePasswordKey}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => {
                  setPasswordFocused(false);
                  setCapsLockOn(false);
                }}
                aria-invalid={passwordError ? true : undefined}
                aria-describedby={passwordError ? "password-error" : undefined}
                className="h-10 rounded-sm bg-background pl-9! pr-10! text-body"
                placeholder="Password"
              />
              <Tooltip>
                <TooltipTrigger
                  type="button"
                  aria-label={passwordVisible ? "Hide password" : "Show password"}
                  aria-pressed={passwordVisible}
                  disabled={submitting}
                  onClick={() => setPasswordVisible(!passwordVisible)}
                  className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-sm text-muted-text outline-none transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 lg:right-1.5 lg:size-7"
                >
                  {passwordVisible ? (
                    <EyeOff className="size-4" aria-hidden />
                  ) : (
                    <Eye className="size-4" aria-hidden />
                  )}
                </TooltipTrigger>
                <TooltipContent side="top" sideOffset={6} align="center" alignOffset={0}>
                  {passwordVisible ? "Hide password" : "Show password"}
                </TooltipContent>
              </Tooltip>
            </div>
            {passwordError ? (
              <p id="password-error" role="alert" className="flex items-center gap-1.5 text-caption text-destructive">
                <AlertCircle className="size-3.5 shrink-0" aria-hidden />
                {passwordError}
              </p>
            ) : null}
            {showCapsWarning ? (
              <p role="status" className="flex items-center gap-1.5 text-caption text-warning">
                <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
                Caps Lock is on
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            variant="default"
            size="lg"
            className="mt-1 h-10 w-full gap-2 rounded-sm"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Spinner variant="ring" size="sm" label="" delay={0} />
                <span>Signing in…</span>
              </>
            ) : (
              <>
                <span>Sign in</span>
                <ArrowRight className="size-4" aria-hidden />
              </>
            )}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center rounded-b-lg border-t border-border bg-transparent px-5 py-3">
        <p className="text-caption text-muted-text">
          Admin credentials are configured in <code className="font-mono text-[11px] text-foreground">.env</code>.
        </p>
      </CardFooter>
    </Card>
  );
}

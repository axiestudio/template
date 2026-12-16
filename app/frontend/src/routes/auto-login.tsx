import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { AlertCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { apiPost } from "@/lib/api";

export const Route = createFileRoute("/auto-login")({
  component: AutoLoginPage,
});

function AutoLoginPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (started.current) {
      return;
    }
    started.current = true;
    async function signIn() {
      try {
        await apiPost<unknown>("/api/dev/auto-login", {});
        queryClient.removeQueries({ queryKey: ["me"] });
        await navigate({ to: "/dashboard" });
      } catch (caught) {
        if (caught instanceof Error) {
          setError(caught.message);
          return;
        }
        throw caught;
      }
    }
    void signIn();
  }, [navigate, queryClient]);

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-background p-4">
        <div className="flex w-full max-w-[380px] flex-col items-center gap-3 text-center">
          <span className="grid size-10 place-items-center rounded-sm border border-border bg-surface text-destructive">
            <AlertCircle className="size-5" aria-hidden />
          </span>
          <h1 className="font-heading text-title font-semibold tracking-tight text-foreground">
            Auto-login unavailable
          </h1>
          <p className="text-body text-muted-text">{error}</p>
          <Link to="/login" className={buttonVariants({ variant: "default", size: "default" })}>
            Go to sign in
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background p-4">
      <div className="flex flex-col items-center gap-3">
        <img src="/brand/corbi-icon.svg" alt="" className="size-10" />
        <h1 className="font-heading text-title font-semibold tracking-tight text-foreground">Signing in to Corbi</h1>
        <Spinner variant="ring" size="md" label="Signing in" delay={0} />
      </div>
    </main>
  );
}

import { createFileRoute, redirect } from "@tanstack/react-router";
import { LoginForm } from "@/components/login-form";
import { MarketTickerStrip } from "@/components/market-ticker-strip";
import { meQueryOptions } from "@/lib/queries";

export const Route = createFileRoute("/login")({
  beforeLoad: async ({ context }) => {
    const session = await context.queryClient.ensureQueryData(meQueryOptions);
    if (session) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: LoginPage,
});

function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col bg-background">
      <div className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="flex w-full max-w-[400px] flex-col gap-4">
          <div className="flex flex-col items-center gap-2">
            <img src="/brand/corbi-logo-reversed.svg" alt="Corbi" className="h-10 w-auto" />
            <p className="text-caption text-muted-text">Trading workspace</p>
          </div>
          <LoginForm />
          <MarketTickerStrip variant="grid" />
        </div>
      </div>
    </main>
  );
}

import { useQuery } from "@tanstack/react-query";
import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { Spinner } from "@/components/ui/spinner";
import { meQueryOptions } from "@/lib/queries";

export const Route = createFileRoute("/_app")({
  beforeLoad: async ({ context }) => {
    const session = await context.queryClient.ensureQueryData(meQueryOptions);
    if (!session) {
      throw redirect({ to: "/login" });
    }
  },
  component: AppLayout,
});

function AppLayout() {
  const sessionQuery = useQuery(meQueryOptions);
  const session = sessionQuery.data;
  if (!session) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <Spinner variant="ring" size="md" label="Loading session" delay={0} />
      </div>
    );
  }
  return (
    <AppShell user={session.user} permissions={session.permissions}>
      <Outlet />
    </AppShell>
  );
}

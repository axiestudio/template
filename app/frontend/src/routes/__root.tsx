import type { QueryClient } from "@tanstack/react-query";
import { Link, Outlet, createRootRouteWithContext } from "@tanstack/react-router";
import { buttonVariants } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";

export type RouterContext = {
  queryClient: QueryClient;
};

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFoundPage,
});

function RootLayout() {
  return (
    <>
      <Outlet />
      <Toaster position="bottom-right" closeButton={true} />
    </>
  );
}

function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-background p-4 text-center">
      <div className="flex flex-col items-center gap-3">
        <h1 className="font-heading text-title font-semibold tracking-tight">Page not found</h1>
        <p className="text-body text-muted-text">The page you requested does not exist.</p>
        <Link to="/dashboard" className={buttonVariants({ variant: "default", size: "default" })}>
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}

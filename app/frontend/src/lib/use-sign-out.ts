import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "@/components/ui/sonner";
import { authClient } from "@/lib/auth-client";

export function useSignOut() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    try {
      const result = await authClient.signOut();
      if (result.error) {
        toast.error(result.error.message);
        return;
      }
      queryClient.clear();
      await navigate({ to: "/login" });
      toast.success("Signed out.");
    } finally {
      setPending(false);
    }
  }

  return { signOut, pending };
}

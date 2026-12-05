import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { authClient } from "@/lib/auth-client";

function useSignOut() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async () => {
      const { error } = await authClient.signOut();

      if (error) {
        throw new Error(error.message);
      }
    },
    onSuccess: () => {
      navigate({ to: "/auth/sign-in", replace: true });
    },
  });
}

export default useSignOut;
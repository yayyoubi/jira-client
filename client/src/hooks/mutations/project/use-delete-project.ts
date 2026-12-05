import { useMutation, useQueryClient } from "@tanstack/react-query";
import deleteProject from "#/fetchers/project/delete-project";

function useDeleteProject(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteProject({ id, workspaceId }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["projects", workspaceId],
      });
    },
  });
}

export default useDeleteProject;
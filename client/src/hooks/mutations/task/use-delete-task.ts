import { useMutation, useQueryClient } from "@tanstack/react-query";
import deleteTask from "#/fetchers/task/delete-task";
import useProjectStore from "@/store/project";
import type { ProjectWithTasks } from "@/types/project";
import { removeTaskFromProject } from "./remove-task-from-project";

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, workspaceId }: { taskId: string; workspaceId: string }) =>
      deleteTask(taskId, workspaceId),
    onSuccess: (deletedTask, variables) => {
      queryClient.setQueryData<{ data: ProjectWithTasks } | undefined>(
        ["tasks", variables.workspaceId, deletedTask.projectId],
        (cachedResponse) =>
          cachedResponse
            ? {
                ...cachedResponse,
                data: removeTaskFromProject(cachedResponse.data, deletedTask.id),
              }
            : cachedResponse,
      );
      queryClient.removeQueries({
        queryKey: ["task", deletedTask.id],
        exact: true,
      });
      void queryClient.invalidateQueries({
        queryKey: ["tasks", variables.workspaceId, deletedTask.projectId],
      });

      const { project, setProject } = useProjectStore.getState();
      if (project?.id === deletedTask.projectId) {
        setProject(removeTaskFromProject(project, deletedTask.id));
      }
    },
  });
}

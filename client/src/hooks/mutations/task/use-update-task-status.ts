import { useMutation, useQueryClient } from "@tanstack/react-query";
import updateTaskStatus from "#/fetchers/task/update-task-status";
import type Task from "@/types/task";


type updateTaskStatusProps = {
  task: Task,
  workspaceId: string
}
export function useUpdateTaskStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ task, workspaceId }: updateTaskStatusProps) => updateTaskStatus(task.id, task, workspaceId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["task", variables.task.id],
      });
      queryClient.invalidateQueries({
        queryKey: ["tasks", variables.task.projectId],
      });
      queryClient.invalidateQueries({
        queryKey: ["projects"],
      });
      queryClient.invalidateQueries({
        queryKey: ["activities", variables.task.id],
      });
      queryClient.invalidateQueries({
      });
    },
  });
}

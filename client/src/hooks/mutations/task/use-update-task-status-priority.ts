import { useMutation, useQueryClient } from "@tanstack/react-query";
import updateTaskPriority from "#/fetchers/task/update-task-priority";
import type Task from "@/types/task";
type updateTaskPriorityProps = {
  task : Task,
  workspaceId : string
}
export function useUpdateTaskPriority() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({task , workspaceId} : updateTaskPriorityProps) => updateTaskPriority(task.id, task, workspaceId),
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
    },
  });
}

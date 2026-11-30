import { useMutation, useQueryClient } from "@tanstack/react-query";
import updateTaskAssignee from "#/fetchers/task/update-task-assignee";
import type Task from "#/types/task";
type updateTaskAssigneeProps = {
  task : Task,
  workspaceId : string
}
export function useUpdateTaskAssignee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn:  ({task, workspaceId} : updateTaskAssigneeProps) => updateTaskAssignee(task.id, task, workspaceId),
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

import { client } from "@/lib/hono-client";

import type Task from "@/types/task";

type UpdateTaskAssigneePayload = Pick<Task, "userId">;

async function updateTaskAssignee(
  taskId: string,
  task: UpdateTaskAssigneePayload,
  workspaceId: string
) {
  const response = await client.task.assignee[":id"].$put({
    param: { id: taskId },
    query : {workspaceId},
    json: {
      userId: task.userId || "",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to update task assignee");
  }

  const data = await response.json();

  return data;
}

export default updateTaskAssignee;

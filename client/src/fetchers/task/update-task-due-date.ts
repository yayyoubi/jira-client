import { client } from "#/lib/hono-client";

import type Task from "#/types/task";

async function updateTaskDueDate(taskId: string, task: Task, workspaceId : string) {
  const response = await client.task["due-date"][":id"].$put({
    param: { id: taskId },
    query : {workspaceId},
    json: {
      dueDate: task.dueDate || "",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to update the task due date");
  }

  const data = await response.json();

  return data;
}

export default updateTaskDueDate;

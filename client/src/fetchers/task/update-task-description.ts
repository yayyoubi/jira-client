import { client } from "@/lib/hono-client";
import type Task from "@/types/task";

async function updateTaskDescription(taskId: string, task: Task, workspaceId : string) {
  const response = await client.task.description[":id"].$put({
    param: { id: taskId },
    query : {workspaceId},
    json: {
      description: task.description || "",
    },
  });

  if (!response.ok) {
    throw new Error("Error while updating the description of the task")
  }

  const data = await response.json();

  return data;
}

export default updateTaskDescription;

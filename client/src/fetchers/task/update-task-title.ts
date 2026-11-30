import { client } from "@/lib/hono-client";
import type Task from "@/types/task";

async function updateTaskTitle(taskId: string, task: Task, workspaceId : string) {
  const response = await client.task.title[":id"].$put({
    param: { id: taskId },
    query : {workspaceId},
    json: {
      title: task.title || "",
    },
  });

  if (!response.ok) {
    throw new Error("Error while updating the title of the task")
  }

  const data = await response.json();

  return data;
}

export default updateTaskTitle;

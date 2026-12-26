import { client } from "@/lib/hono-client";

async function deleteTask(taskId: string, workspaceId: string) {
  const response = await client.task[":id"].$delete({
    param: { id: taskId },
    json: { workspaceId },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error);
  }

  const data = await response.json();

  return data;
}

export default deleteTask;

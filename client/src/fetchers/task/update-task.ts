import { client } from "#/lib/hono-client";
import type { InferRequestType } from "hono/client";
import type Task from "@/types/task";

type UpdateTaskPriority = InferRequestType<
  (typeof client)["task"][":id"]["$put"]
>["json"]["priority"];

async function updateTask(taskId: string, task: Task, workspaceId: string) {
  const response = await client.task[":id"].$put({
    param: { id: taskId },
    json: {
      workspaceId,
      userId: task.userId || "",
      title: task.title,
      description: task.description || "",
      status: task.status,
      priority: (task.priority || "no-priority") as UpdateTaskPriority,
      startDate: task.startDate?.toString(),
      dueDate: task.dueDate?.toString(),
      position: task.position ?? 0,
      projectId: task.projectId,
    },
  });

  if (!response.ok) {
    throw new Error("Unable to update the task") 
  }

  const data = await response.json();

  return data;
}

export default updateTask;

import { client } from "@/lib/hono-client";
import type { InferRequestType } from "hono/client";

export type CreateTaskRequest = InferRequestType<
  (typeof client)["task"][":projectId"]["$post"]
>["json"] &
  InferRequestType<(typeof client)["task"][":projectId"]["$post"]>["param"];

async function createTask({ projectId, ...body }: CreateTaskRequest) {
  if (!projectId) {
    throw new Error("No project selected for task creation");
  }

  const response = await client.task[":projectId"].$post({
    json: {
      ...body,
    },
    param: { projectId },
  });

  if (!response.ok) {
    throw new Error("Failed to create Task");
  }

  const data = await response.json();

  return data;
}

export default createTask;

import { client } from "@/lib/hono-client";
import type { InferRequestType } from "hono/client";


export type GetActivitesByTaskIdRequest = InferRequestType<
  (typeof client)["activity"][":taskId"]["$get"]
>["param"];

async function getActivitesByTaskId(taskId : string, workspaceId : string) {
  const response = await client.activity[":taskId"].$get({
    param: { taskId },
    query : {workspaceId}
  });

  if (!response.ok) {
    throw new Error("Error while loading the activities")
  }

  return response.json();
}

export default getActivitesByTaskId;

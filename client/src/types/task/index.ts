import type { client } from "#/lib/hono-client";
import type { InferResponseType } from "hono/client";

type TasksApiResponse = InferResponseType<
  (typeof client)["task"]["tasks"][":projectId"]["$get"],
  200
>;

type Task = TasksApiResponse["data"]["columns"][number]["tasks"][number];

export type { Task as default };

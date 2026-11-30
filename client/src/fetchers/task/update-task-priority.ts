import { client } from "@/lib/hono-client";
import type { InferRequestType } from "hono/client";

import type Task from "@/types/task";

type UpdateTaskPriorityValue = InferRequestType<
    (typeof client)["task"]["priority"][":id"]["$put"]
>["json"]["priority"];

async function updateTaskPriority(taskId: string, task: Task, workspaceId : string) {
    const response = await client.task.priority[":id"].$put({
        param: { id: taskId },
        query: { workspaceId },
        json: {
            priority: (task.priority || "") as UpdateTaskPriorityValue,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to update the priority of the task")
    }

    const data = await response.json();

    return data;
}

export default updateTaskPriority;

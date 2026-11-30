import { client } from "#/lib/hono-client";

async function getTask(taskId: string, workspaceId: string) {
    const response = await client.task[":id"].$get({
        param: { id: taskId },
        query: { workspaceId },
    });
    if (!response.ok) {
        throw new Error("Failed to get the task")
    }
    const data = await response.json()
    return data
}

export default getTask
import { client } from "#/lib/hono-client"



async function getTasks(projectId: string, workspaceId: string) {
    const response = await client.task.tasks[":projectId"].$get({ query: { workspaceId }, param: { projectId } })
    if (!response.ok) {
        throw new Error(`Failed to get tasks (${response.status})`)
    }
    return response.json()
}

export default getTasks

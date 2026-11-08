import { client } from "#/lib/hono-client"

async function getProjects(workspaceId: string) {
    if (!workspaceId) return
    const response = await client.project.$get({query: {workspaceId}})
    if (!response.ok) {
        throw new Error("Failed to get projects")
    }
    return response.json()
}

export default getProjects
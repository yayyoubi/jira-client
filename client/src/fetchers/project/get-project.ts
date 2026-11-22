import { client } from "#/lib/hono-client"


export type GetProjectRequest = {
    id : string,
    workspaceId : string
}
async function getProject({id , workspaceId} : GetProjectRequest) {
    if (!workspaceId) return
    const response = await client.project[":id"].$get({query: {workspaceId}, param : {id}})
    if (!response.ok) {
        throw new Error("Failed to get projects")
    }
    return response.json()
}

export default getProject
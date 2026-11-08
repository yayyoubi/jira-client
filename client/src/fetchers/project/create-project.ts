import { client } from "#/lib/hono-client"
type CreateProjectRequest = {
    name: string,
    slug: string,
    workspaceId: string,
    icon: string
}
async function createProject({
    name,
    slug,
    workspaceId,
    icon
}: CreateProjectRequest) {
    const response = await client.project.$post({
        json: { name, slug, icon, workspaceId }
    })
    if (!response.ok) {
        throw new Error("Failed to create project")
    }
    return response.json()
}

export default createProject
import { authClient } from "#/lib/auth-client"
type GetActiveWorkspaceUserRequest = {
    workspaceId: string
}
async function getActiveWorkspaceUsers({
    workspaceId
}: GetActiveWorkspaceUserRequest) {
    const { data, error } = await authClient.organization.listMembers({
        query: {
            organizationId: workspaceId
        }
    })
    if (error) {
        throw new Error(error.message || "Failed to fetch workspaces")
    }

    return data
}

export default getActiveWorkspaceUsers
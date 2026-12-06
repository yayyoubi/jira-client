import { client } from "#/lib/hono-client";

export async function getInvitationDetails(invitationId: string, workspaceId : string) : Promise<any> {
    const response = await client.invitation[":id"].$get({query: {workspaceId}, param : { id : invitationId}})
    if (!response.ok) {
        throw  new Error("Failed to get Pending invitations")
    }

    return response.json()
}
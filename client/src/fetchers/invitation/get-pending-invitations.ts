import { client } from "#/lib/hono-client";
import type { WorkspaceUserInvitation } from "#/types/workspace";

export async function getPendingInvitations() : Promise<WorkspaceUserInvitation[]> {
    const response = await client.invitation.pending.$get()
    if (!response.ok) {
        throw  new Error("Failed to get Pending invitations")
    }

    return response.json()
}
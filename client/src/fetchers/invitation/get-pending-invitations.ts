import { client } from "#/lib/hono-client";

export async function getPendingInvitations() : Promise<any> {
    const response = await client.invitation.pending.$get()
    if (!response.ok) {
        throw  new Error("Failed to get Pending invitations")
    }

    return response.json()
}
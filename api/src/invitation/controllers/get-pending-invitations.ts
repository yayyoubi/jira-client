import { db } from "../../database"

export default async function getUserPendingInvitations(userEmail: string) {
    const now = new Date()
    const invitations = await db.query.invitation.findMany({
        where: {
            email: userEmail.toLowerCase(),
            status: "pending",
            expiresAt: { gt: now }
        },
        with: {
            organization: {
                columns: {
                    id: true,
                    name: true
                }
            },
            user: {
                columns: {
                    name: true
                }
            },

        },
        orderBy: {
            createdAt: "asc",
        },
    })

    return invitations.map((inv) => ({
        id: inv.id,
        email: inv.email,
        organizationId: inv.organizationId,
        organizationName: inv.organization.name,
        inviterName: inv.user.name,
        expiresAt: inv.expiresAt,
        createdAt: inv.createdAt,
        status: inv.status,
    }))

}
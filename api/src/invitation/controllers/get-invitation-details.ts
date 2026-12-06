import { db } from "../../database";

type InvitationDetails = {
    id: string;
    email: string;
    workspaceName: string;
    inviterName: string;
    expiresAt: Date;
    status: string;
    expired: boolean;
};

type InvitationDetailsResult = {
    valid: boolean;
    invitation?: InvitationDetails;
    error?: string;
};

export async function getInvitationDetails(
    invitationId: string,
): Promise<InvitationDetailsResult> {
    const row = await db.query.invitation.findFirst({
        where: {
            id: invitationId,
        },
        columns: {
            id: true,
            email: true,
            expiresAt: true,
            status: true,
        },
        with: {
            organization: {
                columns: {
                    name: true,
                },
            },
            user: {
                columns: {
                    name: true,
                },
            },
        },
    });

    if (!row) {
        return {
            valid: false,
            error: "Invitation not found",
        };
    }

    const expired = row.expiresAt < new Date();

    if (row.status === "accepted") {
        return {
            valid: false,
            error: "This invitation has already been accepted",
        };
    }

    if (row.status === "canceled") {
        return {
            valid: false,
            error: "This invitation has been canceled",
        };
    }

    const baseInvitation: InvitationDetails = {
        id: row.id,
        email: row.email,
        workspaceName: row.organization.name,
        inviterName: row.user.name,
        expiresAt: row.expiresAt,
        status: row.status,
        expired,
    };

    if (expired) {
        return {
            valid: false,
            invitation: baseInvitation,
            error: "This invitation has expired",
        };
    }

    return {
        valid: true,
        invitation: baseInvitation,
    };
}
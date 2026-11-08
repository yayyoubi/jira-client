import { HTTPException } from "hono/http-exception";
import { db } from "../database";

export async function validateWorkspaceAccess(
    userId: string,
    workspaceId: string
): Promise<void> {
    const membership = await db.query.member.findFirst({
        where: {
            userId,
            organizationId: workspaceId
        },
        columns: {
            id: true
        }
    })

    if (!membership) {
        throw new HTTPException(403, {
            message: "You don't have access to this workspace"
        })
    }
}
import { createMiddleware } from "hono/factory";
import type { BaseVariables } from "../types";
import { HTTPException } from "hono/http-exception";
import { validateWorkspaceAccess } from "./validate-workspace-access";

type Variables = BaseVariables & {
    workspaceId: string
}

type WorkspaceIdSource = "query" | "body"
export const workspaceAccessMiddleware = (
    source: WorkspaceIdSource = "query"
) => createMiddleware<{
    Variables: Variables
}>(async (c, next) => {
    const userId = c.get("userId")
    const workspaceId = source === "query" ? c.req.query("workspaceId") : (await c.req.json<{ workspaceId?: string }>()).workspaceId

    if (!userId) {
        throw new HTTPException(401, {
            message: 'Unauthorized'
        })
    }

    if (!workspaceId) {
        throw new HTTPException(400, {
            message: 'Workspace Id is required'
        })
    }

    await validateWorkspaceAccess(userId, workspaceId)
    c.set("workspaceId", workspaceId)
    await next()

})
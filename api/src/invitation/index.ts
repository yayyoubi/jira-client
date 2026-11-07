import { Hono } from "hono";
import type { BaseVariables } from "../types";
import getUserPendingInvitations from "./controllers/get-pending-invitations";

export const invitationRoutes = new Hono<{
    Variables: BaseVariables
}>()
    .get(
        "/pending",
        async (c) => {
            const user = c.get("user")

            const invitations = await getUserPendingInvitations(
                c.get("userEmail")
            )
            return c.json(invitations, 200)
        }
    )
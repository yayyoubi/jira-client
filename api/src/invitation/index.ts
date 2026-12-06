import { Hono } from "hono";
import type { BaseVariables } from "../types";
import getUserPendingInvitations from "./controllers/get-pending-invitations";
import { invitationParam, invitationQuery } from "./schema";
import { zValidator } from "@hono/zod-validator";
import { getInvitationDetails } from "./controllers/get-invitation-details";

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
    .get(
        "/:id",
        zValidator("param", invitationParam),
        zValidator("query", invitationQuery),
        async (c) => {
            const id = c.req.valid("param").id
            const invitationDetails = await getInvitationDetails(id)

            return c.json(invitationDetails, 200)
        }
    )
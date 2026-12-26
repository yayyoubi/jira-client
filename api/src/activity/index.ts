import { Hono } from "hono"
import { workspaceAccessMiddleware } from "../utils/workspace-access-middleware"
import { zValidator } from "@hono/zod-validator"
import { createCommentBody, deleteCommentBody, taskIdParam, updateCommentBody, workspaceIdSchema } from "./schema"
import getActivitiesFromTaskId from "./controllers/get-activities"
import updateComment from "./controllers/update-comment"
import createComment from "./controllers/create-comment"
import deleteComment from "./controllers/delete-comment"
import { requireWorkspacePermission } from "../utils/require-workspace-permission"

export const activityRoutes = new Hono()
    .get(
        "/:taskId",
        zValidator("param", taskIdParam),
        zValidator("query", workspaceIdSchema),
        workspaceAccessMiddleware("query"),
        async (c) => {
            const taskId = c.req.valid("param").taskId
            const activities = await getActivitiesFromTaskId(taskId)

            return c.json(activities, 200)
        }
    )

    .post(
        "/comment",
        zValidator("json", createCommentBody),
        zValidator("query", workspaceIdSchema),
        workspaceAccessMiddleware("query"),
        requireWorkspacePermission({ task: ["update"] }),
        async (c) => {
            const { taskId, comment } = c.req.valid("json");
            const userId = c.get("userId")
            const createdComment = await createComment(taskId, userId, comment)
            return c.json(createdComment, 200);
        }

    )

    .put(
        "/comment",
        zValidator("json", updateCommentBody),
        zValidator("query", workspaceIdSchema),
        workspaceAccessMiddleware("query"),
        requireWorkspacePermission({ task: ["update"] }),
        async (c) => {
            const { activityId, comment } = c.req.valid("json");
            const userId = c.get("userId")
            const updatedComment = await updateComment(userId, activityId, comment)
            return c.json(updatedComment, 200);
        }

    )
    .delete(
        "/comment",
        zValidator("json", deleteCommentBody),
        zValidator("query", workspaceIdSchema),
        workspaceAccessMiddleware("query"),
        async (c) => {
            const userId = c.get("userId")
            const activityId = c.req.valid("json").activityId
            const deletedComment = await deleteComment(userId, activityId)
            return c.json(deletedComment, 200);
        }

    )
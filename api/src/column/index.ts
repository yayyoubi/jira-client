import { Hono } from "hono";
import { workspaceAccessMiddleware } from "../utils/workspace-access-middleware";
import { zValidator } from "@hono/zod-validator";
import { projectIdParam, workspaceIdParam } from "./schema";
import getColumns from "./controllers/get-columns";
export const columnRoutes = new Hono()
    .get(
        "/:projectId",
        zValidator("param", projectIdParam),
        zValidator("query", workspaceIdParam),
        workspaceAccessMiddleware("query"),
        async (c) => {
            const projectId = c.req.valid("param").projectId
            const columns = await getColumns(projectId)
            return c.json(columns, 200)
        }
    )
import { Hono } from "hono";
import { workspaceAccessMiddleware } from "../utils/workspace-access-middleware";
import getProjects from "./controllers/get-projects";
import { zValidator } from "@hono/zod-validator";
import { createProjectBody, projectParams, projectQuery } from "./schema";
import createProject from "./controllers/create-project";
import getProject from "./controllers/get-project";
export const projectRoutes = new Hono()
    .get(
        "/",
        workspaceAccessMiddleware("query"),
        async (c) => {
            const workspaceId = c.get("workspaceId")
            const includeArchived = c.req.query("includeArchived") === "true"
            const projects = await getProjects(
                workspaceId,
                includeArchived
            )
            return c.json(projects, 200)
        }
    )
    .post(
        "/",
        zValidator("json", createProjectBody),
        workspaceAccessMiddleware("body"),
        async (c) => {
            const { name, icon, slug } = c.req.valid("json")
            const workspaceId = c.get("workspaceId")
            const project = await createProject(
                workspaceId,
                name,
                icon,
                slug
            )

            return c.json(project, 200)
        }

    )
    .get(
        "/:id",
        zValidator("param", projectParams),
        zValidator("query", projectQuery),
        workspaceAccessMiddleware("query"),
        async(c) => {
            const {id} = c.req.valid("param")
            const workspaceId = c.get("workspaceId")
            const projectData = await getProject(id, workspaceId)

            return c.json(projectData, 200)
        }
    )

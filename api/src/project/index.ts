import { Hono } from "hono";
import { workspaceAccessMiddleware } from "../utils/workspace-access-middleware";
import getProjects from "./controllers/get-projects";
import { zValidator } from "@hono/zod-validator";
import { createProjectBody, projectParams, projectQuery, reorderProjectsBody } from "./schema";
import createProject from "./controllers/create-project";
import getProject from "./controllers/get-project";
import deleteProject from "./controllers/delete-project";
import reorderProjects from "./controllers/reorder-projects";
import { requireWorkspacePermission } from "../utils/require-workspace-permission";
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
        requireWorkspacePermission({ project: ["create"] }),
        async (c) => {
            const { name, icon, slug } = c.req.valid("json")
            const workspaceId = c.get("workspaceId")
            const project = await createProject(
                workspaceId,
                name,
                slug,
                icon
            )

            return c.json(project, 200)
        }

    )
    .get(
        "/:id",
        zValidator("param", projectParams),
        zValidator("query", projectQuery),
        workspaceAccessMiddleware("query"),
        async (c) => {
            const { id } = c.req.valid("param")
            const workspaceId = c.get("workspaceId")
            const projectData = await getProject(id, workspaceId)

            return c.json(projectData, 200)
        }
    )

    .put(
        "/reorder",
        zValidator("query", projectQuery),
        zValidator("json", reorderProjectsBody),
        workspaceAccessMiddleware("query"),
        async (c) => {
            const workspaceId = c.get("workspaceId");
            const { projects } = c.req.valid("json");
            const reordered = await reorderProjects(workspaceId, projects);

            return c.json(reordered, 200)
        }
    )
    .delete(
        "/:id",
        zValidator("param", projectParams),
        zValidator("query", projectQuery),
        workspaceAccessMiddleware("query"),
        async (c) => {
            const { id } = c.req.valid("param")
            const workspaceId = c.get("workspaceId")
            const projectData = await deleteProject(id, workspaceId)

            return c.json(projectData, 200)
        }
    )

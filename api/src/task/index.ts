import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { workspaceAccessMiddleware } from "../utils/workspace-access-middleware";
import { createTaskBody, listTasksQuery, projectIdParam, taskParam, updateTaskBody } from "./schema";
import getTasks from "./controllers/get-tasks";
import createTask from "./controllers/create-task";
import { validateAndParseDate, validateDateRange } from "../utils/validate-dates";
import updateTask from "./controllers/update-task";
import deleteTask from "./controllers/delete-task";

export const taskRoutes = new Hono()
    .get(
        "/tasks/:projectId",
        zValidator("param", projectIdParam),
        zValidator("query", listTasksQuery),
        workspaceAccessMiddleware("query"),
        async (c) => {
            const { projectId } = c.req.valid("param")
            const { workspaceId } = c.req.valid("query")
            const tasks = await getTasks(projectId, workspaceId)
            return c.json(tasks, 200)

        }
    )
    .post(
        "/:projectId",
        zValidator("json", createTaskBody),
        zValidator("param", projectIdParam),
        workspaceAccessMiddleware("body"),
        async (c) => {
            const { projectId } = c.req.valid("param");
            const body = c.req.valid("json");
            const task = await createTask({
                projectId,
                workspaceId: body.workspaceId,
                title: body.title,
                description: body.description,
                startDate: body.startDate ? new Date(body.startDate) : undefined,
                dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
                priority: body.priority,
                status: body.status,
                userId: body.userId,
            });

            return c.json(task, 201);
        }

    )

    .put(
        "/:id",
        zValidator("json", updateTaskBody),
        zValidator("param", taskParam),
        workspaceAccessMiddleware("body"),
        async (c) => {
            const { id } = c.req.valid("param");
            const {
                title,
                description,
                startDate,
                dueDate,
                priority,
                status,
                projectId,
                position,
                userId,
            } = c.req.valid("json");
            const currentUserId = c.get("userId");

            const parsedStartDate =
                startDate !== undefined
                    ? validateAndParseDate(startDate, "startDate")
                    : undefined;
            const parsedDueDate =
                dueDate !== undefined
                    ? validateAndParseDate(dueDate, "dueDate")
                    : undefined;

            validateDateRange(parsedStartDate, parsedDueDate);

            const task = await updateTask(
                id,
                title,
                status,
                parsedStartDate,
                parsedDueDate,
                projectId,
                description,
                priority,
                position,
                userId,
                currentUserId,
            );
            return c.json(task, 200);

        }

    )

    .delete(
        "/:id",
        zValidator("param", taskParam),
        workspaceAccessMiddleware("body"),
        async (c) => {
            const { id } = c.req.valid("param");
            const currentUserId = c.get("userId");
            const task = await deleteTask(id, currentUserId);
            return c.json(task, 200);
        }

    )
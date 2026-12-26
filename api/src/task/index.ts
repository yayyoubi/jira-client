import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { workspaceAccessMiddleware } from "../utils/workspace-access-middleware";
import { createTaskBody, workspaceIdSchema, projectIdParam, taskParam, updateAssigneeBody, updateDueDateBody, updatePriorityBody, updateStatusBody, updateTaskBody, updateTitleBody, updateDescriptionBody } from "./schema";
import getTasks from "./controllers/get-tasks";
import createTask from "./controllers/create-task";
import { validateAndParseDate, validateDateRange } from "../utils/validate-dates";
import updateTask from "./controllers/update-task";
import deleteTask from "./controllers/delete-task";
import getTask from "./controllers/get-task";
import updateTaskDueDate from "./controllers/update-task-due-date";
import updateTaskPriority from "./controllers/update-task-priority";
import updateTaskStatus from "./controllers/update-task-status";
import updateTaskAssignee from "./controllers/update-task-assignee";
import updateTaskTitle from "./controllers/update-task-title";
import updateTaskDescription from "./controllers/update-task-description";
import { requireWorkspacePermission } from "../utils/require-workspace-permission";

export const taskRoutes = new Hono()
    .get(
        "/tasks/:projectId",
        zValidator("param", projectIdParam),
        zValidator("query", workspaceIdSchema),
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
        requireWorkspacePermission({ task: ["create"] }),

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
        requireWorkspacePermission({ task: ["update"] }),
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
            );
            return c.json(task, 200);

        }
    )
    .put(
        "/due-date/:id",
        zValidator("json", updateDueDateBody),
        zValidator("query", workspaceIdSchema),
        zValidator("param", taskParam),
        workspaceAccessMiddleware("query"),
        requireWorkspacePermission({ task: ["update"] }),
        async (c) => {
            const { id } = c.req.valid("param");
            const { dueDate = null } = c.req.valid("json");
            const task = await updateTaskDueDate({
                id,
                dueDate: dueDate ? validateAndParseDate(dueDate, "dueDate") : null,
            });
            return c.json(task, 200);

        }

    )

    .put(
        "/description/:id",
        zValidator("json", updateDescriptionBody),
        zValidator("query", workspaceIdSchema),
        zValidator("param", taskParam),
        workspaceAccessMiddleware("query"),
        requireWorkspacePermission({ task: ["update"] }),
        async (c) => {
            const { id } = c.req.valid("param");
            const { description } = c.req.valid("json");
            const task = await updateTaskDescription({
                id,
                description,
            });
            return c.json(task, 200);

        }

    )
    .put(
        "/assignee/:id",
        zValidator("json", updateAssigneeBody),
        zValidator("query", workspaceIdSchema),
        zValidator("param", taskParam),
        workspaceAccessMiddleware("query"),
        requireWorkspacePermission({ task: ["assign"] }),

        async (c) => {
            const { id } = c.req.valid("param");
            const { userId } = c.req.valid("json");

            const task = await updateTaskAssignee({ id, userId });
            return c.json(task, 200);
        }
    )
    .put(
        "/priority/:id",
        zValidator("json", updatePriorityBody),
        zValidator("param", taskParam),
        zValidator("query", workspaceIdSchema),
        workspaceAccessMiddleware("query"),
        requireWorkspacePermission({ task: ["update"] }),
        async (c) => {
            const { id } = c.req.valid("param");
            const { priority } = c.req.valid("json");
            const task = await updateTaskPriority({ id, priority });
            return c.json(task, 200);
        }

    )

    .put(
        "/status/:id",
        zValidator("json", updateStatusBody),
        zValidator("query", workspaceIdSchema),
        zValidator("param", taskParam),
        workspaceAccessMiddleware("query"),
        requireWorkspacePermission({ task: ["update"] }),
        async (c) => {
            const { id } = c.req.valid("param");
            const { status } = c.req.valid("json");
            const task = await updateTaskStatus({ id, status });
            return c.json(task, 200);
        }

    )
    .put(
        "/title/:id",
        zValidator("json", updateTitleBody),
        zValidator("query", workspaceIdSchema),
        zValidator("param", taskParam),
        workspaceAccessMiddleware("query"),
        requireWorkspacePermission({ task: ["update"] }),
        async (c) => {
            const { id } = c.req.valid("param");
            const { title } = c.req.valid("json");
            const currentUserId = c.get("userId");
            const task = await updateTaskTitle({ id, title, currentUserId });
            return c.json(task, 200);
        }

    )
    .get(
        "/:id",
        zValidator("param", taskParam),
        zValidator("query", workspaceIdSchema),
        workspaceAccessMiddleware("query"),
        async (c) => {
            const { id } = c.req.valid("param")
            const task = await getTask(id)
            return c.json(task, 200)

        }
    )
    .delete(
        "/:id",
        zValidator("json", workspaceIdSchema),
        zValidator("param", taskParam),
        workspaceAccessMiddleware("body"),
        requireWorkspacePermission({ task: ["delete"] }),
        async (c) => {
            const { id } = c.req.valid("param");
            const currentUserId = c.get("userId");
            const task = await deleteTask(id, currentUserId);
            return c.json(task, 200);
        }
    )

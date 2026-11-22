import z from "zod"

const VALID_PRIORITIES = [
  "no-priority",
  "low",
  "medium",
  "high",
  "urgent",
] as const;

const priority = z.enum(VALID_PRIORITIES);
export const projectIdParam = z.object({ projectId: z.string() });
export const listTasksQuery = z.object({ workspaceId: z.string().trim().min(1, "Workspace ID is required") });

export const createTaskBody = z.object({
    workspaceId: z.string().trim().min(1, "Workspace ID is required"),
    title: z.string().trim().min(1, "Task title is required"),
    description: z.string().optional(),
    startDate: z.string().datetime().optional(),
    dueDate: z.string().datetime().optional(),
    priority: z.string().default("no-priority"),
    status: z.string().default("to-do"),
    userId: z.string().optional(),
});

export const updateTaskBody = z.object({
    workspaceId: z.string().trim().min(1, "Workspace ID is required"),
    title: z.string(),
    description: z.string(),
    startDate: z.string().optional(),
    dueDate: z.string().optional(),
    priority,
    status: z.string(),
    projectId: z.string(),
    position: z.number(),
    userId: z.string().optional(),
});

export const taskParam = z.object({ id: z.string() });

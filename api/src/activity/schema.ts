import { z } from "zod"
export const taskIdParam = z.object({ taskId: z.string() });
export const updateCommentBody = z.object({
    activityId: z.string(),
    comment: z.string(),
});
export const createCommentBody = z.object({
    taskId: z.string(),
    comment: z.string(),
});

export const workspaceIdSchema = z.object({ workspaceId: z.string().trim().min(1, "Workspace ID is required") });
export const deleteCommentBody = z.object({ activityId: z.string() });

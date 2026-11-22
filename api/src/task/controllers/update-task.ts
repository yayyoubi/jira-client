import { HTTPException } from "hono/http-exception";
import { db } from "../../database";
import { task } from "../../database/schema";
import { eq } from "drizzle-orm";

async function updateTask(
    id: string,
    title: string,
    status: string,
    startDate: Date | undefined,
    dueDate: Date | undefined,
    projectId: string,
    description: string,
    priority: string,
    position: number,
    userId?: string,
) {
    const existingTask = await db.query.task.findFirst({
        where: {
            id: id,
        },
        columns: {
            id: true,
            description: true,
            status: true,
            projectId: true,
        },
    });
    if (!existingTask) {
        throw new HTTPException(404, {
            message: "Task not found",
        });
    }

    if (projectId !== existingTask.projectId) {
        throw new HTTPException(400, {
            message: "Use the task move endpoint to move tasks between projects",
        });
    }

    const column = await db.query.column.findFirst({
        where: {
            projectId,
            slug: status,
        },
        columns: {
            id: true,
        },
    });
    const normalizedUserId = userId?.trim() || undefined;

    const [updatedTask] = await db
        .update(task)
        .set({
            title,
            status,
            columnId: column?.id ?? null,
            startDate: startDate || null,
            dueDate: dueDate || null,
            projectId,
            description,
            priority,
            position,
            userId: normalizedUserId ?? null,
        })
        .where(eq(task.id, id))
        .returning();

    if (!updatedTask) {
        throw new HTTPException(500, {
            message: "Failed to update task",
        });
    }
    return updatedTask;
}

export default updateTask;

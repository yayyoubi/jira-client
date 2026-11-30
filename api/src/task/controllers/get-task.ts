import { HTTPException } from "hono/http-exception";
import { db } from "../../database";

async function getTask(taskId: string) {
    const task = await db.query.task.findFirst({
        where: {
            id: taskId,
        },
        columns: {
            id: true,
            title: true,
            number: true,
            description: true,
            status: true,
            priority: true,
            startDate: true,
            dueDate: true,
            position: true,
            createdAt: true,
            updatedAt: true,
            userId: true,
            projectId: true,
            columnId: true,
        },
        with: {
            assignee: true,
            column: true,
        },
    });

    if (!task) {
        throw new HTTPException(404, {
            message: "Task not found",
        });
    }

    return {
        ...task,
        assigneeId: task.assignee?.id ?? null,
        assigneeName: task.assignee?.name ?? null,
    };
}

export default getTask;
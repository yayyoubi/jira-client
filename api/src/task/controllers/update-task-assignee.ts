import { eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import { db } from "../../database";
import { task } from "../../database/schema";


async function updateTaskAssignee({
  id,
  userId
}: {
  id: string;
  userId: string | null
}) {
  const existingTask = await db.query.task.findFirst({
    where: { id },
  });

  if (!existingTask) {
    throw new HTTPException(404, {
      message: "Task not found",
    });
  }

  const nextAssigneeId = userId?.trim() || null;

  if (existingTask.userId === nextAssigneeId) {
    return existingTask;
  }

  const [updatedTask] = await db
    .update(task)
    .set({ userId: nextAssigneeId })
    .where(eq(task.id, id))
    .returning();

  if (!updatedTask) {
    throw new HTTPException(500, {
      message: "Failed to update task assignee",
    });
  }

  return updatedTask;
}

export default updateTaskAssignee;
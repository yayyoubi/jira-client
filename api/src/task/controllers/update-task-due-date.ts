import { eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import { db } from "../../database";
import { task } from "../../database/schema";

async function updateTaskDueDate({
  id,
  dueDate,
}: {
  id: string;
  dueDate: Date | null;
}) {
  const existingTask = await db.query.task.findFirst({
    where: {
      id: id,
    },
  });

  if (!existingTask) {
    throw new HTTPException(404, {
      message: "Task not found",
    });
  }

  const [updatedTask] = await db
    .update(task)
    .set({ dueDate })
    .where(eq(task.id, id))
    .returning();

  if (!updatedTask) {
    throw new HTTPException(500, {
      message: "Failed to update task due date",
    });
  }

  return updatedTask;
}

export default updateTaskDueDate;
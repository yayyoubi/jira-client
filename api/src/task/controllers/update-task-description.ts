import { eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import { db } from "../../database";
import { task } from "../../database/schema";

async function updateTaskDescription({
  id,
  description,
}: {
  id: string;
  description: string;
}) {
  const existingTask = await db.query.task.findFirst({
    where: { id },
  });

  if (!existingTask) {
    throw new HTTPException(404, {
      message: "Task not found",
    });
  }

  const [updatedTask] = await db
    .update(task)
    .set({ description })
    .where(eq(task.id, id))
    .returning();

  if (!updatedTask) {
    throw new HTTPException(500, {
      message: "Failed to update task description",
    });
  }

  return updatedTask;
}

export default updateTaskDescription;
import { eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import { db } from "../../database";
import { task } from "../../database/schema";
import type { Priority } from "../schema";

async function updateTaskPriority({
  id,
  priority,
}: {
  id: string;
  priority: Priority;
}) {
  const existingTask = await db.query.task.findFirst({
    where: {
      id,
    },
  });

  if (!existingTask) {
    throw new HTTPException(404, {
      message: "Task not found",
    });
  }

  const [updatedTask] = await db
    .update(task)
    .set({ priority })
    .where(eq(task.id, id))
    .returning();

  if (!updatedTask) {
    throw new HTTPException(500, {
      message: "Failed to update task priority",
    });
  }

  return updatedTask;
}

export default updateTaskPriority;
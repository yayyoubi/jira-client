import { eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import { db } from "../../database";
import { createId } from "@paralleldrive/cuid2";
import { activity, task } from "../../database/schema";

async function updateTaskTitle({
  id,
  title,
  currentUserId,
}: {
  id: string;
  title: string;
  currentUserId: string;
}) {
  const existingTask = await db.query.task.findFirst({
    where: { id },
  });

  if (!existingTask) {
    throw new HTTPException(404, {
      message: "Task not found",
    });
  }

  if (existingTask.title === title) return existingTask;

  const [[updatedTask]] = await db.batch([
    db
      .update(task)
      .set({ title })
      .where(eq(task.id, id))
      .returning(),

    db.insert(activity).values({
      id: createId(),
      taskId: id,
      type: "title_changed",
      userId: currentUserId,
      content: null,
      eventData: {
        oldTitle: existingTask.title,
        newTitle: title,
      },
    }),
  ]);

  if (!updatedTask) {
    throw new HTTPException(500, {
      message: "Failed to update task title",
    });
  }

  return updatedTask;
}

export default updateTaskTitle;
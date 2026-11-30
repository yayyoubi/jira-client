import { eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import { db } from "../../database";
import { task } from "../../database/schema";

async function updateTaskStatus({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const existingTask = await db.query.task.findFirst({
    where: { id },
  });

  if (!existingTask) {
    throw new HTTPException(404, {
      message: "Task not found",
    });
  }

  // TODO => validate the task status 

  const columnData = await db.query.column.findFirst({
    where: {
      projectId: existingTask.projectId,
      slug: status,
    },
  });

  const [updatedTask] = await db
    .update(task)
    .set({
      status,
      columnId: columnData?.id ?? null,
    })
    .where(eq(task.id, id))
    .returning();

  if (!updatedTask) {
    throw new HTTPException(500, {
      message: "Failed to update task status",
    });
  }

  return updatedTask;
}

export default updateTaskStatus;
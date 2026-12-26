import { eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import { db } from "../../database";
import { task } from "../../database/schema";

async function deleteTask(taskId: string, currentUserId: string) {
  console.log("delete the task")
  const taskData = await db.query.task.findFirst({
    where: {
      id: taskId,
    },
  });

  if (!taskData) {
    throw new HTTPException(404, {
      message: "Task not found",
    });
  }


  const [deletedTask] = await db
    .delete(task)
    .where(eq(task.id, taskId))
    .returning();

  if (!deletedTask) {
    throw new HTTPException(404, {
      message: "Task not found",
    });
  }
  return deletedTask;
}

export default deleteTask;
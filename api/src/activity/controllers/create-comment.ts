import { eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import { db } from "../../database";
import { createId } from "@paralleldrive/cuid2";
import {
  activity
} from "../../database/schema";

async function createComment(
  taskId: string,
  userId: string,
  content: string,
) {
  const [insertedActivity] = await db
    .insert(activity)
    .values({

      id: createId(),
      taskId,
      type: "comment",
      userId,
      content
    })
    .returning();

  if (!insertedActivity) {
    throw new HTTPException(500, {
      message: "Failed to create activity",
    });
  }

  return insertedActivity;
}

export default createComment;

import { and, eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import { db } from "../../database";
import { activity } from "../../database/schema";

async function deleteComment(userId: string, id: string) {
  const existing = await db.query.activity.findFirst({
    columns: {
      id: true,
      content: true,
      taskId: true,
    },
    where: {
      id,
      userId,
      type: "comment",
    },
  });

  if (!existing) {
    throw new HTTPException(404, {
      message: "Comment not found or you are not the author",
    });
  }

  const [deletedComment] = await db
    .delete(activity)
    .where(
      and(
        eq(activity.id, id),
        eq(activity.userId, userId),
        eq(activity.type, "comment"),
      ),
    )
    .returning();

  if (!deletedComment) {
    throw new HTTPException(404, {
      message: "Comment not found or you are not the author",
    });
  }

  return deletedComment;
}

export default deleteComment;
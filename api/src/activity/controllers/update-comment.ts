import { and, eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import { db } from "../../database";
import { activity } from "../../database/schema";

async function updateComment(userId: string, id: string, content: string) {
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

  const [updated] = await db
    .update(activity)
    .set({ content })
    .where(
      and(
        eq(activity.id, id),
        eq(activity.userId, userId),
        eq(activity.type, "comment"),
      ),
    )
    .returning();

  if (!updated) {
    throw new HTTPException(404, {
      message: "Comment not found or you are not the author",
    });
  }

  return updated;
}

export default updateComment;
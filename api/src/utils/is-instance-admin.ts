import { eq } from "drizzle-orm";
import type { Context } from "hono";
import {db} from "../database";
import { member, user } from "../database/schema";

export async function isInstanceAdmin(c: Context): Promise<boolean> {
  const userInfo = c.get("user") as { role?: string | null } | null | undefined;
  if (userInfo?.role) {
    return userInfo.role === "admin";
  }

  const userId = c.get("userId");
  if (!userId) return false;

  const [row] = await db
    .select({ role: member.role })
    .from(member)
    .where(eq(member.userId, userId))
    .limit(1);

  return row?.role === "admin";
}

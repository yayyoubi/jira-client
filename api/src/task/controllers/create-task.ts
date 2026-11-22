import { createId } from "@paralleldrive/cuid2";
import { and, eq, max } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";

import { db } from "../../database";
import { task } from "../../database/schema";

type CreateTaskInput = {
  projectId: string;
  workspaceId: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  userId?: string;
  startDate?: Date;
  dueDate?: Date;
};

async function createTask(input: CreateTaskInput) {
  const projectData = await db.query.project.findFirst({
    where: {
      id: input.projectId,
      organizationId: input.workspaceId,
    },
    columns: { id: true },
  });

  if (!projectData) {
    throw new HTTPException(404, { message: "Project not found" });
  }

  const [{ maxPosition } = { maxPosition: null }] = await db
    .select({ maxPosition: max(task.position) })
    .from(task)
    .where(
      and(
        eq(task.projectId, input.projectId),
        eq(task.status, input.status),
      ),
    );

  const [createdTask] = await db
    .insert(task)
    .values({
      id: createId(),
      projectId: input.projectId,
      title: input.title,
      description: input.description ?? "",
      status: input.status,
      priority: input.priority,
      userId: input.userId || null,
      startDate: input.startDate ?? null,
      dueDate: input.dueDate ?? null,
      position: (maxPosition ?? -1) + 1,
    })
    .returning();

  if (!createdTask) {
    throw new HTTPException(500, { message: "Failed to create task" });
  }

  return createdTask;
}

export default createTask;

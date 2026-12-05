import { asc, eq } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import { db } from "../../database";
import { project } from "../../database/schema";

async function reorderProjects(
  workspaceId: string,
  projects: Array<{ id: string; position: number }>,
) {
  const ids = projects.map((project) => project.id);
  const uniqueIds = new Set(ids);

  if (uniqueIds.size !== ids.length) {
    throw new HTTPException(400, {
      message: "Duplicate project ids in reorder payload",
    });
  }

  const existing = await db
    .select({
      id: project.id,
      position: project.position,
    })
    .from(project)
    .where(eq(project.organizationId, workspaceId))
    .orderBy(
      asc(project.position),
      asc(project.createdAt),
      asc(project.id),
    );

  const ownedIds = new Set(existing.map((project) => project.id));

  const foreignId = ids.find((id) => !ownedIds.has(id));

  if (foreignId) {
    throw new HTTPException(400, {
      message: `Project ${foreignId} does not belong to this workspace`,
    });
  }

  const requestedOrder = [...projects]
    .sort((a, b) => a.position - b.position)
    .map((project) => project.id);

  const requestedIds = new Set(requestedOrder);
  const requested = requestedOrder[Symbol.iterator]();

  const finalOrder = existing.map((project) =>
    requestedIds.has(project.id)
      ? (requested.next().value ?? project.id)
      : project.id,
  );

  const currentPositions = new Map(
    existing.map((project) => [project.id, project.position]),
  );

  const updates = finalOrder.flatMap((id, position) => {
    if (currentPositions.get(id) === position) {
      return [];
    }

    return [
      db
        .update(project)
        .set({ position })
        .where(eq(project.id, id)),
    ];
  });

  const [firstUpdate, ...remainingUpdates] = updates;

  if (firstUpdate) {
    await db.batch([firstUpdate, ...remainingUpdates]);
  }

  return db.query.project.findMany({
    where: {
      organizationId: workspaceId,
    },
    orderBy: {
      position: "asc",
      createdAt: "asc",
      id: "asc",
    },
  });
}

export default reorderProjects;
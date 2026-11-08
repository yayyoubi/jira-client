import { eq, max } from "drizzle-orm";
import { db } from "../../database";
import { column, project } from "../../database/schema";
import { createId } from "@paralleldrive/cuid2";


export const DEFAULT_PROJECT_COLUMNS = [
    { name: "To Do", slug: "to-do", position: 0, isFinal: false },
    { name: "In Progress", slug: "in-progress", position: 1, isFinal: false },
    { name: "In Review", slug: "in-review", position: 2, isFinal: false },
    { name: "Done", slug: "done", position: 3, isFinal: true },
] as const;

async function createProject(
    organizationId: string,
    name: string,
    slug: string,
    icon: string
) {
    const [{ maxPosition } = { maxPosition: null }] = await db.select({ maxPosition: max(project.position) }).
        from(project).
        where(eq(project.organizationId, organizationId))

    const [createdProject] = await db
        .insert(project)
        .values({
            id: createId(),
            organizationId,
            name,
            icon,
            slug,
            position: maxPosition === null ? 0 : maxPosition + 1
        })
        .returning()

    if (!createdProject) {
        return undefined
    }
    await db.insert(column).values(
        DEFAULT_PROJECT_COLUMNS.map((col) => ({
            id: createId(),
            projectId: createdProject.id,
            ...col
        }))

    )
    return db.query.project.findFirst({
        where: { id: createdProject.id },
        with: { columns: true }
    })
}
export default createProject
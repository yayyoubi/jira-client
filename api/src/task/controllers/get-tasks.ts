import { HTTPException } from "hono/http-exception";
import { db } from "../../database";

async function getTasks(
    projectId: string,
    workspaceId: string
) {
    const projectData = await db.query.project.findFirst({
        where: {
            id: projectId,
            organizationId: workspaceId
        },
        with: {
            tasks: {
                with: {
                    assignee: true,
                    column: true
                }
            },

            columns: {
                with: {
                    tasks: {
                        with: {
                            assignee: true
                        }
                    }
                }
            }
        }
    })

    if (!projectData) {
        throw new HTTPException(404, {
            message: "Project Not found"
        })
    }

    const columns = projectData.columns.map((column) => ({
        id: column.slug,
        slug: column.slug,
        name: column.name,
        icon: column.icon,
        isFinal: column.isFinal,
        tasks: projectData.tasks.filter((task) => task.status === column.slug),
    }));

    const archivedTasks = projectData.tasks.filter(
        (task) => task.status === "archived",
    );

    const plannedTasks = projectData.tasks.filter(
        (task) => task.status === "planned",
    );
    return {
        data: {
            id: projectData.id,
            name: projectData.name,
            slug: projectData.slug,
            icon: projectData.icon,
            description: projectData.description,
            isPublic: false,
            workspaceId: projectData.organizationId,
            columns,
            archivedTasks,
            plannedTasks,
        },
    };
}

export default getTasks
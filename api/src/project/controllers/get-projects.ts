import { db } from "../../database";


type ProjectStatistics = {
    completionPercentage: number,
    totalTasks: number,
    dueDate: Date | null
}
function getProjectStatistics(
    tasks: Array<{ status: string, dueDate: Date | null }>
): ProjectStatistics {
    const totalTasks = tasks.length
    const completedTasks = tasks.filter(
        (task) => task.status === "done" || task.status === "archived"
    ).length
    const dueDates = tasks.
        map((task) => task.dueDate)
        .filter((dueDate): dueDate is Date => dueDate != null)
    return {
        totalTasks,
        completionPercentage:
            totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        dueDate:
            dueDates.length > 0 ? new Date(Math.min(...dueDates.map((dueDate) => dueDate.getTime()))) : null
    }


}

async function getProjects(organizationId: string, includeArchived = false) {
    const projects = await db.query.project.findMany({
        where: {
            organizationId,
            ...(includeArchived ? {} : { archivedAt: { isNull: true as const } })
        },
        orderBy: (project, { asc }) => [
            asc(project.position),
            asc(project.createdAt),
            asc(project.id)
        ],
        with: {
            tasks: true,
            columns: true
        }
    })

    return projects.map(({ tasks, columns, ...project }) => ({
        ...project,
        statistics: getProjectStatistics(tasks),
        archivedTasks: tasks.filter((task) => task.status === "archived"),
        plannedTasks: tasks.filter((task) => task.status !== "archived"),
        columns,

    }))
}

export default getProjects

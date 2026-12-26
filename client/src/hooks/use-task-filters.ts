import type { ProjectWithTasks } from "#/types/project";
import { useMemo, useState } from "react";

export const DUE_DATE_FILTER_VALUES = {
    dueNextWeek: "dueNextWeek",
    dueThisWeek: "dueThisWeek",
    noDueDate: "noDueDate",
} as const;

export type DueDateFilterValue =
    (typeof DUE_DATE_FILTER_VALUES)[keyof typeof DUE_DATE_FILTER_VALUES];


export type BoardFilters = {
    status: string[] | null;
    priority: string[] | null;
    assignee: string[] | null;
    dueDate: DueDateFilterValue | null;
};

const DEFAULT_FILTERS: BoardFilters = {
    status: null,
    priority: null,
    assignee: null,
    dueDate: null
}

export function useTaskFilters(project: ProjectWithTasks | null | undefined) {
    const [filters, setFilters] = useState(DEFAULT_FILTERS)

    const updateFilter = (
        key: keyof BoardFilters,
        value : BoardFilters[keyof BoardFilters]
    ) => setFilters((current) => ({...current, [key] : value}))

    const clearFilters = () => setFilters(DEFAULT_FILTERS)

    const hasActiveFilters = Object.values(filters).some(Boolean)

    const filteredProject = useMemo(() => {
        if (!project || !hasActiveFilters) return project

        const now = new Date()
        const startOfThisWeek = new Date(now)
        const day = startOfThisWeek.getDay()
        const daysFromMonday = day === 0 ? 6 : day - 1
        startOfThisWeek.setHours(0, 0, 0, 0)
        startOfThisWeek.setDate(startOfThisWeek.getDate() - daysFromMonday)

        const startOfNextWeek = new Date(startOfThisWeek)
        startOfNextWeek.setDate(startOfNextWeek.getDate() + 7)
        const startOfWeekAfterNext = new Date(startOfNextWeek)
        startOfWeekAfterNext.setDate(startOfWeekAfterNext.getDate() + 7)

        const matchesDueDate = (dueDate: string | Date | null | undefined) => {
            if (filters.dueDate === "noDueDate") return !dueDate
            if (!filters.dueDate) return true
            if (!dueDate) return false

            const date = new Date(dueDate)
            return filters.dueDate === "dueThisWeek"
                ? date >= startOfThisWeek && date < startOfNextWeek
                : date >= startOfNextWeek && date < startOfWeekAfterNext
        }

        return {
            ...project,
            columns: project.columns.map((column) => ({
                ...column,
                tasks: column.tasks.filter((task) => {
                    const matchesStatus = !filters.status?.length ||
                        filters.status.includes(task.status) ||
                        filters.status.includes(task.columnId ?? "")
                    const matchesPriority = !filters.priority?.length ||
                        filters.priority.includes(task.priority ?? "no-priority")
                    const matchesAssignee = !filters.assignee?.length ||
                        filters.assignee.includes(task.userId ?? "")

                    return matchesStatus && matchesPriority && matchesAssignee &&
                        matchesDueDate(task.dueDate)
                }),
            })),
        }
    }, [project, filters, hasActiveFilters])

    return {
        filters,
        updateFilter,
        clearFilters,
        hasActiveFilters,
        filteredProject,
    }
}

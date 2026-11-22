import type { ProjectWithTasks } from "#/types/project";
import { useState } from "react";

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

    return {
        filters,
        updateFilter,
        clearFilters,
        hasActiveFilters
    }
}
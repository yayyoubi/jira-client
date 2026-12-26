import { DUE_DATE_FILTER_VALUES, type BoardFilters, type DueDateFilterValue } from "#/hooks/use-task-filters"
import { cn } from "#/lib/cn";
import type { ProjectWithTasks } from "#/types/project"
import { Filter, X } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "../ui/menu";
import { getPriorityIcon } from "#/lib/priority";

type ActiveUsers = {
    members?: Array<{
        userId: string;
        user?: {
            image?: string | null;
            name?: string | null;
        } | null;
    }>;
};


function CheckSlot({ checked }: { checked: boolean }) {
    return (
        <span
            className={`inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] border ${checked
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input bg-background"
                }`}
        >
            {checked ? "✓" : null}
        </span>
    );
}

type BoardToolbarProps = {
    project?: ProjectWithTasks | null,
    filters: BoardFilters,
    updateFilter: (
        key: keyof BoardFilters,
        value: BoardFilters[keyof BoardFilters]
    ) => void,
    clearFilters: () => void,
    users?: ActiveUsers,
    hasActiveFilters: boolean
}

export default function BoardToolbar({
    project,
    filters,
    updateFilter,
    clearFilters,
    hasActiveFilters,
    users
}: BoardToolbarProps) {
    const selectedStatusIds = filters.status ?? []
    const selectedPriorityIds = filters.priority ?? []
    const selectedAssigneeIds = filters.assignee ?? []

    const selectedDueDateFilter = filters.dueDate;

    const toggleStatusFilter = (statusId: string) => {
        const exists = selectedStatusIds.includes(statusId)
        const next = exists ? selectedStatusIds.filter((id) => id !== statusId) :
            [...selectedStatusIds, statusId]
        updateFilter("status", next.length > 0 ? next : null)
    }

    const togglePriorityFilter = (priority: string) => {
        const exists = selectedPriorityIds.includes(priority);
        const next = exists
            ? selectedPriorityIds.filter((id) => id !== priority)
            : [...selectedPriorityIds, priority];
        updateFilter("priority", next.length > 0 ? next : null);
    };
    const toggleAssigneeFilter = (userId: string) => {
        const exists = selectedAssigneeIds.includes(userId);
        const next = exists
            ? selectedAssigneeIds.filter((id) => id !== userId)
            : [...selectedAssigneeIds, userId];
        updateFilter("assignee", next.length > 0 ? next : null);
    };

    const selectDueDateFilter = (dueDate: DueDateFilterValue) => {
        updateFilter(
            "dueDate",
            selectedDueDateFilter === dueDate ? null : dueDate,
        );
    };

    const activeFilters = [
        ...(filters.status ?? []).map((status) => ({
            key: `status-${status}`,
            label: project?.columns.find((column) => column.id === status || column.slug === status)?.name ?? status,
            remove: () => toggleStatusFilter(status),
        })),
        ...(filters.priority ?? []).map((priority) => ({
            key: `priority-${priority}`,
            label: priority,
            remove: () => togglePriorityFilter(priority),
        })),
        ...(filters.assignee ?? []).map((userId) => ({
            key: `assignee-${userId}`,
            label: users?.members?.find((member) => member.userId === userId)?.user?.name ?? "Unassigned",
            remove: () => toggleAssigneeFilter(userId),
        })),
        ...(selectedDueDateFilter ? [{
            key: `dueDate-${selectedDueDateFilter}`,
            label: {
                dueThisWeek: "Due this week",
                dueNextWeek: "Due next week",
                noDueDate: "No due date",
            }[selectedDueDateFilter],
            remove: () => selectDueDateFilter(selectedDueDateFilter),
        }] : []),
    ];
    return (

        <div className="border-border/80 border-b bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-card/70">
            <div className="flex min-h-10 items-center px-2 py-1.5 md:px-3">

                <div className="flex w-full flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <DropdownMenu>

                            <DropdownMenuTrigger

                                render={
                                    <button type="button"
                                        className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-foreground text-xs font-medium outline-none ring-0 hover:bg-accent/60"
                                    >

                                    </button>
                                }>
                                <Filter className="h-3 w-3" />
                                Filter

                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="start">
                                <DropdownMenuGroup>
                                    <DropdownMenuLabel className="text-[11px] uppercase tracking-wide">
                                        Filter by
                                    </DropdownMenuLabel>
                                </DropdownMenuGroup>
                                <DropdownMenuSeparator />
                                <DropdownMenuSub>
                                    <DropdownMenuSubTrigger className="h-8 rounded-md text-sm">
                                        Status
                                    </DropdownMenuSubTrigger>
                                    <DropdownMenuSubContent className="w-72">
                                        <div className="grid grid-cols-1 gap-1 p-1">



                                            <button
                                                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-left text-xs ${selectedStatusIds.length === 0
                                                    ? "bg-accent text-accent-foreground"
                                                    : "text-foreground/90 hover:bg-accent/60 hover:text-foreground"
                                                    }`}


                                                onClick={() => updateFilter("status", null)}
                                            >

                                                <CheckSlot checked={selectedStatusIds.length === 0} />
                                                All statuses
                                            </button>
                                            {
                                                project?.columns.map((column) => (
                                                    <button
                                                        key={column.id}
                                                        type="button"
                                                        className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-left text-xs ${selectedStatusIds.includes(column.id)
                                                            ? "bg-accent text-accent-foreground"
                                                            : "text-foreground/90 hover:bg-accent/60 hover:text-foreground"
                                                            }`}

                                                        onClick={() => toggleStatusFilter(column.slug)}
                                                    >
                                                        <CheckSlot checked={selectedStatusIds.includes(column.slug)} />
                                                        <span>
                                                            {column.name}
                                                        </span>

                                                    </button>
                                                ))
                                            }
                                        </div>
                                    </DropdownMenuSubContent>
                                </DropdownMenuSub>

                                <DropdownMenuSub>
                                    <DropdownMenuSubTrigger className="h-8 rounded-md text-sm">
                                        Priority
                                    </DropdownMenuSubTrigger>
                                    <DropdownMenuSubContent className="w-72">
                                        <div className="grid grid-cols-1 gap-1 p-1">


                                            <button
                                                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-left text-xs ${selectedPriorityIds.length === 0
                                                    ? "bg-accent text-accent-foreground"
                                                    : "text-foreground/90 hover:bg-accent/60 hover:text-foreground"
                                                    }`}
                                                onClick={() => updateFilter("priority", null)}
                                                type="button"
                                            >
                                                <CheckSlot checked={selectedPriorityIds.length === 0} />
                                                {"All priorities"}
                                            </button>
                                            {
                                                ["urgent", "high", "medium", "low"].map((priority) => (
                                                    <button
                                                        key={priority}
                                                        type="button"

                                                        className={`inline-flex h-7 items-center gap-2 rounded-md px-2 text-left text-xs ${selectedPriorityIds.includes(priority)
                                                                ? "bg-accent text-accent-foreground"
                                                                : "text-foreground/90 hover:bg-accent/60 hover:text-foreground"
                                                            }`}

                                                        onClick={() => togglePriorityFilter(priority)}
                                                    >
                                                        <CheckSlot checked={selectedPriorityIds.includes(priority)} />
                                                        <span className="inline-flex h-4 w-4 items-center justify-center [&>svg]:h-4 [&>svg]:w-4">
                                                            {getPriorityIcon(priority)}
                                                        </span>
                                                        <span className="truncate capitalize">
                                                            {priority}
                                                        </span>

                                                    </button>
                                                ))
                                            }
                                        </div>
                                    </DropdownMenuSubContent>
                                </DropdownMenuSub>

                                <DropdownMenuSub>
                                    <DropdownMenuSubTrigger className="h-8 rounded-md text-sm">
                                        Assignee
                                    </DropdownMenuSubTrigger>
                                    <DropdownMenuSubContent className="w-64">
                                        <div className="grid grid-cols-1 gap-1 p-1">


                                            <button
                                                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-left text-xs ${selectedAssigneeIds.length === 0
                                                    ? "bg-accent text-accent-foreground"
                                                    : "text-foreground/90 hover:bg-accent/60 hover:text-foreground"
                                                    }`}
                                                onClick={() => updateFilter("assignee", null)}
                                                type="button"
                                            >
                                                <CheckSlot checked={selectedAssigneeIds.length === 0} />
                                                {"All assignees"}
                                            </button>
                                            {
                                                users?.members?.map((member) => (
                                                    <button
                                                        key={member.userId}
                                                        type="button"
                                                        className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-left text-xs ${selectedAssigneeIds.includes(member.userId)
                                                            ? "bg-accent text-accent-foreground"
                                                            : "text-foreground/90 hover:bg-accent/60 hover:text-foreground"
                                                            }`}
                                                        onClick={() => toggleAssigneeFilter(member.userId)}
                                                    >
                                                        <CheckSlot checked={selectedAssigneeIds.includes(member.userId)} />
                                                        <span>
                                                            {member.user?.name}
                                                        </span>


                                                    </button>
                                                ))
                                            }
                                        </div>
                                    </DropdownMenuSubContent>
                                </DropdownMenuSub>

                                <DropdownMenuSub>
                                    <DropdownMenuSubTrigger className="h-8 rounded-md text-sm">
                                        {"Due date"}
                                    </DropdownMenuSubTrigger>
                                    <DropdownMenuSubContent className="w-56">
                                        <div className="grid grid-cols-1 gap-1 p-1">
                                            <button
                                                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-left text-xs ${!selectedDueDateFilter
                                                    ? "bg-accent text-accent-foreground"
                                                    : "text-foreground/90 hover:bg-accent/60 hover:text-foreground"
                                                    }`}
                                                onClick={() => updateFilter("dueDate", null)}
                                                type="button"
                                            >
                                                <CheckSlot
                                                    checked={!selectedDueDateFilter}
                                                />
                                                {"All due dates"}
                                            </button>
                                            {[
                                                DUE_DATE_FILTER_VALUES.dueThisWeek,
                                                DUE_DATE_FILTER_VALUES.dueNextWeek,
                                                DUE_DATE_FILTER_VALUES.noDueDate,
                                            ].map((dueDate) => (
                                                <button
                                                    key={dueDate}
                                                    className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-left text-xs ${selectedDueDateFilter === dueDate
                                                        ? "bg-accent text-accent-foreground"
                                                        : "text-foreground/90 hover:bg-accent/60 hover:text-foreground"
                                                        }`}
                                                    onClick={() => selectDueDateFilter(dueDate)}
                                                    type="button"
                                                >
                                                    <CheckSlot
                                                        checked={selectedDueDateFilter === dueDate}
                                                    />
                                                    {
                                                        {
                                                            dueThisWeek: "Due this week",
                                                            dueNextWeek: "Due next week",
                                                            noDueDate: "No due date",
                                                        }[
                                                        dueDate === DUE_DATE_FILTER_VALUES.dueThisWeek
                                                            ? "dueThisWeek"
                                                            : dueDate === DUE_DATE_FILTER_VALUES.dueNextWeek
                                                                ? "dueNextWeek"
                                                                : "noDueDate"
                                                        ]
                                                    }
                                                </button>
                                            ))}
                                        </div>
                                    </DropdownMenuSubContent>
                                </DropdownMenuSub>
                                {hasActiveFilters && (
                                    <>

                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onClick={clearFilters}
                                            className="h-8 rounded-md text-sm text-muted-foreground"
                                        >
                                            Clear all filters

                                        </DropdownMenuItem>
                                    </>
                                )}


                            </DropdownMenuContent>
                        </DropdownMenu>

                        {activeFilters.map((filter) => (
                            <button
                                key={filter.key}
                                type="button"
                                onClick={filter.remove}
                                className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-background px-2 text-xs text-foreground hover:bg-accent"
                                title={`Remove ${filter.label} filter`}
                            >
                                <span className="max-w-32 truncate capitalize">{filter.label}</span>
                                <X className="h-3 w-3 text-muted-foreground" />
                            </button>
                        ))}

                    </div>

                </div>
            </div >

        </div >
    )
}

import type { ProjectWithTasks } from '#/types/project';
import { DndContext, KeyboardSensor, DragOverlay, closestCorners, type DropAnimation, defaultDropAnimationSideEffects, MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent, type DragStartEvent, type UniqueIdentifier } from '@dnd-kit/core';
import { useState } from 'react';
import Column from './column';
import TaskCard from './task-card';
import { produce } from "immer"
import { useUpdateTask } from '#/hooks/mutations/task/use-update-task';
import useProjectStore from '#/store/project';
import { useQueryClient } from '@tanstack/react-query';
import { useWorkspacePermission } from '#/hooks/use-workspace-permission';
function KanbanBoard({
    project,
    visibleProject = project,
}: {
    project: ProjectWithTasks | undefined
    visibleProject?: ProjectWithTasks | null
}) {

    const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null)
    const { mutate: updateTask } = useUpdateTask(project?.workspaceId ?? "");
     const queryClient = useQueryClient();

    const setProject = useProjectStore((state) => state.setProject);
    const { canUpdateTasks } = useWorkspacePermission();
    const canEdit = canUpdateTasks();

    const handleDragStart = (event: DragStartEvent) => {
        if (!canEdit) return;
        setActiveId(event.active.id)

    }


    const handleDragEnd = (event: DragEndEvent) => {
        if (!canEdit) return;
        const { active, over } = event;
        setActiveId(null);

        if (!over || !project?.columns) return;

        const activeId = active.id.toString();
        const overId = over.id.toString();


        const updatedProject = produce(project, (draft) => {
            const sourceColumn = draft?.columns?.find((col) =>
                col.tasks.some((task) => task.id === activeId),
            );
            const destinationColumn = draft?.columns?.find(
                (col) =>
                    col.id === overId || col.tasks.some((task) => task.id === overId),
            );

            if (!sourceColumn || !destinationColumn) return;

            const sourceTaskIndex = sourceColumn.tasks.findIndex(
                (task) => task.id === activeId,
            );
            const task = sourceColumn.tasks[sourceTaskIndex];

            sourceColumn.tasks = sourceColumn.tasks.filter((t) => t.id !== activeId);

            if (sourceColumn.id === destinationColumn.id) {
                let destinationIndex = destinationColumn.tasks.findIndex(
                    (t) => t.id === overId,
                );
                if (sourceTaskIndex <= destinationIndex) {
                    destinationIndex += 1;
                }
                destinationColumn.tasks.splice(destinationIndex, 0, task);

                destinationColumn.tasks.forEach((t, index) => {
                    updateTask({ ...t, position: index });
                });

                queryClient.invalidateQueries({
                    queryKey: ["projects", project.workspaceId],
                });
            } else {

                task.status = destinationColumn.slug;
                const destinationIndex =
                    overId === destinationColumn.id
                        ? destinationColumn.tasks.length
                        : destinationColumn.tasks.findIndex((t) => t.id === overId) + 1;

                destinationColumn.tasks.splice(destinationIndex, 0, task);

                destinationColumn.tasks.forEach((t, index) => {
                    updateTask({ ...t, status: destinationColumn.slug, position: index });
                });

                sourceColumn.tasks.forEach((t, index) => {
                    updateTask({ ...t, position: index });
                });
            }
        });

        setProject(updatedProject);
        setActiveId(null);
    };


    const sensors = useSensors(
        useSensor(MouseSensor, {
            activationConstraint: { distance: 8 },
        }),
        useSensor(TouchSensor, {
            activationConstraint: {
                delay: 250,
                tolerance: 10
            }
        }),
        useSensor(KeyboardSensor)
    )

    if (!project?.columns) {
        return (
            <div className="flex h-full w-full flex-col bg-linear-to-b from-muted/25 to-background">
                <header className="mb-6 mt-6 space-y-6 shrink-0 px-6">
                    <div className="flex items-center justify-between">
                        <div className="w-48 h-8 bg-muted/50 rounded-md animate-pulse" />
                    </div>
                </header>

                <div className="relative min-h-0 flex-1">
                    <div className="flex h-full flex-1 gap-4 overflow-x-auto px-4 pb-4 md:px-5">
                        {[0, 1, 2, 3].map((i) => (
                            <div
                                key={`kanban-column-skeleton-${i}`}
                                className="h-full min-w-80 w-full flex-1 rounded-xl border border-border/70 bg-card"
                            >
                                <div className="px-4 py-3 flex items-center justify-between">
                                    <div className="w-24 h-5 bg-muted/50 rounded animate-pulse" />
                                    <div className="w-8 h-5 bg-muted/50 rounded animate-pulse" />
                                </div>

                                <div className="px-2 pb-4 flex flex-col gap-3 flex-1">
                                    {[0, 1, 2].map((j) => (
                                        <div
                                            key={`kanban-task-skeleton-${j}`}
                                            className="p-4 bg-card rounded-lg border border-border/50 animate-pulse"
                                        >
                                            <div className="space-y-3">
                                                <div className="w-2/3 h-4 bg-muted/70 rounded" />
                                                <div className="w-1/2 h-3 bg-muted/70 rounded" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }
    const dropAnimation: DropAnimation = {
        sideEffects: defaultDropAnimationSideEffects({
            styles: {
                active: {
                    opacity: "0.8",
                },
            },
        }),
        duration: 300,
        easing: "cubic-bezier(0.23, 1, 0.32, 1)",
    };

    const activeTask = activeId
        ? project.columns
            .flatMap((col) => col.tasks)
            .find((task) => task.id === activeId)
        : null;

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >

            <div className='flex h-full w-full flex-col'>
                <div className="min-h-0 flex-1 overflow-x-auto [-webkit-overflow-scrolling:touch]">
                    <div className="flex h-full min-w-max gap-4 px-4 py-4 md:px-5">
                        {
                            visibleProject?.columns.map((column) => (
                                <div
                                    key={column.id}
                                    className='h-full max-w-96 min-w-80 shrink-0 flex-1'
                                >
                                    <Column column={column} />

                                </div>
                            ))
                        }
                    </div>
                </div>
            </div>

            <DragOverlay dropAnimation={dropAnimation}>
                {activeTask ? (
                    <div className="transform rotate-1 scale-[1.03] shadow-lg">
                        <div className="ring-2 ring-ring/35 rounded-lg">
                            <TaskCard task={activeTask} />
                        </div>
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    )
}

export default KanbanBoard

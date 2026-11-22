import type { ProjectWithTasks } from "#/types/project"
import { useDroppable } from "@dnd-kit/core"
import {
    SortableContext,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import TaskCard from "./task-card";
import { useEffect } from "react";
type ColumnDropZoneProps = {
    column: ProjectWithTasks["columns"][number],
    onIsOverChange: (isOver: boolean) => void
}
function ColumnDropzone({ column, onIsOverChange }: ColumnDropZoneProps) {
    const { setNodeRef, isOver } = useDroppable({
        id: column.id,
        data: {
            type: "column",
            column
        }
    })

    useEffect(() => {
        onIsOverChange?.(isOver);
    }, [isOver, onIsOverChange]);
    return (
        <div ref={setNodeRef} className="h-full min-h-24">
            <SortableContext
                items={column.tasks.map((task) => task.id)}
                strategy={verticalListSortingStrategy}
            >

                <div className="flex flex-col gap-2">
                    {
                        column.tasks.map((task) => (
                            <TaskCard
                                key={task.id}
                                task={task}

                            />
                        ))
                    }

                </div>

            </SortableContext>


        </div>
    )
}

export default ColumnDropzone

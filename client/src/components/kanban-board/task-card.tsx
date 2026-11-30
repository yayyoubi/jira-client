import useActiveWorkspace from "#/hooks/queries/workspace/use-active-workspace";
import useProjectStore from "#/store/project";
import type Task from "#/types/task";
import { useSortable } from "@dnd-kit/sortable";
import { useNavigate } from "@tanstack/react-router";
import { ContextMenu, ContextMenuTrigger } from "../ui/context-menu";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useMemo, useState, type CSSProperties } from "react";
import { CSS } from "@dnd-kit/utilities";
import { useGetActiveWorkspaceUsers } from "#/hooks/queries/workspace-users/use-get-active-workspace-users";
import { getInitials } from "#/lib/get-initials";
import { getPriorityIcon } from "#/lib/priority";
import { dueDateStatusColors, getDueDateStatus, isTaskCompleted } from "#/lib/due-date-status";
import { Calendar, CalendarClock, CalendarX } from "lucide-react";
import { format } from 'date-fns'
import TaskCardContextMenuContent from "./task-card-context-menu";
import { AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../ui/alert-dialog";
import { Button } from "../ui/button";
import { toast } from "#/lib/toast";
import { useDeleteTask } from "#/hooks/mutations/task/use-delete-task";
function TaskCard({ task }: {
    task: Task
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging

    } = useSortable({ id: task.id })
    const [isDeleteTaskModelOpen, setIsDeleteTaskModelOpen] = useState(false)
    const { project } = useProjectStore()
    const { data: workspace } = useActiveWorkspace()
    const { mutateAsync: deleteTask } = useDeleteTask();
    const navigate = useNavigate()
    const { data: workspaceUsers } = useGetActiveWorkspaceUsers(
        workspace?.id ?? ""
    )
    const taskIsCompleted = isTaskCompleted(task.status, project?.columns)

    function handleTaskCardClick() {
        if (!project || !task || !workspace) return;


        const currentParams = new URLSearchParams(window.location.search);
        const currentTaskId = currentParams.get("taskId");

        if (currentTaskId === task.id) {
            navigate({
                to: ".",
                search: {},
            });
        } else {
            navigate({
                to: ".",
                search: { taskId: task.id },
            });
        }
    }

    const assignee = useMemo(() => {
        return workspaceUsers?.members.find(
            (member) => member.userId === task.userId
        )
    }, [workspaceUsers, task.userId])

    const handleDeleteTask = async () => {
        try {
            await deleteTask(task.id);
            toast.success("Task deleted")

        } catch (error) {
            toast.error("Failed to delete task")
        }
    }

    const style: CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition:
            transition || "transform 250ms cubic-bezier(0.25, 0.46, 0.45, 0.94)",
        opacity: isDragging ? 0.6 : 1,
        touchAction: isDragging ? "none" : "auto",
        zIndex: isDragging ? 999 : "auto",
    };


    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
            <ContextMenu>
                <ContextMenuTrigger asChild>
                    <div
                        onClick={handleTaskCardClick}
                        className={`group border-border relative rounded-lg border bg-background p-3 shadow-xs/5 transition-[background-color,border-color,box-shadow,scale] duration-150 ease-out active:scale-[0.98]  cursor-move
                             ${isDragging
                                ? "border-ring/40 bg-card shadow-lg"
                                : "hover:border-border/90 hover:bg-background hover:shadow-sm"
                            } `}




                    >
                        <div className="mb-2 text-[10px] font-mono text-muted-foreground/90">
                            {project?.slug}-{task.number}
                        </div>
                        <div className="absolute top-3 right-3">
                            {
                                task.userId ? (
                                    <Avatar className="h-5 w-5">

                                        <AvatarImage
                                            src={assignee?.user?.image ?? ""}
                                        />
                                        <AvatarFallback className="text-xs font-medium border border-border/30">
                                            {
                                                getInitials(assignee?.user?.name)
                                            }
                                        </AvatarFallback>
                                    </Avatar>
                                ) : (
                                    <div
                                        className="flex h-5 w-5 items-center justify-center rounded-full border border-border bg-muted"
                                        title={"Unassigned"}
                                    >
                                        <span className="text-[10px] font-medium text-muted-foreground">
                                            ?
                                        </span>
                                    </div>

                                )
                            }

                        </div>
                        <div className="mb-2.5 pr-6">
                            <div
                                className="overflow-hidden break-words leading-5 font-medium text-foreground/95 text-[15px]"
                                style={{
                                    display: "-webkit-box",
                                    WebkitLineClamp: 3,
                                    WebkitBoxOrient: "vertical",
                                    wordBreak: "break-word",
                                    hyphens: "auto",
                                }}
                            >
                                {task.title}

                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 rounded border border-border/70 bg-muted/55 px-2 py-1 text-[10px] font-medium text-muted-foreground h-5.5">
                                    {
                                        getPriorityIcon(task?.priority ?? "")
                                    }
                                </span>

                            </div>

                            <div
                                className={`flex items-center gap-1 text-[10px] px-2 py-1 rounded h-5.5 ${dueDateStatusColors[getDueDateStatus(task.dueDate, taskIsCompleted)]}`}
                            >
                                {getDueDateStatus(task.dueDate, taskIsCompleted) ===
                                    "overdue" && <CalendarX className="w-3 h-3" />}
                                {getDueDateStatus(task.dueDate, taskIsCompleted) ===
                                    "due-soon" && <CalendarClock className="w-3 h-3" />}
                                {(getDueDateStatus(task.dueDate, taskIsCompleted) ===
                                    "far-future" ||
                                    getDueDateStatus(task.dueDate, taskIsCompleted) ===
                                    "no-due-date") && <Calendar className="w-3 h-3" />}
                                <span>{format(new Date(task.dueDate), "MMM d")}</span>

                            </div>


                        </div>
                    </div>

                </ContextMenuTrigger>

                {
                    project && workspace && (
                        <TaskCardContextMenuContent
                            task={task}
                            projectId={project.id}
                            workspaceId={workspace.id}
                            onDeleteClick={() => setIsDeleteTaskModelOpen(true)}

                        />
                    )
                }


            </ContextMenu>


            <AlertDialog
                open={isDeleteTaskModelOpen}
                onOpenChange={setIsDeleteTaskModelOpen}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Delete task ?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete this task ? This action can not be undone
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                        <AlertDialogClose render={<Button variant="outline" size="sm" />}>
                            Cancel
                        </AlertDialogClose>

                        <AlertDialogClose render={<Button variant="destructive" size="sm" onClick={handleDeleteTask} />}>
                            Delete task
                        </AlertDialogClose>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

        </div>
    )
}

export default TaskCard
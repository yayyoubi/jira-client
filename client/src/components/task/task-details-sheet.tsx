import useGetProject from "#/hooks/queries/project/use-get-project"
import useGetTask from "#/hooks/queries/task/use-get-task"
import { Maximize2, X } from "lucide-react"
import { Button } from "../ui/button"
import { Sheet, SheetPopup } from "../ui/sheet"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip"
import TaskDeleteButton from "./task-delete-button"
import { useCallback } from "react"
import { useNavigate } from "@tanstack/react-router"
import TaskPropertiesSidebar from "./task-properties-sidebar"
import TaskDetailsContent from "./task-details-content"

type TaskDetailsSheetProps = {
    taskId: string | undefined,
    projectId: string,
    workspaceId: string,
    onClose: () => void
}
export default function TaskDetailsSheet({
    taskId,
    projectId,
    workspaceId,
    onClose
}: TaskDetailsSheetProps) {

    const { data: task } = useGetTask(taskId ?? "", workspaceId)
    const { data: project } = useGetProject({ id: projectId, workspaceId })
    const navigate = useNavigate()

    const handleOpenFullPage = useCallback(() => {
        if (!taskId) return
        navigate({
            to: "/dashboard/workspace/$workspaceId/project/$projectId/task/$taskId",

            params: {
                workspaceId,
                projectId,
                taskId
            }
        })

    }, [navigate, workspaceId, projectId, taskId])

    return (
        <Sheet open={!!taskId} onOpenChange={(open) => !open && onClose()}>
            <SheetPopup
                side="right"
                showCloseButton={false}
                className="w-full max-w-full sm:max-w-lg md:max-w-2xl lg:max-w-4xl p-0 gap-0 [&>button]:hidden"
            >
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-background shrink-0">

                    <div className="flex items-center gap-2">
                        <span>
                            {project?.slug} -- {task?.number}
                        </span>

                    </div>

                    <div className="flex items-center gap-1">
                        {
                            taskId && <TaskDeleteButton taskId={taskId} onDelete={onClose} />
                        }


                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleOpenFullPage}
                                        className="text-foreground"
                                    >
                                        <Maximize2 className="size-4" />


                                    </Button>

                                </TooltipTrigger>
                                <TooltipContent>{"Open in full page"}</TooltipContent>
                            </Tooltip>

                        </TooltipProvider>

                        <Button className="text-foreground"
                            size="sm"
                            variant="ghost"
                            onClick={onClose}>
                            <X className="size-4" />
                        </Button>
                    </div>
                </div>

                <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
                    <TaskPropertiesSidebar
                        taskId={taskId}
                        projectId={projectId}
                        workspaceId={workspaceId}
                    />

                    <div className="flex-1 overflow-y-auto min-h-0">
                        <div className="px-4 py-4">
                            <TaskDetailsContent
                                taskId={taskId}
                                workspaceId={workspaceId}
                            />

                        </div>
                    </div>


                </div>


            </SheetPopup>

        </Sheet>
    )
}
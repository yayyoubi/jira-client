import { useGetActiveWorkspaceUsers } from "#/hooks/queries/workspace-users/use-get-active-workspace-users"
import useProjectStore from "#/store/project"
import type Task from "#/types/task"

import { ContextMenuCheckboxItem, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger } from "../ui/context-menu"
import { generateLink } from "#/lib/generate-link"
import { toast } from "#/lib/toast"
import { getPriorityIcon, getPriorityLabel } from "#/lib/priority"
import { getColumnIcon } from "#/lib/column"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { getInitials } from "#/lib/get-initials"
import { useUpdateTask } from "#/hooks/mutations/task/use-update-task"
const priorities = ["no-priority", "low", "medium", "high", "urgent"];

type TaskCardContextMenuContentProps = {
    task: Task,
    projectId: string,
    workspaceId: string,
    onDeleteClick: () => void
}
export default function TaskCardContextMenuContent({
    task,
    workspaceId,
    projectId,
    onDeleteClick
}: TaskCardContextMenuContentProps) {

    const { project } = useProjectStore()
    const { data: workspaceUsers } = useGetActiveWorkspaceUsers(workspaceId)
    const { mutateAsync: updateTask } = useUpdateTask(workspaceId)
    const columns = project?.columns ?? []
    const users = workspaceUsers?.members ?? []

    const handleCopyLink = () => {
        const path = `/dashboard/workspace/${workspaceId}/project/${projectId}/task/${task.id}`
        navigator.clipboard.writeText(generateLink(path))
        toast.success("Task link copied")
    }

    const handleChange = async (field: keyof Task, value: string | Date) => {
        try {
            switch (field) {
                case "priority":
                    await updateTaskPriority({ ...task, priority: value as string });
                    break;
                case "status":
                    await updateTaskStatus({ ...task, status: value as string });
                    break;
                case "userId":
                    await updateTaskAssignee({ ...task, userId: value as string });
                    break;
                case "title":
                    await updateTaskTitle({ ...task, title: value as string });
                    break;
                case "description":
                    await updateTaskDescription({
                        ...task,
                        description: value as string,
                    });
                    break;
                default:
                    await updateTask({
                        ...task,
                        [field]: value,
                    });
            }
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Failed to update task",
            );
        } finally {
            toast.success("Task updated");
        }
    };
    return (

        <ContextMenuContent>

            <ContextMenuItem onClick={handleCopyLink}>
                Copy Link
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuSub>
                <ContextMenuSubTrigger>
                    Priority
                </ContextMenuSubTrigger>
                <ContextMenuSubContent className="w-48">



                    {
                        priorities.map((priority) => (
                            <ContextMenuCheckboxItem
                                key={priority}
                                checked={task.priority === priority}
                                onCheckedChange={() => handleChange('priority', priority)}
                                className="[&_svg]:text-muted-foreground"
                            >
                                {getPriorityIcon(priority)}
                                <span>
                                    {getPriorityLabel(priority)}
                                </span>


                            </ContextMenuCheckboxItem>
                        ))
                    }
                </ContextMenuSubContent>
            </ContextMenuSub>

            <ContextMenuSub>
                <ContextMenuSubTrigger>
                    Status
                </ContextMenuSubTrigger>
                <ContextMenuSubContent className="w-48">


                    {
                        columns.map((column) => (
                            <ContextMenuCheckboxItem
                                key={column}
                                checked={task.status === column}
                                onCheckedChange={() => handleChange('status', column.id)}
                                className="[&_svg]:text-muted-foreground"
                            >
                                {getColumnIcon(column.id, column.isFinal, column.icon)}
                                <span>
                                    {column.name}
                                </span>


                            </ContextMenuCheckboxItem>
                        ))
                    }
                </ContextMenuSubContent>

            </ContextMenuSub>

            <ContextMenuSub>
                <ContextMenuSubTrigger>Assignee</ContextMenuSubTrigger>
                <ContextMenuSubContent className="w-48">
                    <ContextMenuCheckboxItem
                        checked={!task.userId}
                        onCheckedChange={() => handleChange("userId", "")}
                        closeOnClick
                    >
                        <div className="flex h-6 w-6 items-center justify-center rounded-full border bg-muted">
                            <span className="text-[10px] font-medium text-muted-foreground">?</span>
                        </div>
                        Unassigned
                    </ContextMenuCheckboxItem>

                    {users.map((member) => {
                        const name = member.user?.name ?? member.userId;
                        const image = member.user?.image ?? "";

                        return (
                            <ContextMenuCheckboxItem
                                key={member.userId}
                                checked={task.userId === member.userId}
                                onCheckedChange={() => handleChange("userId", member.userId)}
                                closeOnClick
                            >
                                <Avatar className="h-6 w-6">
                                    <AvatarImage src={image} alt={name} />
                                    <AvatarFallback className="border border-border/30 text-xs font-medium">
                                        {getInitials(name)}
                                    </AvatarFallback>
                                </Avatar>
                                {name}
                            </ContextMenuCheckboxItem>
                        );
                    })}
                </ContextMenuSubContent>
            </ContextMenuSub>
            <ContextMenuSeparator />
            <ContextMenuItem
                onClick={() => duplicateTask({
                    taskId: task.id, title: `${task.title} (copy)`

                })}
            >
                Duplicate
            </ContextMenuItem>

            <ContextMenuItem
                onClick={() => handleChange({
                    "status": "archived"
                })}
            >
                Archive
            </ContextMenuItem>
            <ContextMenuItem
                onClick={onDeleteClick}
            >
                Delete
            </ContextMenuItem>

        </ContextMenuContent>
    )
}

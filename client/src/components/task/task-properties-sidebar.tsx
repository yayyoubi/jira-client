import {
  Calendar,
  CalendarClock,
  CalendarDays,
  CalendarX,
  Copy,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useGetColumns } from "#/hooks/queries/column/use-get-columns";
import useGetTask from "#/hooks/queries/task/use-get-task";
import { useGetActiveWorkspaceUsers } from "#/hooks/queries/workspace-users/use-get-active-workspace-users";
import { cn } from "#/lib/cn";
import { getColumnIcon } from "@/lib/column";
import {
  dueDateStatusColors,
  getDueDateStatus,
  isTaskCompleted,
} from "#/lib/due-date-status";
import { formatDateShort } from "@/lib/format";
import { getInitials } from "@/lib/get-initials";
import { getPriorityIcon, getPriorityLabel, getStatusDisplayLabel } from "@/lib/priority";
import { toast } from "#/lib/toast";
import TaskDueDatePopover from "./task-due-date-popover";
import TaskPriorityPopover from "./task-priority-popover";
import TaskStartDatePopover from "./task-start-date-popover";
import TaskStatusPopover from "./task-status-popover";
import TaskAssigneePopover from "./task-assignee-popover";



type TaskPropertiesSidebarProps = {
  taskId: string | undefined;
  projectId: string;
  workspaceId: string;
};

export default function TaskPropertiesSidebar({
  taskId,
  projectId,
  workspaceId,
}: TaskPropertiesSidebarProps) {
  const { data: task } = useGetTask(taskId ?? "", workspaceId);
  const { data: columns = [] } = useGetColumns(projectId, workspaceId);
  const taskIsCompleted = isTaskCompleted(task?.status ?? "", columns);
  const { data: workspaceUsers } = useGetActiveWorkspaceUsers(workspaceId);

  const statusColumn = columns.find(
    (column) => column.slug === task?.status || column.id === task?.status,
  );
  const statusLabel = getStatusDisplayLabel(
    task?.status ?? "",
    statusColumn?.name,
  );
  const statusIsFinal = statusColumn?.isFinal ?? false;
  const statusIcon = statusColumn?.icon;



  const assignee = workspaceUsers?.members?.find(
    (member) => member.userId === task?.userId,
  );

  const handleCopyTaskLink = () => {
    navigator.clipboard.writeText(
      `${window.location.origin}/dashboard/workspace/${workspaceId}/project/${projectId}/task/${taskId}`,
    );
    toast.success("Task link copied");
  };


  return (
    <div className="w-full bg-sidebar border-b border-border flex flex-col gap-0 overflow-y-auto shrink-0">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-row-reverse gap-2 w-full border-b border-border">
            <div className="flex px-3 py-2">

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className={cn(
                        "text-foreground border-r-0",

                        "rounded-none before:rounded-none"

                      )}
                      onClick={() => handleCopyTaskLink()}
                    >
                      <Copy className="size-4" />
                    </Button>
                  </TooltipTrigger>
                </Tooltip>
              </TooltipProvider>
            </div>
            <div className="flex flex-row flex-wrap gap-1 items-center p-2 w-full">
              {task && (
                <TaskStatusPopover task={task} workspaceId={workspaceId}>  
                  <Button
                    variant="ghost"
                    size="sm"
                    className="justify-start h-7 px-1.5 gap-1.5"
                  >
                    {getColumnIcon(
                      task.status ?? "",
                      statusIsFinal,
                      statusIcon,
                    )}
                    <span className="text-xs font-semibold tr uncate">
                      {statusLabel}
                    </span>
                  </Button>
                </TaskStatusPopover>
              )}
              {task && (
                <TaskPriorityPopover task={task} workspaceId={workspaceId}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="justify-start h-7 px-1.5 gap-1.5"
                  >
                    {getPriorityIcon(task.priority ?? "")}
                    <span className="text-xs font-semibold truncate">
                      {getPriorityLabel(task.priority ?? "")}
                    </span>
                  </Button>
                </TaskPriorityPopover>
              )}
              {task && (
                <TaskAssigneePopover task={task} workspaceId={workspaceId}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="justify-start h-7 px-1.5 gap-1.5"
                  >
                    {task.userId ? (
                      <Avatar className="h-[16px] w-[16px]">
                        <AvatarImage
                          src={assignee?.user?.image ?? ""}
                          alt={assignee?.user?.name || ""}
                        />
                        <AvatarFallback className="text-[9px] font-medium border border-border/30 flex-shrink-0 h-[16px] w-[16px]">
                          {getInitials(
                            assignee?.user?.name || task.assigneeName,
                          )}
                        </AvatarFallback>
                      </Avatar>
                    ) : (
                      <div
                        className="w-[16px] h-[16px] rounded-full bg-muted border border-border flex items-center justify-center flex-shrink-0"
                        title={"Unassigned"}
                      >
                        <span className="text-[8px] font-medium">?</span>
                      </div>
                    )}
                    <span className="text-xs font-semibold truncate max-w-[100px]">
                      {assignee?.user?.name ||
                        task.assigneeName ||
                        "Unassigned"}
                    </span>
                  </Button>
                </TaskAssigneePopover>
              )}
              {task && (
                <TaskStartDatePopover task={task} workspaceId={workspaceId}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="justify-start h-7 px-1.5 gap-1.5"
                  >
                    <CalendarDays className="w-3.5 h-3.5 text-muted-foreground" />
                    <span
                      className={`text-xs font-semibold ${task.startDate ? "" : "text-muted-foreground"}`}
                    >
                      {task.startDate
                        ? formatDateShort(task.startDate)
                        : "Start"}
                    </span>
                  </Button>
                </TaskStartDatePopover>
              )}
              {task && (
                <TaskDueDatePopover task={task} workspaceId={workspaceId}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="justify-start h-7 px-1.5 gap-1.5"
                  >
                    {task.dueDate ? (
                      <>
                        {getDueDateStatus(task.dueDate, taskIsCompleted) ===
                          "overdue" && (
                            <CalendarX
                              className={`w-3.5 h-3.5 ${dueDateStatusColors[getDueDateStatus(task.dueDate, taskIsCompleted)]}`}
                            />
                          )}
                        {getDueDateStatus(task.dueDate, taskIsCompleted) ===
                          "due-soon" && (
                            <CalendarClock
                              className={`w-3.5 h-3.5 ${dueDateStatusColors[getDueDateStatus(task.dueDate, taskIsCompleted)]}`}
                            />
                          )}
                        {(getDueDateStatus(task.dueDate, taskIsCompleted) ===
                          "far-future" ||
                          getDueDateStatus(task.dueDate, taskIsCompleted) ===
                          "no-due-date") && (
                            <Calendar
                              className={`w-3.5 h-3.5 ${dueDateStatusColors[getDueDateStatus(task.dueDate, taskIsCompleted)]}`}
                            />
                          )}
                        <span className="text-xs font-semibold">
                          {formatDateShort(task.dueDate)}
                        </span>
                      </>
                    ) : (
                      <>
                        <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-xs font-semibold text-muted-foreground">
                          {"No date"}
                        </span>
                      </>
                    )}
                  </Button>
                </TaskDueDatePopover>
              )}
            </div>
          </div>
      </div>
    </div>
  );
}

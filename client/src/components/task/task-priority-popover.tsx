import { Check } from "lucide-react";
import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useUpdateTaskPriority } from "#/hooks/mutations/task/use-update-task-status-priority";
import { getPriorityLabel, getPriorityIcon } from "#/lib/priority"
import { toast } from "@/lib/toast";
import type Task from "@/types/task";
import { useWorkspacePermission } from "#/hooks/use-workspace-permission";

type TaskPriorityPopoverProps = {
  task: Task;
  workspaceId: string,
  children: React.ReactNode;
};

const priorityOptions = [
  { value: "no-priority" },
  { value: "low" },
  { value: "medium" },
  { value: "high" },
  { value: "urgent" },
];

export default function TaskPriorityPopover({
  task,
  workspaceId,
  children,
}: TaskPriorityPopoverProps) {
  const [open, setOpen] = useState(false);
  const { mutateAsync: updateTaskPriority } = useUpdateTaskPriority();
  const { canUpdateTasks } = useWorkspacePermission();
  const canEdit = canUpdateTasks();


  const handlePriorityChange = useCallback(
    async (newPriority: string) => {
      try {
        await updateTaskPriority({

          task: {
            ...task,
            priority: newPriority,
          },
          workspaceId: workspaceId

        });
        setOpen(false);
        toast.success("Priority updated successfully")
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to update priority",
        );
      }
    },
    [task, updateTaskPriority],
  );
  if (!canEdit) return <>{children}</>;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-48 p-0" align="start">
        <div>
          {priorityOptions.map((priority) => (
            <Button
              key={priority.value}
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2 h-8 px-2 rounded-none first:rounded-t-md last:rounded-b-md"
              onClick={() => handlePriorityChange(priority.value)}
            >
              {getPriorityIcon(priority.value)}
              <span className="text-sm">
                {getPriorityLabel(priority.value)}
              </span>
              {task.priority === priority.value && (
                <Check className="ml-auto h-4 w-4" />
              )}
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

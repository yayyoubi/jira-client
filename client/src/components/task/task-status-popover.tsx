import { Check } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useUpdateTaskStatus } from "#/hooks/mutations/task/use-update-task-status";
import { useGetColumns } from "@/hooks/queries/column/use-get-columns";
import { getColumnIcon } from "@/lib/column";

import { toast } from "@/lib/toast";
import type Task from "@/types/task";
import { getStatusDisplayLabel } from "#/lib/priority";
import { useWorkspacePermission } from "#/hooks/use-workspace-permission";

type TaskStatusPopoverProps = {
  task: Task;
  workspaceId: string;
  children: React.ReactNode;
};

export default function TaskStatusPopover({
  task,
  workspaceId,
  children,
}: TaskStatusPopoverProps) {
  const [open, setOpen] = useState(false);
  const { data: columns, isLoading, isError } = useGetColumns(task.projectId, workspaceId);
  const { canUpdateTasks } = useWorkspacePermission();
  const canEdit = canUpdateTasks();
  const statusOptions = useMemo(
    () =>
      (columns ?? []).map((col) => ({
        value: col.slug,
        label: col.name,
        icon: col.icon,
        isFinal: col.isFinal,
      })),
    [columns],
  );
  const { mutateAsync: updateTaskStatus } = useUpdateTaskStatus();

  const handleStatusChange = useCallback(
    async (newStatus: string) => {
      try {
        await updateTaskStatus({
          task: {
            ...task,
            status: newStatus
          },
          workspaceId: workspaceId

        });
        setOpen(false);
        toast.success("Status updated successfully")
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to update status",
        );
      }
    },
    [task, updateTaskStatus],
  );

  if (!canEdit) return <>{children}</>;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-48 p-0" align="start">
        <div>
          {isLoading ? (
            <div className="p-3 text-center text-sm text-muted-foreground">
              {"Loading..."}
            </div>
          ) : isError ? (
            <div className="p-3 text-center text-sm text-destructive">
              {"Something went wrong"}
            </div>
          ) : (
            statusOptions.map((status) => (
              <Button
                key={status.value}
                variant="ghost"
                size="sm"
                className="w-full justify-start gap-2 h-8 px-2 rounded-none first:rounded-t-md last:rounded-b-md"
                onClick={() => handleStatusChange(status.value)}
              >
                {getColumnIcon(status.value, status.isFinal, status.icon)}
                <span className="text-sm">
                  {getStatusDisplayLabel(status.value, status.label)}
                </span>
                {task.status === status.value && (
                  <Check className="ml-auto h-4 w-4" />
                )}
              </Button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

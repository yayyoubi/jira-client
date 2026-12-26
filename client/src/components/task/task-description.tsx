import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { useUpdateTaskDescription } from "#/hooks/mutations/task/use-update-task-description";
import useGetTask from "@/hooks/queries/task/use-get-task";
import { toast } from "@/lib/toast";
import { useWorkspacePermission } from "#/hooks/use-workspace-permission";

type TaskDescriptionProps = {
  taskId: string;
  workspaceId: string
};

export default function TaskDescription({ taskId, workspaceId }: TaskDescriptionProps) {
  const { data: task } = useGetTask(taskId, workspaceId);
  const { mutateAsync: updateDescription, isPending } =
    useUpdateTaskDescription(workspaceId);

  const { canUpdateTasks } = useWorkspacePermission();


  const [description, setDescription] = useState("");
  const [isEditing, setIsEditing] = useState(false);


  useEffect(() => {
    setDescription(task?.description ?? "");
  }, [task?.description, taskId]);

  if (!task) return null;

  const cancelEditing = () => {
    setDescription(task.description ?? "");
    setIsEditing(false);
  };

  const saveDescription = async () => {
    try {
      await updateDescription({ ...task, description: description.trim() });
      setIsEditing(false);
      toast.success("Description updated");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update description",
      );
    }
  };

  if (!isEditing) {
    return (
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Description</h2>

          {
            canUpdateTasks() && (
              <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
                Edit
              </Button>
            )
          }

        </div>
        <p className="whitespace-pre-wrap text-sm text-muted-foreground">
          {task.description || "No description yet."}
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-2">
      <h2 className="text-sm font-semibold">Description</h2>
      <textarea
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Add a description..."
        autoFocus
        rows={6}
        className="w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
      />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" size="sm" onClick={cancelEditing}>
          Cancel
        </Button>
        <Button size="sm" onClick={saveDescription} disabled={isPending}>
          {isPending ? "Saving..." : "Save"}
        </Button>
      </div>
    </section>
  );
}

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useForm } from "react-hook-form";


import { Form, FormField } from "@/components/ui/form";
import { useUpdateTaskTitle } from "#/hooks/mutations/task/use-update-task-title";
import useGetTask from "@/hooks/queries/task/use-get-task";
import debounce from "#/lib/debounce";
import { useWorkspacePermission } from "#/hooks/use-workspace-permission";

type TaskTitleProps = {
  taskId: string;
  workspaceId: string
};

export default function TaskTitle({ taskId, workspaceId }: TaskTitleProps) {

  const { data: task } = useGetTask(taskId, workspaceId);
  const { mutateAsync: updateTaskTitle } = useUpdateTaskTitle(workspaceId);
  const { canUpdateTasks } = useWorkspacePermission();
  const canEdit = canUpdateTasks();
  const isInitializedRef = useRef(false);
  const taskRef = useRef(task);
  const updateTaskRef = useRef(updateTaskTitle);

  useEffect(() => {
    taskRef.current = task;
    updateTaskRef.current = updateTaskTitle;
  }, [task, updateTaskTitle]);

  useEffect(() => {
    isInitializedRef.current = false;
  }, [taskId]);

  const form = useForm<{
    title: string;
  }>({
    values: {
      title: task?.title || "",
    },
  });

  useEffect(() => {
    if (task?.title !== undefined) isInitializedRef.current = true;
  }, [task?.title]);

  const debouncedUpdate = useMemo(
    () =>
      debounce(async (title: string) => {
        if (!isInitializedRef.current) return;

        const currentTask = taskRef.current;
        const updateTaskFn = updateTaskRef.current;

        if (!currentTask || !updateTaskFn) return;

        try {
          await updateTaskFn({
            ...currentTask,
            title,
          });
        } catch (error) {
          console.error("Failed to update title:", error);
        }
      }, 800),
    [],
  );

  const handleTitleChange = useCallback(
    (value: string) => {
      if (!isInitializedRef.current) return;

      debouncedUpdate(value);
    },
    [debouncedUpdate],
  );

  return (
    <Form {...form}>
      <FormField
        control={form.control}
        name="title"
        render={({ field }) => (
          <input
            {...field}
            type="text"
            readOnly={!canEdit}
            placeholder={"Click to add a title"}
            className="block h-auto w-full appearance-none border-0 bg-transparent p-0 font-heading text-[2rem] leading-[1.15] font-semibold tracking-[-0.02em] text-foreground outline-none placeholder:text-foreground/45"
            onChange={(e) => {
              field.onChange(e);
              handleTitleChange(e.target.value);
            }}
          />
        )}
      />
    </Form>
  );
}

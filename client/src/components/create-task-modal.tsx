import { cn } from "#/lib/cn";
import { CalendarIcon, Check, UserIcon } from "lucide-react";
import { AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbSeparator } from "./ui/breadcrumb";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { produce } from "immer"
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Button } from "./ui/button";
import { getPriorityIcon, getPriorityLabel } from "#/lib/priority";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { getInitials } from "#/lib/get-initials";
import useProjectStore from "#/store/project";
import useActiveWorkspace from "#/hooks/queries/workspace/use-active-workspace";
import { useLocation } from "@tanstack/react-router";
import { useGetActiveWorkspaceUsers } from "#/hooks/queries/workspace-users/use-get-active-workspace-users";
import { useState } from "react";
import useGetProjects from "#/hooks/queries/project/use-get-projects";
import type Task from "#/types/task";
import { formatDateMedium } from "#/lib/format";
import { toast } from "#/lib/toast";
import TaskDescriptionEditor from "./task/task-description-editor";
import useCreateTask from "#/hooks/mutations/task/use-create-task";
import { useWorkspacePermission } from "#/hooks/use-workspace-permission";

type CreateTaskModalProps = {
  open: boolean;
  onClose: () => void;
  status?: string;
  projectId?: string;
};

type Priority = "no-priority" | "low" | "medium" | "high" | "urgent";

const getStatusLabel = (value: string) =>
  value
    .split("-")
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(" ");

const priorityOptions = (
  ["no-priority", "low", "medium", "high", "urgent"] as const
).map((value) => ({
  value,
  label: getPriorityLabel(value),
}));

function normalizeTask(
  task: Partial<Task> &
    Pick<Task, "id" | "title" | "status" | "projectId" | "createdAt">,
): Task {
  return {
    ...task,
    number: task.number ?? null,
    description: task.description ?? null,
    priority: task.priority ?? "no-priority",
    startDate: task.startDate ?? null,
    dueDate: task.dueDate ?? null,
    position: task.position ?? 0,
    userId: task.userId ?? null,
    updatedAt: task.updatedAt ?? task.createdAt,
    columnId: task.columnId ?? null,
    column: task.column ?? null,
    assignee: task.assignee ?? null,
  };
}

function CreateTaskModal({
  open,
  onClose,
  status,
  projectId,
}: CreateTaskModalProps) {
  const { project, setProject } = useProjectStore();

  const location = useLocation();
  const { data: workspace } = useActiveWorkspace();
  const workspaceId = workspace?.id ?? "";
  const { data: workspaceUsers } = useGetActiveWorkspaceUsers(
    workspaceId,
  );

  const { canCreateTasks } = useWorkspacePermission();
  const canCreateTaskCapability = canCreateTasks();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("no-priority");
  const [assigneeId, setAssigneeId] = useState("");
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [discardConfirmationOpen, setDiscardConfirmationOpen] = useState(false);

  const routeProjectId =
    location.pathname.match(/\/project\/([^/]+)/)?.[1] ?? null;
  const resolvedProjectId = projectId || routeProjectId || project?.id || "";
  const { data: workspaceProjects } = useGetProjects({
    workspaceId,
  });
  const resolvedProject =
    project?.id === resolvedProjectId
      ? project
      : (workspaceProjects?.find(({ id }) => id === resolvedProjectId) ?? null);

  const { mutateAsync: createTask } = useCreateTask();

  const hasUnsavedChanges = Boolean(
    title.trim() ||
    description.trim() ||
    priority !== "no-priority" ||
    assigneeId ||
    startDate ||
    dueDate,
  );

  const closeAndReset = () => {
    setDiscardConfirmationOpen(false);
    setTitle("");
    setDescription("");
    setPriority("no-priority");
    setAssigneeId("");
    setStartDate(undefined);
    setDueDate(undefined);
    onClose();
  };

  const handleOpenChange = () => {

    if (hasUnsavedChanges) {
      setDiscardConfirmationOpen(true);
      return;
    }

    closeAndReset();
  };

  const syncTaskIntoProject = (task: Task) => {
    if (!project) return;

    const updatedProject = produce(project, (draft) => {
      let existingTask:
        (typeof draft.columns)[number]["tasks"][number] | undefined;
      for (const column of draft.columns ?? []) {
        const taskIndex = column.tasks.findIndex(
          (columnTask) => columnTask.id === task.id,
        );

        if (taskIndex !== -1) {
          existingTask = column.tasks[taskIndex];
          column.tasks.splice(taskIndex, 1);
          break;
        }
      }

      if (task.status === "planned" || task.status === "archived") return;
      const targetColumn = draft.columns?.find(
        (column) => column.id === task.status,
      );
      if (!targetColumn) return;
      targetColumn.tasks.push({
        ...existingTask,
        ...task,
        position: task.position ?? 0,
      });
    });

    setProject(updatedProject);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !resolvedProjectId || !workspaceId) return;

    try {
      const taskStatus = status ?? "to-do";
      const savedTask = normalizeTask(
        await createTask({
          workspaceId,
          title: title.trim(),
          description: description.trim(),
          userId: assigneeId,
          priority,
          projectId: resolvedProjectId,
          startDate: startDate?.toISOString(),
          dueDate: dueDate?.toISOString(),
          status: taskStatus,
        }),
      );

      syncTaskIntoProject(savedTask);
      toast.success("Task created");
      closeAndReset();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create task",
      );
    }
  };

  const selectedPriority = priorityOptions.find((p) => p.value === priority);
  const statusLabel = status ? getStatusLabel(status) : "In Progress";
  const selectedUser = workspaceUsers?.members?.find(
    (u) => u.userId === assigneeId,
  );

  if (!canCreateTaskCapability) return null;


  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="taskpilot-create-task-modal max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
        showCloseButton={false}
      >
        <DialogHeader className="flex-shrink-0">
          <DialogTitle asChild>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="text-muted-foreground font-semibold tracking-wider text-sm">
                  {resolvedProject?.slug?.toUpperCase() || "Task"}
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem className="text-foreground font-medium text-sm">
                  {"Create task"}
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col flex-1 min-h-0 space-y-6"
        >
          <div className="flex-1 min-h-0 overflow-y-auto space-y-6 px-6">
            <Input
              unstyled
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              placeholder={"Task title"}
              className="w-full [&_[data-slot=input]]:h-auto [&_[data-slot=input]]:px-0 [&_[data-slot=input]]:py-3 [&_[data-slot=input]]:text-2xl [&_[data-slot=input]]:leading-tight [&_[data-slot=input]]:font-semibold [&_[data-slot=input]]:tracking-tight [&_[data-slot=input]]:text-foreground [&_[data-slot=input]]:placeholder:text-muted-foreground [&_[data-slot=input]]:outline-none"
              required
            />

            <div className="min-h-[200px]">
              <TaskDescriptionEditor
                value={description}
                onChange={setDescription}
                placeholder={"Add a description..."}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 py-2">
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-accent/50 text-foreground rounded-md text-xs font-medium border border-border">
                <div className="w-1.5 h-1.5 bg-foreground rounded-full" />
                {statusLabel}
              </div>

              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors border border-border hover:bg-accent/50",
                      startDate
                        ? "bg-accent/30 text-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="w-3.5 h-3.5" />
                    <span>
                      {startDate ? formatDateMedium(startDate) : "Start date"}
                    </span>
                  </button>
                </PopoverTrigger>
                <PopoverContent className="p-0" align="start">
                  <input
                    type="date"
                    value={startDate?.toISOString().slice(0, 10) ?? ""}
                    onChange={(event) =>
                      setStartDate(
                        event.target.value
                          ? new Date(`${event.target.value}T00:00:00`)
                          : undefined,
                      )
                    }
                    className="w-full bg-popover p-3 text-sm outline-none"
                  />
                  {startDate && (
                    <div className="p-2 border-t border-border">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="w-full text-xs"
                        onClick={() => setStartDate(undefined)}
                      >
                        Clear start date
                      </Button>
                    </div>
                  )}
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors border border-border hover:bg-accent/50",
                      priority !== "no-priority"
                        ? "bg-accent/30 text-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    {getPriorityIcon(priority)}
                    <span>
                      {selectedPriority ? selectedPriority.label : "Priority"}
                    </span>
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-48 p-1" align="start">
                  <div className="space-y-1">
                    {priorityOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className="w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent/50 text-left transition-colors h-8"
                        onClick={() => setPriority(option.value as Priority)}
                      >
                        {getPriorityIcon(option.value)}
                        <span className="text-sm">{option.label}</span>
                        {priority === option.value && (
                          <Check className="ml-auto h-4 w-4" />
                        )}
                      </button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors border border-border hover:bg-accent/50",
                      selectedUser
                        ? "bg-accent/30 text-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    {selectedUser ? (
                      <>
                        <Avatar className="h-4 w-4">
                          <AvatarImage
                            src={selectedUser?.user?.image ?? ""}
                            alt={selectedUser?.user?.name || ""}
                          />
                          <AvatarFallback className="text-[10px] font-medium border border-border/30">
                            {getInitials(selectedUser?.user?.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span>{selectedUser.user?.name}</span>
                      </>
                    ) : (
                      <>
                        <UserIcon className="w-3.5 h-3.5" />
                        <span>{"Assign"}</span>
                      </>
                    )}
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-48 p-1" align="start">
                  <div className="space-y-1">
                    <button
                      type="button"
                      className="w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent/50 text-left transition-colors h-8"
                      onClick={() => setAssigneeId("")}
                    >
                      <div
                        className="w-6 h-6 rounded-full bg-muted border border-border flex items-center justify-center"
                        title={"Unassigned"}
                      >
                        <span className="text-[10px] font-medium text-muted-foreground">
                          ?
                        </span>
                      </div>
                      <span className="text-sm">{"Unassigned"}</span>
                      {!assigneeId && <Check className="ml-auto h-4 w-4" />}
                    </button>
                    {workspaceUsers?.members?.map((member) => (
                      <button
                        key={member.userId}
                        type="button"
                        className="w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-accent/50 text-left transition-colors h-8"
                        onClick={() => setAssigneeId(member.userId || "")}
                      >
                        <Avatar className="h-6 w-6">
                          <AvatarImage
                            src={member?.user?.image ?? ""}
                            alt={member?.user?.name || ""}
                          />
                          <AvatarFallback className="text-xs font-medium border border-border/30">
                            {getInitials(member?.user?.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{member?.user?.name}</span>
                        {assigneeId === member.userId && (
                          <Check className="ml-auto h-4 w-4" />
                        )}
                      </button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors border border-border hover:bg-accent/50",
                      dueDate
                        ? "bg-accent/30 text-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="w-3.5 h-3.5" />
                    <span>
                      {dueDate ? formatDateMedium(dueDate) : "Due date"}
                    </span>
                  </button>
                </PopoverTrigger>
                <PopoverContent className="p-0" align="start">
                  <input
                    type="date"
                    value={dueDate?.toISOString().slice(0, 10) ?? ""}
                    min={startDate?.toISOString().slice(0, 10)}
                    onChange={(event) =>
                      setDueDate(
                        event.target.value
                          ? new Date(`${event.target.value}T00:00:00`)
                          : undefined,
                      )
                    }
                    className="w-full bg-popover p-3 text-sm outline-none"
                  />
                  {dueDate && (
                    <div className="p-2 border-t border-border">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="w-full text-xs"
                        onClick={() => setDueDate(undefined)}
                      >
                        {"Clear due date"}
                      </Button>
                    </div>
                  )}
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <DialogFooter className="flex-shrink-0 border-t border-border bg-background px-6 py-4">
            <Button
              type="button"
              onClick={() => handleOpenChange()}
              variant="outline"
              size="sm"
              className="border-border text-foreground hover:bg-accent"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!title.trim()}
              size="sm"
              className="disabled:opacity-50"
            >
              Create task
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>

      <AlertDialog
        open={discardConfirmationOpen}
        onOpenChange={setDiscardConfirmationOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{"Discard task?"}</AlertDialogTitle>
            <AlertDialogDescription>
              Your unsaved changes will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose
              render={<Button type="button" variant="outline" size="sm" />}
            >
              Cancel
            </AlertDialogClose>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={closeAndReset}
            >
              Discard
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
export default CreateTaskModal;

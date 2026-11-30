import { useState } from "react"
import { AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "../ui/alert-dialog"
import { Button } from "../ui/button"
import { Trash2 } from "lucide-react"
import { toast } from "#/lib/toast"
import { useDeleteTask } from "#/hooks/mutations/task/use-delete-task"

type TaskDeleteButtonProps = {
    taskId: string,
    onDelete: () => void
}

export default function TaskDeleteButton({
    taskId,
    onDelete
}: TaskDeleteButtonProps) {
    const [isOpen, setIsOpen] = useState(false)

    const {mutateAsync : deleteTask, isPending} = useDeleteTask()

    const handleDelete = async () => {
        try{
            await deleteTask(taskId)
            toast.success("Task deleted")
            setIsOpen(false)
            onDelete()

        } catch (error) {
            toast.error("Failed to delete task")

        }
    }
    return (
        <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
            <AlertDialogTrigger

                render={
                    <Button
                        variant="ghost"
                        size="sm"
                        aria-label={"Delete task"}
                        className=
                        "text-destructive hover:bg-destructive/10 hover:text-destructive"


                    />
                }>

                    <Trash2 className="size-4" />
                    <span className="hidden sm: inline">
                        Delete task
                    </span>

            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        Delete Task ?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        Are you sure you want to delete this task ? This action cannot be undone
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                    <AlertDialogClose
                    
                     render={<Button variant="outline" size="sm" disabled={isPending} />}>
                        Cancel 
                    </AlertDialogClose>
                    <Button
                    
                    variant="destructive"
                    size="sm"
                    disabled={isPending}
                    onClick={() => void handleDelete()}
                    >
                        {isPending ? "Deleting ..." : "Delete task"}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>

        </AlertDialog>
    )
}
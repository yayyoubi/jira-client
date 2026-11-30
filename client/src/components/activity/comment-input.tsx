import { useQueryClient } from "@tanstack/react-query";
import { ArrowUp } from "lucide-react";
import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import useCreateComment from "#/hooks/mutations/comment/use-create-comment";
import { cn } from "@/lib/cn";
import { toast } from "@/lib/toast";

type CommentInputProps = {
    taskId: string;
    workspaceId: string
};

export default function CommentInput({ taskId, workspaceId }: CommentInputProps) {

    const [content, setContent] = useState("");
    const { mutateAsync: createComment, isPending } = useCreateComment();
    const queryClient = useQueryClient();

    const handleSubmit = useCallback(async () => {
        if (!content.trim()) {
            toast.error("Comment cannot be empty");
            return;
        }

        try {
            await createComment({
                taskId,
                comment: content,
                workspaceId
            });

            setContent("");
            await queryClient.invalidateQueries({ queryKey: ["activities", taskId] });

            toast.success("Comment added");
        } catch (error) {
            console.error("Failed to create comment:", error);
            toast.error("Failed to add comment");
        }
    }, [content, createComment, queryClient, taskId]);

    return (
        <div className="w-full">
            <div className="rounded-xl border border-border/80 bg-card/70 transition-colors focus-within:border-ring/60 focus-within:shadow-[0_0_0_2px_color-mix(in_srgb,var(--ring)_20%,transparent)]">
                <textarea
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    placeholder="Leave a comment..."
                    rows={3}
                    className="min-h-20 w-full resize-y bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"

                />

                <div className="flex items-center justify-end gap-2 border-border/70 border-t px-2 py-2">
                    <Button
                        size="xs"
                        variant="default"
                        onClick={handleSubmit}
                        disabled={isPending || !content.trim()}
                        className={cn(
                            isPending || (!content.trim() && "opacity-50 cursor-not-allowed"),
                            content.trim().length > 0 &&
                            "bg-primary text-primary-foreground",
                        )}
                    >
                        <ArrowUp className="size-3.5" />
                    </Button>
                </div>
            </div>
        </div>
    );
}

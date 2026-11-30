import { client } from "@/lib/hono-client";
type DeleteCommentProps = {
  activityId: string,
  workspaceId: string
}

async function deleteComment({ activityId, workspaceId }: DeleteCommentProps) {
  const response = await client.activity.comment.$delete({
    json: { activityId },
    query: { workspaceId }
  });

  if (!response.ok) {
    throw new Error("Failed to delete the comment")
  }

  const data = await response.json();

  return data;
}

export default deleteComment;

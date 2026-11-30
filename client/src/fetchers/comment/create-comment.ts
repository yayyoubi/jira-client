import { client } from "@/lib/hono-client";

type CreateCommentParams = {
    taskId: string;
    comment: string;
    workspaceId: string;
};
async function createComment({ taskId, comment , workspaceId }: CreateCommentParams) {
  const response = await client.activity.comment.$post({
    json: {
      taskId,
      comment,
    },
    query : {workspaceId}
  });

  if (!response.ok) {
    throw new Error("Failed to create a comment")
  }

  const data = await response.json();

  return data;
}

export default createComment;

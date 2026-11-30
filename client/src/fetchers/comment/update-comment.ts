import { client } from "@/lib/hono-client";


type  UpdateCommentProps = {
  activityId : string,
  comment : string,
  workspaceId : string
}

async function updateComment({ activityId, comment, workspaceId }: UpdateCommentProps) {
  const response = await client.activity.comment.$put({
    json: {
      activityId,
      comment,
    },
    query : {workspaceId}
  });

  if (!response.ok) {
    throw new Error("Failed to update the comment")
  }

  const data = await response.json();

  return data;
}

export default updateComment;

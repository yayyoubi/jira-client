import { client } from "@/lib/hono-client";

type DeleteProjectProps = {
  id: string,
  workspaceId: string
}

async function deleteProject({ id, workspaceId }: DeleteProjectProps) {
  const response = await client.project[":id"].$delete({
    param: { id },
    query: { workspaceId }
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error);
  }

  const data = await response.json();

  return data;
}

export default deleteProject;

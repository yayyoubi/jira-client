import { client } from "@/lib/hono-client";


async function getColumns(projectId: string, workspaceId : string) {
  const response = await client.column[":projectId"].$get({
    param: { projectId },
    query: { workspaceId },
  });

  if (!response.ok) {
    throw new Error("Failed to load columns")
  }

  return response.json();
}

export default getColumns;

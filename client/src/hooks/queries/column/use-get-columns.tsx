import { useQuery } from "@tanstack/react-query";
import getColumns from "#/fetchers/column/get-columns";

export function useGetColumns(projectId: string, workspaceId: string) {
  return useQuery({
    queryKey: ["columns", projectId],
    queryFn: () => getColumns(projectId, workspaceId),
  });
}

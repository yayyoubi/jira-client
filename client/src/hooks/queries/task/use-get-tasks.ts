import getTasks from "#/fetchers/task/get-tasks";
import { useQuery } from "@tanstack/react-query";

export function useGetTasks(projectId : string, workspaceId : string) {
    return useQuery({
        queryKey : ["tasks", workspaceId, projectId],
        queryFn : ()=> getTasks(projectId, workspaceId),
        enabled: Boolean(projectId && workspaceId),
        select: (response) => response.data,
    })
}

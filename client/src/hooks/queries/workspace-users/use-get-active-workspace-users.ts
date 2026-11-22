import getActiveWorkspaceUsers from "#/fetchers/workspace-user/get-active-workspace-user";
import { useQuery } from "@tanstack/react-query";

export function useGetActiveWorkspaceUsers(workspaceId: string) {
    return useQuery({
        queryFn: () => getActiveWorkspaceUsers({ workspaceId }),
        queryKey: ["active-workspace-users", workspaceId]
    })
}
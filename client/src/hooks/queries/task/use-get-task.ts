import getTask from "#/fetchers/task/get-task";
import { useQuery } from "@tanstack/react-query";

function useGetTask(taskId : string, workspaceId : string) {
    return useQuery({
        queryKey: ["task", taskId],
        queryFn : () => getTask(taskId, workspaceId),
        enabled : Boolean(taskId)
    })
}

export default useGetTask
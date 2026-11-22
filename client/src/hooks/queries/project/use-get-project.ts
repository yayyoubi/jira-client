import getProject from "#/fetchers/project/get-project"
import { useQuery } from "@tanstack/react-query"

function useGetProject({
    id,
    workspaceId
} : {
    id : string,
    workspaceId : string
}) {
    return useQuery({
        queryKey : ["projects", workspaceId, id],
        queryFn : () => getProject({id, workspaceId})
    })
}

export default useGetProject
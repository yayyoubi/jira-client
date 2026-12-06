import { authClient } from "#/lib/auth-client";
import { useMutation } from "@tanstack/react-query"
import slugify from 'slugify'
type CreateWorkspaceRequest = {
    name: string,
    description?: string,
    logo?: string,
    slug?: string,
    userId?: string
}
function useCreateWorkspace() {
    return useMutation({
            mutationFn: async ({
            name, description
        }: CreateWorkspaceRequest) => {
            const slug = `${slugify(name)}-${crypto.randomUUID().slice(0, 8)}`;
            const { data, error } = await authClient.organization.create({
                name,
                slug,
                metadata: description ? { description } : undefined
            })
            if (error) {
                throw new Error(error.message || "Failed to create workspace")
            }

            return data

        }
    })
}


export default useCreateWorkspace
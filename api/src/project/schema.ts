import z from "zod";

export const createProjectBody = z.object({
    workspaceId: z.string().trim().min(1, "Workspace ID is required"),
    name: z.string().trim().min(1, "Project name is required"),
    icon: z.string().trim().min(1, "Project icon is required"),
    slug: z
        .string()
        .trim()
        .min(1, "Project slug is required")
})

export const projectParams = z.object({
    id: z.string().min(1)
})

export const projectQuery = z.object({
    workspaceId: z.string().min(1)
})


export const reorderProjectsBody = z.object({
    projects: z
        .array(z.object({ id: z.string(), position: z.number().int().min(0) }))
        .min(1),
});
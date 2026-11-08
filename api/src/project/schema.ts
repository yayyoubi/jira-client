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
import z from "zod";
export const invitationParam = z.object({ id: z.string() });
export const invitationQuery = z.object({ workspaceId: z.string() });
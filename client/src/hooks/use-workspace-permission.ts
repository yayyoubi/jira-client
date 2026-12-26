import { authClient } from "#/lib/auth-client";
import useActiveWorkspace from "@/hooks/queries/workspace/use-active-workspace";
import useGetFullWorkspace from "./queries/workspace/use-get-full-workspace";

export function useWorkspacePermission() {
    const { data: workspace } = useActiveWorkspace();
    const { data: session } = authClient.useSession()
    const { data: fullWorkspace } = useGetFullWorkspace({ workspaceId: workspace?.id })

    const currentMember = fullWorkspace?.members?.find(
        (member) => member.userId === session?.user.id
    )
    const role = currentMember?.role as "owner" | "member" | "viewer" | undefined;

    const isOwner = role === "owner";
    const canEdit = isOwner || role === "member";

    return {
        workspace,
        role,
        isOwner,
        isAdmin: isOwner,
        isCheckingPermissions: false,
        isRefetchingPermissions: false,
        canManageProjects: () => isOwner,
        canCreateProjects: () => canEdit,
        canUpdateProjects: () => isOwner,
        canDeleteProjects: () => isOwner,
        canUpdateTasks: () => canEdit,
        canCreateTasks: () => canEdit,
        canDeleteTasks: () => isOwner,
        canAssignTasks: () => isOwner,
        canCreateLabels: () => canEdit,
        canUpdateLabels: () => canEdit,
        canDeleteLabels: () => canEdit,
        canManageWorkspace: () => isOwner,
        canDeleteWorkspace: () => isOwner,
        canInviteUsers: () => isOwner,
        canManageTeam: () => isOwner,
        canRemoveMembers: () => isOwner,
    };
}

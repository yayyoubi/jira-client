import type { authClient } from "#/lib/auth-client";

export type Workspace = NonNullable<
  Awaited<
    ReturnType<typeof authClient.organization.getFullOrganization>
  >["data"]
>;

export type WorkspaceUser = NonNullable<
  Awaited<ReturnType<typeof authClient.organization.listMembers>>['data']
>['members'][number]


export type WorkspaceUserInvitation = NonNullable<
  Awaited<ReturnType<typeof authClient.organization.listInvitations>>['data']
>[number]

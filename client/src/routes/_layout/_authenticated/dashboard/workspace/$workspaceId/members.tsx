import { createFileRoute } from '@tanstack/react-router'
import { UserPlus } from 'lucide-react'
import { useState } from 'react'

import WorkspaceLayout from '@/components/common/workspace-layout'
import InviteTeamMemberModal from '#/components/team/invite-team-member-modal'
import MembersTable from '#/components/team/members-table'
import { Button } from '@/components/ui/button'
import useGetFullWorkspace from '#/hooks/queries/workspace/use-get-full-workspace'

export const Route = createFileRoute(
  '/_layout/_authenticated/dashboard/workspace/$workspaceId/members',
)({
  component: RouteComponent,
})

function RouteComponent() {
  const { workspaceId } = Route.useParams()
  const { data: workspace } = useGetFullWorkspace({ workspaceId })
  const [isInviteOpen, setIsInviteOpen] = useState(false)

  return (
    <WorkspaceLayout
      title={'Members'}
      headerActions={
        (
          <Button
            variant="outline"
            size="xs"
            onClick={() => setIsInviteOpen(true)}
            className="gap-1"
          >
            <UserPlus className="w-3 h-3" />
            {'Invite member'}
          </Button>
        )
      }
    >
      <MembersTable
        workspaceId={workspaceId}
        users={workspace?.members ?? []}
        invitations={workspace?.invitations ?? []}
      />

      <InviteTeamMemberModal
        open={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
      />
    </ WorkspaceLayout >
  )
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authClient } from '@/lib/auth-client'


type InviteWorkspaceUserRequest = {
  workspaceId: string
  email: string
  role: 'member' | 'viewer'
  resend?: boolean
}

function useInviteWorkspaceUser() {

  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      workspaceId,
      email,
      role,
      resend,
    }: InviteWorkspaceUserRequest) => {
      const { data, error } = await authClient.organization.inviteMember({
        email,
        role,
        organizationId: workspaceId,
        resend,
      })

      if (error) {
        throw new Error(error.message || 'Failed to invite workspace member')
      }

      return data
    },
    onSuccess: (_, { workspaceId }) => {
      queryClient.invalidateQueries({
        queryKey: ['workspace-invites', workspaceId],
      })

      queryClient.invalidateQueries({
        queryKey: ['workspace', 'full', workspaceId],
      })

      queryClient.invalidateQueries({
        queryKey: ['workspace-users', workspaceId],
      })
    },
  })
}

export default useInviteWorkspaceUser

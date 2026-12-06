import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authClient } from '@/lib/auth-client'

type CancelInvitationRequest = {
  invitationId: string
  workspaceId: string
}

function useCancelInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ invitationId }: CancelInvitationRequest) => {
      const { data, error } = await authClient.organization.cancelInvitation({
        invitationId,
      })

      if (error) {
        throw new Error(error.message || 'Failed to cancel invitation')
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

      queryClient.invalidateQueries({
        queryKey: ['workspace'],
      })
    },
  })
}

export default useCancelInvitation

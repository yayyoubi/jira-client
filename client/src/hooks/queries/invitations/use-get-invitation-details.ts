import { useQuery } from '@tanstack/react-query'
import { getInvitationDetails } from '@/fetchers/invitation/get-invitation-details'

export function useGetInvitationDetails(invitationId: string | undefined, workspaceId : string) {
  return useQuery({
    queryKey: ['invitation-details', invitationId],
    queryFn: () => getInvitationDetails(invitationId ?? '', workspaceId),
    enabled: !!invitationId,
  })
}

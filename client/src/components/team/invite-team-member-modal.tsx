import { standardSchemaResolver } from '@hookform/resolvers/standard-schema'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'

import { z } from 'zod/v4'
import useInviteWorkspaceUser from '#/hooks/mutations/workspace/use-invite-workspace-user'
import useActiveWorkspace from '@/hooks/queries/workspace/use-active-workspace'
import { toast } from '@/lib/toast'
import { Button } from '../ui/button'
import {
  Dialog,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from '../ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../ui/form'
import { Input } from '../ui/input'
import InvitationLinkField from './invitation-link-field'
import { useWorkspacePermission } from '#/hooks/use-workspace-permission'

type Props = {
  open: boolean
  onClose: () => void
}

const teamMemberSchema = z.object({
  email: z.string(),
})

type TeamMemberFormValues = z.infer<typeof teamMemberSchema>

function InviteTeamMemberModal({ open, onClose }: Props) {
  const { mutateAsync } = useInviteWorkspaceUser()
  const queryClient = useQueryClient()
  const { data: workspace } = useActiveWorkspace()
  const { canInviteUsers } = useWorkspacePermission()
  const canInvite = canInviteUsers()
  const workspaceId = workspace?.id
  const [createdInvitation, setCreatedInvitation] = useState<{
    id: string
    email: string
  } | null>(null)

  const form = useForm<TeamMemberFormValues>({
    resolver: standardSchemaResolver(teamMemberSchema),
    defaultValues: {
      email: '',
    },
  })

  const onSubmit = async ({ email }: TeamMemberFormValues) => {
    if (!workspaceId) {
      toast.error('Failed to invite team member')
      return
    }

    if (!canInvite) {
      toast.error('Failed to invite team member')
      return
    }

    try {
      const invitation = await mutateAsync({
        email,
        workspaceId,
        role: 'member',
      })
      await queryClient.refetchQueries({
        queryKey: ['workspace-users', workspaceId],
      })

      toast.success('Invitation sent successfully')

      if (invitation?.id) {
        setCreatedInvitation({ id: invitation.id, email })
        form.reset()
        return
      }

      resetInviteTeamMember()
      onClose()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to invite team member',
      )
    }
  }

  const resetInviteTeamMember = async () => {
    if (workspaceId) {
      await queryClient.invalidateQueries({
        queryKey: ['workspace-users', workspaceId],
      })
    }
    form.reset()
  }

  const resetAndCloseModal = () => {
    setCreatedInvitation(null)
    resetInviteTeamMember()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={resetAndCloseModal}>
      <DialogPopup className="w-full max-w-md">
        <DialogHeader>
          <DialogTitle>
            {createdInvitation ? 'Invitation created' : 'Invite Team Member'}
          </DialogTitle>
        </DialogHeader>

        {createdInvitation ? (
          <>
            <DialogPanel className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {'Share this link with ' +
                  createdInvitation.email +
                  ' so they can join the workspace.'}
              </p>
              <InvitationLinkField invitationId={createdInvitation.id} />
            </DialogPanel>
            <DialogFooter>
              <Button size="sm" onClick={resetAndCloseModal}>
                {'Done'}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="contents">
              <DialogPanel>
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{'Email'}</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder={'colleague@company.com'}
                          autoFocus
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DialogPanel>

              <DialogFooter>
                <DialogClose
                  render={<Button variant="outline" size="sm" type="button" />}
                >
                  {'Cancel'}
                </DialogClose>
                <Button
                  type="submit"
                  size="sm"
                  disabled={!workspaceId || !canInvite}
                >
                  {'Send Invitation'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogPopup>
    </Dialog>
  )
}

export default InviteTeamMemberModal

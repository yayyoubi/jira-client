import {
  CopyIcon,
  EllipsisIcon,
  MailIcon,
  ShieldIcon,
  TrashIcon,
} from 'lucide-react'
import { useState } from 'react'

import useCancelInvitation from '#/hooks/mutations/workspace/use-cancel-invitation'
import useDeleteWorkspaceUser from '#/hooks/mutations/workspace/use-delete-workspace-user'
import useUpdateWorkspaceUserRole from '#/hooks/mutations/workspace/use-update-workspace-user-role'
import { useCopyInvitationLink } from '#/hooks/use-copy-invitation-link'
import { cn } from '@/lib/cn'
import { formatDateMedium } from '@/lib/format'
import { getInitials } from '@/lib/get-initials'
import { toast } from '@/lib/toast'
import type {
  WorkspaceUser,
  WorkspaceUserInvitation,
} from '@/types/workspace'
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Menu, MenuItem, MenuPopup, MenuTrigger } from '../ui/menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table'
import { authClient } from '#/lib/auth-client'
import { useWorkspacePermission } from '#/hooks/use-workspace-permission'





type Props = {
  workspaceId: string
  invitations: WorkspaceUserInvitation[]
  users: WorkspaceUser[]
}

// Stable per-user pastel for the avatar fallback. Picks one of a curated set
// of Tailwind tone pairs from a cheap string hash so the same user keeps the
// same color across re-renders without server-side state.
const AVATAR_TONES = [
  'bg-rose-500/15 text-rose-600 dark:text-rose-300',
  'bg-amber-500/15 text-amber-600 dark:text-amber-300',
  'bg-sky-500/15 text-sky-600 dark:text-sky-300',
  'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
  'bg-violet-500/15 text-violet-600 dark:text-violet-300',
  'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300',
] as const

function toneFor(value: string): string {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i)
    hash |= 0
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length]
}

function capitalize(value: string): string {
  if (!value) return value
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function MembersTable({ workspaceId, invitations, users }: Props) {
  const [memberToDelete, setMemberToDelete] = useState<WorkspaceUser | null>(
    null,
  )
  const [invitationToCancel, setInvitationToCancel] =
    useState<WorkspaceUserInvitation | null>(null)

  const { data: session } = authClient.useSession();
  const currentUser = session?.user;
  const { mutateAsync: deleteWorkspaceUser, isPending: isDeleting } =
    useDeleteWorkspaceUser()
  const { mutateAsync: cancelInvitation, isPending: isCancelling } =
    useCancelInvitation()
  const { mutateAsync: updateMemberRole } = useUpdateWorkspaceUserRole()
  const { copy: copyInvitationLink } = useCopyInvitationLink()


  const { canManageTeam, canRemoveMembers, canInviteUsers } =
    useWorkspacePermission()
  const canChangeRoles = Boolean(canManageTeam())
  const canRemove = Boolean(canRemoveMembers())
  const canInvite = Boolean(canInviteUsers())


  const sortedUsers = [...users].sort((a, b) => {
    if (a.role === b.role) return 0
    if (a.role === 'owner') return -1
    if (b.role === 'owner') return 1
    return 0
  })

  const pendingInvitations = invitations.filter(
    (inv) => inv.status !== 'accepted' && inv.status !== 'canceled',
  )

  const handleChangeRole = async (member: WorkspaceUser, role: string) => {
    if (role === member.role) return
    try {
      await updateMemberRole({ workspaceId, memberId: member.id, role })
      toast.success('Role updated')
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to update role',
      )
    }
  }

  const handleDeleteMember = async () => {
    if (!memberToDelete) return
    try {
      await deleteWorkspaceUser({
        workspaceId,
        userId: memberToDelete.user.email,
      })
      toast.success('Team member removed successfully')
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to remove team member',
      )
    } finally {
      setMemberToDelete(null)
    }
  }

  const handleCancelInvitation = async () => {
    if (!invitationToCancel) return
    try {
      await cancelInvitation({
        invitationId: invitationToCancel.id,
        workspaceId,
      })
      toast.success('Invitation cancelled successfully')
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to cancel invitation',
      )
    } finally {
      setInvitationToCancel(null)
    }
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="ps-6 text-foreground font-medium">
              {'Name'}
            </TableHead>
            <TableHead className="text-foreground font-medium">
              {'Role'}
            </TableHead>
            <TableHead className="text-foreground font-medium">
              {'Joined'}
            </TableHead>
            <TableHead className="w-px pe-6" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedUsers.map((member) => {
            const isSelf = currentUser?.id === member.userId
            const showRoleSelect =
              canChangeRoles && !isSelf && member.role !== 'owner'
            const tone = toneFor(member.user.email)
            return (
              <TableRow key={member.user.email}>
                <TableCell className="ps-6 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar className={cn('size-8', tone)}>
                      <AvatarImage
                        src={member.user.image ?? ''}
                        alt={member.user.name ?? ''}
                      />
                      <AvatarFallback className="bg-transparent text-[11px] font-medium">
                        {getInitials(member.user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          {member.user.name}
                        </span>
                        {isSelf ? (
                          <span className="text-xs text-muted-foreground">
                            ({'You'})
                          </span>
                        ) : null}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">
                        {member.user.email}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="py-3">
                  {member.role === 'owner' ? (
                    <Badge variant="outline" className="gap-1">
                      <ShieldIcon className="size-3" />
                      {'Owner'}
                    </Badge>
                  ) : showRoleSelect ? (
                    <Select
                      value={member.role}
                      onValueChange={(value) => {
                        if (typeof value === 'string' && value) {
                          handleChangeRole(member, value)
                        }
                      }}
                    >
                      <SelectTrigger size="sm" className="h-8 w-32">
                        <SelectValue>{capitalize(member.role)}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">{'Admin'}</SelectItem>
                        <SelectItem value="member">{'Member'}</SelectItem>
                        <SelectItem value="viewer">{'Viewer'}</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Badge variant="secondary" className="capitalize">
                      {capitalize(member.role)}
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="py-3 text-sm text-muted-foreground tabular-nums">
                  {member.createdAt ? formatDateMedium(member.createdAt) : '–'}
                </TableCell>
                <TableCell className="pe-6 py-3 text-right">
                  {!isSelf && canRemove ? (
                    <Menu>
                      <MenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground"
                            aria-label={'Remove member'}
                          />
                        }
                      >
                        <EllipsisIcon className="size-4" />
                      </MenuTrigger>
                      <MenuPopup align="end">
                        <MenuItem onClick={() => setMemberToDelete(member)}>
                          <TrashIcon className="size-4" />
                          {'Remove Member'}
                        </MenuItem>
                      </MenuPopup>
                    </Menu>
                  ) : null}
                </TableCell>
              </TableRow>
            )
          })}

          {pendingInvitations.map((invitation) => (
            <TableRow key={`invite-${invitation.id}`}>
              <TableCell className="ps-6 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-8 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <MailIcon className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">
                        {invitation.email}
                      </span>
                      <Badge
                        variant="outline"
                        size="sm"
                        className="font-mono text-[9px] uppercase tracking-wider"
                      >
                        {'pending'}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {invitation.expiresAt
                        ? 'Expires ' +
                        formatDateMedium(invitation.expiresAt) +
                        ''
                        : '–'}
                    </div>
                  </div>
                </div>
              </TableCell>
              <TableCell className="py-3">
                <Badge variant="outline" className="capitalize">
                  {capitalize(invitation.role)}
                </Badge>
              </TableCell>
              <TableCell className="py-3 text-sm text-muted-foreground">
                –
              </TableCell>
              <TableCell className="pe-6 py-3 text-right">
                {
                  canInvite ? (
                    <Menu>
                      <MenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground"
                            aria-label={'Invitation actions'}
                          />
                        }
                      >
                        <EllipsisIcon className="size-4" />
                      </MenuTrigger>
                      <MenuPopup align="end">
                        <MenuItem
                          onClick={() => copyInvitationLink(invitation.id)}
                        >
                          <CopyIcon className="size-4" />
                          {'Copy link'}
                        </MenuItem>
                        <MenuItem
                          onClick={() => setInvitationToCancel(invitation)}
                        >
                          <TrashIcon className="size-4" />
                          {'Cancel Invitation'}
                        </MenuItem>
                      </MenuPopup>
                    </Menu>
                  ) : null

                }


              </TableCell>
            </TableRow>
          ))}

          {users.length === 0 && pendingInvitations.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="py-16 text-center">
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <p className="text-sm font-medium text-foreground">
                    {'No team members yet'}
                  </p>
                  <p className="text-xs">
                    {'Invite your first team member to get started.'}
                  </p>
                </div>
              </TableCell>
            </TableRow>
          ) : null}
        </TableBody>
      </Table>

      <AlertDialog
        open={!!memberToDelete}
        onOpenChange={(open) => !open && setMemberToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{'Remove Team Member?'}</AlertDialogTitle>
            <AlertDialogDescription>
              {'Are you sure you want to remove ' +
                (memberToDelete?.user.name ||
                  memberToDelete?.user.email ||
                  '') +
                ' from the workspace? This action cannot be undone.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose
              render={
                <Button variant="outline" size="sm" disabled={isDeleting} />
              }
            >
              {'Cancel'}
            </AlertDialogClose>
            <AlertDialogClose
              render={
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={isDeleting}
                  onClick={handleDeleteMember}
                />
              }
            >
              <TrashIcon className="mr-2 size-4" />
              {'Remove Member'}
            </AlertDialogClose>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!invitationToCancel}
        onOpenChange={(open) => !open && setInvitationToCancel(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{'Cancel Invitation?'}</AlertDialogTitle>
            <AlertDialogDescription>
              {'Are you sure you want to cancel the invitation for ' +
                (invitationToCancel?.email ?? '') +
                '? This action cannot be undone.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose
              render={
                <Button variant="outline" size="sm" disabled={isCancelling} />
              }
            >
              {'Cancel'}
            </AlertDialogClose>
            <AlertDialogClose
              render={
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={isCancelling}
                  onClick={handleCancelInvitation}
                />
              }
            >
              <TrashIcon className="mr-2 size-4" />
              {'Cancel Invitation'}
            </AlertDialogClose>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

export default MembersTable

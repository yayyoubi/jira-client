import WorkspaceLayout from '#/components/common/workspace-layout'
import CreateProjectModal from '#/components/create-project-modal'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '#/components/ui/empty'
import { Progress } from '#/components/ui/progress'
import { Skeleton } from '#/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '#/components/ui/table'
import icons from '#/constants/project-icons'
import useGetProjects from '#/hooks/queries/project/use-get-projects'
import { useWorkspacePermission } from '#/hooks/use-workspace-permission'
import { formatDateMedium } from '#/lib/format'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { LayoutGrid, Plus } from 'lucide-react'
import { useState } from 'react'

export const Route = createFileRoute(
  '/_layout/_authenticated/dashboard/workspace/$workspaceId/',
)({
  component: RouteComponent,
})

function RouteComponent() {
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false)
  const { workspaceId } = Route.useParams()
  const navigate = useNavigate()

  const { canCreateProjects } = useWorkspacePermission()
  const canCreate = canCreateProjects()
  const { data: projects, isLoading } = useGetProjects({ workspaceId })
  const handleCreateProject = () => {
    if (!canCreate) return
    setIsCreateProjectOpen(true)
  }
  console.log("isCreateProjectOpen", isCreateProjectOpen)
  const handleProjectClick = (projectId: string) => {
    navigate({
      to: '/dashboard/workspace/$workspaceId/project/$projectId/board',
      params: { workspaceId, projectId }
    })
  }


  if (projects?.length === 0) {


    return (
      <>

        <WorkspaceLayout
          title='Projects'
          headerActions={

            canCreate ? (
              <Button
                variant="outline"
                size="xs"
                onClick={handleCreateProject}
              >
                <Plus className='w-3 h-3' />
                Create Project
              </Button>

            ) : null
          }

        >
          <Empty className='min-h-[60vh]'>
            <EmptyHeader>
              <EmptyMedia>
                <LayoutGrid />
              </EmptyMedia>
              <EmptyTitle>
                No projects yet
              </EmptyTitle>
              <EmptyDescription>
                Get started by creating your first project
              </EmptyDescription>

            </EmptyHeader>
            <EmptyContent>
              <Button onClick={handleCreateProject}>
                <Plus />
                Create project
              </Button>
            </EmptyContent>

          </Empty>

        </WorkspaceLayout >

        <CreateProjectModal
          open={isCreateProjectOpen}
          onClose={() => setIsCreateProjectOpen(false)}
        />
      </>
    )
  }

  if (isLoading) {
    return (
      <>

        <WorkspaceLayout
          title='Projects'
          headerActions={

            canCreate ? (
              <Button
                variant="outline"
                size="xs"
                onClick={handleCreateProject}
              >
                <Plus className='w-3 h-3' />
                Create Project
              </Button>

            ) : null
          }
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='text-foreground font-medium'>
                  Title
                </TableHead>
                <TableHead className='text-foreground font-medium'>
                  Progress
                </TableHead>
                <TableHead className='text-foreground font-medium'>
                  Target Date
                </TableHead>
                <TableHead className='text-foreground font-medium'>
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {
                [1, 2, 3].map((i) => (
                  <TableRow key={i}>
                    <TableCell className='py-3'>
                      <div className='flex items-center gap-3'>
                        <Skeleton className='h-5 w-5' />
                        <Skeleton className='h-4 w-24' />
                      </div>
                    </TableCell>
                    <TableCell className='py-3'>
                      <Skeleton className='h-2 w-20' />
                    </TableCell>
                    <TableCell className='py-3'>
                      <Skeleton className='h-4 w-20' />
                    </TableCell>
                    <TableCell className='py-3'>
                      <Skeleton className='h-5 w-16' />
                    </TableCell>
                  </TableRow>
                ))
              }
            </TableBody>
          </Table>

        </WorkspaceLayout>

        <CreateProjectModal
          open={isCreateProjectOpen}
          onClose={() => setIsCreateProjectOpen(false)}
        />
      </>
    )
  }

  return (
    <>

      <WorkspaceLayout
        title='Projects'
        headerActions={

          canCreate ? (
            <Button
              variant="outline"
              size="xs"
              onClick={handleCreateProject}
            >
              <Plus className='w-3 h-3' />
              Create Project
            </Button>

          ) : null
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='text-foreground font-medium'>
                Title
              </TableHead>
              <TableHead className='text-foreground font-medium'>
                Progress
              </TableHead>
              <TableHead className='text-foreground font-medium'>
                Target Date
              </TableHead>
              <TableHead className='text-foreground font-medium'>
                Status
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {
              projects?.map((project) => {
                if (!project.id || !project.statistics) return null

                const IconComponent = icons[project.icon as keyof typeof icons] || icons.Layout

                const getStatusText = () => {
                  if (project.statistics.totalTasks === 0) return "Not started"
                  if (project.statistics.completionPercentage === 100) return "Complete"
                  return "In progress"
                }

                const getStatusVariant = () => {
                  if (project.statistics.totalTasks === 0) return "secondary"
                  if (project.statistics.completionPercentage === 100) return "default"
                  return "outline"
                }

                return (
                  <TableRow
                    key={project.id}
                    className='cursor-pointer'
                    onClick={() => handleProjectClick(project.id)}
                  >
                    <TableCell className='py-3'>
                      <div className='flex items-center gap-3'>
                        <IconComponent className='w-5 h-5 text-muted-foreground' />
                        <span className='font-medium'>
                          {project.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className='py-3'>
                      <div className='flex items-center gap-2'>
                        <Progress value={project.statistics.completionPercentage} className="w-16 h-2" />
                        <span className='text-sm text-muted-foreground'>
                          {project.statistics.completionPercentage}%
                        </span>
                      </div>
                    </TableCell>


                    <TableCell className='py-3'>
                      <span className='text-sm text-muted-foreground'>
                        {project.statistics.dueDate
                          ? formatDateMedium(project.statistics.dueDate)
                          : 'No due date'}

                      </span>
                    </TableCell>
                    <TableCell className='py-3'>
                      <Badge variant={getStatusVariant()}>
                        {getStatusText()}

                      </Badge>
                    </TableCell>

                  </TableRow>
                )
              })
            }
          </TableBody>
        </Table>

      </WorkspaceLayout>

      <CreateProjectModal
        open={isCreateProjectOpen}
        onClose={() => setIsCreateProjectOpen(false)}
      />
    </>
  )
}


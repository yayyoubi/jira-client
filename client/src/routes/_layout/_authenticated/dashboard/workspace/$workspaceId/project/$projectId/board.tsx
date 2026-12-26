import BoardToolbar from '#/components/board/board-toolbar'
import { ProjectLayout } from '#/components/common/project-layout'
import KanbanBoard from '#/components/kanban-board'
import TaskDetailsSheet from '#/components/task/task-details-sheet'
import { useGetTasks } from '#/hooks/queries/task/use-get-tasks'
import { useGetActiveWorkspaceUsers } from '#/hooks/queries/workspace-users/use-get-active-workspace-users'
import { useTaskFilters } from '#/hooks/use-task-filters'
import useProjectStore from '#/store/project'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useCallback, useEffect } from 'react'
import z from "zod"
const boardSearchSchema = z.object({
  taskId: z.string().optional(),

})

export const Route = createFileRoute(
  '/_layout/_authenticated/dashboard/workspace/$workspaceId/project/$projectId/board',
)({
  component: RouteComponent,
  validateSearch: boardSearchSchema
})

const skeletonColumns = [
  { key: "col-todo", cards: 3 },
  { key: "col-progress", cards: 4 },
  { key: "col-review", cards: 2 },
  { key: "col-done", cards: 1 },
];

function BoardSkeleton() {
  return (
    <div className="flex h-full w-full gap-4 p-4 overflow-hidden">
      {skeletonColumns.map((col) => (
        <div key={col.key} className="flex w-72 shrink-0 flex-col gap-3">
          <div className="flex items-center gap-2 px-1">
            <div className="h-3 w-3 rounded-full bg-muted animate-pulse" />
            <div className="h-4 w-24 rounded bg-muted animate-pulse" />
            <div className="h-4 w-5 rounded bg-muted animate-pulse" />
          </div>
          <div className="flex flex-col gap-2.5">
            {Array.from({ length: col.cards }, (_, i) => `${col.key}-${i}`).map(
              (cardKey) => (
                <div
                  key={cardKey}
                  className="rounded-lg border border-border bg-card p-3 space-y-2.5"
                >
                  <div className="h-3.5 w-4/5 rounded bg-muted animate-pulse" />
                  <div className="h-3 w-3/5 rounded bg-muted animate-pulse" />
                  <div className="flex items-center gap-2 pt-1">
                    <div className="h-5 w-5 rounded-full bg-muted animate-pulse" />
                    <div className="h-3 w-16 rounded bg-muted animate-pulse" />
                  </div>
                </div>
              ),
            )}
          </div>
        </div>
      ))}
    </div>
  );
}


function RouteComponent() {
  const { projectId, workspaceId } = Route.useParams()
  const { taskId } = Route.useSearch()
  const navigate = useNavigate()
  const { project, setProject } = useProjectStore()
  const { data: users } = useGetActiveWorkspaceUsers(workspaceId)
  const { data, isLoading } = useGetTasks(projectId, workspaceId)


  useEffect(() => {
    if (data) {
      setProject(data)
    }
  }, [data, setProject])

  console.log("data", data)
  const {
    filters,
    updateFilter,
    hasActiveFilters,
    clearFilters,
    filteredProject
  } = useTaskFilters(project)

  const handleCloseTaskSheet = useCallback(() => {
    navigate({
      to: ".",
      search: {},
      replace: true
    })
  }, [navigate])
  return (
    <div>
      <ProjectLayout
        projectId={projectId}
        workspaceId={workspaceId}
        activeView='board'
      >

        <div className='relative flex flex-col h-full min-h-0 overflow-hidden'>
          <BoardToolbar
            project={project}
            filters={filters}
            updateFilter={updateFilter}
            clearFilters={clearFilters}
            hasActiveFilters={hasActiveFilters}
            users={users}

          />

          <div className='flex h-full flex-1 overflow-hidden'>

            {
              isLoading ? (
                <BoardSkeleton />) : (
                <KanbanBoard project={project} visibleProject={filteredProject} />
              )
            }


          </div>
          <TaskDetailsSheet
            taskId={taskId}
            projectId={projectId}
            workspaceId={workspaceId}
            onClose={handleCloseTaskSheet}
          />

        </div>

      </ProjectLayout>
    </div>
  )
}

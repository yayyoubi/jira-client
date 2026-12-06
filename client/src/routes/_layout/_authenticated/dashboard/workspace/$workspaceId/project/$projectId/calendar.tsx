import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { addMonths, startOfMonth, subMonths } from 'date-fns'
import { useCallback, useMemo, useState } from 'react'

import MonthGrid from '@/components/calendar/month-grid'
import { buildMonthWeeks } from '@/components/calendar/month-grid-model'
import { ProjectLayout } from '@/components/common/project-layout'
import TaskDetailsSheet from '@/components/task/task-details-sheet'
import { useGetTasks } from '@/hooks/queries/task/use-get-tasks'
import { useIsMobile } from '@/hooks/use-mobile'
import { toScheduledTasks } from '@/lib/task-schedule'
import { useUserPreferencesStore } from '@/store/user-preferences'
import type Task from '@/types/task'
import CalendarToolbar from '#/components/calendar/calendar-toolbar'

type CalendarSearchParams = {
  taskId?: string
}

export const Route = createFileRoute(
  '/_layout/_authenticated/dashboard/workspace/$workspaceId/project/$projectId/calendar',
)({
  component: RouteComponent,
  validateSearch: (search: Record<string, unknown>): CalendarSearchParams => ({
    taskId: typeof search.taskId === 'string' ? search.taskId : undefined,
  }),
})

// Lanes are capped so a busy week cannot push a row taller than the viewport;
// anything past the cap surfaces as a per-day overflow hint.
const MAX_LANES_DESKTOP = 3
const MAX_LANES_MOBILE = 2

function RouteComponent() {
  const { projectId, workspaceId } = Route.useParams()
  const { taskId } = Route.useSearch()
  const navigate = useNavigate()
  const { data: project, isLoading, isError } = useGetTasks(projectId, workspaceId)
  const weekStartsOn = useUserPreferencesStore((state) => state.weekStartsOn)
  const isMobile = useIsMobile()
  const [visibleMonth, setVisibleMonth] = useState(() =>
    startOfMonth(new Date()),
  )

  const scheduledTasks = useMemo(
    () => toScheduledTasks<Task>(project),
    [project],
  )

  const weeks = useMemo(
    () => buildMonthWeeks(visibleMonth, weekStartsOn),
    [visibleMonth, weekStartsOn],
  )

  const handlePreviousMonth = useCallback(() => {
    setVisibleMonth((current) => subMonths(current, 1))
  }, [])

  const handleNextMonth = useCallback(() => {
    setVisibleMonth((current) => addMonths(current, 1))
  }, [])

  const handleToday = useCallback(() => {
    setVisibleMonth(startOfMonth(new Date()))
  }, [])

  const handleOpenTask = useCallback(
    (nextTaskId: string) => {
      navigate({ to: '.', search: { taskId: nextTaskId }, replace: true })
    },
    [navigate],
  )

  const handleCloseTaskSheet = useCallback(() => {
    navigate({ to: '.', search: {}, replace: true })
  }, [navigate])

  return (
    <ProjectLayout
      projectId={projectId}
      workspaceId={workspaceId}
      activeView="calendar"
    >
      <div className="flex h-full min-h-0 flex-col bg-background">
        <CalendarToolbar
          visibleMonth={visibleMonth}
          onPreviousMonth={handlePreviousMonth}
          onNextMonth={handleNextMonth}
          onToday={handleToday}
        />

        {isLoading ? (
          <div className="border-b border-border/80 px-4 py-3 text-center">
            <p className="text-sm text-muted-foreground">{'Loading...'}</p>
          </div>
        ) : isError ? (
          <div className="border-b border-border/80 px-4 py-3 text-center">
            <p className="text-sm font-semibold text-destructive">
              {'Failed to load tasks.'}
            </p>
          </div>
        ) : scheduledTasks.length === 0 ? (
          <div className="border-b border-border/80 px-4 py-3 text-center">
            <p className="text-sm font-semibold text-foreground">
              {'No scheduled tasks'}
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {
                'Add a start date, due date, or both to tasks to place them on the calendar.'
              }
            </p>
          </div>
        ) : null}

        <MonthGrid
          weeks={weeks}
          tasks={scheduledTasks}
          visibleMonth={visibleMonth}
          maxLanes={isMobile ? MAX_LANES_MOBILE : MAX_LANES_DESKTOP}
          projectSlug={project?.slug}
          onOpenTask={handleOpenTask}
        />

        <TaskDetailsSheet
          taskId={taskId}
          projectId={projectId}
          workspaceId={workspaceId}
          onClose={handleCloseTaskSheet}
        />
      </div>
    </ProjectLayout>
  )
}

import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_layout/_authenticated/dashboard/workspace/$workspaceId/project/$projectId/calendar',
)({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div>
      Hello
      "/_layout/_authenticated/dashboard/workspace/$workspaceId/project/$projectId/calendar"!
    </div>
  )
}

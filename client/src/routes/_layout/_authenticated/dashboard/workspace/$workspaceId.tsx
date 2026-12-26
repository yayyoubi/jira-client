import getProjects from '#/fetchers/project/get-projects'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_layout/_authenticated/dashboard/workspace/$workspaceId',
)({
  beforeLoad: async ({ params, location }) => {
    let projects: Awaited<ReturnType<typeof getProjects>>;
    try {
      projects = await getProjects(params.workspaceId)
    } catch (error) {
      return
    }
    const workspaceRoot = `/dashboard/workspace/${params.workspaceId}`
    const isWorkspaceRoot =
      location.pathname === workspaceRoot || location.pathname === `${workspaceRoot}/`

    if (projects?.length !== 1 || !isWorkspaceRoot) return
    throw redirect({
      to: "/dashboard/workspace/$workspaceId/project/$projectId/board",
      params: {
        workspaceId: params.workspaceId,
        projectId: projects[0].id,
      },
      replace: true,
    })
  },

  component: RouteComponent,
})

function RouteComponent() {
  return (
    <Outlet />
  )
}

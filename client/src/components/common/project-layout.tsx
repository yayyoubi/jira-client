import { useState, type ReactNode } from "react"
import Layout from "./layout"
import WorkspaceCrumbSelect from "./header/workspace-crumb-select"
import useGetProject from "#/hooks/queries/project/use-get-project"
import { useLocation, useNavigate } from "@tanstack/react-router"
import ProjectCrumbSelect from "./header/project-crumb-select"
import { Button } from "../ui/button"
import { CalendarDays, CalendarRange, SquareKanban } from "lucide-react"
import { cn } from "#/lib/cn"
import CreateProjectModal from "../create-project-modal"

type ProjectLayoutProps = {
    projectId: string,
    workspaceId: string,
    headerActions?: ReactNode,
    children: ReactNode,
    activeView?: "board" | "calendar" | "gantt"
}
export function ProjectLayout({
    projectId,
    workspaceId,
    headerActions,
    children,
    activeView,
}: ProjectLayoutProps) {
    const navigate = useNavigate()
    const location = useLocation()

    const [isCreateProjectModalOpen, setIsCreateProjectModalOpen] = useState(false)


    const resolvedView = activeView ??
        (location.pathname.includes("/calendar") ? "calendar" : location.pathname.includes("/gantt") ? "gantt" : "board")

    const { data: project } = useGetProject({ id: projectId, workspaceId })
    const handleProjectSwitch = (nextProjectId: string) => {
        navigate({
            to:
                resolvedView === "calendar" ? "/dashboard/workspace/$workspaceId/project/$projectId/calendar" :
                    resolvedView === "gantt" ? "/dashboard/workspace/$workspaceId/project/$projectId/gantt" :
                        "/dashboard/workspace/$workspaceId/project/$projectId/board",
            params: {
                workspaceId,
                projectId: nextProjectId
            }

        })
    }

    const handleNavigateToBoard = () => {
        navigate({
            to: "/dashboard/workspace/$workspaceId/project/$projectId/board",
            params: { workspaceId, projectId }
        })
    }


    const handleNavigateToCalendar = () => {
        navigate({
            to: "/dashboard/workspace/$workspaceId/project/$projectId/calendar",
            params: { workspaceId, projectId }
        })
    }

    const handleNavigateToGantt = () => {
        navigate({
            to: "/dashboard/workspace/$workspaceId/project/$projectId/gantt",
            params: { workspaceId, projectId }
        })
    }
    return (
        <Layout>
            <Layout.Header className="h-11 border-border/80 px-2">
                <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                        <div className="hidden min-w-0 items-center gap-1 md:flex">
                            <WorkspaceCrumbSelect />
                            <span className="text-foreground/30 text-xs">
                                /
                            </span>
                            <ProjectCrumbSelect
                                workspaceId={workspaceId}
                                projectId={projectId}
                                projectName={project?.name}
                                onSelectProject={handleProjectSwitch}
                                onAddProject={() => setIsCreateProjectModalOpen(true)}

                            />
                        </div>
                        <div className="hidden h-8 items-center gap-0.5 rounded-lg border border-border/80 bg-background p-0.5 sm:inline-flex">

                            <Button
                                size="xs"
                                className={cn(
                                    "h-6 gap-1.5 rounded-md px-2 text-xs",
                                    resolvedView !== "board" && "text-muted-foreground",
                                )}
                                onClick={handleNavigateToBoard}
                                variant={resolvedView === "board" ? "secondary" : "ghost"}
                            >
                                <SquareKanban className="size-3.5" />
                                Tasks
                            </Button>
                            <Button
                                size="xs"
                                className={cn(
                                    "h-6 gap-1.5 rounded-md px-2 text-xs",
                                    resolvedView !== "board" && "text-muted-foreground",
                                )}
                                onClick={handleNavigateToCalendar}
                                variant={resolvedView === "calendar" ? "secondary" : "ghost"}
                            >
                                <CalendarRange className="size-3.5" />
                                Calendar
                            </Button>
                            <Button
                                size="xs"
                                className={cn(
                                    "h-6 gap-1.5 rounded-md px-2 text-xs",
                                    resolvedView !== "board" && "text-muted-foreground",
                                )}
                                onClick={handleNavigateToGantt}
                                variant={resolvedView === "gantt" ? "secondary" : "ghost"}
                            >
                                <CalendarDays className="size-3.5" />
                                Gantt
                            </Button>


                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                            {headerActions}
                        </div>
                    </div>
                </div>
            </Layout.Header>

            <Layout.Content>
                {children}
            </Layout.Content>

            <CreateProjectModal
            open={isCreateProjectModalOpen}
            onClose={() => setIsCreateProjectModalOpen(false)}
            />
        </Layout>
    )
}
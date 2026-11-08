import type { ReactNode } from "react"
import Layout from "./layout"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "../ui/breadcrumb"
import useActiveWorkspace from "#/hooks/queries/workspace/use-active-workspace"

type WorkspaceLayoutProps = {
    title: string,
    headerActions?: ReactNode,
    children: ReactNode,
    className?: string
}
export default function WorkspaceLayout({
    title,
    headerActions,
    children,
    className
}: WorkspaceLayoutProps) {
    const { data: workspace } = useActiveWorkspace()
    return (
        <Layout>
            <Layout.Header actions={headerActions} actionsClassName={className}>
                <Breadcrumb className="flex w-full items-center gap-1 text-xs">
                    <BreadcrumbList>
                        <BreadcrumbItem>

                            <BreadcrumbLink>
                                <span className="text-xs font-normal text-card-foreground">

                                    {workspace?.name}
                                </span>
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <span className="text-xs font-normal text-card-foreground">
                                {title}
                            </span>
                        </BreadcrumbItem>

                    </BreadcrumbList>
                </Breadcrumb>

            </Layout.Header>
            <Layout.Content>
                {children}
            </Layout.Content>
        </Layout>

    )
}
import { cn } from "#/lib/cn";
import type { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "../ui/sidebar";
import { AppSidebar } from "../app-sidebar";


type HeaderProps = {
    children: ReactNode,
    className?: string,
    actionsClassName?: string,
    actions?: ReactNode
}
type ContentProps = {
    children: ReactNode,
    className?: string
}
type LayoutProps = {
    children: ReactNode,
    className?: string
}
function LayoutContent({ children, className }: ContentProps) {
    return (
        <div className={cn("flex-1 min-h-0", className)}>
            <div className="h-full">
                {children}
            </div>
        </div>
    )
}


function LayoutHeader({ children, actions, className, actionsClassName }: HeaderProps) {
    return (
        <header
            className={cn(
                "flex h-10 shrink-0 gap-2 transition-[width,height] ease-in-out group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-8 border-b border-border bg-card p-2",
                className,
            )}
        >
            <div className="flex w-full items-center justify-between">
                <div className="flex w-full items-center gap-1">


                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <SidebarTrigger className="-ml-1 h-6 w-6" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="text-[10px]">Toggle Sidebar</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                    <div className="mx-1.5 h-4 w-px shrink-0 bg-border/80" />
                    {children}

                    {
                        actions && (
                            <div className={cn("flex items-center gap-1.5", actionsClassName)}>
                                {actions}
                            </div>
                        )
                    }
                </div>
            </div>
        </header>
    )
}

function Layout({ children, className }: LayoutProps) {
    return (
        <div>
            <SidebarProvider
                defaultOpen
                style={
                    {
                        "--sidebar-width": "calc(var(--spacing) * 60)",
                        "--header-height": "calc(var(--spacing) * 12)",
                    } as React.CSSProperties
                }
            >
                <AppSidebar />
                <SidebarInset className={cn(
                    "m-2 flex flex-1 flex-col overflow-auto rounded-xl border border-border/80 bg-background shadow-sm/5",
                    className,
                )}>
                    {children}
                </SidebarInset>

            </SidebarProvider>

        </div>
    )
}
Layout.Header = LayoutHeader
Layout.Content = LayoutContent

export default Layout
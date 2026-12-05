
import { NavMain } from "#/components/nav-main";
import { NavProjects } from "@/components/nav-projects";
import { ThemeToggleDropdown } from "#/components/theme-toggle-dropdown";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
} from "@/components/ui/sidebar";
import { WorkspaceSwitcher } from "#/components/workspace-switcher";

export function AppSidebar() {
    return (
        <Sidebar
            variant="inset"
            className="border-none pt-1.5"
        >
            <SidebarHeader className="pt-1 pb-1.5">
                <WorkspaceSwitcher />
            </SidebarHeader>
            <SidebarContent className="overflow-hidden gap-1 py-1">
                <NavMain />
                <NavProjects />
            </SidebarContent>
            <SidebarFooter>
                <div className="flex items-center justify-end">
                    <ThemeToggleDropdown />
                </div>
            </SidebarFooter>
        </Sidebar>
    );
}

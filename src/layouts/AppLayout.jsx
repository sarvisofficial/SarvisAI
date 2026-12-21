
import { Outlet } from 'react-router-dom'
import AppSidebar from '@/components/sidebar/Sidebar'
import {
    SidebarProvider,
    SidebarInset,
} from '@/components/ui/sidebar'

export default function AppLayout() {
    return (
        <SidebarProvider>
            <AppSidebar />

            <SidebarInset className="flex h-svh flex-col overflow-hidden bg-background text-foreground">
                <div className="relative min-h-0 flex-1">
                    <Outlet />
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}

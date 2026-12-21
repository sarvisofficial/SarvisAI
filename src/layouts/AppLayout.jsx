
import { Outlet } from 'react-router-dom'

import AppSidebar from '@/components/sidebar/Sidebar'
import { ThemeProvider } from '@/context/ThemeContext'

import {
    SidebarProvider,
    SidebarInset,
} from '@/components/ui/sidebar'

export default function AppLayout() {
    return (
        <ThemeProvider>
            <SidebarProvider>
                <AppSidebar />

                <SidebarInset className="flex h-svh min-w-0 flex-col overflow-hidden bg-background text-foreground">
                    <div className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
                        <Outlet />
                    </div>
                </SidebarInset>
            </SidebarProvider>
        </ThemeProvider>
    )
}

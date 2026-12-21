import { Routes, Route } from 'react-router-dom'
import AppLayout from '@/layouts/AppLayout'
import Home from '@/pages/Home'
import Plugins from '@/pages/Plugins'
import NotFound from '@/pages/NotFound'
import DesktopExtension from '@/pages/extensions/DesktopExtension'
import GoogleExtension from '@/pages/extensions/GoogleExtension'

const AppRoutes = () => {
    return (
        <Routes>
            <Route element={<AppLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/plugins" element={<Plugins />} />
                <Route path="/extensions/desktop" element={<DesktopExtension />} />
                <Route path="/extensions/google" element={<GoogleExtension />} />
                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    )
}

export default AppRoutes

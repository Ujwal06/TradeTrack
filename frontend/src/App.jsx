
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import DashboardLayout from './layout/DashboardLayout'
import Dashboard from './pages/Dashboard'
import Auth from './pages/Auth'
import Trades from './pages/Trades'
import OpenTrade from './pages/OpenTrade'
import CapitalManagement from './pages/CapitalManagement'

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Auth />} />
                <Route path="/signup" element={<Auth />} />

                <Route
                    path="/"
                    element={
                        <DashboardLayout>
                            <Dashboard />
                        </DashboardLayout>
                    }
                />

                <Route
                    path="/trades"
                    element={
                        <DashboardLayout>
                            <Trades />
                        </DashboardLayout>
                    }
                />

                <Route
                    path="/open-trade"
                    element={
                        <DashboardLayout>
                            <OpenTrade />
                        </DashboardLayout>
                    }
                />

                <Route
                    path="/capital"
                    element={
                        <DashboardLayout>
                            <CapitalManagement />
                        </DashboardLayout>
                    }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App

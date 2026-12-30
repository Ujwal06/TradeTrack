
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import DashboardLayout from './layout/DashboardLayout'
import Dashboard from './pages/Dashboard'
import Auth from './pages/Auth'
import Trades from './pages/Trades'
import OpenTrade from './pages/OpenTrade'
import CapitalManagement from './pages/CapitalManagement'

// Check whether a JWT exists and has not expired
function hasValidToken() {
    const token = localStorage.getItem('token')

    if (!token) return false

    try {
        const payload = JSON.parse(
            atob(
                token.split('.')[1]
                    .replace(/-/g, '+')
                    .replace(/_/g, '/')
            )
        )

        return payload.exp && payload.exp * 1000 > Date.now()
    } catch {
        return false
    }
}

// Protect dashboard routes
function ProtectedRoute({ children }) {
    if (!hasValidToken()) {
        localStorage.removeItem('token')
        return <Navigate to="/login" replace />
    }

    return children
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Auth />} />
                <Route path="/signup" element={<Auth />} />

                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <DashboardLayout>
                                <Dashboard />
                            </DashboardLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/trades"
                    element={
                        <ProtectedRoute>
                            <DashboardLayout>
                                <Trades />
                            </DashboardLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/open-trade"
                    element={
                        <ProtectedRoute>
                            <DashboardLayout>
                                <OpenTrade />
                            </DashboardLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/capital"
                    element={
                        <ProtectedRoute>
                            <DashboardLayout>
                                <CapitalManagement />
                            </DashboardLayout>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="*"
                    element={<Navigate to="/login" replace />}
                />
            </Routes>
        </BrowserRouter>
    )
}

export default App

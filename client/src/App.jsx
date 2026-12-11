import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import RoomsPage from './pages/RoomsPage';
import TenantsPage from './pages/TenantsPage';
import BillsPage from './pages/BillsPage';
import PaymentsPage from './pages/PaymentsPage';
import TenantPortalPage from './pages/TenantPortalPage';
import SettingsPage from './pages/SettingsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function AppLayout({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  // Landing page has its own complete custom header and footer
  const isLandingPage = location.pathname === '/';

  if (isLandingPage) {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/70 text-slate-900">
      {isAuthenticated && <Navbar />}
      <main className="flex-1">
        {children}
      </main>
      {isAuthenticated && (
        <footer className="py-6 border-t border-slate-200/80 text-center text-xs text-slate-500 bg-white">
          <p>© 2026 Habitat PG Management System • Automated 2-Roommate Split Architecture</p>
        </footer>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            {/* Public Welcome / Landing Page */}
            <Route path="/" element={<LandingPage />} />

            {/* Authentication & Registration */}
            <Route path="/login" element={<LoginPage />} />

            {/* Platform Admin Route */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute roleRequired="admin">
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />

            {/* Protected Owner Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute roleRequired="owner">
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/rooms"
              element={
                <ProtectedRoute roleRequired="owner">
                  <RoomsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tenants"
              element={
                <ProtectedRoute roleRequired="owner">
                  <TenantsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bills"
              element={
                <ProtectedRoute roleRequired="owner">
                  <BillsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payments"
              element={
                <ProtectedRoute roleRequired="owner">
                  <PaymentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute roleRequired="owner">
                  <SettingsPage />
                </ProtectedRoute>
              }
            />

            {/* Tenant Portal Route */}
            <Route
              path="/tenant-portal"
              element={
                <ProtectedRoute>
                  <TenantPortalPage />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </AuthProvider>
  );
}

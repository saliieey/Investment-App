import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { Skeleton } from './components/ui/Skeleton';

// Code-split pages lazy loading
const Login = lazy(() => import('./pages/Login').then((m) => ({ default: m.Login })));
const Register = lazy(() => import('./pages/Register').then((m) => ({ default: m.Register })));
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const Investments = lazy(() => import('./pages/Investments').then((m) => ({ default: m.Investments })));
const RoiHistory = lazy(() => import('./pages/RoiHistory').then((m) => ({ default: m.RoiHistory })));
const ReferralIncome = lazy(() => import('./pages/ReferralIncome').then((m) => ({ default: m.ReferralIncome })));
const ReferralTree = lazy(() => import('./pages/ReferralTree').then((m) => ({ default: m.ReferralTree })));
const Profile = lazy(() => import('./pages/Profile').then((m) => ({ default: m.Profile })));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 1000 * 60 * 5, // 5 minutes cache
    },
  },
});

const PageLoader = () => (
  <div className="p-6 space-y-4 max-w-7xl mx-auto">
    <Skeleton className="h-24 w-full" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
    <Skeleton className="h-64 w-full" />
  </div>
);

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Dashboard Layout Routes */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="investments" element={<Investments />} />
                <Route path="roi-history" element={<RoiHistory />} />
                <Route path="referral-income" element={<ReferralIncome />} />
                <Route path="referral-tree" element={<ReferralTree />} />
                <Route path="profile" element={<Profile />} />
              </Route>

              {/* Fallback redirect */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

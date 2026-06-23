import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import MainLayout from './layouts/MainLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';

// Components
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Pages
import LandingPage from './pages/LandingPage.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import BinMonitoringPage from './pages/BinMonitoringPage.jsx';
import LeaderboardPage from './pages/LeaderboardPage.jsx';
import RewardsPage from './pages/RewardsPage.jsx';
import DisposalHistoryPage from './pages/DisposalHistoryPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import ContactSupport from './pages/ContactSupport.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<MainLayout><LandingPage /></MainLayout>} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/reset-password/:resettoken" element={<ResetPassword />} />

        {/* Protected Dashboard Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardLayout>
              <StudentDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/bins" element={
          <ProtectedRoute>
            <DashboardLayout>
              <BinMonitoringPage />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="/leaderboard" element={
          <ProtectedRoute>
            <DashboardLayout>
              <LeaderboardPage />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="/rewards" element={
          <ProtectedRoute>
            <DashboardLayout>
              <RewardsPage />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="/history" element={
          <ProtectedRoute>
            <DashboardLayout>
              <DisposalHistoryPage />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="/profile" element={
          <ProtectedRoute>
            <DashboardLayout>
              <ProfilePage />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="/support" element={
          <ProtectedRoute>
            <DashboardLayout>
              <ContactSupport />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        {/* Admin Dashboard (Admin Only) */}
        <Route path="/admin" element={
          <ProtectedRoute adminOnly={true}>
            <DashboardLayout>
              <AdminDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        {/* Fallback Catch-All */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

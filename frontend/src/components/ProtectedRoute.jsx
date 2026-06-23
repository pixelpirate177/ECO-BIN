import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="w-12 h-12 rounded-full border-4 border-eco-500/20 border-t-eco-500 animate-spin"></div>
        <p className="mt-4 text-sm font-semibold text-slate-500 dark:text-slate-400">Verifying session...</p>
      </div>
    );
  }

  // Not logged in -> Redirect to login page
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Admin page accessed by student -> Redirect to standard dashboard
  if (adminOnly && user.role !== 'admin') {
    console.warn(`Unauthorized role [${user.role}] access attempt on admin route. Redirecting.`);
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;

import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const ProtectedRoute: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#0e0e0e] text-[#00daf3]">
        <div className="animate-spin h-8 w-8 border-2 border-[#00daf3] rounded-full border-t-transparent" />
      </div>
    );
  }

  // NOTE: For Step 1, we are just creating the infrastructure. 
  // It redirects to /login if not authenticated, which will be implemented in Step 2.
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

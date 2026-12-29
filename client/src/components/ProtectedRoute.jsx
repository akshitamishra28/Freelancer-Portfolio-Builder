import React from 'react';
import { Navigate } from 'react-router-dom';

// Redirects unauthorized users to the login page
function ProtectedRoute({ user, authLoading, children }) {
  if (authLoading) {
    return (
      <div className="full-page-loader">
        <div className="spinner" />
        <p>Checking your session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;

import { Navigate } from 'react-router-dom';

/**
 * ProtectedRoute component that checks for authentication
 * Redirects to login page if user is not authenticated
 */
function ProtectedRoute({ children }) {
  const authToken = localStorage.getItem('authToken');
  
  // If no auth token, redirect to login page
  if (!authToken) {
    return <Navigate to="/" replace />;
  }
  
  // If authenticated, render the protected component
  return children;
}

export default ProtectedRoute;

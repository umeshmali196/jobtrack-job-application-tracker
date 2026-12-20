import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "./LoadingSpinner";

// Only logged-in users can see these pages
export function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin, initializing } = useAuth();
  const location = useLocation();

  if (initializing) return <LoadingSpinner fullScreen label="Checking your session..." />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />;

  return children;
}

// Login/Register pages: logged-in users are sent to the dashboard
export function PublicRoute({ children }) {
  const { isAuthenticated, initializing } = useAuth();

  if (initializing) return <LoadingSpinner fullScreen label="Loading..." />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return children;
}

export default ProtectedRoute;
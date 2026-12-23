/**
 * Project: Student Management System
 * Component: ProtectedRoute
 * 
 * Route guard component that verifies if an active session exists in LocalStorage/SessionStorage.
 * Unauthenticated users are safely redirected to the Login page.
 */

import { Navigate, useLocation } from 'react-router-dom';
import { getSession } from '../utils/storage.js';

export default function ProtectedRoute({ children }) {
  const location = useLocation();

  // Redirect to login if user is not authenticated
  if (!getSession()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}

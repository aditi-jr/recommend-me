import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import {
  clearAuthSession,
  getAuthSession,
  isAuthenticated,
  isTokenExpired,
} from "@/services/authStorage";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * Gate every authenticated page.
 *
 * If no session is stored, or the stored token has expired (decoded
 * locally — the canonical check still happens server-side), the user
 * is redirected to /login with the original location captured in
 * navigation state so they return after signing in.
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const location = useLocation();
  const session = getAuthSession();
  const tokenInvalid = !session || isTokenExpired(session.token);

  useEffect(() => {
    if (tokenInvalid) {
      clearAuthSession();
    }
  }, [tokenInvalid]);

  if (!isAuthenticated() || tokenInvalid) {
    return <Navigate to="/login" state={{ returnTo: location.pathname }} replace />;
  }

  return <>{children}</>;
}

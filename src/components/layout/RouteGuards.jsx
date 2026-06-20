import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Spinner } from "../common/UI";

export function ProtectedRoute() {
  const { currentUser, loading } = useAuth();
  if (loading) return <Spinner />;
  return currentUser ? <Outlet /> : <Navigate to="/login" replace />;
}
export function RoleRoute({ role }) {
  const { currentUser } = useAuth();
  if (currentUser?.role !== role) return <Navigate to={`/${currentUser?.role || "login"}/dashboard`} replace />;
  return <Outlet />;
}

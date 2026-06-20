import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import DashboardLayout from "../components/layout/DashboardLayout";
import { ProtectedRoute, RoleRoute } from "../components/layout/RouteGuards";
import LoginPage from "../pages/LoginPage";
import DashboardPage from "../pages/DashboardPage";
import WorkPage from "../pages/WorkPage";
import PaymentsPage from "../pages/PaymentsPage";
import AdvancePage from "../pages/AdvancePage";
import ReportsPage from "../pages/ReportsPage";
import ProfilePage from "../pages/ProfilePage";
import NotFoundPage from "../pages/NotFoundPage";

const modules = [
  ["dashboard", <DashboardPage />], ["daily-work", <WorkPage />], ["work-history", <WorkPage history />],
  ["payments", <PaymentsPage />], ["salary-advance", <AdvancePage />], ["reports", <ReportsPage />], ["profile", <ProfilePage />],
];
function RootRedirect() {
  const { currentUser } = useAuth();
  return <Navigate to={currentUser ? `/${currentUser.role}/dashboard` : "/login"} replace />;
}
export default function AppRoutes() {
  return <Routes><Route path="/" element={<RootRedirect />} /><Route path="/login" element={<LoginPage />} /><Route element={<ProtectedRoute />}>
    {["admin", "employee"].map((role) => <Route key={role} element={<RoleRoute role={role} />}><Route path={`/${role}`} element={<DashboardLayout />}>{modules.map(([path, element]) => <Route key={path} path={path} element={element} />)}<Route index element={<Navigate to="dashboard" replace />} /></Route></Route>)}
  </Route><Route path="*" element={<NotFoundPage />} /></Routes>;
}

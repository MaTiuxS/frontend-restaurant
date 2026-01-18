import Cookies from "js-cookie";
import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute() {
  const token = Cookies.get("AUTH_TOKEN");

  if (!token) return <Navigate to="/" replace />;
  return <Outlet />;
}

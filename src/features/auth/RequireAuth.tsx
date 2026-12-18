import { Navigate, Outlet, useLocation } from "react-router";
import type { User } from "./api";
import { useAuthStore } from "./store";

type RequireAuthProps = {
  role?: User["role"];
};

export function RequireAuth({ role }: RequireAuthProps) {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();

  if (!user) {
    const redirect = `${location.pathname}${location.search}${location.hash}`;
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(redirect)}`}
        replace
      />
    );
  }

  if (role && user.role !== role) {
    return <Navigate to="/catalogue" replace />;
  }

  return <Outlet />;
}

import { Link } from "react-router";
import { useAuthStore } from "../store";

export function UserMenu() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  if (!user) return <Link to="/login">Se connecter</Link>;

  return (
    <div className="flex items-center gap-3">
      <Link to="/emprunts">Mes emprunts</Link>
      <span>{user.name}</span>
      <button type="button" onClick={logout}>
        Se déconnecter
      </button>
    </div>
  );
}

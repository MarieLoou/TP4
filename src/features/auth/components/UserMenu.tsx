import { Link } from "react-router";
import { Button } from "@/shared/ui/button";
import { useAuthStore } from "../store";

export function UserMenu() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  if (!user) return <Link to="/login">Se connecter</Link>;

  return (
    <div className="flex items-center gap-3">
      <span>{user.name}</span>
      <Button type="button" variant="ghost" onClick={logout}>
        Se déconnecter
      </Button>
    </div>
  );
}

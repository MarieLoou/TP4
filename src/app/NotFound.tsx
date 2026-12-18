import { Link } from "react-router";

export function NotFound() {
  return (
    <div className="grid gap-4">
      <h1>Page introuvable</h1>
      <Link to="/catalogue">Retour au catalogue</Link>
    </div>
  );
}

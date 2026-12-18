import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { ErrorView } from "@/shared/ui/ErrorView";

export function RouteError() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <div className="grid gap-4">
        <h1>Page introuvable</h1>
        <p>
          {typeof error.data === "string"
            ? error.data
            : "Cette page n'existe pas."}
        </p>
        <Link to="/catalogue">Retour au catalogue</Link>
      </div>
    );
  }

  return (
    <ErrorView
      error={error}
      onRetry={() => {
        window.location.reload();
      }}
    />
  );
}

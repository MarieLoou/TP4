import { HttpError } from "@/shared/api/http";
import { Button } from "@/shared/ui/button";

type ErrorViewProps = {
  error: unknown;
  onRetry: () => void;
};

function errorMessage(error: unknown): string {
  if (error instanceof HttpError) {
    return error.code
      ? `Erreur ${error.status} : ${error.code}`
      : `Erreur HTTP ${error.status}`;
  }
  if (error instanceof Error) return error.message;
  return "Une erreur inattendue est survenue.";
}

export function ErrorView({ error, onRetry }: ErrorViewProps) {
  return (
    <div role="alert" className="grid gap-2">
      <p>{errorMessage(error)}</p>
      <Button type="button" variant="outline" onClick={onRetry}>
        Réessayer
      </Button>
    </div>
  );
}

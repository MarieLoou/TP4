import { useQuery } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "react-router";
import { bookQueries } from "../../books/api/queries";
import { HttpError } from "@/shared/api/http";
import { Availability } from "../../books/components/Availability";
import { ErrorView } from "@/shared/ui/ErrorView";
import { GenreBadge } from "../../books/components/GenreBadge";

export function BookPage() {
  const { bookId } = useParams();
  const location = useLocation();
  const cataloguePath = `/catalogue${location.search}`;
  const query = useQuery({
    ...bookQueries.detail(bookId ?? ""),
    enabled: bookId !== undefined,
  });

  if (!bookId) {
    return <p>Ce livre n'existe pas.</p>;
  }

  if (query.isPending) {
    return <p role="status">Chargement du livre…</p>;
  }

  if (query.isError) {
    if (query.error instanceof HttpError && query.error.status === 404) {
      return (
        <div className="grid gap-4">
          <p>Ce livre n'existe pas.</p>
          <Link to={cataloguePath}>← Retour au catalogue</Link>
        </div>
      );
    }

    return (
      <div className="grid gap-4">
        <Link to={cataloguePath}>← Retour au catalogue</Link>
        <ErrorView
          error={query.error}
          onRetry={() => {
            void query.refetch();
          }}
        />
      </div>
    );
  }

  return (
    <article className="grid gap-4">
      <Link to={cataloguePath}>← Retour au catalogue</Link>
      <h1>{query.data.title}</h1>
      <GenreBadge genre={query.data.genre} />
      <p>{query.data.author}</p>
      <p>{query.data.year}</p>
      <Availability book={query.data} />
    </article>
  );
}

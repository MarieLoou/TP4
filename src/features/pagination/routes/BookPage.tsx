import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "react-router";
import { bookQueries } from "../../books/api/queries";
import { Availability } from "../../books/components/Availability";
import { GenreBadge } from "../../books/components/GenreBadge";

export function BookPage() {
  const { bookId } = useParams();
  const location = useLocation();
  const cataloguePath = `/catalogue${location.search}`;
  const { data: book } = useSuspenseQuery(bookQueries.detail(bookId ?? ""));

  return (
    <article className="grid gap-4">
      <Link to={cataloguePath}>← Retour au catalogue</Link>
      <h1>{book.title}</h1>
      <GenreBadge genre={book.genre} />
      <p>{book.author}</p>
      <p>{book.year}</p>
      <Availability book={book} />
    </article>
  );
}

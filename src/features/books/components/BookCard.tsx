import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Book } from "../api/schemas";
import { bookQueries } from "../api/queries";
import { Availability } from "./Availability";
import { GenreBadge } from "./GenreBadge";
import { Link, useLocation } from "react-router";
import { Button } from "@/shared/ui/button";

type BookCardProps = {
  book: Book;
};

export function BookCard({ book }: BookCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const detailsId = `book-details-${book.id}`;
  const location = useLocation();
  const queryClient = useQueryClient();
  const prefetchBook = () => {
    void queryClient.prefetchQuery(bookQueries.detail(book.id));
  };

  return (
    <article className="grid gap-2 rounded-xl border p-4">
      <h2>{book.title}</h2>
      <GenreBadge genre={book.genre} />
      <p>{book.author}</p>
      <Availability book={book} />
      <Link
        to={`/catalogue/${book.id}${location.search}`}
        onMouseEnter={prefetchBook}
        onFocus={prefetchBook}
      >
        Voir la fiche
      </Link>
      <Button
        type="button"
        aria-expanded={showDetails}
        aria-controls={detailsId}
        onClick={() => setShowDetails((visible) => !visible)}
      >
        {showDetails ? "Moins d'infos" : "Plus d'infos"}
      </Button>
      {showDetails && (
        <dl id={detailsId}>
          <dt>Année</dt>
          <dd>{book.year}</dd>
          <dt>ISBN</dt>
          <dd>{book.isbn}</dd>
        </dl>
      )}
    </article>
  );
}

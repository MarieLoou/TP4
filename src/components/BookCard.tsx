import { useState } from "react";
import type { Book } from "@/domain/book";
import { Availability } from "@/components/Availability";
import { GenreBadge } from "@/components/GenreBadge";
import { Link, useLocation } from "react-router";

type BookCardProps = {
  book: Book;
};

export function BookCard({ book }: BookCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const detailsId = `book-details-${book.id}`;
  const location = useLocation();

  return (
    <article className="grid gap-2 rounded-xl border p-4">
      <h2>{book.title}</h2>
      <GenreBadge genre={book.genre} />
      <p>{book.author}</p>
      <Availability book={book} />
      <Link to={`/catalogue/${book.id}${location.search}`}>Voir la fiche</Link>
      <button
        type="button"
        aria-expanded={showDetails}
        aria-controls={detailsId}
        onClick={() => setShowDetails((visible) => !visible)}
      >
        {showDetails ? "Moins d'infos" : "Plus d'infos"}
      </button>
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

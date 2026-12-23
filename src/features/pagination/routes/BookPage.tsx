import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "react-router";
import { useAuthStore } from "@/features/auth";
import {
  Availability,
  bookQueries,
  GenreBadge,
  useBorrowBook,
} from "@/features/books";
import { HttpError } from "@/shared/api/http";
import { Button } from "@/shared/ui/button";
import { formatDueIn } from "@/shared/lib/format";
import { toast } from "sonner";

function borrowErrorMessage(error: unknown): string {
  if (error instanceof HttpError && error.status === 409) {
    if (error.code === "already_borrowed") {
      return "Quelqu'un vient d'emprunter ce livre.";
    }
    if (error.code === "loan_limit") {
      return "Vous avez déjà 3 emprunts : rendez un livre d'abord.";
    }
  }
  if (error instanceof Error) return error.message;
  return "Une erreur inattendue est survenue.";
}

export function BookPage() {
  const { bookId } = useParams();
  const location = useLocation();
  const cataloguePath = `/catalogue${location.search}`;
  const { data: book } = useSuspenseQuery(bookQueries.detail(bookId ?? ""));
  const user = useAuthStore((state) => state.user);
  const borrow = useBorrowBook();
  const borrowedByCurrentUser = user !== null && book.borrowedBy === user.id;
  const loginRedirect = encodeURIComponent(
    `${location.pathname}${location.search}${location.hash}`,
  );

  return (
    <article className="grid gap-4">
      <Link to={cataloguePath}>← Retour au catalogue</Link>
      <h1>{book.title}</h1>
      <GenreBadge genre={book.genre} />
      <p>{book.author}</p>
      <p>{book.year}</p>
      <Availability book={book} />
      {borrowedByCurrentUser && book.dueDate && (
        <p>
          Vous avez emprunté ce livre : à rendre {formatDueIn(book.dueDate)}.
        </p>
      )}
      {!book.borrowedBy &&
        (user ? (
          <Button
            type="button"
            disabled={borrow.isPending}
            onClick={() => {
              borrow.mutate({ id: book.id, userId: user.id });
              if (borrow.isError === false) {
                toast.success("Livre emprunté")
              }
              else {
                toast.error("Erreur lors de l'emprunt du livre")
              }
            }}
          >
            {borrow.isPending ? "Emprunt…" : "Emprunter"}
          </Button>
        ) : (
          <Link to={`/login?redirect=${loginRedirect}`}>
            Se connecter pour emprunter
          </Link>
        ))}
      {borrow.isError && (
        <p role="alert">{borrowErrorMessage(borrow.error)}</p>
      )}
    </article>
  );
}

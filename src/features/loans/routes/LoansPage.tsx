import { useSuspenseQuery } from "@tanstack/react-query";
import { useCurrentUser } from "@/features/auth";
import { bookQueries, useReturnBook } from "@/features/books";
import { LoanRow } from "../components/LoanRow";
import { toast } from "sonner"

export function LoansPage() {
  const user = useCurrentUser();
  const { data: books } = useSuspenseQuery(bookQueries.borrowedBy(user.id));
  const returnBook = useReturnBook(user.id);

  return (
    <section className="grid gap-4">
      <h1>Mes emprunts</h1>
      {books.length === 0 ? (
        <p>Aucun emprunt en cours.</p>
      ) : (
        <ul>
          {books.map((book) => (
            <LoanRow
              key={book.id}
              book={book}
              onReturn={() => {
                returnBook.mutate(book.id)

                toast.success("Livre rendu",)
              }

              }
              isReturning={
                returnBook.isPending && returnBook.variables === book.id
              }
            />
          ))}
        </ul>
      )}
      {returnBook.isError && (
        <p role="alert">
          Le retour a échoué : le livre est revenu dans la liste.
        </p>
      )}
    </section>
  );
}

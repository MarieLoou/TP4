import type { Book } from "@/domain/book";
import { Availability } from "@/components/Availability";
import { GenreBadge } from "@/components/GenreBadge";

type BookCardProps = {
  book: Book;
};

export function BookCard({ book }: BookCardProps) {

  book.title += " *"

  return (
    <article className="grid gap-2 rounded-xl border p-4">
      <h2>{book.title}</h2>
      <GenreBadge genre={book.genre} />
      <p>{book.author}</p>
      <Availability book={book} />
    </article>
  );
}

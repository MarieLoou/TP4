import type { Book } from "@/domain/book";
import { BookCard } from "@/components/BookCard";

type BookGridProps = {
  books: readonly Book[];
};

export function BookGrid({ books }: BookGridProps) {
  if (books.length === 0) {
    return <p>Aucun livre ne correspond.</p>;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}

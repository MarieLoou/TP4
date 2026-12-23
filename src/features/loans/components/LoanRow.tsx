import { Link } from "react-router";
import { cn } from "cn";
import { GenreBadge, type Book } from "@/features/books";
import { daysUntil, formatDate, formatDueIn } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";

type LoanRowProps = {
  book: Book;
  onReturn: () => void;
  isReturning: boolean;
};

export function LoanRow({ book, onReturn, isReturning }: LoanRowProps) {
  const dueDate = book.dueDate;
  const isOverdue = dueDate !== null && daysUntil(dueDate) < 0;

  return (
    <li className="flex flex-wrap items-center justify-between gap-4 border-b py-4">
      <div className="grid gap-2">
        <Link to={`/catalogue/${book.id}`} className="font-medium">
          {book.title}
        </Link>
        <GenreBadge genre={book.genre} />
        {dueDate ? (
          <p className={cn(isOverdue && "text-red-700")}>
            {isOverdue ? "En retard : " : "À rendre "}
            {formatDueIn(dueDate)} ({formatDate(dueDate)})
          </p>
        ) : (
          <p role="alert">Date de retour indisponible.</p>
        )}
      </div>
      <Button
        type="button"
        disabled={isReturning}
        onClick={onReturn}
      >
        {isReturning ? "Retour…" : "Rendre"}
      </Button>
    </li>
  );
}

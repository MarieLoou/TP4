import type { Book } from "../api/schemas";
import { formatDate } from "@/shared/lib/format";

type AvailabilityProps = {
  book: Pick<Book, "borrowedBy" | "dueDate">;
};

export function Availability({ book }: AvailabilityProps) {
  if (!book.borrowedBy) {
    return <span className="text-emerald-700">Disponible</span>;
  }

  return (
    <span className="text-muted-foreground">
      Emprunté, retour prévu le {formatDate(book.dueDate ?? "")}
    </span>
  );
}

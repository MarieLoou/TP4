import { useQuery } from "@tanstack/react-query";
import { bookQueries } from "@/features/books";

type LoanCountProps = {
  userId: string;
};

export function LoanCount({ userId }: LoanCountProps) {
  const { data, error, isPending } = useQuery(bookQueries.borrowedBy(userId));

  if (data) return <span>({data.length})</span>;
  if (isPending) {
    return <span aria-label="Chargement du nombre d'emprunts">…</span>;
  }

  return (
    <span
      aria-label="Nombre d'emprunts indisponible"
      title={error instanceof Error ? error.message : "Erreur inattendue"}
    >
      (?)
    </span>
  );
}

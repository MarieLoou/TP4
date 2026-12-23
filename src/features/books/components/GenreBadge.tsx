import { cn } from "cn";
import { GENRE_LABELS, type Genre } from "../api/schemas";

const GENRE_COLORS = {
  roman: "bg-amber-100 text-amber-900",
  policier: "bg-red-100 text-red-900",
  sf: "bg-cyan-100 text-cyan-900",
  fantasy: "bg-violet-100 text-violet-900",
  bd: "bg-yellow-100 text-yellow-900",
  jeunesse: "bg-pink-100 text-pink-900",
  essai: "bg-slate-100 text-slate-900",
} satisfies Record<Genre, string>;

type GenreBadgeProps = {
  genre: Genre;
};

export function GenreBadge({ genre }: GenreBadgeProps) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-xs font-medium",
        GENRE_COLORS[genre],
      )}
    >
      {GENRE_LABELS[genre]}
    </span>
  );
}

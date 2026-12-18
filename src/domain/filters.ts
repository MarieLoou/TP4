import { GENRES, type Genre, type Book } from "@/domain/book";

export const SORTS = ["title", "-year"] as const;
export type Sort = (typeof SORTS)[number];

export type Filters = {
  q: string;
  genre: Genre | "tous";
  sort: Sort;
};

export function parseGenre(value: string): Genre | "tous" {
  return GENRES.find((genre) => genre === value) ?? "tous";
}

export function parseSort(value: string): Sort {
  return SORTS.find((sort) => sort === value) ?? "title";
}

export function visibleBooks(
  books: readonly Book[],
  filters: Filters,
): Book[] {
  const query = filters.q.trim().toLocaleLowerCase("fr");

  return books
    .filter(
      (book) => filters.genre === "tous" || book.genre === filters.genre,
    )
    .filter((book) => book.title.toLocaleLowerCase("fr").includes(query))
    .toSorted((a, b) =>
      filters.sort === "title"
        ? a.title.localeCompare(b.title, "fr")
        : b.year - a.year,
    );
}

import { http } from "@/api/http";
import { BookSchema, type Genre } from "@/domain/book";
import { z } from "zod";

export function fetchBooksByGenre(genre: Genre | "tous") {
  const params = new URLSearchParams({ _sort: "title" });
  if (genre !== "tous") params.set("genre", genre);

  return http(`/books?${params.toString()}`, z.array(BookSchema));
}

export function fetchBookById(id: string) {
  return http(`/books/${encodeURIComponent(id)}`, BookSchema);
}

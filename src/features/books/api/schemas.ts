import { z } from "zod";

export const GENRES = ["roman", "policier", "sf", "fantasy", "bd", "jeunesse", "essai"] as const;

export type Genre = typeof GENRES[number];

export const GENRE_LABELS = {
  roman: "Roman",
  policier: "Policier",
  sf: "Science-fiction",
  fantasy: "Fantasy",
  bd: "Bande dessinée",
  jeunesse: "Jeunesse",
  essai: "Essai",
} satisfies Record<Genre, string>;


export function isValidIsbn13(isbn: string): boolean {
  if (!/^\d{13}$/.test(isbn)) return false;

  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(isbn[i]) * (i % 2 === 0 ? 1 : 3);
  }

  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit === Number(isbn[12]);
}

export const BookInputSchema = z.object({
  isbn: z
    .string("L'ISBN compte 13 chiffres")
    .trim()
    .length(13, "L'ISBN compte 13 chiffres")
    .regex(/^\d{13}$/, "L'ISBN compte 13 chiffres")
    .refine(isValidIsbn13, "Clé de contrôle invalide"),
  title: z.string().trim().min(1, "Titre obligatoire"),
  author: z.string().trim().min(1, "Auteur obligatoire"),
  genre: z.enum(GENRES, "Genre inconnu"),
  year: z
    .number("Année obligatoire")
    .int("Année invalide")
    .min(1450, "Année invalide")
    .max(new Date().getFullYear(), "Année invalide"),
});

export const BookSchema = BookInputSchema.extend({
  id: z.string(),
  borrowedBy: z.string().nullable(),
  dueDate: z.iso.date().nullable(),
});

export type BookInput = z.infer<typeof BookInputSchema>;
export type Book = z.infer<typeof BookSchema>;
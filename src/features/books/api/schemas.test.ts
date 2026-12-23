import { describe, expect, it } from "vitest";
import { z } from "zod";
import { BookInputSchema, isValidIsbn13 } from "./schemas";

describe("book schemas", () => {
  it("validates ISBN-13 check digits", () => {
    expect(isValidIsbn13("9782253063339")).toBe(true);
    expect(isValidIsbn13("9782253063338")).toBe(false);
    expect(isValidIsbn13("978225306333")).toBe(false);
  });

  it("returns French validation messages for invalid input", () => {
    const result = BookInputSchema.safeParse({
      isbn: "9782253063338",
      title: " ",
      author: "",
      genre: "unknown",
      year: "1991",
    });
    expect(result.success).toBe(false);
    if (result.success) return;

    const errors = z.flattenError(result.error).fieldErrors;
    expect(errors.isbn).toContain("Clé de contrôle invalide");
    expect(errors.title).toContain("Titre obligatoire");
    expect(errors.author).toContain("Auteur obligatoire");
    expect(errors.genre).toContain("Genre inconnu");
    expect(errors.year).toContain("Année obligatoire");
  });
});

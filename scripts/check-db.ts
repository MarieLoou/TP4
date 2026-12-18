import { readFile } from "node:fs/promises";
import { BookSchema } from "../src/features/books/api/schemas.ts";
import { z } from "zod";

const file = process.argv[2] ?? "db.json";
const db = JSON.parse(await readFile(file, "utf8")) as { books?: unknown[] };

if (!Array.isArray(db.books)) {
  throw new Error(`Le fichier ${file} ne contient pas de tableau books.`);
}

let validCount = 0;
let invalidCount = 0;

for (const [index, book] of db.books.entries()) {
  const result = BookSchema.safeParse(book);

  if (result.success) {
    validCount++;
  } else {
    invalidCount++;
    const number = index + 1;
    console.error(`Livre n°${number} refusé :`);
    console.error(z.prettifyError(result.error));
  }
}

console.log(`${validCount} livres valides.`);
if (invalidCount > 0) {
  console.log(`${invalidCount} livres refusés.`);
}

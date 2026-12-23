import { http, HttpResponse } from "msw";
import type { Book } from "@/features/books";

const initialBooks: Book[] = [
  {
    id: "1",
    isbn: "9782526018158",
    title: "Fondation",
    author: "Isaac Asimov",
    genre: "sf",
    year: 1951,
    borrowedBy: "u2",
    dueDate: "2026-12-30",
  },
  {
    id: "2",
    isbn: "9782625276015",
    title: "Dune",
    author: "Frank Herbert",
    genre: "sf",
    year: 1965,
    borrowedBy: "u2",
    dueDate: "2026-11-20",
  },
  {
    id: "3",
    isbn: "9780000000002",
    title: "Le Petit Prince",
    author: "Antoine de Saint-Exupéry",
    genre: "roman",
    year: 1943,
    borrowedBy: null,
    dueDate: null,
  },
  {
    id: "4",
    isbn: "9780000000019",
    title: "Le Chien des Baskerville",
    author: "Arthur Conan Doyle",
    genre: "policier",
    year: 1902,
    borrowedBy: null,
    dueDate: null,
  },
];

export const lea = {
  id: "u2",
  email: "lea@mediatheque.fr",
  name: "Léa Martin",
  role: "member" as const,
};

export const admin = {
  id: "u1",
  email: "admin@mediatheque.fr",
  name: "Camille Admin",
  role: "admin" as const,
};

let books: Book[] = [];

export function resetBooks() {
  books = structuredClone(initialBooks);
}

resetBooks();

export const handlers = [
  http.get("*/api/books", ({ request }) => {
    const url = new URL(request.url);
    const title = url.searchParams.get("title:contains")?.toLocaleLowerCase();
    const genre = url.searchParams.get("genre");
    const borrowedBy = url.searchParams.get("borrowedBy");
    const sort = url.searchParams.get("_sort");
    const filteredBooks = books
      .filter((book) => !title || book.title.toLocaleLowerCase().includes(title))
      .filter((book) => !genre || book.genre === genre)
      .filter((book) => !borrowedBy || book.borrowedBy === borrowedBy)
      .sort((a, b) => {
        if (sort === "dueDate") {
          return (a.dueDate ?? "").localeCompare(b.dueDate ?? "");
        }
        if (sort === "-year") return b.year - a.year;
        if (sort === "title") return a.title.localeCompare(b.title);
        return 0;
      });

    const page = Number(url.searchParams.get("_page"));
    const perPage = Number(url.searchParams.get("_per_page"));
    if (Number.isInteger(page) && page > 0 && perPage > 0) {
      const start = (page - 1) * perPage;
      return HttpResponse.json({
        data: filteredBooks.slice(start, start + perPage),
        items: filteredBooks.length,
        pages: Math.ceil(filteredBooks.length / perPage),
      });
    }

    return HttpResponse.json(filteredBooks);
  }),

  http.get("*/api/books/:id", ({ params }) => {
    const book = books.find((item) => item.id === params.id);
    return book
      ? HttpResponse.json(book)
      : HttpResponse.json({ error: "not_found" }, { status: 404 });
  }),

  http.post("*/api/books", async ({ request }) => {
    const input = (await request.json()) as Omit<
      Book,
      "id" | "borrowedBy" | "dueDate"
    >;
    if (books.some((book) => book.isbn === input.isbn)) {
      return HttpResponse.json({ error: "isbn_taken" }, { status: 409 });
    }
    const book: Book = {
      ...input,
      id: String(Math.max(0, ...books.map((item) => Number(item.id))) + 1),
      borrowedBy: null,
      dueDate: null,
    };
    books.push(book);
    return HttpResponse.json(book, { status: 201 });
  }),

  http.patch("*/api/books/:id", async ({ params, request }) => {
    const book = books.find((item) => item.id === params.id);
    if (!book) {
      return HttpResponse.json({ error: "not_found" }, { status: 404 });
    }
    const changes = (await request.json()) as Partial<Book>;
    if (changes.borrowedBy) {
      if (book.borrowedBy) {
        return HttpResponse.json(
          { error: "already_borrowed" },
          { status: 409 },
        );
      }
      const userLoans = books.filter(
        (item) => item.borrowedBy === changes.borrowedBy,
      );
      if (userLoans.length >= 3) {
        return HttpResponse.json({ error: "loan_limit" }, { status: 409 });
      }
    }
    Object.assign(book, changes);
    return HttpResponse.json(book);
  }),

  http.post("*/api/login", async ({ request }) => {
    const credentials = (await request.json()) as {
      email?: string;
      password?: string;
    };
    if (
      credentials.email === lea.email &&
      credentials.password === "lea"
    ) {
      return HttpResponse.json(lea);
    }
    if (
      credentials.email === admin.email &&
      credentials.password === "admin"
    ) {
      return HttpResponse.json(admin);
    }
    return HttpResponse.json(
      { error: "invalid_credentials" },
      { status: 401 },
    );
  }),
];


import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import type { Book } from "@/features/books";
import { renderApp } from "@/test/render-app";
import { server } from "@/test/server";

function createBook(index: number): Book {
  const prefix = `978000000${String(index).padStart(3, "0")}`;
  const sum = [...prefix].reduce(
    (total, digit, position) =>
      total + Number(digit) * (position % 2 === 0 ? 1 : 3),
    0,
  );
  const checkDigit = (10 - (sum % 10)) % 10;

  return {
    id: String(index),
    isbn: `${prefix}${checkDigit}`,
    title: `Livre ${index}`,
    author: "Auteur test",
    genre: "sf",
    year: 2027 - index,
    borrowedBy: null,
    dueDate: null,
  };
}

describe("new releases page", () => {
  it("charge les nouveautés par pages de huit", async () => {
    const books = Array.from({ length: 9 }, (_, index) =>
      createBook(index + 1),
    );
    const requests: URL[] = [];
    server.use(
      http.get("*/api/books", ({ request }) => {
        const url = new URL(request.url);
        requests.push(url);
        const page = Number(url.searchParams.get("_page"));
        return HttpResponse.json({
          data: books.slice((page - 1) * 8, page * 8),
          items: books.length,
          pages: 2,
        });
      }),
    );
    const { user } = renderApp("/nouveautes");

    expect(
      await screen.findByRole("heading", { name: "Livre 8" }),
    ).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Livre 9" })).toBeNull();
    expect(requests[0]?.searchParams.get("_per_page")).toBe("8");
    expect(requests[0]?.searchParams.get("_sort")).toBe("-year");

    await user.click(screen.getByRole("button", { name: "Charger plus" }));
    expect(
      await screen.findByRole("heading", { name: "Livre 9" }),
    ).toBeVisible();
    await waitFor(() => {
      expect(requests.map((url) => url.searchParams.get("_page"))).toEqual([
        "1",
        "2",
      ]);
    });
  });
});

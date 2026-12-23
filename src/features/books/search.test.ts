import { describe, expect, it } from "vitest";
import { parseCatalogSearch } from "../pagination/search";

describe("parseCatalogSearch", () => {
  it("uses defaults for an empty URL", () => {
    expect(parseCatalogSearch(new URLSearchParams())).toEqual({
      q: "",
      genre: "tous",
      sort: "title",
      page: 1,
    });
  });

  it("replaces invalid values with defaults and coerces page to a number", () => {
    expect(
      parseCatalogSearch(
        new URLSearchParams("genre=poesie&sort=prix&page=-3"),
      ),
    ).toEqual({
      q: "",
      genre: "tous",
      sort: "title",
      page: 1,
    });
    expect(parseCatalogSearch(new URLSearchParams("page=2")).page).toBe(2);
  });
});

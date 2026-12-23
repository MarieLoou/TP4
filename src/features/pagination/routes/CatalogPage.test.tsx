import { act, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderApp } from "@/test/render-app";
import { server } from "@/test/server";

describe("catalogue routes", () => {
  it("affiche le catalogue, filtre par genre et écrit le filtre dans l'URL", async () => {
    const { user, router } = renderApp("/catalogue");

    expect(await screen.findByRole("heading", { name: "Dune" })).toBeVisible();
    await user.selectOptions(screen.getByLabelText("Genre"), "sf");

    expect(await screen.findByText("2 livres")).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Le Petit Prince" }),
    ).not.toBeInTheDocument();
    await waitFor(() => {
      expect(router.state.location.search).toBe("?genre=sf");
    });
  });

  it("relit le filtre depuis l'URL", async () => {
    renderApp("/catalogue?genre=sf");

    expect(await screen.findByRole("heading", { name: "Fondation" })).toBeVisible();
    expect(screen.getByLabelText("Genre")).toHaveValue("sf");
    expect(screen.getByText("2 livres")).toBeInTheDocument();
  });

  it("attend 300 ms après la saisie avant d'écrire la recherche dans l'URL", async () => {
    const { router } = renderApp("/catalogue");
    await screen.findByRole("heading", { name: "Dune" });

    vi.useFakeTimers();
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      await user.type(screen.getByLabelText("Titre"), "Dune");
      await act(async () => {
        await vi.advanceTimersByTimeAsync(299);
      });
      expect(router.state.location.search).toBe("");

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1);
      });
      expect(router.state.location.search).toBe("?q=Dune");
    } finally {
      vi.useRealTimers();
    }
  });

  it("affiche l'erreur serveur", async () => {
    server.use(
      http.get("*/api/books", () =>
        HttpResponse.json({ error: "server_error" }, { status: 500 }),
      ),
    );
    renderApp("/catalogue");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Erreur 500 : server_error",
    );
  });

  it("affiche la 404 d'une fiche inexistante", async () => {
    renderApp("/catalogue/999");

    expect(
      await screen.findByRole("heading", { name: "Page introuvable" }),
    ).toBeVisible();
    expect(screen.getByText("Ce livre n'existe pas.")).toBeInTheDocument();
  });
});

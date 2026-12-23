import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse, delay } from "msw";
import { describe, expect, it } from "vitest";
import { lea } from "@/test/handlers";
import { renderApp } from "@/test/render-app";
import { server } from "@/test/server";

describe("loans route", () => {
  it("retire optimistement un livre pendant le traitement du retour", async () => {
    server.use(
      http.patch("*/api/books/:id", async () => {
        await delay("infinite");
        return new HttpResponse();
      }),
    );
    const user = userEvent.setup();
    renderApp("/emprunts", { user: lea });

    const bookLink = await screen.findByRole("link", { name: "Fondation" });
    const loanRow = bookLink.closest("li");
    expect(loanRow).not.toBeNull();
    await user.click(within(loanRow as HTMLElement).getByRole("button", { name: "Rendre" }));

    await waitFor(() => {
      expect(screen.queryByRole("link", { name: "Fondation" })).not.toBeInTheDocument();
    });
  });

  it("restaure le livre après un retour en erreur", async () => {
    server.use(
      http.patch("*/api/books/:id", () =>
        HttpResponse.json({ error: "server_error" }, { status: 500 }),
      ),
    );
    const user = userEvent.setup();
    renderApp("/emprunts", { user: lea });

    const bookLink = await screen.findByRole("link", { name: "Fondation" });
    const loanRow = bookLink.closest("li");
    expect(loanRow).not.toBeNull();
    await user.click(within(loanRow as HTMLElement).getByRole("button", { name: "Rendre" }));

    expect(
      await screen.findByText(
        "Le retour a échoué : le livre est revenu dans la liste.",
      ),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Fondation" })).toBeInTheDocument();
  });
});

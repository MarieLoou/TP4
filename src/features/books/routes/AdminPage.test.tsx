import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { admin, lea } from "@/test/handlers";
import { renderApp } from "@/test/render-app";

async function openForm(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Nouveau livre" }));
}

async function fillValidBook(
  user: ReturnType<typeof userEvent.setup>,
  isbn: string,
) {
  await user.type(screen.getByLabelText("Titre"), "Les Fourmis");
  await user.type(screen.getByLabelText("Auteur"), "Bernard Werber");
  await user.type(screen.getByLabelText("ISBN"), isbn);
  await user.type(screen.getByLabelText("Année"), "1991");
}

describe("admin route", () => {
  it("redirige un membre vers le catalogue", async () => {
    const { router } = renderApp("/admin", { user: lea });

    expect(
      await screen.findByRole("heading", { name: "Catalogue" }),
    ).toBeVisible();
    expect(router.state.location.pathname).toBe("/catalogue");
  });

  it("affiche les erreurs des champs requis", async () => {
    const user = userEvent.setup();
    renderApp("/admin", { user: admin });
    await screen.findByRole("heading", { name: "Administration" });
    await openForm(user);
    await user.click(screen.getByRole("button", { name: "Ajouter le livre" }));

    expect(await screen.findByText("Titre obligatoire")).toBeVisible();
    expect(screen.getByText("Auteur obligatoire")).toBeVisible();
    expect(screen.getByText("L'ISBN compte 13 chiffres")).toBeVisible();
    expect(screen.getByText("Année obligatoire")).toBeVisible();
  });

  it("affiche un message si l'ISBN existe déjà", async () => {
    const user = userEvent.setup();
    renderApp("/admin", { user: admin });
    await screen.findByRole("heading", { name: "Administration" });
    await openForm(user);
    await fillValidBook(user, "9782625276015");
    await user.click(screen.getByRole("button", { name: "Ajouter le livre" }));

    expect(
      await screen.findByText("Cet ISBN est déjà au catalogue"),
    ).toBeVisible();
  });

  it("crée un livre puis ouvre sa fiche", async () => {
    const user = userEvent.setup();
    const { router } = renderApp("/admin", { user: admin });
    await screen.findByRole("heading", { name: "Administration" });
    await openForm(user);
    await fillValidBook(user, "9782253063339");
    await user.click(screen.getByRole("button", { name: "Ajouter le livre" }));

    expect(
      await screen.findByRole("heading", { name: "Les Fourmis" }),
    ).toBeVisible();
    expect(router.state.location.pathname).toBe("/catalogue/5");
  });
});

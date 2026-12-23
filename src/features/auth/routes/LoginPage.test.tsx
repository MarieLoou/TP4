import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderApp } from "@/test/render-app";

describe("login route", () => {
  it("connects and returns to a protected page", async () => {
    const { user, router } = renderApp("/emprunts");

    expect(
      await screen.findByRole("heading", { name: "Se connecter" }),
    ).toBeVisible();
    await user.type(screen.getByLabelText("E-mail"), "lea@mediatheque.fr");
    await user.type(screen.getByLabelText("Mot de passe"), "lea");
    await user.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(
      await screen.findByRole("heading", { name: "Mes emprunts" }),
    ).toBeVisible();
    expect(router.state.location.pathname).toBe("/emprunts");
  });

  it("shows invalid credentials and keeps the email", async () => {
    const user = userEvent.setup();
    renderApp("/login");

    await user.type(screen.getByLabelText("E-mail"), "lea@mediatheque.fr");
    await user.type(screen.getByLabelText("Mot de passe"), "incorrect");
    await user.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(
      await screen.findByText("E-mail ou mot de passe incorrect."),
    ).toBeVisible();
    expect(screen.getByLabelText("E-mail")).toHaveValue(
      "lea@mediatheque.fr",
    );
  });
});

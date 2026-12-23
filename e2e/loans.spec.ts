import { expect, test } from "@playwright/test";

test.afterEach(async ({ request }) => {
  const response = await request.patch("http://127.0.0.1:3001/books/12", {
    data: { borrowedBy: null, dueDate: null },
  });
  expect(response.ok()).toBe(true);
});

test("Tom emprunte Fondation puis le rend", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill("tom@mediatheque.fr");
  await page.getByLabel("Mot de passe").fill("tom");
  await page.getByRole("button", { name: "Se connecter" }).click();

  await expect(
    page.getByRole("heading", { name: "Catalogue" }),
  ).toBeVisible();
  await page.goto("/catalogue/12");
  await expect(
    page.getByRole("heading", { name: "Fondation" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Emprunter" }).click();
  await expect(
    page.getByText(/^Vous avez emprunté ce livre/),
  ).toBeVisible();

  await page.getByRole("link", { name: /Mes emprunts/ }).click();
  await expect(
    page.getByRole("heading", { name: "Mes emprunts" }),
  ).toBeVisible();
  const foundationLoan = page.locator("li").filter({ hasText: "Fondation" });
  await expect(foundationLoan).toBeVisible();

  await foundationLoan.getByRole("button", { name: "Rendre" }).click();
  await expect(foundationLoan).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Mes emprunts" }),
  ).toBeVisible();
});

import { expect, test } from "@playwright/test";

test("a página inicial abre e navega para campanhas", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.locator('a[href="/campanhas"]').filter({ hasText: /começar uma campanha/i }).click();

  await expect(page).toHaveURL(/\/campanhas$/);
  await expect(page.getByRole("heading", { name: "Campanhas" })).toBeVisible();
});

test("a tela inicial renderiza em viewport móvel", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator('a[href="/campanhas"]').filter({ hasText: /entrar na mesa/i })).toBeVisible();
  const documentWidth = await page.locator("body").evaluate((body) => body.scrollWidth);
  expect(documentWidth).toBeLessThanOrEqual(375);
});

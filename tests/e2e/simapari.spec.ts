import { expect, test } from "@playwright/test";

test.describe("Simapari Public & Admin Flows", () => {
  test("homepage, search, and article detail render cleanly", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Simapari/i);

    await page.goto("/search?q=energy");
    await expect(page.getByRole("heading", { name: /Search Simapari/i })).toBeVisible();

    await page.goto("/news/cross-border-energy-corridor-milestone");
    await expect(
      page.getByRole("heading", { level: 1, name: /Cross-border energy corridor/i })
    ).toBeVisible();
  });

  test("unauthenticated admin access redirects to login and valid login opens dashboard", async ({
    page,
  }) => {
    await page.goto("/admin/dashboard");
    await expect(page).toHaveURL(/\/admin\/login/);

    await page.getByLabel("Email Address").fill("admin@simapari.com");
    await page.getByLabel("Password").fill("SimapariAdmin#2026");
    await page.getByRole("button", { name: "Sign In" }).click();

    await expect(page).toHaveURL(/\/admin\/dashboard/);
    await expect(page.getByRole("heading", { name: "Newsroom Overview" })).toBeVisible();
  });
});

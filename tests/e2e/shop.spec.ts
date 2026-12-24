import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("tab-shop")).toBeVisible();
});

test("search and category filter narrow the catalog", async ({ page }) => {
  await page.getByTestId("search-input").fill("waterproof speaker");
  await expect(page.getByTestId("product-au-05")).toBeVisible();
  await expect(page.getByTestId("product-co-01")).toHaveCount(0);

  await page.getByTestId("search-input").fill("");
  await page.getByTestId("cat-fitness").click();
  await expect(page.getByTestId("result-count")).toHaveText("5 products");
});

test("product details, add to cart, quantities, totals and checkout", async ({ page }) => {
  await page.getByTestId("product-au-01").click();
  await expect(page.getByTestId("product-sheet")).toContainText("Pulse Air Buds");
  await page.getByTestId("sheet-add").click();
  await expect(page.getByTestId("cart-badge")).toHaveText("1");

  await page.getByTestId("add-fi-03").click(); // $19 jump rope
  await expect(page.getByTestId("cart-badge")).toHaveText("2");

  await page.getByTestId("tab-cart").click();
  // $59 + $19 = $78: over the $75 free-shipping threshold.
  await expect(page.getByTestId("cart-total")).toHaveText("$78");
  await page.getByRole("button", { name: "Decrease Rebound Jump Rope" }).click();
  // $59 alone: below the threshold, so $6 shipping is added.
  await expect(page.getByTestId("cart-total")).toHaveText("$65");
  await expect(page.getByText("Add $16 more for free shipping")).toBeVisible();

  await page.getByTestId("checkout").click();
  await expect(page.getByTestId("order-confirmed")).toContainText("Order placed");
  await expect(page.getByTestId("cart-badge")).toHaveCount(0);
});

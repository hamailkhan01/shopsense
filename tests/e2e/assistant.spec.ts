import { expect, test } from "@playwright/test";

async function ask(page: import("@playwright/test").Page, text: string) {
  await page.getByTestId("chat-input").fill(text);
  await page.getByTestId("chat-send").click();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("tab-assistant").click();
});

test("recommends in-budget products through the API and adds one to the cart", async ({ page }) => {
  await ask(page, "Wireless earbuds for running under $100");
  const reply = page.getByTestId("msg-bot").last();
  await expect(reply).toContainText("Pulse Air Buds");
  await expect(reply).toContainText("API"); // answered by /api/assistant, not the on-device fallback
  await expect(page.getByTestId("rec-au-01")).toBeVisible();
  await expect(page.getByTestId("rec-au-02")).toHaveCount(0); // $149: over budget

  await page.getByTestId("rec-add-au-01").click();
  await expect(page.getByTestId("cart-badge")).toHaveText("1");
});

test("follow-up questions use the conversation", async ({ page }) => {
  await ask(page, "noise cancelling headphones for flights");
  await expect(page.getByTestId("rec-au-03")).toBeVisible();
  await page.getByRole("button", { name: "Anything cheaper?" }).click();
  await expect(page.getByTestId("msg-bot")).toHaveCount(2);
  await expect(page.getByTestId("msg-bot").last()).not.toContainText("Atlas Over-Ear 700 ($229)");
});

test("compares two products and is honest when nothing fits", async ({ page }) => {
  await ask(page, "Compare Atlas Over-Ear 700 and Pulse Pro ANC Buds");
  await expect(page.getByTestId("msg-bot").last()).toContainText("saves you $80");
  await ask(page, "waterproof speaker under $20");
  await expect(page.getByTestId("msg-bot").last()).toContainText("Nothing in our catalog matches");
});

test("the API rejects bad requests", async ({ request }) => {
  expect((await request.post("/api/assistant", { data: {} })).status()).toBe(400);
  const ok = await request.get("/api/products?category=outdoor&sort=price-asc");
  expect(ok.status()).toBe(200);
  const body = await ok.json();
  expect(body.data[0].price).toBeLessThanOrEqual(body.data[1].price);
});

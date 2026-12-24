import { defineConfig, devices } from "@playwright/test";

const PORT = 3600;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"], browserName: "chromium" } },
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
  ],
  // Run `npm run build:web` first: this serves the exported app + the API like Vercel does.
  webServer: { command: "npm run serve", port: PORT, reuseExistingServer: !process.env.CI, env: { PORT: String(PORT) } },
});

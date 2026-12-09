// @ts-check
const { defineConfig, devices } = require("@playwright/test");

// Die App braucht http(s) für den Service Worker, daher ein kleiner lokaler Server.
module.exports = defineConfig({
  testDir: "tests",
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  webServer: {
    command: "python3 -m http.server 4173",
    url: "http://localhost:4173/index.html",
    reuseExistingServer: !process.env.CI,
    stderr: "ignore",
  },
  use: {
    baseURL: "http://localhost:4173/",
    // Optional: vorhandenen Chrome nutzen statt des Playwright-Browsers
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  projects: [
    { name: "Handy", use: { ...devices["Pixel 7"] } },
    { name: "Desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } } },
  ],
});

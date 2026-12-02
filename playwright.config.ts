import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.HSB_TEST_URL || "http://127.0.0.1:3918";
export default defineConfig({
  testDir: "./tests",
  timeout: 35_000,
  use: { baseURL, trace: "retain-on-failure" },
  projects: [{ name: "Chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: process.env.HSB_TEST_URL
    ? undefined
    : {
        command:
          "npm run start -- --listen tcp://127.0.0.1:3918 --no-clipboard",
        url: baseURL,
        reuseExistingServer: !process.env.CI,
      },
});

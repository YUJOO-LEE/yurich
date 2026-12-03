import { defineConfig, devices } from '@playwright/test';

const mobileChromeOnly = /@mobile-chrome\b/;
const withoutChromium = {
  testIgnore: '**/ime.spec.ts',
  grepInvert: mobileChromeOnly,
};

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'line',
  use: { baseURL: 'http://localhost:5198' },
  webServer: {
    command: 'pnpm exec vite --port 5198 --strictPort',
    url: 'http://localhost:5198/tests/harness/',
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, grepInvert: mobileChromeOnly },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, ...withoutChromium },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, ...withoutChromium },
    { name: 'mobile-safari', use: { ...devices['iPhone 15'] }, ...withoutChromium },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
  ],
});

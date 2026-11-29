import { defineConfig, devices } from '@playwright/test'

const FRONTEND_URL = 'http://localhost:5173'
const BACKEND_READY_URL = 'http://localhost:3000/ready'

export default defineConfig({
  testDir: './e2e',
  // The suite shares one dev database and the backend rate limiters, so tests
  // run sequentially in a single worker.
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: FRONTEND_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // AGENTS.md forbids starting dev servers automatically, with one sanctioned
  // exception: this suite. Servers that are already running are reused and
  // never restarted (reuseExistingServer), so a manual dev environment is not
  // disturbed; cold ports are started only for the duration of the run.
  webServer: [
    {
      command: 'npm run dev',
      cwd: '../Back',
      url: BACKEND_READY_URL,
      reuseExistingServer: true,
      timeout: 60_000,
      stdout: 'ignore',
      stderr: 'pipe',
    },
    {
      command: 'npm run dev',
      url: FRONTEND_URL,
      reuseExistingServer: true,
      timeout: 60_000,
    },
  ],
})

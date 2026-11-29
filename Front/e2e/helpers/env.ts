// Local E2E credentials: these mirror the local-only prisma seed
// (Back/prisma/seed.ts is gitignored). Override them with the
// E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD environment variables when your local
// seed differs — the suite never runs against production data.
export const E2E_ADMIN_EMAIL =
  process.env.E2E_ADMIN_EMAIL ?? 'jasseyda@jasseyda.com'

export const E2E_ADMIN_PASSWORD =
  process.env.E2E_ADMIN_PASSWORD ?? 'Admin123!'

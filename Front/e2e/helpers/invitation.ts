import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// @ts-ignore -- Back owns the generated Prisma client; this local-only helper
// reuses it instead of duplicating a database dependency inside Front.
import { PrismaClient } from '../../../Back/node_modules/@prisma/client/index.js'

const readDatabaseUrl = (): string => {
  const envPath = resolve(process.cwd(), '../Back/.env')
  const contents = readFileSync(envPath, 'utf8')
  const match = contents.match(/^DATABASE_URL\s*=\s*"?([^"\r\n]+)"?/m)
  const databaseUrl = match?.[1]

  if (!databaseUrl) {
    throw new Error(`DATABASE_URL not found in ${envPath}`)
  }

  return databaseUrl
}

// Invitation delivery is best-effort and the token is stored hashed, so the
// activation URL is read from the queued outbox payload (the documented QA
// fallback). The suite runs sequentially and reads this right after inviting,
// so the newest INVITATION row is always the one under test.
export async function readInvitationUrl(email: string): Promise<string> {
  const prisma = new PrismaClient({
    datasources: { db: { url: readDatabaseUrl() } },
  })

  try {
    const rows = await prisma.$queryRawUnsafe<Array<{ url: string | null }>>(
      "SELECT payload->>'activationUrl' AS url FROM email_outbox WHERE type = 'INVITATION' ORDER BY created_at DESC LIMIT 1",
    )
    const url = rows[0]?.url

    if (!url) {
      throw new Error(`No invitation URL found in the outbox for ${email}`)
    }

    return url
  } finally {
    await prisma.$disconnect()
  }
}

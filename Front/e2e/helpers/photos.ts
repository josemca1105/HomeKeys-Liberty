import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// A valid 1x1 transparent PNG. It passes the MIME/size validation and the
// backend converts it to WebP like any other upload, so the real signed upload
// pipeline runs end to end without committing binary fixtures to the repo.
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
)

export function createPhotoFixtures(count = 5): string[] {
  const directory = join(tmpdir(), `homekeys-e2e-${Date.now()}`)
  mkdirSync(directory, { recursive: true })

  return Array.from({ length: count }, (_, index) => {
    const filePath = join(directory, `foto-${index + 1}.png`)
    writeFileSync(filePath, TINY_PNG)
    return filePath
  })
}

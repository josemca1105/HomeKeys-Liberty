import { expect, type Page } from '@playwright/test'

// Third-party noise that is not an application error: the map style bundles
// missing sprites, and dev servers may log favicon misses.
const IGNORED_FRAGMENTS = ['favicon', 'maplibre', 'openfreemap']

export function trackConsoleErrors(page: Page): string[] {
  const errors: string[] = []

  page.on('console', (message) => {
    if (message.type() !== 'error') {
      return
    }

    const text = message.text()
    const isNoise = IGNORED_FRAGMENTS.some((fragment) =>
      text.toLowerCase().includes(fragment),
    )

    if (!isNoise) {
      errors.push(text)
    }
  })

  page.on('pageerror', (error) => {
    errors.push(error.message)
  })

  return errors
}

export function expectNoConsoleErrors(errors: string[]): void {
  expect(errors, `Unexpected console errors: ${errors.join(' | ')}`).toEqual(
    [],
  )
}

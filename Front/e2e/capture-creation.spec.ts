import { expect, test } from '@playwright/test'
import { createCaptureThroughWizard } from './helpers/capture'
import {
  expectNoConsoleErrors,
  trackConsoleErrors,
} from './helpers/console-guard'
import { uniqueData } from './helpers/data'
import { loginAsAdmin } from './helpers/session'

test.describe('creación de captaciones', () => {
  test('crea una captación completa con cinco fotografías reales', async ({
    page,
  }) => {
    const errors = trackConsoleErrors(page)

    await loginAsAdmin(page)
    await createCaptureThroughWizard(page, uniqueData.captureTitle)

    // The detail page proves the capture, its code and its photos exist.
    await expect(page.getByText(/HK-\d{4,}/)).toBeVisible()
    await expect(
      page.getByRole('heading', { name: uniqueData.captureTitle }),
    ).toBeVisible()
    await expect(page.getByRole('img', { name: /foto-/ }).first()).toBeVisible()

    expectNoConsoleErrors(errors)
  })
})

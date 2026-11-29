import { expect, test } from '@playwright/test'
import { createCaptureThroughWizard } from './helpers/capture'
import {
  expectNoConsoleErrors,
  trackConsoleErrors,
} from './helpers/console-guard'
import { uniqueData } from './helpers/data'
import { loginAsAdmin } from './helpers/session'

test.describe('gestión de captaciones', () => {
  test('pausa, reactiva, edita y reordena las fotografías', async ({
    page,
  }) => {
    const errors = trackConsoleErrors(page)

    await loginAsAdmin(page)
    await createCaptureThroughWizard(page, uniqueData.captureTitle)

    page.on('dialog', (dialog) => {
      void dialog.accept()
    })

    // Status transitions with their confirmation dialogs.
    await page.getByRole('button', { name: 'Pausar captación' }).click()
    await expect(page.getByText('Estado actualizado a Pausada.')).toBeVisible()
    await page.getByRole('button', { name: 'Reactivar captación' }).click()
    await expect(page.getByText('Estado actualizado a Activa.')).toBeVisible()

    // Edit and save.
    await page.getByRole('link', { name: 'Editar captación' }).click()
    await page
      .getByLabel('Título')
      .fill(`${uniqueData.captureTitle} editada`)
    await page.getByRole('button', { name: 'Guardar cambios' }).click()
    await expect(
      page.getByText('Cambios guardados correctamente.'),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', {
        name: `${uniqueData.captureTitle} editada`,
      }),
    ).toBeVisible()

    // Photo management: reorder and change the cover.
    await page.getByRole('link', { name: 'Gestionar fotos' }).click()

    const orderResponse = page.waitForResponse(
      (response) =>
        response.url().includes('/photos/order') &&
        response.status() === 200,
    )
    await page
      .getByRole('button', { name: 'Mover fotografía 1 hacia abajo' })
      .click()
    await orderResponse

    const coverResponse = page.waitForResponse(
      (response) =>
        response.url().includes('/cover') && response.status() === 200,
    )
    await page
      .getByRole('button', { name: /Elegir fotografía 5 como portada/ })
      .click()
    await coverResponse

    // Deletion stays blocked at the five-photo minimum.
    await expect(
      page.getByRole('button', { name: 'Eliminar fotografía 1' }),
    ).toBeDisabled()

    expectNoConsoleErrors(errors)
  })
})

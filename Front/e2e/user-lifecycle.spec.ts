import { expect, test } from '@playwright/test'
import {
  expectNoConsoleErrors,
  trackConsoleErrors,
} from './helpers/console-guard'
import { uniqueData } from './helpers/data'
import { readInvitationUrl } from './helpers/invitation'
import { loginAsAdmin } from './helpers/session'

test.describe('ciclo de vida de un usuario', () => {
  test('invita, activa y verifica el alcance de un Partner', async ({
    page,
  }) => {
    const errors = trackConsoleErrors(page)

    await loginAsAdmin(page)

    // Invitation from the admin panel.
    await page.goto('/usuarios/nuevo')
    await page.getByLabel('Nombre').fill(uniqueData.partnerFirstName)
    await page.getByLabel('Apellido').fill(uniqueData.partnerLastName)
    await page
      .getByLabel('Correo electrónico')
      .fill(uniqueData.partnerEmail)
    await page.getByLabel('Teléfono').fill(uniqueData.partnerPhone)
    await page.getByRole('button', { name: 'Enviar invitación' }).click()
    await expect(
      page.getByText(`Invitación enviada a ${uniqueData.partnerEmail}.`),
    ).toBeVisible()

    // Pending account detail.
    await page.goto('/usuarios')
    await page
      .getByRole('link', {
        name: `${uniqueData.partnerFirstName} ${uniqueData.partnerLastName}`,
      })
      .click()
    await expect(page.getByText('Invitación pendiente')).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Reenviar invitación' }),
    ).toBeVisible()

    // Activation through the emailed link (read from the outbox payload).
    await page.getByRole('button', { name: 'Cerrar sesión' }).click()
    await expect(page).toHaveURL(/\/login$/)

    const invitationUrl = await readInvitationUrl(uniqueData.partnerEmail)
    await page.goto(invitationUrl)
    await page
      .getByLabel('Nueva contraseña')
      .fill(uniqueData.partnerPassword)
    await page
      .getByLabel('Confirmar contraseña')
      .fill(uniqueData.partnerPassword)
    await page.getByRole('button', { name: 'Guardar contraseña' }).click()
    await expect(
      page.getByRole('heading', { name: 'Contraseña actualizada' }),
    ).toBeVisible()

    // Partner session and role scoping.
    await page.getByRole('link', { name: 'Iniciar sesión' }).click()
    await page
      .getByLabel('Correo electrónico')
      .fill(uniqueData.partnerEmail)
    await page
      .getByLabel('Contraseña', { exact: true })
      .fill(uniqueData.partnerPassword)
    await page.getByRole('button', { name: 'Entrar al panel' }).click()
    await expect(
      page.getByRole('heading', {
        name: new RegExp(`Hola, ${uniqueData.partnerFirstName}\\.`),
      }),
    ).toBeVisible()

    await expect(page.getByRole('link', { name: 'Usuarios' })).toHaveCount(0)

    await page.goto('/usuarios')
    await expect(page).toHaveURL(/\/dashboard$/)

    await page.goto('/auditoria')
    await expect(
      page.getByText(/Tu actividad queda registrada/),
    ).toBeVisible()

    const auditRegion = page.getByRole('region', {
      name: 'Eventos de auditoría',
    })
    await expect(auditRegion.getByText('Inicio de sesión')).toBeVisible()
    // The admin's invite event must not leak into the partner's history.
    await expect(auditRegion.getByText('Usuario invitado')).toHaveCount(0)

    expectNoConsoleErrors(errors)
  })
})

import { expect, test } from '@playwright/test'
import {
  expectNoConsoleErrors,
  trackConsoleErrors,
} from './helpers/console-guard'
import { uniqueData } from './helpers/data'
import { loginAsAdmin } from './helpers/session'

test.describe('autenticación', () => {
  test('inicia sesión con el administrador sembrado', async ({ page }) => {
    const errors = trackConsoleErrors(page)

    await loginAsAdmin(page)

    await expect(page.getByRole('link', { name: 'Usuarios' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Auditoría' })).toBeVisible()

    expectNoConsoleErrors(errors)
  })

  test('rechaza credenciales incorrectas sin abandonar el login', async ({
    page,
  }) => {
    await page.goto('/login')
    await page.getByLabel('Correo electrónico').fill(uniqueData.unknownEmail)
    await page.getByLabel('Contraseña', { exact: true }).fill('Wrong-Password1!')
    await page.getByRole('button', { name: 'Entrar al panel' }).click()

    await expect(page.getByText(/son incorrectos/)).toBeVisible()
    await expect(page).toHaveURL(/\/login$/)
  })
})

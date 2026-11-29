import { expect, type Page } from '@playwright/test'
import { uniqueData } from './data'
import { createPhotoFixtures } from './photos'

// Drives the five-step capture wizard through the real signed photo pipeline
// and stops on the created capture's detail page.
export async function createCaptureThroughWizard(
  page: Page,
  title: string,
): Promise<void> {
  await page.goto('/captaciones/nueva')

  // Step 1 — main data
  await page.getByLabel('Título').fill(title)
  await page
    .getByRole('spinbutton', { name: 'Precio', exact: true })
    .fill('85000')
  await page.getByRole('button', { name: 'Continuar' }).click()

  // Step 2 — owner and location (the map picker prefills coordinates)
  await page.getByLabel('Nombre completo').fill(uniqueData.captureOwner)
  await page.getByLabel('Teléfono').fill(uniqueData.captureOwnerPhone)
  await page.getByLabel('Dirección').fill(uniqueData.captureAddress)
  await page.getByLabel('Ciudad').fill('Valencia')
  await page.getByLabel('Estado').fill('Carabobo')
  await page.getByRole('button', { name: 'Continuar' }).click()

  // Step 3 — features
  await page.getByLabel('Habitaciones').fill('3')
  await page.getByLabel('Baños').fill('2')
  await page.getByLabel('Estacionamientos').fill('2')
  await page.getByLabel('Área de construcción').fill('120')
  await page.getByRole('button', { name: 'Continuar' }).click()

  // Step 4 — five photos through the signed upload pipeline
  const photos = createPhotoFixtures(5)
  await page.locator('input[type="file"]').first().setInputFiles(photos)
  await expect(page.getByText('5 de 20')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByText(/5 listas/)).toBeVisible()
  await page.getByRole('button', { name: 'Elegir portada' }).nth(1).click()

  // The footer button swaps in place from "Continuar" to the review's
  // "Crear captación" submit. Playwright sometimes detects the detach between
  // mousedown and mouseup, retries the click and lands it on the submit
  // button, creating the capture without the review step. Dispatching the DOM
  // event skips pointer-based retries for this one transition.
  await page
    .getByRole('button', { name: 'Continuar' })
    .dispatchEvent('click')
  await expect(
    page.getByText('Revisa la información antes de crear la captación.'),
  ).toBeVisible()

  // Step 5 — review and create. Submitting navigates away immediately, which
  // can detach the button mid-click and defeat Playwright's action retries, so
  // the DOM click is fired directly and the URL assertion proves the outcome.
  await page
    .getByRole('button', { name: 'Crear captación' })
    .evaluate((button) => (button as HTMLButtonElement).click())
  await expect(page).toHaveURL(/\/captaciones\/\d+$/, { timeout: 60_000 })
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
}

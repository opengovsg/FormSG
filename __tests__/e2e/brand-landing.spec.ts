import { expect, Page, test } from '@playwright/test'

import { LOGIN_PAGE, ROOT_PAGE } from './constants'

// Override only the server decision, keeping the rest of the real document.
const serveBrand = async (page: Page, enabled: boolean) => {
  await page.route(
    (url) =>
      url.origin === new URL(ROOT_PAGE).origin &&
      ['/', '/login'].includes(url.pathname),
    async (route) => {
      const response = await route.fetch()
      const html = await response.text()
      expect(html).toMatch(/"brandRefresh":(?:true|false)/)
      await route.fulfill({
        response,
        body: html.replace(
          /"brandRefresh":(?:true|false)/,
          `"brandRefresh":${enabled}`,
        ),
      })
    },
  )
}

for (const enabled of [true, false]) {
  test(`cold direct login is usable (${enabled})`, async ({ page }) => {
    await serveBrand(page, enabled)
    await page.goto(LOGIN_PAGE)
    await expect(page.getByRole('textbox', { name: /log in/i })).toBeVisible()
    await expect(page.locator('[data-brand-landing]')).toHaveCount(0)
  })

  test(`cold landing and sign-in follow the server choice (${enabled})`, async ({
    page,
  }) => {
    await serveBrand(page, enabled)
    await page.goto(`${ROOT_PAGE}/?brand=${enabled ? 'old' : 'new'}`)
    const login = page.getByRole('link', { name: /^log in$/i }).first()
    await expect(login).toBeVisible()
    await expect(page.locator('[data-brand-landing]')).toHaveCount(
      enabled ? 1 : 0,
    )
    await login.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(LOGIN_PAGE)
    await expect(page.getByRole('textbox', { name: /log in/i })).toBeVisible()
  })
}

test('reduced motion exposes a single static agency list', async ({ page }) => {
  await serveBrand(page, true)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(ROOT_PAGE)
  const rail = page.getByRole('group', { name: 'Organisations using FormSG' })
  await expect(rail.locator('ul')).toHaveCount(1)
  await expect(
    page.getByRole('button', { name: 'Pause logo scrolling' }),
  ).toHaveCount(0)
})

test('keyboard walkthrough and unverified template fallback', async ({ page }) => {
  await serveBrand(page, true)
  await page.goto(ROOT_PAGE)
  const tour = page.getByRole('link', { name: /See how it works/ })
  await tour.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#how-it-works')).toBeInViewport()
  const templates = page.getByRole('region', { name: 'Start with a template' })
  await expect(templates.getByRole('article')).toHaveCount(3)
  await expect(templates.getByText(/Explore examples/)).toBeVisible()
  await expect(templates.getByRole('link')).toHaveCount(0)
  await expect(templates.getByRole('button')).toHaveCount(0)
})

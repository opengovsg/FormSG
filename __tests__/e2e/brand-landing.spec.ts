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
    const email = page.getByRole('textbox', { name: /log in/i })
    await expect(email).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(
      page.getByRole('button', { name: 'Log in', exact: true }),
    ).toBeFocused()
    await expect(page.locator('[data-brand-landing]')).toHaveCount(0)
    await expect(
      page
        .getByRole('contentinfo')
        .getByRole('link', { name: 'FormSG home' }),
    ).toHaveAttribute('href', new URL(ROOT_PAGE).origin)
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

test('keyboard walkthrough and unverified template fallback', async ({
  page,
}) => {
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

test('refreshed phone sign-in keeps a linked wordmark without artwork', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await serveBrand(page, true)
  await page.goto(LOGIN_PAGE)
  const mark = page.getByRole('link', { name: 'FormSG home', exact: true })
  await expect(mark).toHaveAttribute('href', '/')
  await expect(mark.locator('svg')).toBeVisible()
  await expect(mark.getByRole('img')).toHaveCount(0)
  await expect(page.locator('[data-brand-block]')).toHaveCount(0)
  await expect(page.getByRole('textbox', { name: /log in/i })).toBeFocused()
})

test('keyboard users can reveal the sample and follow another claim with reduced motion', async ({
  page,
}) => {
  await serveBrand(page, true)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(ROOT_PAGE)
  const security = page.getByRole('region', {
    name: 'Collect sensitive information securely',
  })
  await security
    .getByRole('button', { name: 'Decrypt response' })
    .press('Enter')
  await expect(security.getByRole('status')).toHaveText(
    'Sample response decrypted.',
  )
  await expect(security.getByText('sam@example.com')).toBeVisible()
  await security
    .getByRole('button', { name: 'Encrypt response' })
    .press('Space')
  await expect(security.getByRole('status')).toHaveText(
    'Sample response encrypted.',
  )
  await expect(security.getByText('sam@example.com')).toHaveCount(0)
  const tour = page.getByRole('region', {
    name: 'From first question to final approval',
  })
  const date = tour.getByRole('button', { name: 'Date' })
  await date.press('Enter')
  await expect(date).toHaveAttribute('aria-pressed', 'true')
  await tour.getByRole('button', { name: /Alex Tan/ }).press('Enter')
  const stage = tour.getByRole('button', {
    name: /Alex submits a claim for \$18.00/,
  })
  await stage.press('Space')
  await expect(stage).toHaveAttribute('aria-pressed', 'true')
  await expect(
    tour.getByRole('button', { name: /Finance notified/ }),
  ).toHaveAttribute('aria-pressed', 'false')
})

test('a secondary drag docks the field and keyboard reset restores it', async ({
  page,
}) => {
  await serveBrand(page, true)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(ROOT_PAGE)
  const field = page.locator('[data-form-field]')
  const slot = page.locator('[data-slot]')
  await expect(field).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  const home = (await field.boundingBox())!
  // SVG stroke bounds differ across browsers. Check the visible centre.
  const destination = (await slot.boundingBox())!
  await page.mouse.move(home.x + home.width / 2, home.y + home.height / 2)
  await page.mouse.down({ button: 'right' })
  await page.mouse.move(
    destination.x + destination.width / 2,
    destination.y + destination.height / 2,
  )
  await page.mouse.up({ button: 'right' })
  await expect
    .poll(async () => {
      const box = (await field.boundingBox())!
      return box.x + box.width / 2
    })
    .toBeCloseTo(destination.x + destination.width / 2, 0)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  const arrange = page.getByRole('button', { name: 'Arrange blocks' })
  await arrange.press('Enter')
  await page.getByRole('button', { name: 'Reset blocks' }).press('Enter')
  await expect(arrange).toBeFocused()
  await expect
    .poll(async () => (await field.boundingBox())?.x)
    .toBeCloseTo(home.x, 0)
})

test('arranging artwork stays on the refreshed landing page', async ({
  page,
}) => {
  await serveBrand(page, true)
  await page.goto(ROOT_PAGE)
  await page.locator('[data-magnet="hero-smile"]').click()
  const dialog = page.getByRole('dialog', { name: 'Arrange blocks' })
  await expect(dialog.getByRole('combobox', { name: 'Move' })).toHaveValue(
    'hero-smile',
  )
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await page
    .getByRole('link', { name: /^log in$/i })
    .first()
    .click()
  await expect(page.getByRole('textbox', { name: /log in/i })).toBeFocused()
  await expect(page.locator('[data-magnet], [data-magnetic-area]')).toHaveCount(
    0,
  )
})

test('the field grows while receiving a block and settles after the drop', async ({
  page,
}) => {
  await serveBrand(page, true)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(ROOT_PAGE)
  const smile = page.locator('[data-magnet="hero-smile"]')
  const field = page.locator('[data-form-field]')
  await expect(field).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  const start = (await smile.boundingBox())!
  const target = (await field.boundingBox())!
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2)
  await page.mouse.down()
  await page.mouse.move(
    target.x + target.width + 4 + start.width / 2,
    target.y + target.height / 2,
  )
  const tile = field.locator('[data-tile]')
  await expect(tile).toHaveCSS('scale', '1.1')
  await page.mouse.up()
  await expect(tile).toHaveCSS('scale', 'none')
  await expect(smile).toHaveAttribute('data-placed', '')
})

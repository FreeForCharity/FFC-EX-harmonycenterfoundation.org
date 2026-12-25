import { test, expect } from '@playwright/test'

test('the contact form fills in an email to the charity', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Submit' }).click()
  await expect(page.locator('#ffc-contact-name-ffc-error')).toBeVisible()
  await page.getByLabel('Name', { exact: true }).fill('Test Person')
  await page.getByLabel('Email', { exact: true }).fill('test@example.org')
  await page.getByLabel('Phone', { exact: true }).fill('555 0100')
  await page.getByLabel('Subject', { exact: true }).fill('Hello')
  await page.getByLabel('Message', { exact: true }).fill('A test message')
  await page.getByRole('button', { name: 'Submit' }).click()
  await expect(page.getByRole('status')).toContainText('info@harmonymusictherapy.com')
})

// Expected lists read from the live WordPress search on 2026-12-25.
test('search ?s=give lists the same pages as the live site', async ({ page }) => {
  await page.goto('/search/?s=give')
  await expect(page.locator('#ffc-search-results article')).toHaveCount(5)
  await expect(page.locator('#ffc-search-results .entry-title')).toHaveText([
    'Give Scholarship',
    'Give Donation',
    'Give Scholarship',
    'Give Donation',
  ])
})

test('an empty search lists everything, ten to a page', async ({ page }) => {
  await page.goto('/search/?s=')
  await expect(page.locator('#ffc-search-results article')).toHaveCount(10)
  await page.locator('.next.page-numbers').click()
  await expect(page.locator('#ffc-search-results article')).toHaveCount(9)
})

test('search says so when nothing matches', async ({ page }) => {
  await page.goto('/search/?s=zzzz')
  await expect(page.locator('#ffc-search-results')).toContainText('Nothing Found')
})

test('the sidebar search leads to the results', async ({ page }) => {
  await page.goto('/category/services/')
  await page.locator('#wp-block-search__input-1').fill('volunteer')
  await page.locator('#wp-block-search__input-1').press('Enter')
  await expect(page).toHaveURL(/\/search\/\?s=volunteer/)
  await expect(page.locator('.page-title')).toHaveText('Search Results for: volunteer')
})

test('menu links to home page sections work from an inner page', async ({ page }) => {
  await page.goto('/category/services/')
  await page.locator('#menu-primary-menu a', { hasText: 'Contact Us' }).click()
  await expect(page.locator('#ffc-contact-name')).toBeVisible()
})

test('menu links to home page sections work from a policy page', async ({ page }) => {
  await page.goto('/privacy-policy/')
  await page
    .locator('a', { hasText: /^About Us$/i })
    .first()
    .click()
  await expect(page).toHaveURL(/\/#AboutUs$/)
  await expect(page.locator('#AboutUs')).toBeAttached()
})

test('the footer strip has the site footer colour on a post', async ({ page }) => {
  await page.goto('/2025/04/16/give-donation/')
  const colour = (q: string) =>
    page.locator(q).evaluate((el) => getComputedStyle(el).backgroundColor)
  expect(await colour('#ffc-standard-footer')).toBe(await colour('#colophon'))
})

test('category links on the search page open their pages', async ({ page, request }) => {
  await page.goto('/search/?s=give')
  for (const name of ['Services', 'Uncategorized']) {
    const link = page.locator('.cat-item a', { hasText: name })
    const url = await link.evaluate((a) => (a as HTMLAnchorElement).href)
    expect(url).toContain('/category/')
    expect((await request.get(url)).status()).toBe(200)
  }
})

test('old WordPress short addresses open their page', async ({ page }) => {
  for (const [from, to] of [
    ['/?p=28', '/2025/04/16/give-scholarship/'],
    ['/?page_id=11', '/contact-us/'],
    ['/?cat=3', '/category/services/'],
  ]) {
    await page.goto(from)
    await expect(page).toHaveURL(new RegExp(to + '$'))
  }
})

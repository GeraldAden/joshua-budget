import { test, expect } from '@playwright/test'

test('prev/next buttons cycle through months', async ({ page }) => {
  await page.goto('/')
  const display = page.locator('span.font-semibold').first()
  const initial = await display.textContent()

  // Go back one month
  await page.locator('button').filter({ has: page.locator('svg') }).first().click()
  const prev = await display.textContent()
  expect(prev).not.toBe(initial)

  // Go forward one month (back to original)
  await page.locator('button').filter({ has: page.locator('svg') }).nth(1).click()
  expect(await display.textContent()).toBe(initial)
})

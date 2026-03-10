import { test, expect } from '@playwright/test'

test('income summary card reflects entered income', async ({ page }) => {
  await page.goto('/')

  // Add an income item
  await page.getByTestId('category-income').getByRole('button').first().click()

  // Double-click the "actual" amount (second 0.00 in the row)
  const zeroes = page.locator('tr td span').filter({ hasText: '0.00' })
  await zeroes.nth(1).dblclick()

  const numInput = page.locator('input[type="number"]').first()
  await numInput.fill('2000')
  await numInput.press('Enter')

  // Summary bar should show 2,000 somewhere
  await expect(page.getByText(/2,000/).first()).toBeVisible()
})

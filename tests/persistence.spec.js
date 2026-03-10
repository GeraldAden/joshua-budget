import { test, expect } from '@playwright/test'

test('data survives a page reload', async ({ page }) => {
  await page.goto('/')

  // Add an item and name it
  await page.getByTestId('category-income').getByRole('button').first().click()

  const placeholder = page.getByText('Double-click to edit').first()
  await placeholder.dblclick()
  const input = page.locator('tr input').first()
  await input.fill('Salary')
  await input.press('Enter')

  await expect(page.getByText('Salary')).toBeVisible()

  await page.reload()

  await expect(page.getByText('Salary')).toBeVisible()
})

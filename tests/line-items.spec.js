import { test, expect } from '@playwright/test'

// Helper: find the + button for a given category key (e.g. 'income', 'bills')
function getCategoryAddButton(page, categoryKey) {
  return page.getByTestId(`category-${categoryKey}`).getByRole('button').first()
}

test('clicking + adds a new row to the category', async ({ page }) => {
  await page.goto('/')
  await getCategoryAddButton(page, 'income').click()
  await expect(page.getByText('Double-click to edit').first()).toBeVisible()
})

test('double-clicking label makes it editable; Enter saves it', async ({ page }) => {
  await page.goto('/')
  await getCategoryAddButton(page, 'income').click()

  const placeholder = page.getByText('Double-click to edit').first()
  await placeholder.dblclick()

  const input = page.locator('tr input[type="text"], tr input:not([type])').first()
  await input.fill('Salary')
  await input.press('Enter')

  await expect(page.getByText('Salary')).toBeVisible()
  await expect(page.getByText('Double-click to edit')).not.toBeVisible()
})

test('editing planned amount updates the row and totals footer', async ({ page }) => {
  await page.goto('/')
  await getCategoryAddButton(page, 'income').click()

  // Double-click the "0.00" span in the Planned column of the first data row
  const planned = page.getByTestId('category-income').locator('tbody tr td').nth(1).locator('span').last()
  await planned.dblclick()

  const numInput = page.locator('input[type="number"]').first()
  await numInput.fill('1500')
  await numInput.press('Enter')

  await expect(page.getByText('1500.00').first()).toBeVisible()
  await expect(page.getByText('Total').first()).toBeVisible()
})

test('hovering a row reveals delete button; clicking it removes the row', async ({ page }) => {
  await page.goto('/')
  await getCategoryAddButton(page, 'income').click()
  await expect(page.getByText('Double-click to edit').first()).toBeVisible()

  const row = page.locator('tr').filter({ hasText: 'Double-click to edit' }).first()
  await row.hover()
  // The trash button is the only button inside the row
  await row.getByRole('button').click()

  await expect(page.getByText('Double-click to edit')).not.toBeVisible()
  await expect(page.getByText('No items yet').first()).toBeVisible()
})

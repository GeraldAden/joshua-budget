import { test, expect } from '@playwright/test'

// Randomized income data used across both tests in this file
const INCOME_ITEMS = [
  { id: '11111111-1111-1111-1111-111111111111', label: 'Primary Salary',  planned: 4750, actual: 4750 },
  { id: '22222222-2222-2222-2222-222222222222', label: 'Freelance Work',  planned: 1200, actual: 875  },
  { id: '33333333-3333-3333-3333-333333333333', label: 'Dividend Income', planned: 320,  actual: 347  },
]

// Build a full store payload for the current browser month so data is
// immediately visible without needing to navigate the month picker.
async function buildFixture(page) {
  const monthKey = await page.evaluate(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
  return {
    settings: { currency: 'USD', currencySymbol: '$' },
    months: {
      [monthKey]: {
        income: INCOME_ITEMS,
        bills: [],
        expenses: [],
        savings: [],
        debt: [],
      },
    },
  }
}

test('import loads income items into the UI', async ({ page }) => {
  await page.goto('/')

  const fixture = await buildFixture(page)

  await page.locator('input[type="file"]').setInputFiles({
    name: 'sample-budget.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(fixture)),
  })

  const incomeTable = page.getByTestId('category-income')

  // All three labels must appear
  await expect(incomeTable.getByText('Primary Salary')).toBeVisible()
  await expect(incomeTable.getByText('Freelance Work')).toBeVisible()
  await expect(incomeTable.getByText('Dividend Income')).toBeVisible()

  // Footer total: actual = 4750 + 875 + 347 = 5,972.00
  await expect(incomeTable.getByText('5,972.00')).toBeVisible()
})

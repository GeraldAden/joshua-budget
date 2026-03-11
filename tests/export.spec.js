import { test, expect } from '@playwright/test'
import fs from 'node:fs'

const INCOME_ITEMS = [
  { id: '11111111-1111-1111-1111-111111111111', label: 'Primary Salary',  planned: 4750, actual: 4750 },
  { id: '22222222-2222-2222-2222-222222222222', label: 'Freelance Work',  planned: 1200, actual: 875  },
  { id: '33333333-3333-3333-3333-333333333333', label: 'Dividend Income', planned: 320,  actual: 347  },
]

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

test('export downloads a JSON file that matches the imported data', async ({ page }) => {
  await page.goto('/')

  const fixture = await buildFixture(page)

  // Import the known fixture so we have predictable data to export
  await page.locator('input[type="file"]').setInputFiles({
    name: 'sample-budget.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(fixture)),
  })

  // Wait for the UI to reflect the imported data before exporting
  await expect(page.getByTestId('category-income').getByText('Primary Salary')).toBeVisible()

  // Trigger export and capture the download
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export' }).click()
  const download = await downloadPromise

  // Filename should follow the pattern joshua-budget-YYYY-MM-DD.json
  expect(download.suggestedFilename()).toMatch(/^joshua-budget-\d{4}-\d{2}-\d{2}\.json$/)

  // Read and parse the downloaded file
  const downloadPath = await download.path()
  const exported = JSON.parse(fs.readFileSync(downloadPath, 'utf-8'))

  // Top-level shape must be intact
  expect(exported).toHaveProperty('settings')
  expect(exported).toHaveProperty('months')
  expect(exported.settings.currency).toBe('USD')

  // Income items in the exported month must match what was imported
  const [monthKey] = Object.keys(exported.months)
  const exportedIncome = exported.months[monthKey].income

  expect(exportedIncome).toHaveLength(3)

  const labels = exportedIncome.map((i) => i.label)
  expect(labels).toContain('Primary Salary')
  expect(labels).toContain('Freelance Work')
  expect(labels).toContain('Dividend Income')

  // Spot-check amounts on the first item
  const salary = exportedIncome.find((i) => i.label === 'Primary Salary')
  expect(salary.planned).toBe(4750)
  expect(salary.actual).toBe(4750)
})

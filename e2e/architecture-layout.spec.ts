import { expect, test } from '@playwright/test'

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`architecture fits a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/learning/architecture-overview')
    await expect(
      page.getByRole('heading', { name: 'Employment Training system map' }),
    ).toBeVisible()
    await expect(page.locator('.architecture-map__compact')).toBeVisible({
      visible: width <= 1024,
    })
    await expect(page.locator('.architecture-map__diagram')).toBeVisible({
      visible: width > 1024,
    })
    await expect(
      page.getByRole('link', { name: 'Back to learning docs' }),
    ).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'Learning docs', exact: true }),
    ).toHaveCount(0)
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })
}

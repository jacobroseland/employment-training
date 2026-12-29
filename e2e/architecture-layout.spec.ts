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

test('only show the portfolio return for a portfolio visit', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const guide = '/learning/architecture-overview'
  const back = page.getByRole('link', { name: 'Back to Jacob Roseland' })
  for (const origin of [
    'https://jacob-roseland.vercel.app/',
    'https://jacob-roseland-d9ym4viju-papachanus-projects.vercel.app/',
  ]) {
    await page.goto(guide, { referer: origin })
    await expect(back).toBeVisible()
    await expect(back).toHaveAttribute('href', origin)
    await expect(
      page.getByRole('link', { name: 'Back to learning docs' }),
    ).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(390)
  }
  await page.goto(guide, {
    referer: 'https://jacob-roseland.vercel.app.example.org/',
  })
  await expect(page.locator('.architecture-map')).toBeVisible()
  await expect(back).toHaveCount(0)
  await page.goto(guide + '?from=portfolio')
  await expect(back).toHaveAttribute(
    'href',
    'https://jacob-roseland.vercel.app/',
  )
})

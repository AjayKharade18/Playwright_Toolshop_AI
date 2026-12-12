/**
 * Test Case: Product Search & Reset Flow
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Search for a valid tool keyword and verify matching results
 * 2) Click Reset and verify search clears and catalog restores
 * 3) Search for a non-existent keyword and verify empty-results state
 */

import { test, expect } from '../../fixtures/pageFixtures';

test('Product search and reset flow @master @sanity @regression @web', async ({
  page,
  homePage,
}) => {
  await test.step('1) Search for a known tool keyword', async () => {
    expect(await homePage.isHomePageExists()).toBeTruthy();
    await Promise.all([
      page.waitForResponse((res) => res.url().includes('/products/search') && res.status() === 200),
      homePage.searchProduct('Pliers'),
    ]);
    const names = await homePage.getProductNames();
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(name.toLowerCase()).toContain('pliers');
    }
  });

  await test.step('2) Reset search and verify full catalog is restored', async () => {
    await Promise.all([
      page.waitForResponse((res) => res.url().includes('/products') && res.status() === 200),
      homePage.resetSearch(),
    ]);
    expect(await homePage.getSearchInputValue()).toBe('');
    expect(await homePage.getProductCount()).toBeGreaterThan(0);
  });

  await test.step('3) Search for a non-existent tool and verify empty-results state', async () => {
    await Promise.all([
      page.waitForResponse((res) => res.url().includes('/products/search') && res.status() === 200),
      homePage.searchProduct('nonexistent-tool-xyz'),
    ]);
    expect(await homePage.getProductCount()).toBe(0);
    const noResults = await homePage.getNoResultsMessage();
    expect(noResults).toContain('There are no products found.');
  });

  console.log('✅ Product search and reset flow completed successfully!');
});

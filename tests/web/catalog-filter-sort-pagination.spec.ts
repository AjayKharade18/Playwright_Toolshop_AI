/**
 * Test Case: Catalog Filtering, Sorting & Pagination Flow
 *
 * Tags: @master @regression @web
 *
 * Steps:
 * 1) Test Sort options (Name A-Z, Name Z-A, Price High-Low, Price Low-High, CO2 A-E, CO2 E-A)
 * 2) Adjust Price Range slider and verify product prices fall within range
 * 3) Filter by category, brand, and eco-friendly sustainability toggle
 * 4) Clear filters and verify pagination controls load distinct product sets
 */

import { test, expect } from '../../fixtures/pageFixtures';

test('Catalog filtering, sorting and pagination flow @master @regression @web', async ({
  page,
  homePage,
}) => {
  await test.step('1) Verify sorting options update product order', async () => {
    await expect.poll(async () => await homePage.getProductCount()).toBeGreaterThan(0);

    await homePage.selectSort('name,asc');
    await expect
      .poll(async () => {
        const names = await homePage.getProductNames();
        const sorted = [...names].sort((a, b) => a.localeCompare(b));
        return names.length > 1 && JSON.stringify(names) === JSON.stringify(sorted);
      })
      .toBeTruthy();
    const ascNames = await homePage.getProductNames();

    await homePage.selectSort('name,desc');
    await expect
      .poll(async () => {
        const names = await homePage.getProductNames();
        return names.length > 1 && names[0] !== ascNames[0];
      })
      .toBeTruthy();

    await homePage.selectSort('price,desc');
    await expect
      .poll(async () => {
        const prices = await homePage.getProductPrices();
        return (
          prices.length > 1 &&
          prices.every((price, idx) => idx === 0 || price <= prices[idx - 1])
        );
      })
      .toBeTruthy();

    await homePage.selectSort('price,asc');
    await expect
      .poll(async () => {
        const prices = await homePage.getProductPrices();
        return (
          prices.length > 1 &&
          prices.every((price, idx) => idx === 0 || price >= prices[idx - 1])
        );
      })
      .toBeTruthy();

    await homePage.selectSort('co2_rating,asc');
    await expect.poll(async () => await homePage.getProductCount()).toBeGreaterThan(0);

    await homePage.selectSort('co2_rating,desc');
    await expect.poll(async () => await homePage.getProductCount()).toBeGreaterThan(0);
  });

  await test.step('2) Adjust price range slider and verify prices stay within range', async () => {
    await homePage.decreaseMaxPriceSlider(50);
    const { min, max } = await homePage.getPriceSliderRange();
    await expect
      .poll(async () => {
        const prices = await homePage.getProductPrices();
        return prices.length > 0 && prices.every((price) => price >= min && price <= max);
      })
      .toBeTruthy();
    await page.reload();
    await expect.poll(async () => await homePage.getProductCount()).toBeGreaterThan(0);
  });

  await test.step('3) Filter by category, brand, and eco-friendly sustainability toggle', async () => {
    await homePage.setCategoryFilter('Hammer', true);
    await expect
      .poll(async () => {
        const names = await homePage.getProductNames();
        return (
          names.length > 0 &&
          names.some((name) => name.toLowerCase().includes('hammer')) &&
          !names.some((name) => name.toLowerCase().includes('pliers'))
        );
      })
      .toBeTruthy();

    await homePage.setCategoryFilter('Hammer', false);
    await expect.poll(async () => await homePage.getProductCount()).toBeGreaterThan(0);

    await homePage.setBrandFilter('ForgeFlex Tools', true);
    await expect.poll(async () => await homePage.getProductCount()).toBeGreaterThan(0);

    await homePage.setBrandFilter('ForgeFlex Tools', false);
    await expect.poll(async () => await homePage.getProductCount()).toBeGreaterThan(0);

    await homePage.setEcoFriendlyFilter(true);
    await expect.poll(async () => await homePage.getProductCount()).toBeGreaterThan(0);

    await homePage.setEcoFriendlyFilter(false);
    await expect.poll(async () => await homePage.getProductCount()).toBeGreaterThan(0);
  });

  await test.step('4) Verify pagination controls load distinct product sets', async () => {
    await page.reload();
    await expect.poll(async () => await homePage.getProductCount()).toBeGreaterThan(0);
    await expect(page.getByRole('button', { name: 'Page-2' })).toBeVisible();

    const page1Names = await homePage.getProductNames();
    await homePage.goToNextPage();
    await expect
      .poll(async () => {
        const page2Names = await homePage.getProductNames();
        return page2Names.length > 0 && JSON.stringify(page2Names) !== JSON.stringify(page1Names);
      })
      .toBeTruthy();

    await homePage.goToPreviousPage();
    await expect
      .poll(async () => JSON.stringify(await homePage.getProductNames()))
      .toBe(JSON.stringify(page1Names));
  });

  console.log('✅ Catalog filtering, sorting and pagination flow completed successfully!');
});

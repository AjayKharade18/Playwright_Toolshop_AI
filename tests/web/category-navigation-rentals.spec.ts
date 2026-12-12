/**
 * Test Case: Category Navigation & Rentals Browsing Flow
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Open Categories dropdown and verify available links
 * 2) Navigate to Hand Tools category and verify heading and products
 * 3) Navigate to Rentals and verify rental listings load
 */

import { test, expect } from '../../fixtures/pageFixtures';

test('Category navigation and rentals browsing flow @master @sanity @regression @web', async ({
  page,
  homePage,
  categoryPage,
  rentalsPage,
}) => {
  await test.step('1) Open Categories menu and verify available department links', async () => {
    await homePage.openCategoriesMenu();
    const menuItems = await homePage.getCategoryMenuItems();
    expect(menuItems).toEqual([
      'Hand Tools',
      'Power Tools',
      'Other',
      'Special Tools',
      'Rentals',
    ]);
    await homePage.openCategoriesMenu();
  });

  await test.step('2) Navigate to Hand Tools category and verify listing', async () => {
    await homePage.selectCategoryFromMenu('Hand Tools');
    await expect(page).toHaveURL(/\/category\/hand-tools/);
    const heading = await categoryPage.getCategoryHeading();
    expect(heading).toContain('Hand Tools');
    expect(await categoryPage.getProductCount()).toBeGreaterThan(0);
  });

  await test.step('3) Navigate to Rentals and verify rental listings load', async () => {
    await homePage.selectCategoryFromMenu('Rentals');
    await expect(page).toHaveURL(/\/rentals/);
    expect(await rentalsPage.isRentalsPageExists()).toBeTruthy();
    const rentalTitles = await rentalsPage.getRentalTitles();
    expect(rentalTitles.length).toBeGreaterThan(0);
  });

  console.log('✅ Category navigation and rentals browsing flow completed successfully!');
});

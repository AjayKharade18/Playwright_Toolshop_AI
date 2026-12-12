/**
 * Test Case: Favorites (Wishlist) Management Flow
 *
 * Tags: @master @regression @web
 *
 * Steps:
 * 1) Attempt to add a product to favorites while logged out and verify unauthorized notice
 * 2) Register, sign in, and add an in-stock product to favorites
 * 3) Verify saved item under /account/favorites and confirm removal persists after reload
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('Favorites wishlist management flow @master @regression @web', async ({
  page,
  homePage,
  loginPage,
  registerPage,
  productDetailsPage,
  favoritesPage,
}) => {
  const user = RandomDataUtil.generateRegistrationPayload();
  let productName = '';

  await test.step('1) Attempt to add a product to favorites while logged out', async () => {
    productName = await homePage.clickFirstInStockProduct();
    const unauthorizedToast = await productDetailsPage.addToFavorites();
    expect(unauthorizedToast.toLowerCase()).toContain('unauthorized');
  });

  await test.step('2) Register, sign in, and add the product to favorites', async () => {
    await homePage.clickSignIn();
    await loginPage.clickRegisterAccount();
    await registerPage.completeRegistrationFromPayload(user);
    await expect(page).toHaveURL(/\/auth\/login/);

    await loginPage.login(user.email, user.password);
    await expect(page).toHaveURL(/\/account/);

    await homePage.gotoHome();
    await homePage.clickProductByName(productName);
    const toast = await productDetailsPage.addToFavorites();
    expect(toast).toContain('Product added to your favorites');
  });

  await test.step('3) Verify saved item under Account -> Favorites and remove it persistently', async () => {
    await homePage.navigateToUserSection('My favorites');
    await expect(page).toHaveURL(/\/account\/favorites/);
    expect(await favoritesPage.isFavoritesPageExists()).toBeTruthy();

    await expect.poll(async () => await favoritesPage.getFavoriteProductNames()).toContain(productName);

    await favoritesPage.removeFavoriteByName(productName);
    await page.reload();
    const remainingFavorites = await favoritesPage.getFavoriteProductNames();
    expect(remainingFavorites).not.toContain(productName);
  });

  console.log('✅ Favorites wishlist management flow completed successfully!');
});

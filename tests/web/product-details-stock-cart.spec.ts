/**
 * Test Case: Product Details, Stock Status & Add to Cart Flow
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Open an in-stock product and verify its details (name, category, brand, price, description, CO2 badge, related products)
 * 2) Increase quantity, click Add to cart, and verify toast and cart badge
 * 3) Open an out-of-stock product and verify Out of stock indicator and disabled Add to cart button
 */

import { test, expect } from '../../fixtures/pageFixtures';

test('Product details, stock status and add to cart flow @master @sanity @regression @web', async ({
  page,
  homePage,
  productDetailsPage,
}) => {
  await test.step('1) Open an in-stock product and verify product details', async () => {
    const selectedName = await homePage.clickFirstInStockProduct();
    await expect(page).toHaveURL(/\/product\//);

    const details = await productDetailsPage.getProductDetails();
    expect(details.name).toBe(selectedName);
    expect(details.category.length).toBeGreaterThan(0);
    expect(details.brand.length).toBeGreaterThan(0);
    expect(Number(details.price)).toBeGreaterThan(0);
    expect(details.description.length).toBeGreaterThan(0);
    expect(details.hasCo2Badge).toBeTruthy();
    expect(details.relatedCount).toBeGreaterThan(0);
  });

  await test.step('2) Increase quantity, add to cart, and verify toast and cart badge', async () => {
    await productDetailsPage.increaseQuantity(1);
    expect(await productDetailsPage.getQuantity()).toBe(2);

    const toastMessage = await productDetailsPage.addToCart();
    expect(toastMessage).toContain('Product added to shopping cart');
    expect(await homePage.getCartQuantity()).toBe(2);
  });

  await test.step('3) Open an out-of-stock product and verify Add to cart is disabled', async () => {
    await homePage.gotoHome();
    await homePage.clickFirstOutOfStockProduct();
    await expect(page).toHaveURL(/\/product\//);
    expect(await productDetailsPage.isOutOfStockVisible()).toBeTruthy();
    expect(await productDetailsPage.isAddToCartDisabled()).toBeTruthy();
  });

  console.log('✅ Product details, stock status and add to cart flow completed successfully!');
});

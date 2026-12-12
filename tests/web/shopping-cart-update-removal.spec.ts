/**
 * Test Case: Shopping Cart Update & Item Removal Flow
 *
 * Tags: @master @regression @web
 *
 * Steps:
 * 1) Add two different in-stock products to the cart
 * 2) Open /checkout and verify cart line items and total
 * 3) Update item quantity and verify line total, cart total, and badge recalculate
 * 4) Remove all items and verify empty cart state
 */

import { test, expect } from '../../fixtures/pageFixtures';

test('Shopping cart update and item removal flow @master @regression @web', async ({
  page,
  homePage,
  productDetailsPage,
  checkoutPage,
}) => {
  let firstProductName = '';
  let secondProductName = '';

  await test.step('1) Add two different in-stock products to the cart', async () => {
    firstProductName = await homePage.clickInStockProductAt(0);
    await productDetailsPage.addToCart();

    await homePage.gotoHome();
    secondProductName = await homePage.clickInStockProductAt(1);
    expect(secondProductName).not.toBe(firstProductName);
    await productDetailsPage.addToCart();
    await expect.poll(async () => await homePage.getCartQuantity()).toBe(2);
  });

  await test.step('2) Open /checkout and verify cart line items and total', async () => {
    await homePage.clickCart();
    await expect(page).toHaveURL(/\/checkout/);

    const items = await checkoutPage.getCartItems();
    expect(items.length).toBe(2);
    const sum = items.reduce((acc, item) => acc + item.lineTotal, 0);
    const total = await checkoutPage.getCartTotal();
    expect(total).toBeCloseTo(sum, 2);
  });

  await test.step('3) Update quantity of first item and verify recalculation', async () => {
    await checkoutPage.updateItemQuantity(firstProductName, 3);
    await expect.poll(async () => await homePage.getCartQuantity()).toBe(4);

    const updatedItems = await checkoutPage.getCartItems();
    const updatedFirst = updatedItems.find((i) => i.title === firstProductName);
    expect(updatedFirst).toBeDefined();
    expect(updatedFirst!.quantity).toBe(3);
    expect(updatedFirst!.lineTotal).toBeCloseTo(updatedFirst!.unitPrice * 3, 2);
    const expectedTotal = updatedItems.reduce((acc, item) => acc + item.lineTotal, 0);
    expect(await checkoutPage.getCartTotal()).toBeCloseTo(expectedTotal, 2);
  });

  await test.step('4) Remove all items and verify empty cart state', async () => {
    await checkoutPage.removeItem(firstProductName);
    await expect.poll(async () => await checkoutPage.getCartRowCount()).toBe(1);

    await checkoutPage.removeItem(secondProductName);
    const emptyMessage = await checkoutPage.getEmptyCartMessage();
    expect(emptyMessage).toContain('cart is empty');
    expect(await homePage.getCartQuantity()).toBe(0);
  });

  console.log('✅ Shopping cart update and item removal flow completed successfully!');
});

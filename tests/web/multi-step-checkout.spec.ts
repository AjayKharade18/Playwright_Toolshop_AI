/**
 * Test Case: Multi-Step Checkout & Payment Flow
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Register a customer account, add an in-stock product to cart, and open /checkout
 * 2) Step 1 (Cart): Verify product and cart total, proceed to checkout
 * 3) Step 2 (Sign in): Authenticate with customer credentials and proceed
 * 4) Step 3 (Billing Address): Fill required address fields and proceed
 * 5) Step 4 (Payment): Verify payment options, complete payment details, and confirm order
 * 6) Verify "Payment was successful", invoice number generation, and cart reset
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('Multi-step checkout and payment flow @master @sanity @regression @web', async ({
  page,
  homePage,
  loginPage,
  registerPage,
  productDetailsPage,
  checkoutPage,
}) => {
  const user = RandomDataUtil.generateRegistrationPayload();
  let selectedProduct = '';

  await test.step('1) Register a customer account, add an in-stock product to cart, and open /checkout', async () => {
    await homePage.clickSignIn();
    await loginPage.clickRegisterAccount();
    await registerPage.completeRegistrationFromPayload(user);
    await expect(page).toHaveURL(/\/auth\/login/);

    await homePage.gotoHome();
    selectedProduct = await homePage.clickFirstInStockProduct();
    await productDetailsPage.addToCart();
    expect(await homePage.getCartQuantity()).toBe(1);
    await homePage.clickCart();
    await expect(page).toHaveURL(/\/checkout/);
  });

  await test.step('2) Step 1 - Verify cart item and proceed to Sign in', async () => {
    const items = await checkoutPage.getCartItems();
    expect(items.length).toBe(1);
    expect(items[0].title).toBe(selectedProduct);
    expect(await checkoutPage.getCartTotal()).toBeCloseTo(items[0].lineTotal, 2);
    await checkoutPage.proceedFromCart();
  });

  await test.step('3) Step 2 - Sign in during checkout and proceed to Billing Address', async () => {
    await checkoutPage.completeSignInStep(user.email, user.password);
  });

  await test.step('4) Step 3 - Fill Billing Address and proceed to Payment', async () => {
    await checkoutPage.fillBillingAddressAndProceed({
      country: 'US',
      postalCode: '10001',
      houseNumber: '10',
      street: '100 Main St',
      city: 'New York',
      state: 'New York',
    });
  });

  await test.step('5) Step 4 - Select payment method, confirm order, and verify invoice & empty cart', async () => {
    const paymentSelect = page.locator('[data-test="payment-method"]');
    const optionTexts = await paymentSelect.locator('option').allTextContents();
    for (const expectedMethod of [
      'Bank Transfer',
      'Cash on Delivery',
      'Credit Card',
      'Buy Now Pay Later',
      'Gift Card',
    ]) {
      expect(optionTexts.some((text) => text.trim() === expectedMethod)).toBeTruthy();
    }

    await checkoutPage.selectAndFillPaymentMethod({
      method: 'bank-transfer',
      bankName: 'Toolshop Test Bank',
      accountName: 'Customer Account',
      accountNumber: '1234567890',
    });

    const { paymentMessage, orderMessage, invoiceNumber } = await checkoutPage.confirmOrder();
    expect(paymentMessage).toContain('Payment was successful');
    expect(orderMessage).toContain('Thanks for your order');
    expect(invoiceNumber).toMatch(/^INV-/);
    await expect.poll(async () => await homePage.getCartQuantity()).toBe(0);
  });

  console.log('✅ Multi-step checkout and payment flow completed successfully!');
});

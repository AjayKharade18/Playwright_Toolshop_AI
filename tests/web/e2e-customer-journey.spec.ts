/**
 * Test Case: End-to-End Customer Journey
 *
 * Tags: @master @e2e @regression @web
 *
 * Steps:
 * 1) Register a brand-new customer with unique generated data
 * 2) Sign in with the new credentials
 * 3) Search for an in-stock tool on the home catalog and open its details
 * 4) Set quantity, add to cart, and verify toast
 * 5) Complete 4-step checkout and capture generated invoice number
 * 6) Verify the captured invoice number in Account -> Invoices
 * 7) Sign out cleanly
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('End-to-end customer journey @master @e2e @regression @web', async ({
  page,
  homePage,
  loginPage,
  registerPage,
  accountPage,
  productDetailsPage,
  checkoutPage,
  invoicesPage,
}) => {
  const user = RandomDataUtil.generateRegistrationPayload();
  let selectedProduct = '';
  let capturedTotal = 0;
  let capturedInvoiceNumber = '';

  await test.step('1) Register a new customer account', async () => {
    await homePage.clickSignIn();
    await loginPage.clickRegisterAccount();
    await registerPage.completeRegistration({
      firstName: user.first_name,
      lastName: user.last_name,
      dob: user.dob,
      street: user.address.street,
      postalCode: user.address.postal_code,
      city: user.address.city,
      state: user.address.state,
      country: user.address.country,
      phone: user.phone,
      email: user.email,
      password: user.password,
    });
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  await test.step('2) Sign in with newly created credentials', async () => {
    await loginPage.login(user.email, user.password);
    await expect(page).toHaveURL(/\/account/);
    expect(await accountPage.isMyAccountPageExists()).toBeTruthy();
  });

  await test.step('3) Search catalog, open an in-stock product, and add quantity to cart', async () => {
    await homePage.gotoHome();
    await Promise.all([
      page.waitForResponse((res) => res.url().includes('/products/search') && res.status() === 200),
      homePage.searchProduct('Pliers'),
    ]);
    selectedProduct = await homePage.clickFirstInStockProduct();
    await productDetailsPage.increaseQuantity(1);
    const toast = await productDetailsPage.addToCart();
    expect(toast).toContain('Product added to shopping cart');
    expect(await homePage.getCartQuantity()).toBe(2);
  });

  await test.step('4) Complete multi-step checkout and capture invoice number', async () => {
    await homePage.clickCart();
    await expect(page).toHaveURL(/\/checkout/);
    const items = await checkoutPage.getCartItems();
    expect(items[0].title).toBe(selectedProduct);
    expect(items[0].quantity).toBe(2);
    capturedTotal = await checkoutPage.getCartTotal();
    expect(capturedTotal).toBeCloseTo(items[0].unitPrice * 2, 2);

    await checkoutPage.proceedFromCart();
    await checkoutPage.completeSignInStep();
    await checkoutPage.fillBillingAddressAndProceed({
      country: 'US',
      postalCode: '10001',
      houseNumber: '10',
      street: user.address.street,
      city: user.address.city,
      state: user.address.state,
    });
    await checkoutPage.selectAndFillPaymentMethod({ method: 'cash-on-delivery' });

    const confirmation = await checkoutPage.confirmOrder();
    expect(confirmation.paymentMessage).toContain('Payment was successful');
    capturedInvoiceNumber = confirmation.invoiceNumber;
    expect(capturedInvoiceNumber).toMatch(/^INV-/);
  });

  await test.step('5) Verify invoice appears in Account -> Invoices and sign out', async () => {
    await homePage.navigateToUserSection('My invoices');
    await expect(page).toHaveURL(/\/account\/invoices/);
    const invoices = await invoicesPage.getInvoices();
    const matched = invoices.find((inv) => inv.invoiceNumber === capturedInvoiceNumber);
    expect(matched).toBeDefined();
    expect(Number(matched!.total.replace(/[^\d.]/g, ''))).toBeCloseTo(capturedTotal, 2);

    await homePage.signOut();
    await expect(page).toHaveURL(/\/auth\/login/);
    expect(await homePage.isSignInLinkVisible()).toBeTruthy();
  });

  console.log('✅ End-to-end customer journey completed successfully!');
});

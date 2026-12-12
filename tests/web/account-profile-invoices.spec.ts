/**
 * Test Case: Account Profile & Invoices History Flow
 *
 * Tags: @master @regression @web
 *
 * Steps:
 * 1) Register and sign in as a customer
 * 2) View /account/profile, update phone number, and confirm persistence after reload
 * 3) Create an order via checkout to generate an invoice
 * 4) Inspect /account/invoices and individual invoice details (/account/invoices/:id)
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('Account profile and invoices history flow @master @regression @web', async ({
  page,
  homePage,
  loginPage,
  registerPage,
  productDetailsPage,
  checkoutPage,
  profilePage,
  invoicesPage,
}) => {
  const user = RandomDataUtil.generateRegistrationPayload();
  const updatedPhone = RandomDataUtil.getPhoneNumber();
  let createdInvoiceNumber = '';

  await test.step('1) Register and sign in as a customer', async () => {
    await homePage.clickSignIn();
    await loginPage.clickRegisterAccount();
    await registerPage.completeRegistrationFromPayload(user);
    await expect(page).toHaveURL(/\/auth\/login/);
    await loginPage.login(user.email, user.password);
    await expect(page).toHaveURL(/\/account/);
  });

  await test.step('2) View Account Profile, update phone, and verify persistence after reload', async () => {
    await homePage.navigateToUserSection('My profile');
    await expect(page).toHaveURL(/\/account\/profile/);
    expect(await profilePage.isProfilePageExists()).toBeTruthy();

    const profile = await profilePage.getProfileDetails();
    expect(profile.firstName).toBe(user.first_name);
    expect(profile.lastName).toBe(user.last_name);
    expect(profile.email).toBe(user.email);

    const updateAlert = await profilePage.updatePhone(updatedPhone);
    expect(updateAlert).toContain('updated');

    await page.reload();
    const reloadedProfile = await profilePage.getProfileDetails();
    expect(reloadedProfile.phone).toBe(updatedPhone);
  });

  await test.step('3) Create an order via checkout to generate an invoice', async () => {
    await homePage.gotoHome();
    await homePage.clickFirstInStockProduct();
    await productDetailsPage.addToCart();
    await homePage.clickCart();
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
    const orderResult = await checkoutPage.confirmOrder();
    createdInvoiceNumber = orderResult.invoiceNumber;
    expect(createdInvoiceNumber).toMatch(/^INV-/);
  });

  await test.step('4) Inspect Invoices list and individual Invoice details', async () => {
    await homePage.navigateToUserSection('My invoices');
    await expect(page).toHaveURL(/\/account\/invoices/);
    expect(await invoicesPage.isInvoicesPageExists()).toBeTruthy();

    const invoices = await invoicesPage.getInvoices();
    const matched = invoices.find((inv) => inv.invoiceNumber === createdInvoiceNumber);
    expect(matched).toBeDefined();
    expect(matched!.billingAddress.length).toBeGreaterThan(0);
    expect(matched!.invoiceDate.length).toBeGreaterThan(0);
    expect(matched!.total).toContain('$');

    await invoicesPage.openInvoiceDetails(createdInvoiceNumber);
    await expect(page).toHaveURL(/\/account\/invoices\/.+/);
    const details = await invoicesPage.getOpenedInvoiceDetails();
    expect(details.invoiceNumber).toBe(createdInvoiceNumber);
    expect(details.paymentMethod).toContain('Cash on Delivery');
    expect(details.lineItemsCount).toBeGreaterThan(0);
    expect(details.hasDownloadPdf).toBeTruthy();
  });

  console.log('✅ Account profile and invoices history flow completed successfully!');
});

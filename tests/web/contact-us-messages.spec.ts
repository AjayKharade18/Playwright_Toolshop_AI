/**
 * Test Case: Contact Us Form & Account Messages Flow
 *
 * Tags: @master @regression @web
 *
 * Steps:
 * 1) Open /contact as guest and verify required field validation messages
 * 2) Submit a valid guest inquiry and verify confirmation
 * 3) Register/sign in, submit an authenticated inquiry, and verify it appears under /account/messages
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('Contact Us form and account messages flow @master @regression @web', async ({
  page,
  homePage,
  loginPage,
  registerPage,
  contactPage,
  messagesPage,
}) => {
  const contactData = RandomDataUtil.generateContactMessagePayload();
  const [firstName, ...lastParts] = contactData.name.split(' ');
  const lastName = lastParts.join(' ') || 'Tester';
  const user = RandomDataUtil.generateRegistrationPayload();

  await test.step('1) Open Contact page as guest and verify required field validations', async () => {
    await homePage.clickContact();
    await expect(page).toHaveURL(/\/contact/);
    expect(await contactPage.isContactPageExists()).toBeTruthy();

    await contactPage.clickSend();
    const errors = await contactPage.getValidationErrors(5);
    expect(errors.length).toBeGreaterThanOrEqual(5);
    expect(errors.some((e) => e.includes('First name is required'))).toBeTruthy();
    expect(errors.some((e) => e.includes('Message is required'))).toBeTruthy();
  });

  await test.step('2) Submit Contact inquiry as guest with valid fields and verify attachment guidance', async () => {
    await expect(page.locator('form')).toContainText('txt');
    await expect(page.locator('form')).toContainText('0kb');

    await contactPage.submitContactForm({
      firstName,
      lastName,
      email: contactData.email,
      subject: 'Customer service',
      message: contactData.message,
    });
    const confirmation = await contactPage.getConfirmationMessage();
    expect(confirmation).toContain('Thanks for your message');
  });

  await test.step('3) Register/sign in, submit Contact inquiry, and verify it appears under Account -> Messages', async () => {
    await homePage.clickSignIn();
    await loginPage.clickRegisterAccount();
    await registerPage.completeRegistrationFromPayload(user);
    await expect(page).toHaveURL(/\/auth\/login/);

    await loginPage.login(user.email, user.password);
    await expect(page).toHaveURL(/\/account/);

    const authInquiryMessage = `Authenticated inquiry ${RandomDataUtil.getNumber(1000, 9999)} - verifying message tracking.`;
    await homePage.clickContact();
    await contactPage.submitContactForm({
      subject: 'Customer service',
      message: authInquiryMessage,
    });
    const authConfirmation = await contactPage.getConfirmationMessage();
    expect(authConfirmation).toContain('Thanks for your message');

    await homePage.navigateToUserSection('My messages');
    await expect(page).toHaveURL(/\/account\/messages/);
    expect(await messagesPage.isMessagesPageExists()).toBeTruthy();

    const messageRows = await messagesPage.getMessageRows();
    expect(messageRows.length).toBeGreaterThan(0);
    expect(messageRows.some((row) => row.includes('customer-service') || row.includes('Authenticated inquiry'))).toBeTruthy();
  });

  console.log('✅ Contact Us form and account messages flow completed successfully!');
});

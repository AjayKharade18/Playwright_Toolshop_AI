/**
 * Test Case: Forgot Password Flow
 *
 * Tags: @master @regression @web
 *
 * Steps:
 * 1) Register a disposable customer account for password recovery
 * 2) Navigate to /auth/forgot-password and verify empty/malformed email validation
 * 3) Submit a valid registered email and verify confirmation response
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('Forgot password flow @master @regression @web', async ({
  page,
  homePage,
  loginPage,
  registerPage,
  forgotPasswordPage,
}) => {
  const user = RandomDataUtil.generateRegistrationPayload();

  await test.step('1) Register a disposable customer account for password recovery test', async () => {
    await homePage.clickSignIn();
    await loginPage.clickRegisterAccount();
    await registerPage.completeRegistrationFromPayload(user);
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  await test.step('2) Open Forgot Password page and verify validation on empty/malformed email', async () => {
    await loginPage.clickForgotPassword();
    await expect(page).toHaveURL(/\/auth\/forgot-password/);
    expect(await forgotPasswordPage.isForgotPasswordPageExists()).toBeTruthy();

    await forgotPasswordPage.clickSubmit();
    const emptyError = await forgotPasswordPage.getEmailErrorMessage();
    expect(emptyError).toContain('Email is required');

    await forgotPasswordPage.submitEmail('not-a-valid-email');
    expect(await forgotPasswordPage.isEmailValidationTriggered()).toBeTruthy();
  });

  await test.step('3) Submit valid registered email and verify confirmation alert', async () => {
    await forgotPasswordPage.submitEmail(user.email);
    const confirmation = await forgotPasswordPage.getConfirmationMessage();
    expect(confirmation.length).toBeGreaterThan(0);
  });

  console.log('✅ Forgot password flow completed successfully!');
});

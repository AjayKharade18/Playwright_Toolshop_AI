/**
 * Test Case: User Registration Flow
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Open the application (/) and navigate to /auth/login then /auth/register
 * 2) Verify the customer registration form is displayed
 * 3) Generate unique registration details and submit the form
 * 4) Verify redirect to /auth/login and sign in with the newly registered credentials
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('User registration flow @master @sanity @regression @web', async ({
  page,
  homePage,
  loginPage,
  registerPage,
  accountPage,
}) => {
  const payload = RandomDataUtil.generateRegistrationPayload();

  await test.step('1) Navigate to the registration page', async () => {
    await homePage.clickSignIn();
    await expect(page).toHaveURL(/\/auth\/login/);
    await loginPage.clickRegisterAccount();
    await expect(page).toHaveURL(/\/auth\/register/);
    expect(await registerPage.isRegisterFormVisible()).toBeTruthy();
  });

  await test.step('2) Fill and submit unique customer registration details', async () => {
    await registerPage.completeRegistrationFromPayload(payload);
    await expect(page).toHaveURL(/\/auth\/login/);
    expect(await registerPage.hasRegistrationError()).toBeFalsy();
  });

  await test.step('3) Sign in with the newly registered credentials', async () => {
    await loginPage.login(payload.email, payload.password);
    await expect(page).toHaveURL(/\/account/);
    expect(await accountPage.isMyAccountPageExists()).toBeTruthy();
    const displayedName = await homePage.getLoggedInUserName();
    expect(displayedName).toContain(payload.first_name);
    expect(displayedName).toContain(payload.last_name);
  });

  console.log('✅ User registration flow completed successfully!');
});

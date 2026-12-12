/**
 * Test Case: Invalid Login Flow
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Open the application (/) and navigate to /auth/login
 * 2) Enter invalid credentials and submit
 * 3) Verify user remains on /auth/login and "Invalid email or password" is displayed
 * 4) Verify no authenticated menu or Sign out option is shown
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('Invalid login flow @master @sanity @regression @web', async ({
  page,
  homePage,
  loginPage,
}) => {
  const invalidPayload = RandomDataUtil.generateInvalidLoginPayload();

  await test.step('1) Navigate to the login page', async () => {
    await homePage.clickSignIn();
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  await test.step('2) Submit invalid credentials and verify error', async () => {
    await loginPage.login(invalidPayload.email, invalidPayload.password);
    await expect(page).toHaveURL(/\/auth\/login/);
    const errorMessage = await loginPage.getLoginErrorMessage();
    expect(errorMessage).toContain('Invalid email or password');
  });

  await test.step('3) Verify header remains unauthenticated', async () => {
    expect(await homePage.isUserMenuVisible()).toBeFalsy();
    expect(await homePage.isSignOutVisible()).toBeFalsy();
    expect(await homePage.isSignInLinkVisible()).toBeTruthy();
  });

  console.log('✅ Invalid login flow completed successfully!');
});

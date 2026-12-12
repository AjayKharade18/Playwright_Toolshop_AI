/**
 * Test Case: Sign Out & Protected Route Guard Flow
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Register and sign in as a customer
 * 2) Sign out via user dropdown and verify unauthenticated header
 * 3) Verify direct navigation to protected /account routes redirects to /auth/login
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('Sign out and protected route guard flow @master @sanity @regression @web', async ({
  page,
  homePage,
  loginPage,
  registerPage,
  accountPage,
}) => {
  const user = RandomDataUtil.generateRegistrationPayload();

  await test.step('1) Register and sign in with valid customer credentials', async () => {
    await homePage.clickSignIn();
    await loginPage.clickRegisterAccount();
    await registerPage.completeRegistrationFromPayload(user);
    await expect(page).toHaveURL(/\/auth\/login/);

    await loginPage.login(user.email, user.password);
    await expect(page).toHaveURL(/\/account/);
    expect(await accountPage.isMyAccountPageExists()).toBeTruthy();
  });

  await test.step('2) Sign out via user dropdown and verify unauthenticated header', async () => {
    await homePage.signOut();
    await expect(page).toHaveURL(/\/auth\/login/);
    expect(await homePage.isSignInLinkVisible()).toBeTruthy();
    expect(await homePage.isUserMenuVisible()).toBeFalsy();
  });

  await test.step('3) Verify protected account routes redirect to /auth/login when signed out', async () => {
    const baseUrl = (process.env.WEB_APP_URL || 'http://localhost:4200/').replace(/\/$/, '');
    for (const protectedRoute of ['/account', '/account/profile', '/account/invoices']) {
      await page.goto(`${baseUrl}${protectedRoute}`);
      await expect(page).toHaveURL(/\/auth\/login/);
    }
  });

  console.log('✅ Sign out and protected route guard flow completed successfully!');
});

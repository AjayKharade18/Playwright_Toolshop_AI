/**
 * Test Case: Valid Customer Login Flow
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Open the application (/) and navigate to /auth/login
 * 2) Verify the login form is displayed
 * 3) Sign in using valid configured customer credentials
 * 4) Verify redirect to /account, user navbar menu, and account sections
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test('Valid customer login flow @master @sanity @regression @web', async ({
  page,
  homePage,
  loginPage,
  accountPage,
}) => {
  const { email, password } = Helper.getLoginDetails();

  await test.step('1) Navigate to the login page and verify form', async () => {
    await homePage.clickSignIn();
    await expect(page).toHaveURL(/\/auth\/login/);
    expect(await loginPage.isLoginFormVisible()).toBeTruthy();
  });

  await test.step('2) Sign in with valid customer credentials', async () => {
    await loginPage.login(email, password);
    await expect(page).toHaveURL(/\/account/);
    expect(await accountPage.isMyAccountPageExists()).toBeTruthy();
  });

  await test.step('3) Verify authenticated navbar menu and account sections', async () => {
    expect(await homePage.isUserMenuVisible()).toBeTruthy();
    const userName = await homePage.getLoggedInUserName();
    expect(userName.length).toBeGreaterThan(0);
    expect(await accountPage.areAllAccountSectionsVisible()).toBeTruthy();
  });

  console.log('✅ Valid customer login flow completed successfully!');
});

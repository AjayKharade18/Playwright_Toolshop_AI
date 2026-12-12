/**
 * Test Case: Data-Driven Login Flow
 *
 * Tags: @master @datadriven @regression @web
 *
 * Steps:
 * 1) Load login test cases from testdata/toolshop_logindata.json via DataProvider
 * 2) Generate one independent test per row
 * 3) Submit credentials as provided (including blank/whitespace inputs)
 * 4) Validate expected success or failure outcome
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { DataProvider } from '../../utils/DataReader';

interface LoginTestRow {
  testName: string;
  email: string;
  password: string;
  validity: 'success' | 'failure';
}

const loginDataRows = DataProvider.readJson('./testdata/toolshop_logindata.json') as LoginTestRow[];

for (const [index, row] of loginDataRows.entries()) {
  test(`Login data-driven #${index + 1}: ${row.testName} (${row.validity}) @master @datadriven @regression @web`, async ({
    page,
    homePage,
    loginPage,
    accountPage,
  }) => {
    await test.step('1) Navigate to the Toolshop login page', async () => {
      await homePage.clickSignIn();
      await expect(page).toHaveURL(/\/auth\/login/);
    });

    await test.step('2) Enter email and password from external test data and submit', async () => {
      await loginPage.login(row.email, row.password);
    });

    await test.step('3) Validate login outcome against expected validity', async () => {
      if (row.validity === 'success') {
        await expect(page).toHaveURL(/\/account/);
        expect(await accountPage.isMyAccountPageExists()).toBeTruthy();
        expect(await homePage.isUserMenuVisible()).toBeTruthy();
      } else {
        await expect(page).toHaveURL(/\/auth\/login/);
        const hasNonEmptyCredentials =
          row.email.trim().length > 0 && row.password.trim().length > 0;

        if (hasNonEmptyCredentials) {
          const errorMessage = await loginPage.getLoginErrorMessage();
          expect(errorMessage).toContain('Invalid email or password');
        } else {
          const validationErrors = await loginPage.getValidationErrorMessages();
          expect(validationErrors.length).toBeGreaterThan(0);
        }
      }
    });

    console.log(`✅ Data-driven login row #${index + 1} (${row.testName}) verified!`);
  });
}

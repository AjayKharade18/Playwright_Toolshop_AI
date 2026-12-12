/**
 * Test Case: Multi-Language Localization Flow
 *
 * Tags: @master @regression @web
 *
 * Steps:
 * 1) Verify default EN language and switch to DE
 * 2) Verify top navbar, sidebar headings, and buttons update to German
 * 3) Navigate to /auth/login and verify DE persists
 * 4) Switch back to EN and verify UI reverts to English
 */

import { test, expect } from '../../fixtures/pageFixtures';

test('Multi-language localization flow @master @regression @web', async ({
  page,
  homePage,
}) => {
  await test.step('1) Verify default EN language and switch to DE', async () => {
    expect(await homePage.getSelectedLanguage()).toBe('EN');
    const enTexts = await homePage.getLocalizedUiTexts();
    expect(enTexts.signInText).toBe('Sign in');
    expect(enTexts.searchBtnText).toBe('Search');

    await Promise.all([
      page.waitForResponse((res) => res.url().includes('/assets/i18n/de.json') && res.status() === 200),
      homePage.selectLanguage('de'),
    ]);
    await expect.poll(async () => await homePage.getSelectedLanguage()).toBe('DE');

    const deTexts = await homePage.getLocalizedUiTexts();
    expect(deTexts.signInText).toBe('Einloggen');
    expect(deTexts.contactText).toBe('Kontakt');
    expect(deTexts.searchBtnText).toBe('Suche');
    expect(deTexts.sortHeadingText).toBe('Sortieren');
  });

  await test.step('2) Navigate to another route and verify DE language persists', async () => {
    await homePage.clickSignIn();
    await expect(page).toHaveURL(/\/auth\/login/);
    expect(await homePage.getSelectedLanguage()).toBe('DE');
    expect(await page.locator('[data-test="nav-sign-in"]').textContent()).toContain('Einloggen');
  });

  await test.step('3) Switch back to EN and verify UI reverts to English', async () => {
    await homePage.selectLanguage('en');
    await expect.poll(async () => await homePage.getSelectedLanguage()).toBe('EN');
    await expect(page.locator('[data-test="nav-sign-in"]')).toHaveText('Sign in');
    await homePage.gotoHome();
    const restoredTexts = await homePage.getLocalizedUiTexts();
    expect(restoredTexts.signInText).toBe('Sign in');
    expect(restoredTexts.searchBtnText).toBe('Search');
  });

  console.log('✅ Multi-language localization flow completed successfully!');
});

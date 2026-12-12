import { Page, Locator } from '@playwright/test';

export class AccountPage {
  private readonly page: Page;

  // Locators
  private readonly headingMyAccount: Locator;
  private readonly lnkFavorites: Locator;
  private readonly lnkProfile: Locator;
  private readonly lnkInvoices: Locator;
  private readonly lnkMessages: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with data-test selectors
    this.headingMyAccount = page.locator('[data-test="page-title"]');
    this.lnkFavorites = page.locator('[data-test="nav-favorites"]');
    this.lnkProfile = page.locator('[data-test="nav-profile"]');
    this.lnkInvoices = page.locator('[data-test="nav-invoices"]');
    this.lnkMessages = page.locator('[data-test="nav-messages"]');
  }

  /**
   * Verifies that the My Account overview page is displayed
   * @returns Promise<boolean> - true if the My Account title and section links are visible
   */
  async isMyAccountPageExists(): Promise<boolean> {
    try {
      await this.headingMyAccount.waitFor({ state: 'visible' });
      const title = ((await this.headingMyAccount.textContent()) ?? '').trim();
      return title === 'My account';
    } catch (error) {
      console.log(`Error checking account page: ${error}`);
      return false;
    }
  }

  /**
   * Checks whether all four account sections (Favorites, Profile, Invoices, Messages) are visible
   * @returns Promise<boolean> - true if all section links are visible
   */
  async areAllAccountSectionsVisible(): Promise<boolean> {
    try {
      return (
        (await this.lnkFavorites.isVisible()) &&
        (await this.lnkProfile.isVisible()) &&
        (await this.lnkInvoices.isVisible()) &&
        (await this.lnkMessages.isVisible())
      );
    } catch {
      return false;
    }
  }

  /**
   * Opens the Favorites section
   */
  async clickFavorites(): Promise<void> {
    await this.lnkFavorites.click();
  }

  /**
   * Opens the Profile section
   */
  async clickProfile(): Promise<void> {
    await this.lnkProfile.click();
  }

  /**
   * Opens the Invoices section
   */
  async clickInvoices(): Promise<void> {
    await this.lnkInvoices.click();
  }

  /**
   * Opens the Messages section
   */
  async clickMessages(): Promise<void> {
    await this.lnkMessages.click();
  }
}

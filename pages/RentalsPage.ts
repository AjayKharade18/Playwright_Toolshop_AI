import { Page, Locator } from '@playwright/test';

export class RentalsPage {
  private readonly page: Page;

  // Locators
  private readonly headingRentals: Locator;
  private readonly rentalCards: Locator;
  private readonly rentalTitles: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with data-test and CSS selectors
    this.headingRentals = page.locator('[data-test="page-title"]');
    this.rentalCards = page.locator('.card');
    this.rentalTitles = page.locator('.card .card-title');
  }

  /**
   * Verifies that the Rentals page is displayed
   * @returns Promise<boolean> - true if the Rentals heading and at least one rental card are visible
   */
  async isRentalsPageExists(): Promise<boolean> {
    try {
      await this.headingRentals.waitFor({ state: 'visible' });
      const title = ((await this.headingRentals.textContent()) ?? '').trim();
      return title === 'Rentals' && (await this.rentalCards.count()) > 0;
    } catch (error) {
      console.log(`Error checking rentals page: ${error}`);
      return false;
    }
  }

  /**
   * Returns the titles of all rental tools displayed on the page
   * @returns Promise<string[]> - Array of rental item names
   */
  async getRentalTitles(): Promise<string[]> {
    await this.rentalTitles.first().waitFor({ state: 'visible' });
    const count = await this.rentalTitles.count();
    const titles: string[] = [];
    for (let i = 0; i < count; i++) {
      titles.push(((await this.rentalTitles.nth(i).textContent()) ?? '').trim());
    }
    return titles;
  }
}

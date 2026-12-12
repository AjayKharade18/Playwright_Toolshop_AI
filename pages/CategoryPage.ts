import { Page, Locator } from '@playwright/test';

export class CategoryPage {
  private readonly page: Page;

  // Locators
  private readonly headingCategory: Locator;
  private readonly productCards: Locator;
  private readonly productNames: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with data-test selectors
    this.headingCategory = page.locator('[data-test="page-title"]');
    this.productCards = page.locator('a[data-test^="product-"]');
    this.productNames = page.locator('[data-test="product-name"]');
  }

  /**
   * Returns the category page heading text
   * @returns Promise<string> - Heading text (e.g. 'Category: Hand Tools')
   */
  async getCategoryHeading(): Promise<string> {
    await this.headingCategory.waitFor({ state: 'visible' });
    return ((await this.headingCategory.textContent()) ?? '').trim();
  }

  /**
   * Returns the count of listed products in the category
   * @returns Promise<number> - Number of product cards
   */
  async getProductCount(): Promise<number> {
    await this.productCards.first().waitFor({ state: 'visible' });
    return await this.productCards.count();
  }

  /**
   * Returns the visible product titles in the category
   * @returns Promise<string[]> - Array of product names
   */
  async getProductNames(): Promise<string[]> {
    const texts = await this.productNames.allTextContents();
    return texts.map((t) => t.trim()).filter(Boolean);
  }
}

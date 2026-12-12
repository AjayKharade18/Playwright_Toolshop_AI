import { Page, Locator } from '@playwright/test';

export class FavoritesPage {
  private readonly page: Page;

  // Locators
  private readonly headingFavorites: Locator;
  private readonly favoriteCards: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with data-test selectors
    this.headingFavorites = page.locator('[data-test="page-title"]');
    this.favoriteCards = page.locator('[data-test^="favorite-"]');
  }

  /**
   * Verifies that the Favorites page is displayed
   * @returns Promise<boolean> - true if the Favorites heading is visible
   */
  async isFavoritesPageExists(): Promise<boolean> {
    try {
      await this.headingFavorites.waitFor({ state: 'visible' });
      return ((await this.headingFavorites.textContent()) ?? '').trim() === 'Favorites';
    } catch {
      return false;
    }
  }

  /**
   * Returns all saved favorite product names
   * @returns Promise<string[]> - Array of product titles in Favorites
   */
  async getFavoriteProductNames(): Promise<string[]> {
    const texts = await this.favoriteCards.locator('[data-test="product-name"]').allTextContents();
    return texts.map((t) => t.trim()).filter(Boolean);
  }

  /**
   * Removes a favorite product card by product name
   * @param productName - Name of the product to remove
   */
  async removeFavoriteByName(productName: string): Promise<void> {
    const card = this.favoriteCards.filter({ hasText: productName }).first();
    await card.locator('[data-test="delete"]').click();
    await card.waitFor({ state: 'detached' });
  }
}

import { Page, Locator } from '@playwright/test';

export class ProductDetailsPage {
  private readonly page: Page;

  // Locators
  private readonly productName: Locator;
  private readonly categoryBadge: Locator;
  private readonly brandBadge: Locator;
  private readonly unitPrice: Locator;
  private readonly productDescription: Locator;
  private readonly co2RatingBadge: Locator;
  private readonly outOfStockLabel: Locator;
  private readonly quantityInput: Locator;
  private readonly btnIncreaseQty: Locator;
  private readonly btnDecreaseQty: Locator;
  private readonly btnAddToCart: Locator;
  private readonly btnAddToFavorites: Locator;
  private readonly relatedProductsHeading: Locator;
  private readonly relatedProductCards: Locator;
  private readonly toastAlert: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with semantic and data-test selectors
    this.productName = page.locator('[data-test="product-name"]');
    this.categoryBadge = page.locator('span[aria-label="category"]');
    this.brandBadge = page.locator('span[aria-label="brand"]');
    this.unitPrice = page.locator('[data-test="unit-price"]');
    this.productDescription = page.locator('[data-test="product-description"]');
    this.co2RatingBadge = page.locator('[data-test="co2-rating-badge"]');
    this.outOfStockLabel = page.locator('[data-test="out-of-stock"]');
    this.quantityInput = page.locator('[data-test="quantity"]');
    this.btnIncreaseQty = page.locator('[data-test="increase-quantity"]');
    this.btnDecreaseQty = page.locator('[data-test="decrease-quantity"]');
    this.btnAddToCart = page.locator('[data-test="add-to-cart"]');
    this.btnAddToFavorites = page.locator('[data-test="add-to-favorites"]');
    this.relatedProductsHeading = page.getByRole('heading', { name: 'Related products' });
    this.relatedProductCards = page.locator('a.card[href*="/product/"]');
    this.toastAlert = page.locator('[role="alert"], .toast-message');
  }

  /**
   * Returns the displayed product name
   * @returns Promise<string> - Product title
   */
  async getProductName(): Promise<string> {
    await this.productName.waitFor({ state: 'visible' });
    return ((await this.productName.textContent()) ?? '').trim();
  }

  /**
   * Returns product metadata summary for verification
   * @returns Promise<{ name: string; category: string; brand: string; price: string; description: string; hasCo2Badge: boolean; relatedCount: number }>
   */
  async getProductDetails(): Promise<{
    name: string;
    category: string;
    brand: string;
    price: string;
    description: string;
    hasCo2Badge: boolean;
    relatedCount: number;
  }> {
    await this.productName.waitFor({ state: 'visible' });
    return {
      name: ((await this.productName.textContent()) ?? '').trim(),
      category: ((await this.categoryBadge.textContent()) ?? '').trim(),
      brand: ((await this.brandBadge.textContent()) ?? '').trim(),
      price: ((await this.unitPrice.textContent()) ?? '').trim(),
      description: ((await this.productDescription.textContent()) ?? '').trim(),
      hasCo2Badge: await this.co2RatingBadge.isVisible(),
      relatedCount: (await this.relatedProductsHeading.isVisible())
        ? await this.relatedProductCards.count()
        : 0,
    };
  }

  /**
   * Increases product quantity by clicking the + button
   * @param times - Number of times to click increase
   */
  async increaseQuantity(times: number = 1): Promise<void> {
    for (let i = 0; i < times; i++) {
      await this.btnIncreaseQty.click();
    }
  }

  /**
   * Decreases product quantity by clicking the - button
   * @param times - Number of times to click decrease
   */
  async decreaseQuantity(times: number = 1): Promise<void> {
    for (let i = 0; i < times; i++) {
      await this.btnDecreaseQty.click();
    }
  }

  /**
   * Returns the current value in the quantity input
   * @returns Promise<number> - Selected quantity
   */
  async getQuantity(): Promise<number> {
    return Number(await this.quantityInput.inputValue());
  }

  /**
   * Clicks Add to cart and waits for the toast notification
   * @returns Promise<string> - Toast message text
   */
  async addToCart(): Promise<string> {
    await this.btnAddToCart.click();
    const toast = this.toastAlert.first();
    await toast.waitFor({ state: 'visible' });
    return ((await toast.textContent()) ?? '').trim();
  }

  /**
   * Clicks Add to favourites and waits for the toast notification
   * @returns Promise<string> - Toast message text
   */
  async addToFavorites(): Promise<string> {
    await this.btnAddToFavorites.click();
    const toast = this.toastAlert.first();
    await toast.waitFor({ state: 'visible' });
    return ((await toast.textContent()) ?? '').trim();
  }

  /**
   * Checks whether the Out of stock badge is visible
   * @returns Promise<boolean> - true if Out of stock badge is displayed
   */
  async isOutOfStockVisible(): Promise<boolean> {
    try {
      await this.productName.waitFor({ state: 'visible' });
      return await this.outOfStockLabel.isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Checks whether the Add to cart button is disabled
   * @returns Promise<boolean> - true if Add to cart button is disabled
   */
  async isAddToCartDisabled(): Promise<boolean> {
    return await this.btnAddToCart.isDisabled();
  }
}

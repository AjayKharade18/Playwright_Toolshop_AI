import { Page, Locator } from '@playwright/test';

export class HomePage {
  private readonly page: Page;

  // Locators
  private readonly navHome: Locator;
  private readonly navCategories: Locator;
  private readonly navHandTools: Locator;
  private readonly navPowerTools: Locator;
  private readonly navOther: Locator;
  private readonly navSpecialTools: Locator;
  private readonly navRentals: Locator;
  private readonly navContact: Locator;
  private readonly navSignIn: Locator;
  private readonly navUserMenu: Locator;
  private readonly navMyAccount: Locator;
  private readonly navMyFavorites: Locator;
  private readonly navMyProfile: Locator;
  private readonly navMyInvoices: Locator;
  private readonly navMyMessages: Locator;
  private readonly navSignOut: Locator;
  private readonly navCart: Locator;
  private readonly cartQuantityBadge: Locator;
  private readonly languageSelect: Locator;

  private readonly sortSelect: Locator;
  private readonly priceSliderMin: Locator;
  private readonly priceSliderMax: Locator;
  private readonly searchInput: Locator;
  private readonly searchResetBtn: Locator;
  private readonly searchSubmitBtn: Locator;
  private readonly ecoFriendlyCheckbox: Locator;
  private readonly productCards: Locator;
  private readonly productNames: Locator;
  private readonly productPrices: Locator;
  private readonly noResultsMessage: Locator;
  private readonly paginationPrev: Locator;
  private readonly paginationNext: Locator;
  private readonly sortHeading: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with semantic and data-test selectors
    this.navHome = page.locator('[data-test="nav-home"]');
    this.navCategories = page.locator('[data-test="nav-categories"]');
    this.navHandTools = page.locator('[data-test="nav-hand-tools"]');
    this.navPowerTools = page.locator('[data-test="nav-power-tools"]');
    this.navOther = page.locator('[data-test="nav-other"]');
    this.navSpecialTools = page.locator('[data-test="nav-special-tools"]');
    this.navRentals = page.locator('[data-test="nav-rentals"]');
    this.navContact = page.locator('[data-test="nav-contact"]');
    this.navSignIn = page.locator('[data-test="nav-sign-in"]');
    this.navUserMenu = page.locator('[data-test="nav-menu"]');
    this.navMyAccount = page.locator('[data-test="nav-my-account"]');
    this.navMyFavorites = page.locator('[data-test="nav-my-favorites"]');
    this.navMyProfile = page.locator('[data-test="nav-my-profile"]');
    this.navMyInvoices = page.locator('[data-test="nav-my-invoices"]');
    this.navMyMessages = page.locator('[data-test="nav-my-messages"]');
    this.navSignOut = page.locator('[data-test="nav-sign-out"]');
    this.navCart = page.locator('[data-test="nav-cart"]');
    this.cartQuantityBadge = page.locator('[data-test="cart-quantity"]');
    this.languageSelect = page.locator('[data-test="language-select"]');

    this.sortSelect = page.locator('[data-test="sort"]');
    this.priceSliderMin = page.locator('.ngx-slider-pointer-min');
    this.priceSliderMax = page.locator('.ngx-slider-pointer-max');
    this.searchInput = page.locator('[data-test="search-query"]');
    this.searchResetBtn = page.locator('[data-test="search-reset"]');
    this.searchSubmitBtn = page.locator('[data-test="search-submit"]');
    this.ecoFriendlyCheckbox = page.locator('[data-test="eco-friendly-filter"]');
    this.productCards = page.locator('a[data-test^="product-"]');
    this.productNames = page.locator('[data-test="product-name"]');
    this.productPrices = page.locator('[data-test="product-price"]');
    this.noResultsMessage = page.locator('[data-test="no-results"]');
    this.paginationPrev = page.locator('[data-test="pagination-prev"]');
    this.paginationNext = page.locator('[data-test="pagination-next"]');
    this.sortHeading = page.locator('h4').first();
  }

  /**
   * Navigates to the home catalog page
   */
  async gotoHome(): Promise<void> {
    await this.navHome.click();
    await this.productCards.first().waitFor({ state: 'visible' });
  }

  /**
   * Checks whether the home page catalog is loaded
   * @returns Promise<boolean> - true if search input is visible
   */
  async isHomePageExists(): Promise<boolean> {
    try {
      await this.searchInput.waitFor({ state: 'visible' });
      return await this.searchInput.isVisible();
    } catch (error) {
      console.log(`Error checking home page: ${error}`);
      return false;
    }
  }

  /**
   * Clicks Sign in in the top navigation bar
   */
  async clickSignIn(): Promise<void> {
    await this.navSignIn.click();
  }

  /**
   * Clicks Contact in the top navigation bar
   */
  async clickContact(): Promise<void> {
    await this.navContact.click();
  }

  /**
   * Opens the Categories dropdown menu
   */
  async openCategoriesMenu(): Promise<void> {
    await this.navCategories.click();
  }

  /**
   * Returns visible category dropdown item labels
   * @returns Promise<string[]> - Array of category menu item labels
   */
  async getCategoryMenuItems(): Promise<string[]> {
    const items = [
      this.navHandTools,
      this.navPowerTools,
      this.navOther,
      this.navSpecialTools,
      this.navRentals,
    ];
    const labels: string[] = [];
    for (const item of items) {
      if (await item.isVisible()) {
        labels.push(((await item.textContent()) ?? '').trim());
      }
    }
    return labels;
  }

  /**
   * Navigates to a category or Rentals from the Categories dropdown
   * @param category - Category label ('Hand Tools' | 'Power Tools' | 'Other' | 'Special Tools' | 'Rentals')
   */
  async selectCategoryFromMenu(
    category: 'Hand Tools' | 'Power Tools' | 'Other' | 'Special Tools' | 'Rentals',
  ): Promise<void> {
    await this.openCategoriesMenu();
    const map: Record<string, Locator> = {
      'Hand Tools': this.navHandTools,
      'Power Tools': this.navPowerTools,
      Other: this.navOther,
      'Special Tools': this.navSpecialTools,
      Rentals: this.navRentals,
    };
    await map[category].click();
  }

  /**
   * Opens the authenticated user dropdown in the top navigation bar
   */
  async openUserMenu(): Promise<void> {
    await this.navUserMenu.click();
  }

  /**
   * Returns the authenticated user's displayed name in the top navigation bar
   * @returns Promise<string> - Trimmed user display name
   */
  async getLoggedInUserName(): Promise<string> {
    return ((await this.navUserMenu.textContent()) ?? '').trim();
  }

  /**
   * Checks whether the authenticated user menu is visible
   * @returns Promise<boolean> - true if authenticated user menu is visible
   */
  async isUserMenuVisible(): Promise<boolean> {
    try {
      return await this.navUserMenu.isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Checks whether the Sign in link is visible
   * @returns Promise<boolean> - true if Sign in link is visible
   */
  async isSignInLinkVisible(): Promise<boolean> {
    try {
      return await this.navSignIn.isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Checks whether the Sign out option is visible
   * @returns Promise<boolean> - true if Sign out option is visible
   */
  async isSignOutVisible(): Promise<boolean> {
    try {
      return await this.navSignOut.isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Signs out via the authenticated user dropdown
   */
  async signOut(): Promise<void> {
    await this.openUserMenu();
    await this.navSignOut.click();
  }

  /**
   * Navigates to an account section from the user dropdown
   * @param section - Target account section
   */
  async navigateToUserSection(
    section: 'My account' | 'My favorites' | 'My profile' | 'My invoices' | 'My messages',
  ): Promise<void> {
    await this.openUserMenu();
    const map: Record<string, Locator> = {
      'My account': this.navMyAccount,
      'My favorites': this.navMyFavorites,
      'My profile': this.navMyProfile,
      'My invoices': this.navMyInvoices,
      'My messages': this.navMyMessages,
    };
    await map[section].click();
  }

  /**
   * Clicks the shopping cart icon in the navigation bar
   */
  async clickCart(): Promise<void> {
    await this.navCart.click();
  }

  /**
   * Returns the cart badge count or 0 when hidden
   * @returns Promise<number> - Cart item count shown in header badge
   */
  async getCartQuantity(): Promise<number> {
    if (await this.cartQuantityBadge.isVisible()) {
      const text = ((await this.cartQuantityBadge.textContent()) ?? '').trim();
      return Number(text) || 0;
    }
    return 0;
  }

  /**
   * Switches the UI language using the header language dropdown
   * @param langCode - Language code ('de' | 'el' | 'en' | 'es' | 'fr' | 'nl' | 'tr')
   */
  async selectLanguage(langCode: 'de' | 'el' | 'en' | 'es' | 'fr' | 'nl' | 'tr'): Promise<void> {
    await this.languageSelect.click();
    await this.page.locator(`[data-test="lang-${langCode}"]`).click();
  }

  /**
   * Returns the currently selected language code shown on the language switcher button
   * @returns Promise<string> - Selected language code
   */
  async getSelectedLanguage(): Promise<string> {
    return ((await this.languageSelect.textContent()) ?? '').trim();
  }

  /**
   * Returns localized header and sidebar labels for verification
   * @returns Promise<{ signInText: string; contactText: string; searchBtnText: string; sortHeadingText: string }>
   */
  async getLocalizedUiTexts(): Promise<{
    signInText: string;
    contactText: string;
    searchBtnText: string;
    sortHeadingText: string;
  }> {
    return {
      signInText: ((await this.navSignIn.textContent()) ?? '').trim(),
      contactText: ((await this.navContact.textContent()) ?? '').trim(),
      searchBtnText: ((await this.searchSubmitBtn.textContent()) ?? '').trim(),
      sortHeadingText: ((await this.sortHeading.textContent()) ?? '').trim(),
    };
  }

  /**
   * Enters a keyword in the search input and submits search
   * @param query - Keyword to search
   */
  async searchProduct(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.searchSubmitBtn.click();
  }

  /**
   * Clicks the search reset button
   */
  async resetSearch(): Promise<void> {
    await this.searchResetBtn.click();
  }

  /**
   * Returns the current value of the search input field
   * @returns Promise<string> - Search input value
   */
  async getSearchInputValue(): Promise<string> {
    return await this.searchInput.inputValue();
  }

  /**
   * Selects a sort option from the Sort dropdown
   * @param value - Sort value ('name,asc' | 'name,desc' | 'price,desc' | 'price,asc' | 'co2_rating,asc' | 'co2_rating,desc')
   */
  async selectSort(
    value: 'name,asc' | 'name,desc' | 'price,desc' | 'price,asc' | 'co2_rating,asc' | 'co2_rating,desc',
  ): Promise<void> {
    await this.sortSelect.selectOption(value);
  }

  /**
   * Drags the maximum price slider handle left by a percentage of the slider track width
   * @param steps - Percentage (0-100) or step amount to drag left from the max handle
   */
  async decreaseMaxPriceSlider(steps: number): Promise<void> {
    const sliderTrack = this.page.locator('.ngx-slider');
    const trackBox = await sliderTrack.boundingBox();
    const handleBox = await this.priceSliderMax.boundingBox();
    if (trackBox && handleBox) {
      const startX = handleBox.x + handleBox.width / 2;
      const startY = handleBox.y + handleBox.height / 2;
      const targetX = Math.max(trackBox.x + 10, startX - (trackBox.width * Math.min(steps, 80)) / 200);
      await this.page.mouse.move(startX, startY);
      await this.page.mouse.down();
      await this.page.mouse.move(targetX, startY, { steps: 10 });
      await this.page.mouse.up();
    } else {
      await this.priceSliderMax.focus();
      for (let i = 0; i < steps; i++) {
        await this.priceSliderMax.press('ArrowLeft');
      }
    }
  }

  /**
   * Returns the current min and max values of the price slider
   * @returns Promise<{ min: number; max: number }>
   */
  async getPriceSliderRange(): Promise<{ min: number; max: number }> {
    const min = Number(await this.priceSliderMin.getAttribute('aria-valuenow'));
    const max = Number(await this.priceSliderMax.getAttribute('aria-valuenow'));
    return { min, max };
  }

  /**
   * Toggles a category filter checkbox by label
   * @param categoryLabel - Visible category checkbox label (e.g. 'Hand Tools', 'Power Tools')
   * @param check - Whether to check or uncheck
   */
  async setCategoryFilter(categoryLabel: string, check: boolean = true): Promise<void> {
    const checkbox = this.page.getByRole('checkbox', { name: categoryLabel, exact: true });
    if (check) {
      await checkbox.check();
    } else {
      await checkbox.uncheck();
    }
  }

  /**
   * Toggles a brand filter checkbox by label
   * @param brandLabel - Visible brand checkbox label (e.g. 'ForgeFlex Tools', 'MightyCraft Hardware')
   * @param check - Whether to check or uncheck
   */
  async setBrandFilter(brandLabel: string, check: boolean = true): Promise<void> {
    const checkbox = this.page.getByRole('checkbox', { name: brandLabel, exact: true });
    if (check) {
      await checkbox.check();
    } else {
      await checkbox.uncheck();
    }
  }

  /**
   * Toggles the eco-friendly sustainability filter checkbox
   * @param check - Whether to enable or disable the filter
   */
  async setEcoFriendlyFilter(check: boolean = true): Promise<void> {
    if (check) {
      await this.ecoFriendlyCheckbox.check();
    } else {
      await this.ecoFriendlyCheckbox.uncheck();
    }
  }

  /**
   * Returns all visible product card titles
   * @returns Promise<string[]> - Array of product names
   */
  async getProductNames(): Promise<string[]> {
    const texts = await this.productNames.allTextContents();
    return texts.map((t) => t.trim()).filter(Boolean);
  }

  /**
   * Returns all visible product card prices as numbers
   * @returns Promise<number[]> - Array of numeric product prices
   */
  async getProductPrices(): Promise<number[]> {
    const texts = await this.productPrices.allTextContents();
    return texts
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => Number(t.replace(/[^\d.]/g, '')));
  }

  /**
   * Returns the count of visible product cards
   * @returns Promise<number> - Number of product cards
   */
  async getProductCount(): Promise<number> {
    return await this.productCards.count();
  }

  /**
   * Returns the no-results message text if visible
   * @returns Promise<string> - No-results message text
   */
  async getNoResultsMessage(): Promise<string> {
    await this.noResultsMessage.waitFor({ state: 'visible' });
    return ((await this.noResultsMessage.textContent()) ?? '').trim();
  }

  /**
   * Clicks a product card by its exact visible name
   * @param productName - Exact product name to open
   */
  async clickProductByName(productName: string): Promise<void> {
    await this.productCards
      .filter({ has: this.page.getByRole('heading', { name: productName, exact: true }) })
      .first()
      .click();
  }

  /**
   * Clicks the first in-stock product card (excluding cards with Out of stock badge)
   * @returns Promise<string> - Name of the clicked product
   */
  async clickFirstInStockProduct(): Promise<string> {
    return await this.clickInStockProductAt(0);
  }

  /**
   * Clicks an in-stock product card by zero-based index
   * @param index - Zero-based index among visible in-stock product cards
   * @returns Promise<string> - Name of the clicked product
   */
  async clickInStockProductAt(index: number): Promise<string> {
    const inStockCards = this.productCards.filter({
      hasNot: this.page.locator('[data-test="out-of-stock"]'),
    });
    const card = inStockCards.nth(index);
    await card.waitFor({ state: 'visible' });
    const name = ((await card.locator('[data-test="product-name"]').textContent()) ?? '').trim();
    await card.click();
    return name;
  }

  /**
   * Clicks the first out-of-stock product card
   * @returns Promise<string> - Name of the clicked out-of-stock product
   */
  async clickFirstOutOfStockProduct(): Promise<string> {
    const outOfStockCard = this.productCards.filter({ has: this.page.locator('[data-test="out-of-stock"]') }).first();
    const name = ((await outOfStockCard.locator('[data-test="product-name"]').textContent()) ?? '').trim();
    await outOfStockCard.click();
    return name;
  }

  /**
   * Navigates to the next catalog page using pagination
   */
  async goToNextPage(): Promise<void> {
    await this.paginationNext.click();
  }

  /**
   * Navigates to the previous catalog page using pagination
   */
  async goToPreviousPage(): Promise<void> {
    await this.paginationPrev.click();
  }

  /**
   * Navigates to a specific catalog page number
   * @param pageNumber - Page number to click
   */
  async goToPage(pageNumber: number): Promise<void> {
    await this.page.getByRole('button', { name: `Page-${pageNumber}` }).click();
  }
}

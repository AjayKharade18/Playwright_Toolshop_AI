import { Page, Locator } from '@playwright/test';

export class MessagesPage {
  private readonly page: Page;

  // Locators
  private readonly headingMessages: Locator;
  private readonly messageRows: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with semantic and CSS selectors
    this.headingMessages = page.getByRole('heading', { name: 'Messages' });
    this.messageRows = page.locator('table tbody tr');
  }

  /**
   * Verifies that the Account Messages page is displayed
   * @returns Promise<boolean> - true if the Messages heading is visible
   */
  async isMessagesPageExists(): Promise<boolean> {
    try {
      await this.headingMessages.waitFor({ state: 'visible' });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Returns text summaries of all rows in the customer messages table
   * @returns Promise<string[]> - Array of message row text strings
   */
  async getMessageRows(): Promise<string[]> {
    await this.messageRows.first().waitFor({ state: 'visible' });
    const count = await this.messageRows.count();
    const rows: string[] = [];
    for (let i = 0; i < count; i++) {
      rows.push(((await this.messageRows.nth(i).textContent()) ?? '').trim());
    }
    return rows;
  }
}

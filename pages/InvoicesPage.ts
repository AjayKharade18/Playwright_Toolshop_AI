import { Page, Locator } from '@playwright/test';

export interface InvoiceListRow {
  invoiceNumber: string;
  billingAddress: string;
  invoiceDate: string;
  total: string;
}

export class InvoicesPage {
  private readonly page: Page;

  // Locators
  private readonly headingInvoices: Locator;
  private readonly invoiceRows: Locator;
  private readonly btnDownloadPdf: Locator;
  private readonly txtInvoiceNumber: Locator;
  private readonly txtInvoiceDate: Locator;
  private readonly txtInvoiceTotal: Locator;
  private readonly txtPaymentMethod: Locator;
  private readonly detailProductRows: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with data-test and CSS selectors
    this.headingInvoices = page.locator('[data-test="page-title"]');
    this.invoiceRows = page.locator('table tbody tr');
    this.btnDownloadPdf = page.locator('[data-test="download-invoice"]');
    this.txtInvoiceNumber = page.locator('[data-test="invoice-number"]');
    this.txtInvoiceDate = page.locator('[data-test="invoice-date"]');
    this.txtInvoiceTotal = page.locator('[data-test="total"]');
    this.txtPaymentMethod = page.locator('[data-test="payment-method"]');
    this.detailProductRows = page.locator('table tbody tr');
  }

  /**
   * Verifies that the Invoices list page is displayed
   * @returns Promise<boolean> - true if the Invoices heading is visible
   */
  async isInvoicesPageExists(): Promise<boolean> {
    try {
      await this.headingInvoices.waitFor({ state: 'visible' });
      return ((await this.headingInvoices.textContent()) ?? '').trim() === 'Invoices';
    } catch {
      return false;
    }
  }

  /**
   * Returns all invoice summary rows displayed in the table
   * @returns Promise<InvoiceListRow[]> - Array of invoice list entries
   */
  async getInvoices(): Promise<InvoiceListRow[]> {
    await this.invoiceRows.first().waitFor({ state: 'visible' });
    const count = await this.invoiceRows.count();
    const rows: InvoiceListRow[] = [];
    for (let i = 0; i < count; i++) {
      const cells = this.invoiceRows.nth(i).locator('td');
      rows.push({
        invoiceNumber: ((await cells.nth(0).textContent()) ?? '').trim(),
        billingAddress: ((await cells.nth(1).textContent()) ?? '').trim(),
        invoiceDate: ((await cells.nth(2).textContent()) ?? '').trim(),
        total: ((await cells.nth(3).textContent()) ?? '').trim(),
      });
    }
    return rows;
  }

  /**
   * Opens the details page for the first invoice or a matching invoice number
   * @param invoiceNumber - Optional invoice number to match
   */
  async openInvoiceDetails(invoiceNumber?: string): Promise<void> {
    const row = invoiceNumber
      ? this.invoiceRows.filter({ hasText: invoiceNumber }).first()
      : this.invoiceRows.first();
    await row.getByRole('link', { name: 'Details' }).click();
    await this.txtInvoiceNumber.waitFor({ state: 'visible' });
  }

  /**
   * Returns details from an opened invoice detail view
   * @returns Promise<{ invoiceNumber: string; invoiceDate: string; total: string; paymentMethod: string; lineItemsCount: number; hasDownloadPdf: boolean }>
   */
  async getOpenedInvoiceDetails(): Promise<{
    invoiceNumber: string;
    invoiceDate: string;
    total: string;
    paymentMethod: string;
    lineItemsCount: number;
    hasDownloadPdf: boolean;
  }> {
    await this.txtInvoiceNumber.waitFor({ state: 'visible' });
    return {
      invoiceNumber: await this.txtInvoiceNumber.inputValue(),
      invoiceDate: await this.txtInvoiceDate.inputValue(),
      total: await this.txtInvoiceTotal.inputValue(),
      paymentMethod: await this.txtPaymentMethod.inputValue(),
      lineItemsCount: await this.detailProductRows.count(),
      hasDownloadPdf: await this.btnDownloadPdf.isVisible(),
    };
  }
}

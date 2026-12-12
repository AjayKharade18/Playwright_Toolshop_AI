import { Page, Locator } from '@playwright/test';

export interface ContactFormData {
  firstName?: string;
  lastName?: string;
  email?: string;
  subject: string;
  message: string;
  attachment?: { name: string; mimeType: string; buffer: Buffer };
}

export class ContactPage {
  private readonly page: Page;

  // Locators
  private readonly headingContact: Locator;
  private readonly txtFirstName: Locator;
  private readonly txtLastName: Locator;
  private readonly txtEmail: Locator;
  private readonly ddlSubject: Locator;
  private readonly txtMessage: Locator;
  private readonly fileAttachment: Locator;
  private readonly btnSubmit: Locator;
  private readonly validationErrors: Locator;
  private readonly alertSuccess: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with semantic and data-test selectors
    this.headingContact = page.getByRole('heading', { name: 'Contact' });
    this.txtFirstName = page.locator('[data-test="first-name"]');
    this.txtLastName = page.locator('[data-test="last-name"]');
    this.txtEmail = page.locator('[data-test="email"]');
    this.ddlSubject = page.locator('[data-test="subject"]');
    this.txtMessage = page.locator('[data-test="message"]');
    this.fileAttachment = page.locator('[data-test="attachment"]');
    this.btnSubmit = page.locator('[data-test="contact-submit"]');
    this.validationErrors = page.locator('.alert-danger');
    this.alertSuccess = page.locator('.alert-success');
  }

  /**
   * Verifies that the Contact Us page is displayed
   * @returns Promise<boolean> - true if the Contact heading and Send button are visible
   */
  async isContactPageExists(): Promise<boolean> {
    try {
      return (await this.headingContact.isVisible()) && (await this.btnSubmit.isVisible());
    } catch {
      return false;
    }
  }

  /**
   * Clicks the Send button to submit the contact form
   */
  async clickSend(): Promise<void> {
    await this.btnSubmit.click();
  }

  /**
   * Returns all visible validation error messages on the Contact page
   * @param expectedMinCount - Minimum number of validation alerts to wait for before reading
   * @returns Promise<string[]> - Array of validation error texts
   */
  async getValidationErrors(expectedMinCount: number = 1): Promise<string[]> {
    await this.validationErrors.nth(expectedMinCount - 1).waitFor({ state: 'visible' });
    const count = await this.validationErrors.count();
    const errors: string[] = [];
    for (let i = 0; i < count; i++) {
      errors.push(((await this.validationErrors.nth(i).textContent()) ?? '').trim());
    }
    return errors;
  }

  /**
   * Fills and submits the Contact form (handles both guest and authenticated views)
   * @param data - Contact inquiry payload
   */
  async submitContactForm(data: ContactFormData): Promise<void> {
    try {
      if ((await this.txtFirstName.isVisible()) && data.firstName) {
        await this.txtFirstName.fill(data.firstName);
      }
      if ((await this.txtLastName.isVisible()) && data.lastName) {
        await this.txtLastName.fill(data.lastName);
      }
      if ((await this.txtEmail.isVisible()) && data.email) {
        await this.txtEmail.fill(data.email);
      }
      await this.ddlSubject.selectOption(data.subject);
      await this.txtMessage.fill(data.message);
      await this.txtMessage.blur();
      await this.validationErrors.first().waitFor({ state: 'hidden', timeout: 2000 }).catch(() => null);
      if (data.attachment) {
        await this.fileAttachment.setInputFiles(data.attachment);
      }
      await this.btnSubmit.click();
    } catch (error) {
      console.log(`Error submitting contact form: ${error}`);
      throw error;
    }
  }

  /**
   * Attaches a file to the attachment input
   * @param file - File descriptor for setInputFiles
   */
  async uploadAttachment(file: { name: string; mimeType: string; buffer: Buffer }): Promise<void> {
    await this.fileAttachment.setInputFiles(file);
  }

  /**
   * Returns the confirmation alert message after sending a contact inquiry
   * @returns Promise<string> - Confirmation alert text
   */
  async getConfirmationMessage(): Promise<string> {
    await this.alertSuccess.waitFor({ state: 'visible' });
    return ((await this.alertSuccess.textContent()) ?? '').trim();
  }
}

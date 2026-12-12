import { Page, Locator } from '@playwright/test';

export class ForgotPasswordPage {
  private readonly page: Page;

  // Locators
  private readonly formForgotPassword: Locator;
  private readonly txtEmail: Locator;
  private readonly btnSubmit: Locator;
  private readonly lblEmailError: Locator;
  private readonly alertSuccess: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with data-test and CSS selectors
    this.formForgotPassword = page.locator('[data-test="forgot-password-form"]');
    this.txtEmail = page.locator('[data-test="email"]');
    this.btnSubmit = page.locator('[data-test="forgot-password-submit"]');
    this.lblEmailError = page.locator('[data-test="email-error"]');
    this.alertSuccess = page.locator('.alert-success');
  }

  /**
   * Verifies that the Forgot Password form is displayed
   * @returns Promise<boolean> - true if the form and submit button are visible
   */
  async isForgotPasswordPageExists(): Promise<boolean> {
    try {
      return (await this.formForgotPassword.isVisible()) && (await this.btnSubmit.isVisible());
    } catch (error) {
      console.log(`Error checking forgot password page: ${error}`);
      return false;
    }
  }

  /**
   * Enters an email address and submits the forgot password request
   * @param email - Email address to submit
   */
  async submitEmail(email: string): Promise<void> {
    await this.txtEmail.fill(email);
    await this.btnSubmit.click();
  }

  /**
   * Submits the forgot password form without changing input
   */
  async clickSubmit(): Promise<void> {
    await this.btnSubmit.click();
  }

  /**
   * Returns the email validation error message if visible, or empty string if native HTML5 validation blocked submit
   * @returns Promise<string> - Validation error message text
   */
  async getEmailErrorMessage(): Promise<string> {
    await this.lblEmailError.waitFor({ state: 'visible' });
    return ((await this.lblEmailError.textContent()) ?? '').trim();
  }

  /**
   * Checks whether the email input fails browser/form validation
   * @returns Promise<boolean> - true if HTML5 email validation reports invalid or error alert is visible
   */
  async isEmailValidationTriggered(): Promise<boolean> {
    if (await this.lblEmailError.isVisible()) {
      return true;
    }
    return await this.txtEmail.evaluate((el: HTMLInputElement) => !el.checkValidity());
  }

  /**
   * Returns the confirmation alert message after password reset submission
   * @returns Promise<string> - Confirmation alert text
   */
  async getConfirmationMessage(): Promise<string> {
    await this.alertSuccess.waitFor({ state: 'visible' });
    return ((await this.alertSuccess.textContent()) ?? '').trim();
  }
}

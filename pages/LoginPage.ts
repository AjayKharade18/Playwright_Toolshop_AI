import { Page, Locator } from '@playwright/test';

export class LoginPage {
  private readonly page: Page;

  // Locators
  private readonly headingLogin: Locator;
  private readonly txtEmail: Locator;
  private readonly txtPassword: Locator;
  private readonly btnLogin: Locator;
  private readonly lnkRegister: Locator;
  private readonly lnkForgotPassword: Locator;
  private readonly lblLoginError: Locator;
  private readonly lblEmailError: Locator;
  private readonly lblPasswordError: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with semantic and data-test selectors
    this.headingLogin = page.getByRole('heading', { name: 'Login' });
    this.txtEmail = page.locator('[data-test="email"]');
    this.txtPassword = page.locator('[data-test="password"]');
    this.btnLogin = page.locator('[data-test="login-submit"]');
    this.lnkRegister = page.locator('[data-test="register-link"]');
    this.lnkForgotPassword = page.locator('[data-test="forgot-password-link"]');
    this.lblLoginError = page.locator('[data-test="login-error"]');
    this.lblEmailError = page.locator('[data-test="email-error"]');
    this.lblPasswordError = page.locator('[data-test="password-error"]');
  }

  /**
   * Verifies that the login form is displayed
   * @returns Promise<boolean> - true if email, password, and login button are visible
   */
  async isLoginFormVisible(): Promise<boolean> {
    try {
      return (
        (await this.headingLogin.isVisible()) &&
        (await this.txtEmail.isVisible()) &&
        (await this.txtPassword.isVisible()) &&
        (await this.btnLogin.isVisible())
      );
    } catch (error) {
      console.log(`Error checking login form: ${error}`);
      return false;
    }
  }

  /**
   * Enters email in the login form
   * @param email - Customer email address
   */
  async setEmail(email: string): Promise<void> {
    await this.txtEmail.fill(email);
  }

  /**
   * Enters password in the login form
   * @param password - Customer password
   */
  async setPassword(password: string): Promise<void> {
    await this.txtPassword.fill(password);
  }

  /**
   * Clicks the Login submit button
   */
  async clickLogin(): Promise<void> {
    await this.btnLogin.click();
  }

  /**
   * Performs login with the provided email and password
   * @param email - Customer email
   * @param password - Customer password
   */
  async login(email: string, password: string): Promise<void> {
    try {
      await this.setEmail(email);
      await this.setPassword(password);
      await this.clickLogin();
    } catch (error) {
      console.log(`Error during login: ${error}`);
      throw error;
    }
  }

  /**
   * Navigates to the registration page via Register your account link
   */
  async clickRegisterAccount(): Promise<void> {
    await this.lnkRegister.click();
  }

  /**
   * Navigates to the forgot password page via Forgot your Password? link
   */
  async clickForgotPassword(): Promise<void> {
    await this.lnkForgotPassword.click();
  }

  /**
   * Returns the login failure error message text
   * @returns Promise<string> - Error message shown below the login form
   */
  async getLoginErrorMessage(): Promise<string> {
    await this.lblLoginError.waitFor({ state: 'visible' });
    return ((await this.lblLoginError.textContent()) ?? '').trim();
  }

  /**
   * Returns field validation error texts (email and/or password)
   * @returns Promise<string[]> - Array of visible field validation messages
   */
  async getValidationErrorMessages(): Promise<string[]> {
    const errors: string[] = [];
    if (await this.lblEmailError.isVisible()) {
      errors.push(((await this.lblEmailError.textContent()) ?? '').trim());
    }
    if (await this.lblPasswordError.isVisible()) {
      errors.push(((await this.lblPasswordError.textContent()) ?? '').trim());
    }
    if (await this.lblLoginError.isVisible()) {
      errors.push(((await this.lblLoginError.textContent()) ?? '').trim());
    }
    return errors;
  }
}

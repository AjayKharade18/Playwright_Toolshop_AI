import { Page, Locator } from '@playwright/test';

export class ProfilePage {
  private readonly page: Page;

  // Locators
  private readonly headingProfile: Locator;
  private readonly txtFirstName: Locator;
  private readonly txtLastName: Locator;
  private readonly txtEmail: Locator;
  private readonly txtPhone: Locator;
  private readonly txtStreet: Locator;
  private readonly txtPostalCode: Locator;
  private readonly txtCity: Locator;
  private readonly txtState: Locator;
  private readonly txtCountry: Locator;
  private readonly btnUpdateProfile: Locator;
  private readonly headingPassword: Locator;
  private readonly txtCurrentPassword: Locator;
  private readonly txtNewPassword: Locator;
  private readonly txtNewPasswordConfirm: Locator;
  private readonly btnChangePassword: Locator;
  private readonly alertSuccess: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with semantic and data-test selectors
    this.headingProfile = page.locator('[data-test="page-title"]');
    this.txtFirstName = page.locator('[data-test="first-name"]');
    this.txtLastName = page.locator('[data-test="last-name"]');
    this.txtEmail = page.locator('[data-test="email"]');
    this.txtPhone = page.locator('[data-test="phone"]');
    this.txtStreet = page.locator('[data-test="street"]');
    this.txtPostalCode = page.locator('[data-test="postal_code"]');
    this.txtCity = page.locator('[data-test="city"]');
    this.txtState = page.locator('[data-test="state"]');
    this.txtCountry = page.locator('[data-test="country"]');
    this.btnUpdateProfile = page.locator('[data-test="update-profile-submit"]');
    this.headingPassword = page.getByRole('heading', { name: 'Password' });
    this.txtCurrentPassword = page.locator('[data-test="current-password"]');
    this.txtNewPassword = page.locator('[data-test="new-password"]');
    this.txtNewPasswordConfirm = page.locator('[data-test="new-password-confirm"]');
    this.btnChangePassword = page.locator('[data-test="change-password-submit"]');
    this.alertSuccess = page.locator('.alert-success');
  }

  /**
   * Verifies that the Profile page and Change Password section are displayed
   * @returns Promise<boolean> - true if Profile heading and Change Password section are visible
   */
  async isProfilePageExists(): Promise<boolean> {
    try {
      await this.headingProfile.waitFor({ state: 'visible' });
      return (
        ((await this.headingProfile.textContent()) ?? '').trim() === 'Profile' &&
        (await this.headingPassword.isVisible()) &&
        (await this.txtCurrentPassword.isVisible()) &&
        (await this.btnChangePassword.isVisible())
      );
    } catch {
      return false;
    }
  }

  /**
   * Returns populated profile field values
   * @returns Promise<{ firstName: string; lastName: string; email: string; phone: string; street: string; postalCode: string; city: string; state: string; country: string }>
   */
  async getProfileDetails(): Promise<{
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    street: string;
    postalCode: string;
    city: string;
    state: string;
    country: string;
  }> {
    await this.txtEmail.waitFor({ state: 'visible' });
    await this.page.waitForFunction(() => {
      const el = document.querySelector('[data-test="email"]') as HTMLInputElement | null;
      return Boolean(el && el.value.trim().length > 0);
    });
    return {
      firstName: await this.txtFirstName.inputValue(),
      lastName: await this.txtLastName.inputValue(),
      email: await this.txtEmail.inputValue(),
      phone: await this.txtPhone.inputValue(),
      street: await this.txtStreet.inputValue(),
      postalCode: await this.txtPostalCode.inputValue(),
      city: await this.txtCity.inputValue(),
      state: await this.txtState.inputValue(),
      country: await this.txtCountry.inputValue(),
    };
  }

  /**
   * Updates the phone number and submits the profile form
   * @param phone - New phone number
   * @returns Promise<string> - Success alert message
   */
  async updatePhone(phone: string): Promise<string> {
    await this.txtPhone.fill(phone);
    await this.btnUpdateProfile.click();
    await this.alertSuccess.waitFor({ state: 'visible' });
    return ((await this.alertSuccess.textContent()) ?? '').trim();
  }
}

import { Page, Locator } from '@playwright/test';

export interface RegistrationFormData {
  firstName: string;
  lastName: string;
  dob: string;
  street: string;
  houseNumber?: string;
  postalCode: string;
  city: string;
  state: string;
  country: string;
  phone: string;
  email: string;
  password: string;
}

export interface RegistrationPayloadData {
  first_name: string;
  last_name: string;
  dob: string;
  phone: string;
  email: string;
  password: string;
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
  };
}

export class RegisterPage {
  private readonly page: Page;

  // Locators
  private readonly headingRegister: Locator;
  private readonly txtFirstName: Locator;
  private readonly txtLastName: Locator;
  private readonly txtDob: Locator;
  private readonly ddlCountry: Locator;
  private readonly txtPostalCode: Locator;
  private readonly txtHouseNumber: Locator;
  private readonly txtStreet: Locator;
  private readonly txtCity: Locator;
  private readonly txtState: Locator;
  private readonly txtPhone: Locator;
  private readonly txtEmail: Locator;
  private readonly txtPassword: Locator;
  private readonly btnRegister: Locator;
  private readonly registerError: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with semantic and data-test selectors
    this.headingRegister = page.getByRole('heading', { name: 'Customer registration' });
    this.txtFirstName = page.locator('[data-test="first-name"]');
    this.txtLastName = page.locator('[data-test="last-name"]');
    this.txtDob = page.locator('[data-test="dob"]');
    this.ddlCountry = page.locator('[data-test="country"]');
    this.txtPostalCode = page.locator('[data-test="postal_code"]');
    this.txtHouseNumber = page.locator('[data-test="house_number"]');
    this.txtStreet = page.locator('[data-test="street"]');
    this.txtCity = page.locator('[data-test="city"]');
    this.txtState = page.locator('[data-test="state"]');
    this.txtPhone = page.locator('[data-test="phone"]');
    this.txtEmail = page.locator('[data-test="email"]');
    this.txtPassword = page.locator('[data-test="password"]');
    this.btnRegister = page.locator('[data-test="register-submit"]');
    this.registerError = page.locator('[data-test="register-error"]');
  }

  /**
   * Verifies that the customer registration form is visible
   * @returns Promise<boolean> - true if the registration heading and submit button are visible
   */
  async isRegisterFormVisible(): Promise<boolean> {
    try {
      return (await this.headingRegister.isVisible()) && (await this.btnRegister.isVisible());
    } catch (error) {
      console.log(`Error checking registration form: ${error}`);
      return false;
    }
  }

  /**
   * Completes and submits the customer registration form
   * @param userData - Customer registration values
   */
  async completeRegistration(userData: RegistrationFormData): Promise<void> {
    try {
      await this.txtFirstName.fill(userData.firstName);
      await this.txtLastName.fill(userData.lastName);
      await this.txtDob.fill(userData.dob);
      await this.ddlCountry.selectOption(userData.country);
      await this.txtPostalCode.fill(userData.postalCode);
      if (await this.txtHouseNumber.isVisible()) {
        await this.txtHouseNumber.fill(userData.houseNumber ?? '42');
      }
      await this.txtStreet.fill(userData.street);
      await this.txtCity.fill(userData.city);
      await this.txtState.fill(userData.state);
      await this.txtPhone.fill(userData.phone);
      await this.txtEmail.fill(userData.email);
      await this.txtPassword.fill(userData.password);
      await this.btnRegister.click();
    } catch (error) {
      console.log(`Error during registration: ${error}`);
      throw error;
    }
  }

  /**
   * Completes and submits registration directly from a RandomDataUtil registration payload
   * @param payload - Registration payload from RandomDataUtil.generateRegistrationPayload()
   */
  async completeRegistrationFromPayload(payload: RegistrationPayloadData): Promise<void> {
    await this.completeRegistration({
      firstName: payload.first_name,
      lastName: payload.last_name,
      dob: payload.dob,
      street: payload.address.street,
      postalCode: payload.address.postal_code,
      city: payload.address.city,
      state: payload.address.state,
      country: payload.address.country,
      phone: payload.phone,
      email: payload.email,
      password: payload.password,
    });
  }

  /**
   * Checks whether any registration error alert is visible
   * @returns Promise<boolean> - true if an error alert is visible
   */
  async hasRegistrationError(): Promise<boolean> {
    try {
      return await this.registerError.isVisible();
    } catch {
      return false;
    }
  }
}

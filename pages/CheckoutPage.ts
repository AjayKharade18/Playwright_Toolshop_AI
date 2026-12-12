import { Page, Locator } from '@playwright/test';

export type PaymentMethod =
  | 'bank-transfer'
  | 'cash-on-delivery'
  | 'credit-card'
  | 'buy-now-pay-later'
  | 'gift-card';

export interface BillingAddressData {
  country: string;
  postalCode: string;
  houseNumber?: string;
  street: string;
  city: string;
  state: string;
}

export interface PaymentDetailsData {
  method: PaymentMethod;
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  creditCardNumber?: string;
  expirationDate?: string;
  cvv?: string;
  cardHolderName?: string;
  monthlyInstallments?: string;
  giftCardNumber?: string;
  validationCode?: string;
}

export class CheckoutPage {
  private readonly page: Page;

  // Locators
  private readonly cartRows: Locator;
  private readonly cartTotal: Locator;
  private readonly emptyCartMessage: Locator;
  private readonly btnProceedStep1: Locator;
  private readonly btnContinueShopping: Locator;

  private readonly txtLoginEmail: Locator;
  private readonly txtLoginPassword: Locator;
  private readonly btnLoginSubmit: Locator;
  private readonly btnProceedStep2: Locator;

  private readonly ddlCountry: Locator;
  private readonly txtPostalCode: Locator;
  private readonly txtHouseNumber: Locator;
  private readonly txtStreet: Locator;
  private readonly txtCity: Locator;
  private readonly txtState: Locator;
  private readonly btnProceedStep3: Locator;
  private readonly btnProceedStep3Enabled: Locator;

  private readonly ddlPaymentMethod: Locator;
  private readonly txtBankName: Locator;
  private readonly txtAccountName: Locator;
  private readonly txtAccountNumber: Locator;
  private readonly txtCardNumber: Locator;
  private readonly txtExpirationDate: Locator;
  private readonly txtCvv: Locator;
  private readonly txtCardHolderName: Locator;
  private readonly ddlInstallments: Locator;
  private readonly txtGiftCardNumber: Locator;
  private readonly txtValidationCode: Locator;
  private readonly btnConfirm: Locator;
  private readonly paymentSuccessAlert: Locator;
  private readonly orderConfirmation: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with data-test and CSS selectors
    this.cartRows = page.locator('table tbody tr');
    this.cartTotal = page.locator('[data-test="cart-total"]');
    this.emptyCartMessage = page.locator('app-cart p');
    this.btnProceedStep1 = page.locator('[data-test="proceed-1"]');
    this.btnContinueShopping = page.locator('[data-test="continue-shopping"]');

    this.txtLoginEmail = page.locator('[data-test="email"]');
    this.txtLoginPassword = page.locator('[data-test="password"]');
    this.btnLoginSubmit = page.locator('[data-test="login-submit"]');
    this.btnProceedStep2 = page.locator('[data-test="proceed-2"]');

    this.ddlCountry = page.locator('[data-test="country"]');
    this.txtPostalCode = page.locator('[data-test="postal_code"]');
    this.txtHouseNumber = page.locator('[data-test="house_number"]');
    this.txtStreet = page.locator('[data-test="street"]');
    this.txtCity = page.locator('[data-test="city"]');
    this.txtState = page.locator('[data-test="state"]');
    this.btnProceedStep3 = page.locator('[data-test="proceed-3"]');
    this.btnProceedStep3Enabled = page.locator('[data-test="proceed-3"]:not([disabled])');

    this.ddlPaymentMethod = page.locator('[data-test="payment-method"]');
    this.txtBankName = page.locator('[data-test="bank_name"]');
    this.txtAccountName = page.locator('[data-test="account_name"]');
    this.txtAccountNumber = page.locator('[data-test="account_number"]');
    this.txtCardNumber = page.locator('[data-test="credit_card_number"]');
    this.txtExpirationDate = page.locator('[data-test="expiration_date"]');
    this.txtCvv = page.locator('[data-test="cvv"]');
    this.txtCardHolderName = page.locator('[data-test="card_holder_name"]');
    this.ddlInstallments = page.locator('[data-test="monthly_installments"]');
    this.txtGiftCardNumber = page.locator('[data-test="gift_card_number"]');
    this.txtValidationCode = page.locator('[data-test="validation_code"]');
    this.btnConfirm = page.locator('[data-test="finish"]');
    this.paymentSuccessAlert = page.locator('.alert-success');
    this.orderConfirmation = page.locator('#order-confirmation');
  }

  /**
   * Returns all cart line items with name, quantity, unit price, and line total
   * @returns Promise<Array<{ title: string; quantity: number; unitPrice: number; lineTotal: number }>>
   */
  async getCartItems(): Promise<
    Array<{ title: string; quantity: number; unitPrice: number; lineTotal: number }>
  > {
    await this.cartRows.first().waitFor({ state: 'visible' });
    const count = await this.cartRows.count();
    const items: Array<{ title: string; quantity: number; unitPrice: number; lineTotal: number }> = [];
    for (let i = 0; i < count; i++) {
      const row = this.cartRows.nth(i);
      const title = ((await row.locator('[data-test="product-title"]').textContent()) ?? '').trim();
      const quantity = Number(await row.locator('[data-test="product-quantity"]').inputValue());
      const priceText = ((await row.locator('[data-test="product-price"]').textContent()) ?? '').trim();
      const lineText = ((await row.locator('[data-test="line-price"]').textContent()) ?? '').trim();
      items.push({
        title,
        quantity,
        unitPrice: Number(priceText.replace(/[^\d.]/g, '')),
        lineTotal: Number(lineText.replace(/[^\d.]/g, '')),
      });
    }
    return items;
  }

  /**
   * Returns the overall cart total as a number
   * @returns Promise<number> - Numeric cart total
   */
  async getCartTotal(): Promise<number> {
    await this.cartTotal.waitFor({ state: 'visible' });
    const text = ((await this.cartTotal.textContent()) ?? '').trim();
    return Number(text.replace(/[^\d.]/g, ''));
  }

  /**
   * Updates the quantity of a cart item by product name
   * @param productTitle - Product title in the cart row
   * @param quantity - New quantity value
   */
  async updateItemQuantity(productTitle: string, quantity: number): Promise<void> {
    const row = this.cartRows.filter({ hasText: productTitle }).first();
    const qtyInput = row.locator('[data-test="product-quantity"]');
    await qtyInput.fill(String(quantity));
    await qtyInput.press('Enter');
  }

  /**
   * Removes an item from the cart by product name
   * @param productTitle - Product title in the cart row
   */
  async removeItem(productTitle: string): Promise<void> {
    const row = this.cartRows.filter({ hasText: productTitle }).first();
    await row.locator('.btn-danger').click();
  }

  /**
   * Returns the empty cart message text
   * @returns Promise<string> - Empty cart message
   */
  async getEmptyCartMessage(): Promise<string> {
    await this.emptyCartMessage.waitFor({ state: 'visible' });
    return ((await this.emptyCartMessage.textContent()) ?? '').trim();
  }

  /**
   * Returns the number of rows currently in the cart table
   * @returns Promise<number> - Number of cart rows
   */
  async getCartRowCount(): Promise<number> {
    return await this.cartRows.count();
  }

  /**
   * Proceeds from Step 1 (Cart) to Step 2 (Sign in)
   */
  async proceedFromCart(): Promise<void> {
    await this.btnProceedStep1.click();
  }

  /**
   * Signs in on Step 2 if not already authenticated, then proceeds to Step 3
   * @param email - Optional customer email if login is needed on Step 2
   * @param password - Optional customer password if login is needed on Step 2
   */
  async completeSignInStep(email?: string, password?: string): Promise<void> {
    if (!(await this.btnProceedStep2.isVisible()) && email && password) {
      await this.txtLoginEmail.fill(email);
      await this.txtLoginPassword.fill(password);
      await this.btnLoginSubmit.click();
    }
    await this.btnProceedStep2.waitFor({ state: 'visible' });
    await this.btnProceedStep2.click();
  }

  /**
   * Fills required billing address fields on Step 3 and proceeds to Step 4
   * @param address - Billing address details
   */
  async fillBillingAddressAndProceed(address: BillingAddressData): Promise<void> {
    try {
      await this.ddlCountry.waitFor({ state: 'visible' });
      // Wait for /users/me profile pre-fill to settle before overriding address fields
      await this.page
        .waitForFunction(() => {
          const streetEl = document.querySelector('[data-test="street"]') as HTMLInputElement | null;
          return Boolean(streetEl && streetEl.value.trim().length > 0);
        }, { timeout: 5000 })
        .catch(() => null);

      const lookupPromise = this.page
        .waitForResponse((res) => res.url().includes('/postcode-lookup') && res.status() === 200, {
          timeout: 5000,
        })
        .catch(() => null);

      await this.ddlCountry.selectOption(address.country);
      await this.txtPostalCode.fill(address.postalCode);
      if (await this.txtHouseNumber.isVisible()) {
        await this.txtHouseNumber.fill(address.houseNumber ?? '42');
      }
      await lookupPromise;

      if (!((await this.txtStreet.inputValue()).trim())) {
        await this.txtStreet.fill(address.street);
      }
      if (!((await this.txtCity.inputValue()).trim())) {
        await this.txtCity.fill(address.city);
      }
      if (!((await this.txtState.inputValue()).trim())) {
        await this.txtState.fill(address.state);
      }

      await this.btnProceedStep3Enabled.waitFor({ state: 'visible' });
      await this.btnProceedStep3.click();
    } catch (error) {
      console.log(`Error filling billing address: ${error}`);
      throw error;
    }
  }

  /**
   * Selects a payment method and fills its required fields on Step 4
   * @param details - Payment method and associated fields
   */
  async selectAndFillPaymentMethod(details: PaymentDetailsData): Promise<void> {
    try {
      await this.ddlPaymentMethod.waitFor({ state: 'visible' });
      await this.ddlPaymentMethod.selectOption(details.method);

      switch (details.method) {
        case 'bank-transfer':
          await this.txtBankName.fill(details.bankName ?? 'Test Bank');
          await this.txtAccountName.fill(details.accountName ?? 'Test Account');
          await this.txtAccountNumber.fill(details.accountNumber ?? '123456789');
          break;
        case 'credit-card':
          await this.txtCardNumber.fill(details.creditCardNumber ?? '1234-5678-9012-3456');
          await this.txtExpirationDate.fill(details.expirationDate ?? '12/2030');
          await this.txtCvv.fill(details.cvv ?? '123');
          await this.txtCardHolderName.fill(details.cardHolderName ?? 'Test User');
          break;
        case 'buy-now-pay-later':
          await this.ddlInstallments.selectOption(details.monthlyInstallments ?? '3');
          break;
        case 'gift-card':
          await this.txtGiftCardNumber.fill(details.giftCardNumber ?? 'GC-123456');
          await this.txtValidationCode.fill(details.validationCode ?? 'VAL123');
          break;
        case 'cash-on-delivery':
        default:
          break;
      }
    } catch (error) {
      console.log(`Error filling payment method: ${error}`);
      throw error;
    }
  }

  /**
   * Confirms payment and finalizes the order to capture the generated invoice number
   * @returns Promise<{ paymentMessage: string; orderMessage: string; invoiceNumber: string }>
   */
  async confirmOrder(): Promise<{
    paymentMessage: string;
    orderMessage: string;
    invoiceNumber: string;
  }> {
    try {
      await this.btnConfirm.click();
      await this.paymentSuccessAlert.waitFor({ state: 'visible' });
      const paymentMessage = ((await this.paymentSuccessAlert.textContent()) ?? '').trim();

      await this.btnConfirm.click();
      await this.orderConfirmation.waitFor({ state: 'visible' });
      const orderMessage = ((await this.orderConfirmation.textContent()) ?? '').trim();
      const match = orderMessage.match(/INV-[A-Z0-9-]+/i);
      const invoiceNumber = match ? match[0] : '';

      return { paymentMessage, orderMessage, invoiceNumber };
    } catch (error) {
      console.log(`Error confirming order: ${error}`);
      throw error;
    }
  }
}

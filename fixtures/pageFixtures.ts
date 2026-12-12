import { test as base } from '@playwright/test';
import dotenv from 'dotenv';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { AccountPage } from '../pages/AccountPage';
import { CategoryPage } from '../pages/CategoryPage';
import { RentalsPage } from '../pages/RentalsPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { FavoritesPage } from '../pages/FavoritesPage';
import { ProfilePage } from '../pages/ProfilePage';
import { InvoicesPage } from '../pages/InvoicesPage';
import { ContactPage } from '../pages/ContactPage';
import { MessagesPage } from '../pages/MessagesPage';

dotenv.config();

const APP_URL = process.env.WEB_APP_URL || 'http://localhost:4200/';

type PageFixtures = {
  homePage: HomePage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  forgotPasswordPage: ForgotPasswordPage;
  accountPage: AccountPage;
  categoryPage: CategoryPage;
  rentalsPage: RentalsPage;
  productDetailsPage: ProductDetailsPage;
  checkoutPage: CheckoutPage;
  favoritesPage: FavoritesPage;
  profilePage: ProfilePage;
  invoicesPage: InvoicesPage;
  contactPage: ContactPage;
  messagesPage: MessagesPage;
};

export const test = base.extend<PageFixtures>({
  homePage: async ({ page }, use) => {
    await page.goto(APP_URL);
    await use(new HomePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  forgotPasswordPage: async ({ page }, use) => {
    await use(new ForgotPasswordPage(page));
  },
  accountPage: async ({ page }, use) => {
    await use(new AccountPage(page));
  },
  categoryPage: async ({ page }, use) => {
    await use(new CategoryPage(page));
  },
  rentalsPage: async ({ page }, use) => {
    await use(new RentalsPage(page));
  },
  productDetailsPage: async ({ page }, use) => {
    await use(new ProductDetailsPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  favoritesPage: async ({ page }, use) => {
    await use(new FavoritesPage(page));
  },
  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },
  invoicesPage: async ({ page }, use) => {
    await use(new InvoicesPage(page));
  },
  contactPage: async ({ page }, use) => {
    await use(new ContactPage(page));
  },
  messagesPage: async ({ page }, use) => {
    await use(new MessagesPage(page));
  },
});

test.afterEach(async ({ page, context }, testInfo) => {
  if (testInfo.status === testInfo.expectedStatus) {
    if (!page.isClosed()) {
      await page.close();
    }
    await context.close();
  }
});

export { expect } from '@playwright/test';

import { faker } from '@faker-js/faker';

export class RandomDataUtil {
  static getFirstName(): string {
    return faker.person.firstName();
  }

  static getLastName(): string {
    return faker.person.lastName();
  }

  static getFullName(): string {
    return faker.person.fullName();
  }

  static getEmail(): string {
    return faker.internet.email().toLowerCase();
  }

  static getPhoneNumber(): string {
    return faker.string.numeric(10);
  }

  static getDateOfBirth(): string {
    const birthDate = faker.date.birthdate({ min: 18, max: 65, mode: 'age' });
    return birthDate.toISOString().split('T')[0];
  }

  static getPassword(length: number = 12): string {
    const bodyLength = Math.max(length - 4, 4);
    return `Aa1@${faker.string.alphanumeric(bodyLength)}`;
  }

  static getCountry(): string {
    return faker.location.country();
  }

  static getCountryCode(): string {
    return faker.helpers.arrayElement(['US', 'NL', 'DE', 'GB', 'FR', 'ES']);
  }

  static getState(): string {
    return faker.location.state();
  }

  static getCity(): string {
    return faker.location.city();
  }

  static getStreet(): string {
    return faker.location.streetAddress();
  }

  static getPostalCode(): string {
    return faker.location.zipCode();
  }

  static getCurrentDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  static getRecentDate(days: number = 10): string {
    const date = new Date();
    date.setDate(date.getDate() - faker.number.int({ min: 0, max: days }));
    return date.toISOString().split('T')[0];
  }

  static getFutureDate(years: number = 1): string {
    const date = new Date();
    date.setFullYear(date.getFullYear() + years);
    return date.toISOString().split('T')[0];
  }

  static getPastDate(years: number = 1): string {
    const date = new Date();
    date.setFullYear(date.getFullYear() - years);
    return date.toISOString().split('T')[0];
  }

  static getProductName(): string {
    return faker.commerce.productName();
  }

  static getProductDescription(): string {
    return faker.commerce.productDescription();
  }

  static getProductPrice(): number {
    return Number(faker.commerce.price({ min: 1, max: 500, dec: 2 }));
  }

  static getSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  static getCo2Rating(): string {
    return faker.helpers.arrayElement(['A', 'B', 'C', 'D', 'E']);
  }

  static getNumber(min: number = 1, max: number = 999): number {
    return faker.number.int({ min, max });
  }

  static generateInvalidLoginPayload() {
    return {
      email: this.getEmail(),
      password: this.getPassword(),
    };
  }

  static generateRegistrationPayload() {
    return {
      first_name: this.getFirstName(),
      last_name: this.getLastName(),
      dob: this.getDateOfBirth(),
      phone: this.getPhoneNumber(),
      email: this.getEmail(),
      password: this.getPassword(),
      address: {
        street: this.getStreet(),
        city: this.getCity(),
        state: this.getState(),
        country: this.getCountryCode(),
        postal_code: this.getPostalCode(),
      },
    };
  }

  static generateUserUpdatePayload() {
    return {
      first_name: this.getFirstName(),
      last_name: this.getLastName(),
      phone: this.getPhoneNumber(),
      address: {
        street: this.getStreet(),
        city: this.getCity(),
        state: this.getState(),
        country: this.getCountryCode(),
        postal_code: this.getPostalCode(),
      },
    };
  }

  static generateBrandPayload() {
    const name = `${faker.company.name()} Tools ${this.getNumber(100, 999)}`;
    return {
      name,
      slug: this.getSlug(name),
    };
  }

  static generateCategoryPayload(parentId: string | null = null) {
    const name = `${faker.commerce.department()} Tools ${this.getNumber(100, 999)}`;
    return {
      name,
      slug: this.getSlug(name),
      parent_id: parentId,
    };
  }

  static generateProductPayload(
    categoryId: string,
    brandId: string,
    productImageId: string,
  ) {
    return {
      name: this.getProductName(),
      description: this.getProductDescription(),
      price: this.getProductPrice(),
      category_id: categoryId,
      brand_id: brandId,
      product_image_id: productImageId,
      is_location_offer: false,
      is_rental: false,
      co2_rating: this.getCo2Rating(),
    };
  }

  static generateUpdatedProductPayload(
    categoryId: string,
    brandId: string,
    productImageId: string,
  ) {
    const payload = this.generateProductPayload(
      categoryId,
      brandId,
      productImageId,
    );
    return {
      ...payload,
      name: `Updated ${payload.name}`,
    };
  }

  static generateCartItemPayload(productId: string, quantity: number = 1) {
    return {
      product_id: productId,
      quantity,
    };
  }

  static generateContactMessagePayload() {
    const subject = faker.helpers.arrayElement([
      'Customer service',
      'Webmaster',
      'Return',
      'Payments',
      'Warranty',
      'Status of my order',
    ]);
    return {
      name: this.getFullName(),
      email: this.getEmail(),
      subject,
      message: `${faker.lorem.sentence(12)} Reference #${this.getNumber(100, 999)}.`,
    };
  }

  static generateInvoicePayload(
    cartId: string,
    paymentMethod: string = 'cash-on-delivery',
  ) {
    return {
      billing_street: this.getStreet(),
      billing_city: this.getCity(),
      billing_state: this.getState(),
      billing_country: this.getCountryCode(),
      billing_postal_code: this.getPostalCode(),
      payment_method: paymentMethod,
      payment_details: {},
      cart_id: cartId,
    };
  }
}

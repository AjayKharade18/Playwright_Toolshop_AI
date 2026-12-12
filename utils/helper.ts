export class Helper {
  static convertPriceToNumber(price: string): number {
    const cleaned = price.replace(/[^\d.]/g, '');
    return Number(cleaned);
  }

  static getProductDetails() {
    return {
      productName: 'Combination Pliers',
      productQuantity: '1',
      totalPrice: '$14.15',
    };
  }

  static getLoginDetails() {
    return {
      email: 'customer@practicesoftwaretesting.com',
      password: 'welcome01',
    };
  }

  static getAdminLoginDetails() {
    return {
      email: 'admin@practicesoftwaretesting.com',
      password: 'welcome01',
    };
  }
}

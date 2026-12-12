import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';

dotenv.config();

test.describe('Get Paginated Products API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('GET - Paginated Products @master @sanity @regression @api', async ({ request }) => {
    const response = await request.get(
      `${BASE_URL}${Routes.GET_PRODUCTS_BY_PAGE.replace('{page}', '1')}`,
      { headers: JSON_HEADERS },
    );
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.current_page).toBe(1);
    expect(typeof body.per_page).toBe('number');
    expect(typeof body.total).toBe('number');
    expect(Array.isArray(body.data)).toBeTruthy();
    expect(body.data.length).toBeGreaterThan(0);

    for (const product of body.data) {
      expect(product.id).toBeTruthy();
      expect(product.name).toBeTruthy();
      expect(product).toHaveProperty('description');
      expect(typeof product.price).toBe('number');
      expect(typeof product.is_location_offer).toBe('boolean');
      expect(typeof product.is_rental).toBe('boolean');
      expect(typeof product.in_stock).toBe('boolean');
      expect(product).toHaveProperty('co2_rating');
      expect(product.brand).toBeTruthy();
      expect(product.category).toBeTruthy();
      expect(product).toHaveProperty('product_image');
    }
  });
});

import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';

dotenv.config();

test.describe('Get Product by ID & Related Products API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('GET - Product by ID & Related Products @master @sanity @regression @api', async ({
    request,
  }) => {
    const listRes = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`, {
      headers: JSON_HEADERS,
    });
    expect(listRes.status()).toBe(200);
    const product = (await listRes.json()).data[0];

    const detailRes = await request.get(
      `${BASE_URL}${Routes.GET_PRODUCT_BY_ID.replace('{id}', product.id)}`,
      { headers: JSON_HEADERS },
    );
    expect(detailRes.status()).toBe(200);
    const detail = await detailRes.json();
    expect(detail.id).toBe(product.id);
    expect(detail.name).toBe(product.name);
    expect(typeof detail.price).toBe('number');
    expect(detail.brand).toBeTruthy();
    expect(detail.category).toBeTruthy();
    expect(typeof detail.in_stock).toBe('boolean');

    const relatedRes = await request.get(
      `${BASE_URL}${Routes.GET_RELATED_PRODUCTS.replace('{id}', product.id)}`,
      { headers: JSON_HEADERS },
    );
    expect(relatedRes.status()).toBe(200);
    const related = await relatedRes.json();
    expect(Array.isArray(related)).toBeTruthy();
    expect(related.every((r: { id: string }) => r.id !== product.id)).toBeTruthy();

    const notFoundRes = await request.get(
      `${BASE_URL}${Routes.GET_PRODUCT_BY_ID.replace('{id}', 'non-existent-product-id')}`,
      { headers: JSON_HEADERS },
    );
    expect(notFoundRes.status()).toBe(404);
  });
});

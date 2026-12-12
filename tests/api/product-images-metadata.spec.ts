import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';

dotenv.config();

test.describe('Product Images Metadata API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('GET - Product Images Metadata @master @sanity @regression @api', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_IMAGES}`, {
      headers: JSON_HEADERS,
    });
    expect(response.status()).toBe(200);

    const images = await response.json();
    expect(Array.isArray(images)).toBeTruthy();
    expect(images.length).toBeGreaterThan(0);
    for (const image of images) {
      expect(image).toHaveProperty('id');
      expect(image).toHaveProperty('by_name');
      expect(image).toHaveProperty('by_url');
      expect(image).toHaveProperty('source_name');
      expect(image).toHaveProperty('file_name');
      expect(image).toHaveProperty('title');
      expect(image.id).toBeTruthy();
      expect(image.file_name).toBeTruthy();
    }
  });
});

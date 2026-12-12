import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';

dotenv.config();

test.describe('Brands API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('GET - Brands List, Search, and Get by ID @master @sanity @regression @api', async ({
    request,
  }) => {
    const listResponse = await request.get(`${BASE_URL}${Routes.GET_ALL_BRANDS}`, {
      headers: JSON_HEADERS,
    });
    expect(listResponse.status()).toBe(200);

    const brands = await listResponse.json();
    expect(Array.isArray(brands)).toBeTruthy();
    expect(brands.length).toBeGreaterThan(0);
    for (const brand of brands) {
      expect(brand.id).toBeTruthy();
      expect(brand.name).toBeTruthy();
      expect(brand.slug).toBeTruthy();
    }

    const searchResponse = await request.get(
      `${BASE_URL}${Routes.SEARCH_BRANDS.replace('{query}', 'ForgeFlex')}`,
      { headers: JSON_HEADERS },
    );
    expect(searchResponse.status()).toBe(200);
    const searchResults = await searchResponse.json();
    expect(Array.isArray(searchResults)).toBeTruthy();
    expect(searchResults.length).toBeGreaterThan(0);
    expect(
      searchResults.every((b: { name: string }) => b.name.toLowerCase().includes('forgeflex')),
    ).toBeTruthy();

    const targetBrand = brands[0];
    const getByIdResponse = await request.get(
      `${BASE_URL}${Routes.GET_BRAND_BY_ID.replace('{id}', targetBrand.id)}`,
      { headers: JSON_HEADERS },
    );
    expect(getByIdResponse.status()).toBe(200);
    const fetchedBrand = await getByIdResponse.json();
    expect(fetchedBrand.id).toBe(targetBrand.id);
    expect(fetchedBrand.name).toBe(targetBrand.name);

    const notFoundResponse = await request.get(
      `${BASE_URL}${Routes.GET_BRAND_BY_ID.replace('{id}', 'non-existent-brand-id')}`,
      { headers: JSON_HEADERS },
    );
    expect(notFoundResponse.status()).toBe(404);
  });
});

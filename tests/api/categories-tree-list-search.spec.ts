import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';

dotenv.config();

test.describe('Categories API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('GET - Categories Tree, List, Search, and Get by ID @master @sanity @regression @api', async ({
    request,
  }) => {
    const treeResponse = await request.get(`${BASE_URL}${Routes.GET_CATEGORY_TREE}`, {
      headers: JSON_HEADERS,
    });
    expect(treeResponse.status()).toBe(200);
    const tree = await treeResponse.json();
    expect(Array.isArray(tree)).toBeTruthy();
    expect(tree.length).toBeGreaterThan(0);
    expect(
      tree.some((cat: { sub_categories?: unknown[] }) => Array.isArray(cat.sub_categories)),
    ).toBeTruthy();

    const listResponse = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`, {
      headers: JSON_HEADERS,
    });
    expect(listResponse.status()).toBe(200);
    const categories = await listResponse.json();
    expect(Array.isArray(categories)).toBeTruthy();
    expect(categories.length).toBeGreaterThan(0);
    for (const cat of categories) {
      expect(cat.id).toBeTruthy();
      expect(cat.name).toBeTruthy();
      expect(cat.slug).toBeTruthy();
    }

    const searchResponse = await request.get(
      `${BASE_URL}${Routes.SEARCH_CATEGORIES.replace('{query}', 'Hammer')}`,
      { headers: JSON_HEADERS },
    );
    expect(searchResponse.status()).toBe(200);
    const searchResults = await searchResponse.json();
    expect(Array.isArray(searchResults)).toBeTruthy();
    expect(
      searchResults.some((c: { name: string }) => c.name.toLowerCase().includes('hammer')),
    ).toBeTruthy();

    const targetCategory = categories[0];
    const getByIdResponse = await request.get(
      `${BASE_URL}${Routes.GET_CATEGORY_TREE_BY_ID.replace('{id}', targetCategory.id)}`,
      { headers: JSON_HEADERS },
    );
    expect(getByIdResponse.status()).toBe(200);
    const fetchedCategory = await getByIdResponse.json();
    expect(fetchedCategory.id).toBe(targetCategory.id);
  });
});

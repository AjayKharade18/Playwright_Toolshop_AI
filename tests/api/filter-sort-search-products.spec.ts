import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';

dotenv.config();

test.describe('Filter, Sort, and Search Products API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('GET - Filter, Sort, and Search Products @master @regression @api', async ({ request }) => {
    const searchRes = await request.get(
      `${BASE_URL}${Routes.SEARCH_PRODUCTS.replace('{query}', 'Pliers')}`,
      { headers: JSON_HEADERS },
    );
    expect(searchRes.status()).toBe(200);
    const searchBody = await searchRes.json();
    expect(searchBody.data.length).toBeGreaterThan(0);
    expect(
      searchBody.data.every((p: { name: string }) => p.name.toLowerCase().includes('pliers')),
    ).toBeTruthy();

    const priceRes = await request.get(
      `${BASE_URL}${Routes.GET_PRODUCTS_BY_PRICE_RANGE.replace('{min}', '10').replace('{max}', '50')}`,
      { headers: JSON_HEADERS },
    );
    expect(priceRes.status()).toBe(200);
    const priceBody = await priceRes.json();
    expect(priceBody.data.length).toBeGreaterThan(0);
    for (const item of priceBody.data) {
      expect(item.price).toBeGreaterThanOrEqual(10);
      expect(item.price).toBeLessThanOrEqual(50);
    }

    const brands = await (
      await request.get(`${BASE_URL}${Routes.GET_ALL_BRANDS}`, { headers: JSON_HEADERS })
    ).json();
    const categories = await (
      await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`, { headers: JSON_HEADERS })
    ).json();

    const brandRes = await request.get(
      `${BASE_URL}${Routes.GET_PRODUCTS_BY_BRAND.replace('{brandId}', brands[0].id)}`,
      { headers: JSON_HEADERS },
    );
    expect(brandRes.status()).toBe(200);
    const brandProducts = (await brandRes.json()).data;
    expect(brandProducts.length).toBeGreaterThan(0);
    expect(
      brandProducts.every((p: { brand: { id: string } }) => p.brand.id === brands[0].id),
    ).toBeTruthy();

    const hammerCat =
      categories.find((c: { name: string }) => c.name === 'Hammer') || categories[0];
    const catRes = await request.get(
      `${BASE_URL}${Routes.GET_PRODUCTS_BY_CATEGORY.replace('{categoryId}', hammerCat.id)}`,
      { headers: JSON_HEADERS },
    );
    expect(catRes.status()).toBe(200);
    const catProducts = (await catRes.json()).data;
    expect(catProducts.length).toBeGreaterThan(0);
    expect(
      catProducts.every((p: { category: { id: string } }) => p.category.id === hammerCat.id),
    ).toBeTruthy();

    const rentalRes = await request.get(
      `${BASE_URL}${Routes.GET_RENTAL_PRODUCTS.replace('{isRental}', 'true')}`,
      { headers: JSON_HEADERS },
    );
    expect(rentalRes.status()).toBe(200);
    const rentalProducts = (await rentalRes.json()).data;
    expect(rentalProducts.length).toBeGreaterThan(0);
    expect(rentalProducts.every((p: { is_rental: boolean }) => p.is_rental === true)).toBeTruthy();

    const ecoRes = await request.get(
      `${BASE_URL}${Routes.GET_ECO_FRIENDLY_PRODUCTS.replace('{ecoFriendly}', 'true')}`,
      { headers: JSON_HEADERS },
    );
    expect(ecoRes.status()).toBe(200);
    const ecoProducts = (await ecoRes.json()).data;
    expect(ecoProducts.length).toBeGreaterThan(0);
    expect(
      ecoProducts.every((p: { is_eco_friendly: boolean }) => p.is_eco_friendly === true),
    ).toBeTruthy();

    const priceAscRes = await request.get(
      `${BASE_URL}${Routes.GET_PRODUCTS_SORTED.replace('{sort}', 'price,asc')}`,
      { headers: JSON_HEADERS },
    );
    expect(priceAscRes.status()).toBe(200);
    const priceAscItems = (await priceAscRes.json()).data;
    for (let i = 1; i < priceAscItems.length; i++) {
      expect(priceAscItems[i].price).toBeGreaterThanOrEqual(priceAscItems[i - 1].price);
    }

    const priceDescRes = await request.get(
      `${BASE_URL}${Routes.GET_PRODUCTS_SORTED.replace('{sort}', 'price,desc')}`,
      { headers: JSON_HEADERS },
    );
    expect(priceDescRes.status()).toBe(200);
    const priceDescItems = (await priceDescRes.json()).data;
    for (let i = 1; i < priceDescItems.length; i++) {
      expect(priceDescItems[i].price).toBeLessThanOrEqual(priceDescItems[i - 1].price);
    }

    const nameAscRes = await request.get(
      `${BASE_URL}${Routes.GET_PRODUCTS_SORTED.replace('{sort}', 'name,asc')}`,
      { headers: JSON_HEADERS },
    );
    expect(nameAscRes.status()).toBe(200);
    const nameAscItems = (await nameAscRes.json()).data.map((p: { name: string }) => p.name);
    expect(nameAscItems.length).toBeGreaterThan(1);

    const nameDescRes = await request.get(
      `${BASE_URL}${Routes.GET_PRODUCTS_SORTED.replace('{sort}', 'name,desc')}`,
      { headers: JSON_HEADERS },
    );
    expect(nameDescRes.status()).toBe(200);
    const nameDescItems = (await nameDescRes.json()).data.map((p: { name: string }) => p.name);
    expect(nameDescItems[0]).not.toBe(nameAscItems[0]);
  });
});

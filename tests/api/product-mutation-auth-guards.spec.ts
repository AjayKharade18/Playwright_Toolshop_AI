import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

dotenv.config();

test.describe('Product Mutation Authorization & Validation Guards API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };
  const ADMIN_EMAIL = process.env.ADMIN_USERNAME || Helper.getAdminLoginDetails().email;
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || Helper.getAdminLoginDetails().password;

  test('Product Mutation Authorization & Validation Guards @master @regression @api', async ({
    request,
  }) => {
    const brands = await (
      await request.get(`${BASE_URL}${Routes.GET_ALL_BRANDS}`, { headers: JSON_HEADERS })
    ).json();
    const categories = await (
      await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`, { headers: JSON_HEADERS })
    ).json();
    const images = await (
      await request.get(`${BASE_URL}${Routes.GET_ALL_IMAGES}`, { headers: JSON_HEADERS })
    ).json();
    const validPayload = RandomDataUtil.generateProductPayload(
      categories[0].id,
      brands[0].id,
      images[0].id,
    );

    const adminLogin = await (
      await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
        headers: JSON_HEADERS,
        data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
      })
    ).json();
    const adminHeaders = { ...JSON_HEADERS, Authorization: `Bearer ${adminLogin.access_token}` };

    const createRes = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, {
      headers: adminHeaders,
      data: validPayload,
    });
    expect(createRes.status()).toBe(201);
    const { id: tempProductId } = await createRes.json();

    const unauthDeleteRes = await request.delete(
      `${BASE_URL}${Routes.DELETE_PRODUCT.replace('{id}', tempProductId)}`,
      { headers: JSON_HEADERS },
    );
    expect(unauthDeleteRes.status()).toBe(401);

    const userPayload = RandomDataUtil.generateRegistrationPayload();
    await request.post(`${BASE_URL}${Routes.AUTH_REGISTER}`, {
      headers: JSON_HEADERS,
      data: userPayload,
    });
    const custLogin = await (
      await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
        headers: JSON_HEADERS,
        data: { email: userPayload.email, password: userPayload.password },
      })
    ).json();

    const forbiddenDeleteRes = await request.delete(
      `${BASE_URL}${Routes.DELETE_PRODUCT.replace('{id}', tempProductId)}`,
      { headers: { ...JSON_HEADERS, Authorization: `Bearer ${custLogin.access_token}` } },
    );
    expect(forbiddenDeleteRes.status()).toBe(403);

    const invalidRes = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, {
      headers: adminHeaders,
      data: { ...validPayload, name: '', price: -5 },
    });
    expect(invalidRes.status()).toBe(422);

    const cleanupRes = await request.delete(
      `${BASE_URL}${Routes.DELETE_PRODUCT.replace('{id}', tempProductId)}`,
      { headers: adminHeaders },
    );
    expect([200, 204]).toContain(cleanupRes.status());
  });
});

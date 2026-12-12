import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

dotenv.config();

test.describe('Admin Sales & Analytics Reports API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };
  const ADMIN_EMAIL = process.env.ADMIN_USERNAME || Helper.getAdminLoginDetails().email;
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || Helper.getAdminLoginDetails().password;

  test('GET - Admin Sales & Analytics Reports @master @regression @api', async ({ request }) => {
    const customer = RandomDataUtil.generateRegistrationPayload();
    await request.post(`${BASE_URL}${Routes.AUTH_REGISTER}`, {
      headers: JSON_HEADERS,
      data: customer,
    });
    const { access_token: customerToken } = await (
      await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
        headers: JSON_HEADERS,
        data: { email: customer.email, password: customer.password },
      })
    ).json();

    const forbiddenRes = await request.get(`${BASE_URL}${Routes.GET_TOTAL_SALES_OF_YEARS}`, {
      headers: { ...JSON_HEADERS, Authorization: `Bearer ${customerToken}` },
    });
    expect(forbiddenRes.status()).toBe(403);

    const adminLogin = await (
      await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
        headers: JSON_HEADERS,
        data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
      })
    ).json();
    const adminHeaders = { ...JSON_HEADERS, Authorization: `Bearer ${adminLogin.access_token}` };

    const reportEndpoints = [
      Routes.GET_TOTAL_SALES_OF_YEARS,
      Routes.GET_TOTAL_SALES_PER_COUNTRY,
      Routes.GET_TOP10_PURCHASED_PRODUCTS,
      Routes.GET_TOP10_BEST_SELLING_CATEGORIES,
      Routes.GET_CUSTOMERS_BY_COUNTRY,
    ];

    for (const endpoint of reportEndpoints) {
      const res = await request.get(`${BASE_URL}${endpoint}`, { headers: adminHeaders });
      expect(res.status(), `Expected 200 from ${endpoint}`).toBe(200);
      const body = await res.json();
      expect(Array.isArray(body), `Expected array from ${endpoint}`).toBeTruthy();
      expect(body.length, `Expected non-empty report data from ${endpoint}`).toBeGreaterThan(0);
    }
  });
});

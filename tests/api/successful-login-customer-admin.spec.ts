import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

dotenv.config();

test.describe('Successful Login API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };
  const ADMIN_EMAIL = process.env.ADMIN_USERNAME || Helper.getAdminLoginDetails().email;
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || Helper.getAdminLoginDetails().password;

  test('POST - Successful Login Customer & Admin @master @sanity @regression @api', async ({
    request,
  }) => {
    const customerPayload = RandomDataUtil.generateRegistrationPayload();
    const regRes = await request.post(`${BASE_URL}${Routes.AUTH_REGISTER}`, {
      headers: JSON_HEADERS,
      data: customerPayload,
    });
    expect(regRes.status()).toBe(201);

    const customerLogin = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      headers: JSON_HEADERS,
      data: { email: customerPayload.email, password: customerPayload.password },
    });
    expect(customerLogin.status()).toBe(200);
    const customerBody = await customerLogin.json();
    expect(typeof customerBody.access_token).toBe('string');
    expect(customerBody.access_token.length).toBeGreaterThan(20);
    expect(String(customerBody.token_type).toLowerCase()).toBe('bearer');
    if (customerBody.expires_in !== undefined) {
      expect(customerBody.expires_in).toBeGreaterThan(0);
    }

    const adminLogin = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      headers: JSON_HEADERS,
      data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    expect(adminLogin.status()).toBe(200);
    const adminBody = await adminLogin.json();
    expect(typeof adminBody.access_token).toBe('string');
    expect(adminBody.access_token.length).toBeGreaterThan(20);
  });
});

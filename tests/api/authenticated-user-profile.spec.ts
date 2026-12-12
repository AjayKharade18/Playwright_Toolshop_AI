import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('Authenticated User Profile API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('GET - Authenticated User Profile and Auth Guard @master @sanity @regression @api', async ({
    request,
  }) => {
    const unauthResponse = await request.get(`${BASE_URL}${Routes.AUTH_ME}`, {
      headers: JSON_HEADERS,
    });
    expect(unauthResponse.status()).toBe(401);

    const customerPayload = RandomDataUtil.generateRegistrationPayload();
    const regRes = await request.post(`${BASE_URL}${Routes.AUTH_REGISTER}`, {
      headers: JSON_HEADERS,
      data: customerPayload,
    });
    expect(regRes.status()).toBe(201);

    const loginRes = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      headers: JSON_HEADERS,
      data: { email: customerPayload.email, password: customerPayload.password },
    });
    expect(loginRes.status()).toBe(200);
    const { access_token: token } = await loginRes.json();

    const meResponse = await request.get(`${BASE_URL}${Routes.AUTH_ME}`, {
      headers: { ...JSON_HEADERS, Authorization: `Bearer ${token}` },
    });
    expect(meResponse.status()).toBe(200);
    const me = await meResponse.json();
    expect(me.id).toBeTruthy();
    expect(me.first_name).toBe(customerPayload.first_name);
    expect(me.last_name).toBe(customerPayload.last_name);
    expect(me.email).toBe(customerPayload.email);
    expect(me.address.street).toBe(customerPayload.address.street);
    expect(me.address.city).toBe(customerPayload.address.city);
    expect(me.address.country).toBe(customerPayload.address.country);
    expect(me.address.postal_code).toBe(customerPayload.address.postal_code);
  });
});

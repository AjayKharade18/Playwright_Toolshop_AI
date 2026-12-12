import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('Token Refresh & Logout Lifecycle API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('GET - Token Refresh & Logout Lifecycle @master @regression @api', async ({ request }) => {
    const userPayload = RandomDataUtil.generateRegistrationPayload();
    expect(
      (
        await request.post(`${BASE_URL}${Routes.AUTH_REGISTER}`, {
          headers: JSON_HEADERS,
          data: userPayload,
        })
      ).status(),
    ).toBe(201);

    const loginRes = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      headers: JSON_HEADERS,
      data: { email: userPayload.email, password: userPayload.password },
    });
    expect(loginRes.status()).toBe(200);
    const { access_token: initialToken } = await loginRes.json();

    const refreshRes = await request.get(`${BASE_URL}${Routes.AUTH_REFRESH}`, {
      headers: { ...JSON_HEADERS, Authorization: `Bearer ${initialToken}` },
    });
    expect(refreshRes.status()).toBe(200);
    const refreshed = await refreshRes.json();
    expect(typeof refreshed.access_token).toBe('string');
    expect(refreshed.access_token.length).toBeGreaterThan(20);

    const logoutRes = await request.get(`${BASE_URL}${Routes.AUTH_LOGOUT}`, {
      headers: { ...JSON_HEADERS, Authorization: `Bearer ${refreshed.access_token}` },
    });
    expect(logoutRes.status()).toBe(200);
    const logoutBody = await logoutRes.json();
    expect(logoutBody.message).toBeTruthy();

    const postLogoutMe = await request.get(`${BASE_URL}${Routes.AUTH_ME}`, {
      headers: { ...JSON_HEADERS, Authorization: `Bearer ${refreshed.access_token}` },
    });
    expect(postLogoutMe.status()).toBe(401);
  });
});

import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('Forgot & Change Password API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('POST - Forgot Password & Change Password @master @regression @api', async ({ request }) => {
    const userPayload = RandomDataUtil.generateRegistrationPayload();
    const regRes = await request.post(`${BASE_URL}${Routes.AUTH_REGISTER}`, {
      headers: JSON_HEADERS,
      data: userPayload,
    });
    expect(regRes.status()).toBe(201);

    const loginRes = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      headers: JSON_HEADERS,
      data: { email: userPayload.email, password: userPayload.password },
    });
    expect(loginRes.status()).toBe(200);
    const { access_token: token } = await loginRes.json();

    const newPassword = RandomDataUtil.getPassword(14);
    const changeRes = await request.post(`${BASE_URL}${Routes.AUTH_CHANGE_PASSWORD}`, {
      headers: { ...JSON_HEADERS, Authorization: `Bearer ${token}` },
      data: {
        current_password: userPayload.password,
        new_password: newPassword,
        new_password_confirmation: newPassword,
      },
    });
    expect(changeRes.status()).toBe(200);

    const oldLoginRes = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      headers: JSON_HEADERS,
      data: { email: userPayload.email, password: userPayload.password },
    });
    expect(oldLoginRes.status()).toBe(401);

    const newLoginRes = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      headers: JSON_HEADERS,
      data: { email: userPayload.email, password: newPassword },
    });
    expect(newLoginRes.status()).toBe(200);

    const forgotRes = await request.post(`${BASE_URL}${Routes.AUTH_FORGOT_PASSWORD}`, {
      headers: JSON_HEADERS,
      data: { email: userPayload.email },
    });
    expect(forgotRes.status()).toBe(200);
    const forgotBody = await forgotRes.json();
    expect(forgotBody.success).toBeTruthy();
  });
});

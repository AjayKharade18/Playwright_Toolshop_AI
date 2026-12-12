import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('User Registration API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('POST - User Registration Valid & Duplicate Validation @master @sanity @regression @api', async ({
    request,
  }) => {
    const payload = RandomDataUtil.generateRegistrationPayload();

    const createResponse = await request.post(`${BASE_URL}${Routes.AUTH_REGISTER}`, {
      headers: JSON_HEADERS,
      data: payload,
    });
    expect(createResponse.status()).toBe(201);

    const created = await createResponse.json();
    expect(created.id).toBeTruthy();
    expect(created.first_name).toBe(payload.first_name);
    expect(created.last_name).toBe(payload.last_name);
    expect(created.email).toBe(payload.email);
    expect(created.password).toBeUndefined();

    const duplicateResponse = await request.post(`${BASE_URL}${Routes.AUTH_REGISTER}`, {
      headers: JSON_HEADERS,
      data: payload,
    });
    expect([409, 422]).toContain(duplicateResponse.status());
    const duplicateBody = await duplicateResponse.json();
    expect(duplicateBody.email || duplicateBody.errors || duplicateBody.message).toBeTruthy();

    const weakPwdResponse = await request.post(`${BASE_URL}${Routes.AUTH_REGISTER}`, {
      headers: JSON_HEADERS,
      data: { ...RandomDataUtil.generateRegistrationPayload(), password: 'password123' },
    });
    expect(weakPwdResponse.status()).toBe(422);
  });
});

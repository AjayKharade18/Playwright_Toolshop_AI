import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('Invalid Login API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('POST - Invalid Login @master @sanity @regression @api', async ({ request }) => {
    const invalidPayload = RandomDataUtil.generateInvalidLoginPayload();

    const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      headers: JSON_HEADERS,
      data: invalidPayload,
    });
    expect(response.status()).toBe(401);

    const body = await response.json();
    expect(body.error).toBe('Unauthorized');
  });
});

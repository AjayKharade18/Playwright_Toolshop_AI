import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';

dotenv.config();

test.describe('API Health / Status Check', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('GET - API Health / Status Check @master @sanity @api', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.STATUS}`, { headers: JSON_HEADERS });
    expect(response.status(), 'Expected status 200 from /status').toBe(200);

    const body = await response.json();
    expect(body.version, 'Health payload should contain version').toBeTruthy();
    expect(body.app_name, 'Health payload should identify Toolshop').toBe('Toolshop');
  });
});

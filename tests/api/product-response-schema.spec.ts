import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

test.describe('Product Response Schema API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };
  const ajv = new Ajv({ allErrors: true });

  test('Schema - Product Response Schema @master @regression @api', async ({ request }) => {
    const listRes = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`, {
      headers: JSON_HEADERS,
    });
    expect(listRes.status()).toBe(200);
    const productId = (await listRes.json()).data[0].id;

    const detailRes = await request.get(
      `${BASE_URL}${Routes.GET_PRODUCT_BY_ID.replace('{id}', productId)}`,
      { headers: JSON_HEADERS },
    );
    expect(detailRes.status()).toBe(200);
    const responseBody = await detailRes.json();

    const schema = DataProvider.readJson('./api/schemas/product_api_schema.json');
    const validate = ajv.compile(schema);
    const isValid = validate(responseBody);
    expect(isValid, `Product schema errors: ${JSON.stringify(validate.errors)}`).toBeTruthy();
  });
});

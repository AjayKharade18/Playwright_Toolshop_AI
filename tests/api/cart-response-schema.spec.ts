import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('Cart Response Schema API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };
  const ajv = new Ajv({ allErrors: true });

  test('Schema - Cart Response Schema @master @regression @api', async ({ request }) => {
    const products = (
      await (await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`, { headers: JSON_HEADERS })).json()
    ).data;
    const inStock = products.find(
      (p: { in_stock: boolean; is_rental: boolean }) => p.in_stock && !p.is_rental,
    );

    const createCartRes = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, {
      headers: JSON_HEADERS,
    });
    expect(createCartRes.status()).toBe(201);
    const { id: cartId } = await createCartRes.json();

    const addRes = await request.post(
      `${BASE_URL}${Routes.ADD_PRODUCT_TO_CART.replace('{id}', cartId)}`,
      {
        headers: JSON_HEADERS,
        data: RandomDataUtil.generateCartItemPayload(inStock.id, 1),
      },
    );
    expect(addRes.status()).toBe(200);

    const getCartRes = await request.get(
      `${BASE_URL}${Routes.GET_CART_BY_ID.replace('{id}', cartId)}`,
      { headers: JSON_HEADERS },
    );
    expect(getCartRes.status()).toBe(200);
    const responseBody = await getCartRes.json();

    const schema = DataProvider.readJson('./api/schemas/cart_api_schema.json');
    const validate = ajv.compile(schema);
    const isValid = validate(responseBody);

    await request.delete(`${BASE_URL}${Routes.DELETE_CART.replace('{id}', cartId)}`, {
      headers: JSON_HEADERS,
    });

    expect(isValid, `Cart schema errors: ${JSON.stringify(validate.errors)}`).toBeTruthy();
  });
});

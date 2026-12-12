import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('Cart Operations API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('Cart Operations Lifecycle @master @sanity @regression @api', async ({ request }) => {
    const products = (
      await (await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`, { headers: JSON_HEADERS })).json()
    ).data;
    const inStockProduct = products.find(
      (p: { in_stock: boolean; is_rental: boolean }) => p.in_stock && !p.is_rental,
    );
    expect(inStockProduct).toBeTruthy();

    const createCartRes = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, {
      headers: JSON_HEADERS,
    });
    expect(createCartRes.status()).toBe(201);
    const { id: cartId } = await createCartRes.json();
    expect(cartId).toBeTruthy();

    const addRes = await request.post(
      `${BASE_URL}${Routes.ADD_PRODUCT_TO_CART.replace('{id}', cartId)}`,
      {
        headers: JSON_HEADERS,
        data: RandomDataUtil.generateCartItemPayload(inStockProduct.id, 1),
      },
    );
    expect(addRes.status()).toBe(200);

    const updateRes = await request.put(
      `${BASE_URL}${Routes.UPDATE_CART_PRODUCT_QUANTITY.replace('{id}', cartId)}`,
      {
        headers: JSON_HEADERS,
        data: RandomDataUtil.generateCartItemPayload(inStockProduct.id, 3),
      },
    );
    expect(updateRes.status()).toBe(200);

    const getCartRes = await request.get(
      `${BASE_URL}${Routes.GET_CART_BY_ID.replace('{id}', cartId)}`,
      { headers: JSON_HEADERS },
    );
    expect(getCartRes.status()).toBe(200);
    const cart = await getCartRes.json();
    expect(cart.cart_items.length).toBe(1);
    expect(cart.cart_items[0].product_id).toBe(inStockProduct.id);
    expect(cart.cart_items[0].quantity).toBe(3);

    const removeItemRes = await request.delete(
      `${BASE_URL}${Routes.REMOVE_PRODUCT_FROM_CART.replace('{id}', cartId).replace('{productId}', inStockProduct.id)}`,
      { headers: JSON_HEADERS },
    );
    expect([200, 204]).toContain(removeItemRes.status());

    const deleteCartRes = await request.delete(
      `${BASE_URL}${Routes.DELETE_CART.replace('{id}', cartId)}`,
      { headers: JSON_HEADERS },
    );
    expect([200, 204]).toContain(deleteCartRes.status());

    const afterDeleteRes = await request.get(
      `${BASE_URL}${Routes.GET_CART_BY_ID.replace('{id}', cartId)}`,
      { headers: JSON_HEADERS },
    );
    expect(afterDeleteRes.status()).toBe(404);
  });
});

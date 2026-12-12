import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('Favorites Lifecycle API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('Favorites Lifecycle (Create, List, Get, Delete) @master @regression @api', async ({
    request,
  }) => {
    const unauthRes = await request.get(`${BASE_URL}${Routes.GET_ALL_FAVORITES}`, {
      headers: JSON_HEADERS,
    });
    expect(unauthRes.status()).toBe(401);

    const user = RandomDataUtil.generateRegistrationPayload();
    expect(
      (
        await request.post(`${BASE_URL}${Routes.AUTH_REGISTER}`, {
          headers: JSON_HEADERS,
          data: user,
        })
      ).status(),
    ).toBe(201);
    const { access_token: token } = await (
      await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
        headers: JSON_HEADERS,
        data: { email: user.email, password: user.password },
      })
    ).json();
    const authHeaders = { ...JSON_HEADERS, Authorization: `Bearer ${token}` };

    const products = (
      await (await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`, { headers: JSON_HEADERS })).json()
    ).data;
    const productId = products[0].id;

    const createFavRes = await request.post(`${BASE_URL}${Routes.CREATE_FAVORITE}`, {
      headers: authHeaders,
      data: { product_id: productId },
    });
    expect(createFavRes.status()).toBe(201);
    const createdFav = await createFavRes.json();
    expect(createdFav.id).toBeTruthy();

    const listFavRes = await request.get(`${BASE_URL}${Routes.GET_ALL_FAVORITES}`, {
      headers: authHeaders,
    });
    expect(listFavRes.status()).toBe(200);
    const favList = await listFavRes.json();
    expect(
      favList.some((f: { id: string; product_id: string }) => f.id === createdFav.id && f.product_id === productId),
    ).toBeTruthy();

    const getFavRes = await request.get(
      `${BASE_URL}${Routes.GET_FAVORITE_BY_ID.replace('{id}', createdFav.id)}`,
      { headers: authHeaders },
    );
    expect(getFavRes.status()).toBe(200);
    const fetchedFav = await getFavRes.json();
    expect(fetchedFav.id).toBe(createdFav.id);
    expect(fetchedFav.product_id).toBe(productId);

    const delFavRes = await request.delete(
      `${BASE_URL}${Routes.DELETE_FAVORITE.replace('{id}', createdFav.id)}`,
      { headers: authHeaders },
    );
    expect([200, 204]).toContain(delFavRes.status());

    const afterDeleteList = await (
      await request.get(`${BASE_URL}${Routes.GET_ALL_FAVORITES}`, { headers: authHeaders })
    ).json();
    expect(afterDeleteList.some((f: { id: string }) => f.id === createdFav.id)).toBeFalsy();
  });
});

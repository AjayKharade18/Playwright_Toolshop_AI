import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

dotenv.config();

test.describe('E2E Admin Catalog CRUD API Workflow', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };
  const ADMIN_EMAIL = process.env.ADMIN_USERNAME || Helper.getAdminLoginDetails().email;
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || Helper.getAdminLoginDetails().password;

  test('E2E - Admin Catalog CRUD Workflow @master @e2e @regression @api', async ({ request }) => {
    const loginRes = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      headers: JSON_HEADERS,
      data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    expect(loginRes.status()).toBe(200);
    const { access_token: adminToken } = await loginRes.json();
    const adminHeaders = { ...JSON_HEADERS, Authorization: `Bearer ${adminToken}` };

    const brandPayload = RandomDataUtil.generateBrandPayload();
    const brandRes = await request.post(`${BASE_URL}${Routes.CREATE_BRAND}`, {
      headers: adminHeaders,
      data: brandPayload,
    });
    expect(brandRes.status()).toBe(201);
    const { id: brandId } = await brandRes.json();

    const categoryPayload = RandomDataUtil.generateCategoryPayload(null);
    const categoryRes = await request.post(`${BASE_URL}${Routes.CREATE_CATEGORY}`, {
      headers: adminHeaders,
      data: categoryPayload,
    });
    expect(categoryRes.status()).toBe(201);
    const { id: categoryId } = await categoryRes.json();

    const imagesRes = await request.get(`${BASE_URL}${Routes.GET_ALL_IMAGES}`, {
      headers: JSON_HEADERS,
    });
    expect(imagesRes.status()).toBe(200);
    const productImageId = (await imagesRes.json())[0].id;

    const productPayload = RandomDataUtil.generateProductPayload(
      categoryId,
      brandId,
      productImageId,
    );
    const createProdRes = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, {
      headers: adminHeaders,
      data: productPayload,
    });
    expect(createProdRes.status()).toBe(201);
    const { id: productId } = await createProdRes.json();

    const getProdRes = await request.get(
      `${BASE_URL}${Routes.GET_PRODUCT_BY_ID.replace('{id}', productId)}`,
      { headers: JSON_HEADERS },
    );
    expect(getProdRes.status()).toBe(200);
    const fetchedProd = await getProdRes.json();
    expect(fetchedProd.name).toBe(productPayload.name);
    expect(fetchedProd.brand.id).toBe(brandId);
    expect(fetchedProd.category.id).toBe(categoryId);

    const updatedPayload = RandomDataUtil.generateUpdatedProductPayload(
      categoryId,
      brandId,
      productImageId,
    );
    const updateProdRes = await request.put(
      `${BASE_URL}${Routes.UPDATE_PRODUCT.replace('{id}', productId)}`,
      { headers: adminHeaders, data: updatedPayload },
    );
    expect(updateProdRes.status()).toBe(200);

    const verifyUpdatedRes = await request.get(
      `${BASE_URL}${Routes.GET_PRODUCT_BY_ID.replace('{id}', productId)}`,
      { headers: JSON_HEADERS },
    );
    expect(verifyUpdatedRes.status()).toBe(200);
    const verifiedUpdated = await verifyUpdatedRes.json();
    expect(verifiedUpdated.name).toBe(updatedPayload.name);
    expect(verifiedUpdated.price).toBeCloseTo(updatedPayload.price, 2);

    const delProdRes = await request.delete(
      `${BASE_URL}${Routes.DELETE_PRODUCT.replace('{id}', productId)}`,
      { headers: adminHeaders },
    );
    expect([200, 204]).toContain(delProdRes.status());

    const delCatRes = await request.delete(
      `${BASE_URL}${Routes.DELETE_CATEGORY.replace('{id}', categoryId)}`,
      { headers: adminHeaders },
    );
    expect([200, 204]).toContain(delCatRes.status());

    const delBrandRes = await request.delete(
      `${BASE_URL}${Routes.DELETE_BRAND.replace('{id}', brandId)}`,
      { headers: adminHeaders },
    );
    expect([200, 204]).toContain(delBrandRes.status());

    const afterDeleteRes = await request.get(
      `${BASE_URL}${Routes.GET_PRODUCT_BY_ID.replace('{id}', productId)}`,
      { headers: JSON_HEADERS },
    );
    expect(afterDeleteRes.status()).toBe(404);
  });
});

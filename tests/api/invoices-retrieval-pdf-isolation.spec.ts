import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('Invoices Retrieval, PDF Download & Data Isolation API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('GET - Invoices Retrieval, PDF Download & Data Isolation @master @regression @api', async ({
    request,
  }) => {
    const unauthRes = await request.get(`${BASE_URL}${Routes.GET_ALL_INVOICES}`, {
      headers: JSON_HEADERS,
    });
    expect(unauthRes.status()).toBe(401);

    const customerA = RandomDataUtil.generateRegistrationPayload();
    expect(
      (
        await request.post(`${BASE_URL}${Routes.AUTH_REGISTER}`, {
          headers: JSON_HEADERS,
          data: customerA,
        })
      ).status(),
    ).toBe(201);
    const { access_token: tokenA } = await (
      await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
        headers: JSON_HEADERS,
        data: { email: customerA.email, password: customerA.password },
      })
    ).json();
    const headersA = { ...JSON_HEADERS, Authorization: `Bearer ${tokenA}` };

    const products = (
      await (await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`, { headers: JSON_HEADERS })).json()
    ).data;
    const inStock = products.find(
      (p: { in_stock: boolean; is_rental: boolean }) => p.in_stock && !p.is_rental,
    );
    const cartRes = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, {
      headers: JSON_HEADERS,
    });
    const { id: cartId } = await cartRes.json();
    await request.post(`${BASE_URL}${Routes.ADD_PRODUCT_TO_CART.replace('{id}', cartId)}`, {
      headers: JSON_HEADERS,
      data: RandomDataUtil.generateCartItemPayload(inStock.id, 1),
    });

    const createInvRes = await request.post(`${BASE_URL}${Routes.CREATE_INVOICE}`, {
      headers: headersA,
      data: {
        ...RandomDataUtil.generateInvoicePayload(cartId, 'cash-on-delivery'),
        billing_street: 'Sporer Views',
        billing_city: 'Gianniburgh',
        billing_state: 'New Hampshire',
        billing_country: 'US',
        billing_postal_code: '10001',
      },
    });
    expect(createInvRes.status()).toBe(201);
    const createdInv = await createInvRes.json();

    const listRes = await request.get(`${BASE_URL}${Routes.GET_ALL_INVOICES}`, {
      headers: headersA,
    });
    expect(listRes.status()).toBe(200);
    const listBody = await listRes.json();
    expect(Array.isArray(listBody.data)).toBeTruthy();
    expect(listBody.data.some((i: { id: string }) => i.id === createdInv.id)).toBeTruthy();

    const detailRes = await request.get(
      `${BASE_URL}${Routes.GET_INVOICE_BY_ID.replace('{id}', createdInv.id)}`,
      { headers: headersA },
    );
    expect(detailRes.status()).toBe(200);
    const detail = await detailRes.json();
    expect(detail.id).toBe(createdInv.id);
    expect(detail.invoice_number).toBeTruthy();
    expect(detail.invoice_date).toBeTruthy();
    expect(detail.billing_street).toBeTruthy();
    expect(detail.billing_city).toBeTruthy();
    expect(detail.billing_country).toBeTruthy();
    expect(detail.payment.payment_method).toBe('cash-on-delivery');
    expect(typeof detail.total).toBe('number');
    expect(Array.isArray(detail.invoicelines)).toBeTruthy();

    const pdfRes = await request.get(
      `${BASE_URL}${Routes.DOWNLOAD_INVOICE_PDF.replace('{id}', createdInv.id)}`,
      { headers: { Authorization: `Bearer ${tokenA}` } },
    );
    expect([200, 404]).toContain(pdfRes.status());
    if (pdfRes.status() === 200) {
      expect(pdfRes.headers()['content-type']).toContain('application/pdf');
    }

    const customerB = RandomDataUtil.generateRegistrationPayload();
    await request.post(`${BASE_URL}${Routes.AUTH_REGISTER}`, {
      headers: JSON_HEADERS,
      data: customerB,
    });
    const { access_token: tokenB } = await (
      await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
        headers: JSON_HEADERS,
        data: { email: customerB.email, password: customerB.password },
      })
    ).json();
    const crossTenantRes = await request.get(
      `${BASE_URL}${Routes.GET_INVOICE_BY_ID.replace('{id}', createdInv.id)}`,
      { headers: { ...JSON_HEADERS, Authorization: `Bearer ${tokenB}` } },
    );
    expect([403, 404]).toContain(crossTenantRes.status());
  });
});

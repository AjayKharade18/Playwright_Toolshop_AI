import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('Invoice Response Schema API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };
  const ajv = new Ajv({ allErrors: true });

  test('Schema - Invoice Response Schema @master @regression @api', async ({ request }) => {
    const customer = RandomDataUtil.generateRegistrationPayload();
    expect(
      (
        await request.post(`${BASE_URL}${Routes.AUTH_REGISTER}`, {
          headers: JSON_HEADERS,
          data: customer,
        })
      ).status(),
    ).toBe(201);
    const { access_token: token } = await (
      await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
        headers: JSON_HEADERS,
        data: { email: customer.email, password: customer.password },
      })
    ).json();
    const authHeaders = { ...JSON_HEADERS, Authorization: `Bearer ${token}` };

    const products = (
      await (await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`, { headers: JSON_HEADERS })).json()
    ).data;
    const inStock = products.find(
      (p: { in_stock: boolean; is_rental: boolean }) => p.in_stock && !p.is_rental,
    );
    const { id: cartId } = await (
      await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { headers: JSON_HEADERS })
    ).json();
    await request.post(`${BASE_URL}${Routes.ADD_PRODUCT_TO_CART.replace('{id}', cartId)}`, {
      headers: JSON_HEADERS,
      data: RandomDataUtil.generateCartItemPayload(inStock.id, 1),
    });

    const createInvRes = await request.post(`${BASE_URL}${Routes.CREATE_INVOICE}`, {
      headers: authHeaders,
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
    const { id: invoiceId } = await createInvRes.json();

    const listRes = await request.get(`${BASE_URL}${Routes.GET_ALL_INVOICES}`, {
      headers: authHeaders,
    });
    expect(listRes.status()).toBe(200);
    expect((await listRes.json()).data.some((i: { id: string }) => i.id === invoiceId)).toBeTruthy();

    const detailRes = await request.get(
      `${BASE_URL}${Routes.GET_INVOICE_BY_ID.replace('{id}', invoiceId)}`,
      { headers: authHeaders },
    );
    expect(detailRes.status()).toBe(200);
    const responseBody = await detailRes.json();

    const schema = DataProvider.readJson('./api/schemas/invoice_api_schema.json');
    const validate = ajv.compile(schema);
    const isValid = validate(responseBody);
    expect(isValid, `Invoice schema errors: ${JSON.stringify(validate.errors)}`).toBeTruthy();
  });
});

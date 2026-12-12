import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('E2E Customer Checkout API Workflow', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('E2E - Customer Checkout Workflow @master @e2e @regression @api', async ({ request }) => {
    const customer = RandomDataUtil.generateRegistrationPayload();

    const regRes = await request.post(`${BASE_URL}${Routes.AUTH_REGISTER}`, {
      headers: JSON_HEADERS,
      data: customer,
    });
    expect(regRes.status()).toBe(201);

    const loginRes = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      headers: JSON_HEADERS,
      data: { email: customer.email, password: customer.password },
    });
    expect(loginRes.status()).toBe(200);
    const { access_token: token } = await loginRes.json();
    const authHeaders = { ...JSON_HEADERS, Authorization: `Bearer ${token}` };

    const productsRes = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`, {
      headers: JSON_HEADERS,
    });
    expect(productsRes.status()).toBe(200);
    const inStock = (await productsRes.json()).data.find(
      (p: { in_stock: boolean; is_rental: boolean }) => p.in_stock && !p.is_rental,
    );
    expect(inStock).toBeTruthy();
    const quantity = 2;

    const cartRes = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, {
      headers: JSON_HEADERS,
    });
    expect(cartRes.status()).toBe(201);
    const { id: cartId } = await cartRes.json();

    const addRes = await request.post(
      `${BASE_URL}${Routes.ADD_PRODUCT_TO_CART.replace('{id}', cartId)}`,
      {
        headers: JSON_HEADERS,
        data: RandomDataUtil.generateCartItemPayload(inStock.id, quantity),
      },
    );
    expect(addRes.status()).toBe(200);

    const paymentRes = await request.post(`${BASE_URL}${Routes.PAYMENT_CHECK}`, {
      headers: JSON_HEADERS,
      data: { payment_method: 'cash-on-delivery', payment_details: {} },
    });
    expect(paymentRes.status()).toBe(200);

    const invoicePayload = {
      ...RandomDataUtil.generateInvoicePayload(cartId, 'cash-on-delivery'),
      billing_street: 'Sporer Views',
      billing_city: 'Gianniburgh',
      billing_state: 'New Hampshire',
      billing_country: 'US',
      billing_postal_code: '10001',
    };
    const createInvRes = await request.post(`${BASE_URL}${Routes.CREATE_INVOICE}`, {
      headers: authHeaders,
      data: invoicePayload,
    });
    expect(createInvRes.status()).toBe(201);
    const createdInv = await createInvRes.json();
    expect(createdInv.id).toBeTruthy();
    expect(createdInv.invoice_number).toBeTruthy();

    const getInvRes = await request.get(
      `${BASE_URL}${Routes.GET_INVOICE_BY_ID.replace('{id}', createdInv.id)}`,
      { headers: authHeaders },
    );
    expect(getInvRes.status()).toBe(200);
    const fetchedInv = await getInvRes.json();
    expect(fetchedInv.invoice_number).toBe(createdInv.invoice_number);
    expect(fetchedInv.invoicelines.length).toBe(1);
    expect(fetchedInv.invoicelines[0].product_id).toBe(inStock.id);
    expect(fetchedInv.invoicelines[0].quantity).toBe(quantity);
    expect(fetchedInv.total).toBeCloseTo(inStock.price * quantity, 2);
  });
});

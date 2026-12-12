import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { Helper } from '../../utils/helper';

dotenv.config();

test.describe('Admin Invoice Status Update API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };
  const ADMIN_EMAIL = process.env.ADMIN_USERNAME || Helper.getAdminLoginDetails().email;
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || Helper.getAdminLoginDetails().password;

  test('PUT - Admin Invoice Status Update @master @regression @api', async ({ request }) => {
    const adminLogin = await (
      await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
        headers: JSON_HEADERS,
        data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
      })
    ).json();
    const adminHeaders = { ...JSON_HEADERS, Authorization: `Bearer ${adminLogin.access_token}` };

    const invListRes = await request.get(`${BASE_URL}${Routes.GET_ALL_INVOICES}`, {
      headers: adminHeaders,
    });
    expect(invListRes.status()).toBe(200);
    const targetInvoice = (await invListRes.json()).data[0];
    expect(targetInvoice).toBeTruthy();

    const unauthStatusRes = await request.put(
      `${BASE_URL}${Routes.UPDATE_INVOICE_STATUS.replace('{id}', targetInvoice.id)}`,
      {
        headers: JSON_HEADERS,
        data: { status: 'AWAITING_FULFILLMENT', status_message: 'Unauthorized attempt' },
      },
    );
    expect(unauthStatusRes.status()).toBe(401);

    const statusPayload = {
      status: 'AWAITING_FULFILLMENT',
      status_message: 'Dispatched via carrier',
    };
    const updateRes = await request.put(
      `${BASE_URL}${Routes.UPDATE_INVOICE_STATUS.replace('{id}', targetInvoice.id)}`,
      { headers: adminHeaders, data: statusPayload },
    );
    expect(updateRes.status()).toBe(200);

    const verifyRes = await request.get(
      `${BASE_URL}${Routes.GET_INVOICE_BY_ID.replace('{id}', targetInvoice.id)}`,
      { headers: adminHeaders },
    );
    expect(verifyRes.status()).toBe(200);
    const updatedInvoice = await verifyRes.json();
    expect(updatedInvoice.status).toBe(statusPayload.status);
    expect(updatedInvoice.status_message).toBe(statusPayload.status_message);
  });
});

import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';

dotenv.config();

test.describe('Payment Check Validation API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };

  test('POST - Payment Check Validation @master @sanity @regression @api', async ({ request }) => {
    const validPayloads = [
      {
        payment_method: 'bank-transfer',
        payment_details: {
          bank_name: 'Toolshop Bank',
          account_name: 'Jane Doe',
          account_number: '123456789',
        },
      },
      {
        payment_method: 'cash-on-delivery',
        payment_details: {},
      },
      {
        payment_method: 'credit-card',
        payment_details: {
          credit_card_number: '1234-5678-9012-3456',
          expiration_date: '12/2030',
          cvv: '123',
          card_holder_name: 'Jane Doe',
        },
      },
      {
        payment_method: 'buy-now-pay-later',
        payment_details: {
          monthly_installments: '3',
        },
      },
    ];

    for (const payload of validPayloads) {
      const res = await request.post(`${BASE_URL}${Routes.PAYMENT_CHECK}`, {
        headers: JSON_HEADERS,
        data: payload,
      });
      expect(res.status(), `Payment check should succeed for ${payload.payment_method}`).toBe(200);
      const body = await res.json();
      expect(body.message).toContain('Payment was successful');
    }

    const invalidCreditCard = await request.post(`${BASE_URL}${Routes.PAYMENT_CHECK}`, {
      headers: JSON_HEADERS,
      data: {
        payment_method: 'credit-card',
        payment_details: { credit_card_number: 'bad-card' },
      },
    });
    expect(invalidCreditCard.status()).toBe(422);
    const invalidCcBody = await invalidCreditCard.json();
    expect(invalidCcBody.errors || invalidCcBody.message).toBeTruthy();

    const invalidGiftCard = await request.post(`${BASE_URL}${Routes.PAYMENT_CHECK}`, {
      headers: JSON_HEADERS,
      data: {
        payment_method: 'gift-card',
        payment_details: { gift_card_number: 'BAD' },
      },
    });
    expect(invalidGiftCard.status()).toBe(422);
  });
});

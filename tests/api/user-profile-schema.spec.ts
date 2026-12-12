import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('Authenticated User Profile Schema API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };
  const ajv = new Ajv({ allErrors: true });

  test('Schema - Authenticated User Profile Schema @master @regression @api', async ({
    request,
  }) => {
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

    const meRes = await request.get(`${BASE_URL}${Routes.AUTH_ME}`, {
      headers: { ...JSON_HEADERS, Authorization: `Bearer ${token}` },
    });
    expect(meRes.status()).toBe(200);
    const responseBody = await meRes.json();

    const schema = DataProvider.readJson('./api/schemas/user_api_schema.json');
    const validate = ajv.compile(schema);
    const isValid = validate(responseBody);
    expect(isValid, `User schema errors: ${JSON.stringify(validate.errors)}`).toBeTruthy();
  });
});

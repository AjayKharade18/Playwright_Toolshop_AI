import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

dotenv.config();

test.describe('Admin User Management & RBAC API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };
  const ADMIN_EMAIL = process.env.ADMIN_USERNAME || Helper.getAdminLoginDetails().email;
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || Helper.getAdminLoginDetails().password;

  test('Admin User Management & Role-Based Access Control @master @regression @api', async ({
    request,
  }) => {
    const tempUser = RandomDataUtil.generateRegistrationPayload();
    const createUserRes = await request.post(`${BASE_URL}${Routes.AUTH_REGISTER}`, {
      headers: JSON_HEADERS,
      data: tempUser,
    });
    expect(createUserRes.status()).toBe(201);
    const createdUser = await createUserRes.json();

    const customerLoginRes = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      headers: JSON_HEADERS,
      data: { email: tempUser.email, password: tempUser.password },
    });
    const { access_token: customerToken } = await customerLoginRes.json();

    const forbiddenRes = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`, {
      headers: { ...JSON_HEADERS, Authorization: `Bearer ${customerToken}` },
    });
    expect(forbiddenRes.status()).toBe(403);

    const adminLoginRes = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      headers: JSON_HEADERS,
      data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    expect(adminLoginRes.status()).toBe(200);
    const { access_token: adminToken } = await adminLoginRes.json();
    const adminHeaders = { ...JSON_HEADERS, Authorization: `Bearer ${adminToken}` };

    const listUsersRes = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`, {
      headers: adminHeaders,
    });
    expect(listUsersRes.status()).toBe(200);
    const listBody = await listUsersRes.json();
    expect(Array.isArray(listBody.data)).toBeTruthy();
    expect(listBody.data.length).toBeGreaterThan(0);

    const getUserRes = await request.get(
      `${BASE_URL}${Routes.GET_USER_BY_ID.replace('{id}', createdUser.id)}`,
      { headers: adminHeaders },
    );
    expect(getUserRes.status()).toBe(200);
    expect((await getUserRes.json()).id).toBe(createdUser.id);

    const updatePayload = {
      ...RandomDataUtil.generateUserUpdatePayload(),
      email: tempUser.email,
      dob: tempUser.dob,
    };
    const updateUserRes = await request.put(
      `${BASE_URL}${Routes.UPDATE_USER.replace('{id}', createdUser.id)}`,
      { headers: adminHeaders, data: updatePayload },
    );
    expect(updateUserRes.status()).toBe(200);

    const updatedUserRes = await request.get(
      `${BASE_URL}${Routes.GET_USER_BY_ID.replace('{id}', createdUser.id)}`,
      { headers: adminHeaders },
    );
    expect(updatedUserRes.status()).toBe(200);
    expect((await updatedUserRes.json()).first_name).toBe(updatePayload.first_name);

    const deleteUserRes = await request.delete(
      `${BASE_URL}${Routes.DELETE_USER.replace('{id}', createdUser.id)}`,
      { headers: adminHeaders },
    );
    expect([200, 204]).toContain(deleteUserRes.status());

    const afterDeleteRes = await request.get(
      `${BASE_URL}${Routes.GET_USER_BY_ID.replace('{id}', createdUser.id)}`,
      { headers: adminHeaders },
    );
    expect(afterDeleteRes.status()).toBe(404);
  });
});

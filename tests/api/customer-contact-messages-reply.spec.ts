import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

dotenv.config();

test.describe('Customer Contact Messages & Admin Reply API Tests', () => {
  const BASE_URL = process.env.TOOLSHOP_API_URL || Routes.BASE_URL;
  const JSON_HEADERS = { Accept: 'application/json' };
  const ADMIN_EMAIL = process.env.ADMIN_USERNAME || Helper.getAdminLoginDetails().email;
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || Helper.getAdminLoginDetails().password;

  test('Customer Contact Messages, Attachment & Admin Reply @master @regression @api', async ({
    request,
  }) => {
    const contactPayload = RandomDataUtil.generateContactMessagePayload();

    const createMsgRes = await request.post(`${BASE_URL}${Routes.CREATE_MESSAGE}`, {
      headers: JSON_HEADERS,
      data: contactPayload,
    });
    expect([200, 201]).toContain(createMsgRes.status());
    const createdMsg = await createMsgRes.json();
    expect(createdMsg.id).toBeTruthy();

    const validAttachRes = await request.post(
      `${BASE_URL}${Routes.ATTACH_MESSAGE_FILE.replace('{id}', createdMsg.id)}`,
      {
        headers: JSON_HEADERS,
        multipart: {
          file: {
            name: 'empty.txt',
            mimeType: 'text/plain',
            buffer: Buffer.alloc(0),
          },
        },
      },
    );
    expect(validAttachRes.status()).toBe(200);

    const invalidAttachRes = await request.post(
      `${BASE_URL}${Routes.ATTACH_MESSAGE_FILE.replace('{id}', createdMsg.id)}`,
      {
        headers: JSON_HEADERS,
        multipart: {
          file: {
            name: 'nonempty.txt',
            mimeType: 'text/plain',
            buffer: Buffer.from('non-empty content'),
          },
        },
      },
    );
    expect([400, 422]).toContain(invalidAttachRes.status());

    const adminLogin = await (
      await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
        headers: JSON_HEADERS,
        data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
      })
    ).json();
    const adminHeaders = { ...JSON_HEADERS, Authorization: `Bearer ${adminLogin.access_token}` };

    const listMsgRes = await request.get(`${BASE_URL}${Routes.GET_ALL_MESSAGES}`, {
      headers: adminHeaders,
    });
    expect(listMsgRes.status()).toBe(200);
    const listBody = await listMsgRes.json();
    expect(listBody.data.some((m: { id: string }) => m.id === createdMsg.id)).toBeTruthy();

    const getMsgRes = await request.get(
      `${BASE_URL}${Routes.GET_MESSAGE_BY_ID.replace('{id}', createdMsg.id)}`,
      { headers: adminHeaders },
    );
    expect(getMsgRes.status()).toBe(200);
    expect((await getMsgRes.json()).id).toBe(createdMsg.id);

    const replyMessage = 'Thank you for reaching out. Our support team has reviewed your inquiry.';
    const replyRes = await request.post(
      `${BASE_URL}${Routes.REPLY_MESSAGE.replace('{id}', createdMsg.id)}`,
      { headers: adminHeaders, data: { message: replyMessage } },
    );
    expect([200, 201]).toContain(replyRes.status());

    const afterReply = await (
      await request.get(
        `${BASE_URL}${Routes.GET_MESSAGE_BY_ID.replace('{id}', createdMsg.id)}`,
        { headers: adminHeaders },
      )
    ).json();
    expect(Array.isArray(afterReply.replies)).toBeTruthy();
    expect(
      afterReply.replies.some((r: { message: string }) => r.message === replyMessage),
    ).toBeTruthy();
  });
});

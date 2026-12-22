import { afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/config/db.js';

const agent = request.agent(app);
const post = (url) => agent.post(url).set('X-Requested-With', 'test');

afterAll(() => pool.end());

describe('uploads', () => {
  it('requires login', async () => {
    expect((await post('/api/v1/uploads/avatar')).status).toBe(401);
  });
  it('rejects a fake image', async () => {
    await post('/api/v1/auth/login')
      .send({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
    const response = await post('/api/v1/uploads/avatar')
      .attach('file', Buffer.from('not an image'), { filename: 'a.png', contentType: 'image/png' });
    expect(response.status).toBe(400);
    await post('/api/v1/auth/logout');
  });
});

import { afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/config/db.js';

const agent = request.agent(app);
const post = (url) => agent.post(url).set('X-Requested-With', 'test');
const slug = `test-${Date.now()}`;
const project = { slug, title: 'Test', description: 'Test', categories: ['AI'], technologies: ['Node.js'] };

afterAll(async () => {
  await pool.query('DELETE FROM projects WHERE slug = $1', [slug]);
  await pool.end();
});

describe('API', () => {
  it('is healthy', async () => {
    expect((await agent.get('/api/v1/health')).status).toBe(200);
  });
  it('protects admin routes', async () => {
    expect((await post('/api/v1/projects').send(project)).status).toBe(401);
    expect((await agent.get('/api/v1/contact')).status).toBe(401);
  });
  it('validates the contact form', async () => {
    expect((await post('/api/v1/contact').send({ name: 'A' })).status).toBe(400);
  });
  it('stores, reads and deletes a contact message', async () => {
    const admin = request.agent(app);
    const send = (method, url) => admin[method](url).set('X-Requested-With', 'test');
    const subject = `${slug}-message`;
    await send('post', '/api/v1/auth/login')
      .send({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
    const sent = await send('post', '/api/v1/contact')
      .send({ name: 'Test', email: 'test@example.com', subject, message: 'Hello' });
    expect(sent.status).toBe(201);
    const [message] = (await admin.get(`/api/v1/contact?search=${subject}`)).body.data;
    const read = await send('patch', `/api/v1/contact/${message.id}/read`).send({ isRead: true });
    expect(read.body.data.isRead).toBe(true);
    expect((await send('delete', `/api/v1/contact/${message.id}`)).status).toBe(200);
  });
  it('logs in, refreshes and manages a draft project', async () => {
    const login = await post('/api/v1/auth/login')
      .send({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
    expect(login.status).toBe(200);
    expect((await post('/api/v1/auth/refresh')).status).toBe(200);

    const created = await post('/api/v1/projects').send(project);
    expect(created.status).toBe(201);
    expect(created.body.data).toMatchObject({ categories: ['AI'], technologies: ['Node.js'] });
    expect((await agent.get('/api/v1/projects?category=AI')).body.meta.total).toBeGreaterThan(0);
    expect((await request(app).get(`/api/v1/projects/${slug}`)).status).toBe(404);
    expect((await post('/api/v1/projects').send(project)).status).toBe(409);
    expect((await agent.get('/api/v1/profile')).status).toBe(200);

    expect((await agent.delete(`/api/v1/projects/${created.body.data.id}`).set('X-Requested-With', 'test')).status).toBe(200);

    await post('/api/v1/auth/logout');
    expect((await agent.get('/api/v1/auth/me')).status).toBe(401);
  });
});

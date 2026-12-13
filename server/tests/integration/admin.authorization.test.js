import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../../src/app.js';
import { User } from '../../src/models/user.model.js';
import { ROLES } from '../../src/constants/game.constants.js';
import { TEST_QUESTIONS, TEST_SETTINGS } from '../fixtures/game.fixture.js';

describe('Admin routes authorization & CRUD', () => {
  let mongo;
  let app;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
    ({ app } = createApp());
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  beforeEach(async () => {
    const collections = await mongoose.connection.db.collections();
    for (const c of collections) {
      await c.deleteMany({});
    }
  });

  it('blocks normal users from admin APIs and allows admin to manage settings, topics, questions, and audit logs', async () => {
    const userRes = await request(app).post('/api/v1/auth/signup').send({
      email: 'member@example.com',
      username: 'member_user',
      password: 'StrongPassword123!',
    });
    const adminRes = await request(app).post('/api/v1/auth/signup').send({
      email: 'admin@example.com',
      username: 'admin_user',
      password: 'StrongPassword123!',
    });

    await User.updateOne({ _id: adminRes.body.data.user.id }, { $set: { role: ROLES.ADMIN } });

    const userToken = userRes.body.data.accessToken;
    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@example.com',
      password: 'StrongPassword123!',
    });
    const adminToken = adminLogin.body.data.accessToken;

    // Normal user gets 403
    const denied = await request(app)
      .get('/api/v1/admin/analytics')
      .set('Authorization', `Bearer ${userToken}`);
    expect(denied.status).toBe(403);

    // Admin updates settings
    const settingsRes = await request(app)
      .put('/api/v1/admin/settings')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(TEST_SETTINGS);
    expect(settingsRes.status).toBe(200);

    // Admin creates topic
    const topicRes = await request(app)
      .post('/api/v1/admin/topics')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'DSA', category: 'CS', subcategory: 'Algorithms', tags: ['dsa'] });
    expect(topicRes.status).toBe(201);

    // Admin creates question
    const qRes = await request(app)
      .post('/api/v1/admin/questions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(TEST_QUESTIONS[0]);
    expect(qRes.status).toBe(201);

    // Public config reflects admin updates immediately
    const cfgRes = await request(app).get('/api/v1/config');
    expect(cfgRes.status).toBe(200);
    expect(cfgRes.body.data.topics).toHaveLength(1);
    expect(cfgRes.body.data.difficulties).toHaveLength(3);

    // Audit log recorded all 3 admin actions
    const auditRes = await request(app)
      .get('/api/v1/admin/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(auditRes.status).toBe(200);
    expect(auditRes.body.data.total).toBeGreaterThanOrEqual(3);
  });
});


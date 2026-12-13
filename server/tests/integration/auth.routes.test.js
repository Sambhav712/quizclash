import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../../src/app.js';

describe('Auth routes integration', () => {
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

  it('signs up, logs in with generic error on wrong password, and refreshes token with rotation', async () => {
    const signupRes = await request(app)
      .post('/api/v1/auth/signup')
      .send({
        email: 'alice@example.com',
        username: 'alice_quiz',
        password: 'StrongPassword123!',
      });

    expect(signupRes.status).toBe(201);
    expect(signupRes.body.data.accessToken).toBeTruthy();
    expect(signupRes.body.data.user.passwordHash).toBeUndefined();
    const cookies = signupRes.headers['set-cookie'];
    expect(cookies).toBeTruthy();

    // Wrong password returns generic 401
    const badLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'alice@example.com', password: 'WrongPassword!' });
    expect(badLogin.status).toBe(401);
    expect(badLogin.body.error.message).toBe('Invalid username or password');

    // Protected /me works with access token
    const meRes = await request(app)
      .get('/api/v1/me')
      .set('Authorization', `Bearer ${signupRes.body.data.accessToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.username).toBe('alice_quiz');

    // Refresh rotates cookie
    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookies);
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.data.accessToken).toBeTruthy();

    // Reusing old refresh token triggers reuse detection
    const reuseRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookies);
    expect(reuseRes.status).toBe(401);
  });
});


import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../../src/app.js';

describe('Room authorization & IDOR protection', () => {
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

  it('prevents non-members from reading room state and non-hosts from starting the game', async () => {
    const userARes = await request(app).post('/api/v1/auth/signup').send({
      email: 'host@example.com',
      username: 'hostuser',
      password: 'StrongPassword123!',
    });
    const userBRes = await request(app).post('/api/v1/auth/signup').send({
      email: 'intruder@example.com',
      username: 'intruder',
      password: 'StrongPassword123!',
    });

    const tokenA = userARes.body.data.accessToken;
    const tokenB = userBRes.body.data.accessToken;

    const createRes = await request(app)
      .post('/api/v1/rooms')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ topic: 'DSA', difficulty: 'easy', totalQuestions: 3 });
    expect(createRes.status).toBe(201);
    const roomId = createRes.body.data.room.id;
    const code = createRes.body.data.room.code;

    // User B (not a member) tries to read room state -> 404 (no existence leak)
    const intruderState = await request(app)
      .get(`/api/v1/rooms/${roomId}/state`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(intruderState.status).toBe(404);

    // User B joins by code
    const joinRes = await request(app)
      .post('/api/v1/rooms/join')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ code });
    expect(joinRes.status).toBe(200);

    // User B (member, not host) tries to start -> 403 Forbidden
    const nonHostStart = await request(app)
      .post(`/api/v1/rooms/${roomId}/start`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(nonHostStart.status).toBe(403);
  });
});


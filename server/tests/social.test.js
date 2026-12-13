import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { User } from '../src/models/user.model.js';
import { Friendship } from '../src/models/friendship.model.js';

describe('Social, Friends & Friends-Only Leaderboard', () => {
  let mongod;
  let app;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    ({ app } = createApp());
  }, 60_000);

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Friendship.deleteMany({});
  });

  async function signupUser(username, email) {
    const res = await request(app)
      .post('/api/v1/auth/signup')
      .send({
        username,
        email,
        password: 'Password@123',
      })
      .expect(201);
    return res.body.data;
  }

  it('supports friend search, requests, accept, unfriend, profile update, and friends-only leaderboard', async () => {
    const alice = await signupUser('alice_gg', 'alice@example.com');
    const bob = await signupUser('bob_plays', 'bob@example.com');
    const charlie = await signupUser('charlie_pro', 'charlie@example.com');

    await User.updateOne({ _id: alice.user.id }, { $set: { 'stats.wins': 5, 'stats.played': 8 } });
    await User.updateOne({ _id: bob.user.id }, { $set: { 'stats.wins': 9, 'stats.played': 10 } });
    await User.updateOne(
      { _id: charlie.user.id },
      { $set: { 'stats.wins': 99, 'stats.played': 100 } }
    );

    // Profile bio & color update
    const profileRes = await request(app)
      .patch('/api/v1/me')
      .set('Authorization', `Bearer ${alice.accessToken}`)
      .send({ bio: 'Speed quizzer', color: '#0284c7' })
      .expect(200);
    expect(profileRes.body.data.bio).toBe('Speed quizzer');
    expect(profileRes.body.data.color).toBe('#0284c7');

    // Search for Bob
    const searchRes = await request(app)
      .get('/api/v1/social/search?q=bob')
      .set('Authorization', `Bearer ${alice.accessToken}`)
      .expect(200);
    expect(searchRes.body.data).toHaveLength(1);
    expect(searchRes.body.data[0].username).toBe('bob_plays');
    expect(searchRes.body.data[0].relation).toBe('none');

    // Alice sends friend request to Bob
    const reqRes = await request(app)
      .post('/api/v1/social/requests')
      .set('Authorization', `Bearer ${alice.accessToken}`)
      .send({ targetUserId: bob.user.id })
      .expect(201);
    const friendshipId = reqRes.body.data.friendshipId;

    // Bob sees incoming request and accepts
    const bobFriendsBefore = await request(app)
      .get('/api/v1/social/friends')
      .set('Authorization', `Bearer ${bob.accessToken}`)
      .expect(200);
    expect(bobFriendsBefore.body.data.incomingRequests).toHaveLength(1);

    await request(app)
      .post(`/api/v1/social/requests/${friendshipId}/accept`)
      .set('Authorization', `Bearer ${bob.accessToken}`)
      .expect(200);

    // Friends-only leaderboard for Alice: shows Bob (#1) and Alice (#2), NEVER Charlie
    const lbRes = await request(app)
      .get('/api/v1/social/leaderboard?period=global')
      .set('Authorization', `Bearer ${alice.accessToken}`)
      .expect(200);
    expect(lbRes.body.data.friendCount).toBe(1);
    expect(lbRes.body.data.entries.map((e) => e.username)).toEqual(['bob_plays', 'alice_gg']);
    expect(lbRes.body.data.entries[1].isMe).toBe(true);

    // Alice creates a room and invites Bob directly
    const roomRes = await request(app)
      .post('/api/v1/rooms')
      .set('Authorization', `Bearer ${alice.accessToken}`)
      .send({ topic: 'JavaScript', difficulty: 'easy', totalQuestions: 5 })
      .expect(201);
    const roomId = roomRes.body.data.room.id;

    const inviteRes = await request(app)
      .post('/api/v1/social/room-invites')
      .set('Authorization', `Bearer ${alice.accessToken}`)
      .send({ targetUserId: bob.user.id, roomId })
      .expect(201);

    const bobInvites = await request(app)
      .get('/api/v1/social/room-invites')
      .set('Authorization', `Bearer ${bob.accessToken}`)
      .expect(200);
    expect(bobInvites.body.data).toHaveLength(1);
    expect(bobInvites.body.data[0].room.id).toBe(roomId);

    const acceptInvite = await request(app)
      .post(`/api/v1/social/room-invites/${inviteRes.body.data.inviteId}/accept`)
      .set('Authorization', `Bearer ${bob.accessToken}`)
      .expect(200);
    expect(acceptInvite.body.data.roomId).toBe(roomId);

    // Alice views Bob's public profile with badges & level
    const pubProfileRes = await request(app)
      .get(`/api/v1/social/users/${bob.user.username}`)
      .set('Authorization', `Bearer ${alice.accessToken}`)
      .expect(200);
    expect(pubProfileRes.body.data.username).toBe('bob_plays');
    expect(pubProfileRes.body.data.relation).toBe('friends');
    expect(pubProfileRes.body.data.badges.length).toBeGreaterThanOrEqual(6);

    // Unfriend Bob
    await request(app)
      .delete(`/api/v1/social/friends/${bob.user.id}`)
      .set('Authorization', `Bearer ${alice.accessToken}`)
      .expect(200);

    const lbAfter = await request(app)
      .get('/api/v1/social/leaderboard?period=global')
      .set('Authorization', `Bearer ${alice.accessToken}`)
      .expect(200);
    expect(lbAfter.body.data.friendCount).toBe(0);
    expect(lbAfter.body.data.entries.map((e) => e.username)).toEqual(['alice_gg']);
  });
});


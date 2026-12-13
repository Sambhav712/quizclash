import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createContainer } from '../../src/container.js';
import { QuestionAnswer } from '../../src/models/questionAnswer.model.js';
import { TEST_QUESTIONS, TEST_SETTINGS } from '../fixtures/game.fixture.js';

describe('Race engine concurrent winner selection', () => {
  let mongo;
  let container;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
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
    container = createContainer();
  });

  it('selects strictly ONE winner out of 50 concurrent correct submissions', async () => {
    const { authService, roomService, gameEngine, settingsService, adminService, scheduler } =
      container.services;
    const { questionRepo } = container.repos;

    await settingsService.updateSettings(TEST_SETTINGS);

    const users = [];
    for (let i = 0; i < 50; i += 1) {
      const { user } = await authService.signup({
        email: `player${i}@example.com`,
        username: `player_${i}`,
        password: 'StrongPassword123!',
      });
      users.push(user);
    }

    const host = users[0];
    for (const q of TEST_QUESTIONS) {
      await adminService.createQuestion(host.id, q, '127.0.0.1');
    }

    const { room } = await roomService.createRoom(host.id, {
      topic: 'DSA',
      difficulty: 'easy',
      totalQuestions: 2,
      settings: { maxPlayers: 50 },
    });

    for (let i = 1; i < users.length; i += 1) {
      await roomService.joinByCode(users[i].id, room.code);
    }

    await gameEngine.startGame(room._id, host.id);

    const question = await questionRepo.findByRoomAndOrder(room._id, 0);
    const answer = await QuestionAnswer.findOne({ questionId: question._id });

    const results = await Promise.all(
      users.map((u) =>
        gameEngine.submitAnswer({
          roomId: room._id,
          userId: u.id,
          questionId: question._id,
          option: answer.correctOption,
        })
      )
    );

    const winners = results.filter((r) => r.status === 'winner');
    const late = results.filter((r) => r.status === 'late' || r.status === 'closed');

    expect(winners).toHaveLength(1);
    expect(late).toHaveLength(49);

    scheduler.clearAllTimers();
  }, 30000);
});

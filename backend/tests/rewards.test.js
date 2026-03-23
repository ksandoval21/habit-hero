/**
 * rewards.test.js
 *
 * Tests for GET /api/rewards/merits, GET /api/rewards/medals
 * and medal award logic.
 * Uses an in-memory SQLite database — never touches the real DB.
 */

import { jest } from '@jest/globals';
import { createTestDb } from './helpers/testDb.js';

const testDb = createTestDb();

jest.unstable_mockModule('../db/database.js', () => ({
  default: testDb,
}));

const { default: supertest } = await import('supertest');
const { default: express } = await import('express');
const { default: rewardsRouter } = await import('../routes/rewards.js');
const { default: checkinsRouter } = await import('../routes/checkins.js');

function buildApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/rewards', rewardsRouter);
  app.use('/api/checkins', checkinsRouter);
  return app;
}

const request = supertest(buildApp());

function insertHabit(name = 'Test Habit') {
  return testDb
    .prepare('INSERT INTO habits (name) VALUES (?)')
    .run(name).lastInsertRowid;
}

beforeEach(() => {
  testDb.exec('DELETE FROM merits');
  testDb.exec('DELETE FROM medals');
  testDb.exec('DELETE FROM checkins');
  testDb.exec('DELETE FROM goals');
  testDb.exec('DELETE FROM habits');
});

describe('GET /api/rewards/merits', () => {
  test('returns empty array when no merits exist', async () => {
    const res = await request.get('/api/rewards/merits');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('returns merit history after check-in', async () => {
    const habitId = insertHabit();

    await request
      .post('/api/checkins')
      .send({ habit_id: habitId, date: '2026-03-01' });

    const res = await request.get('/api/rewards/merits');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);

    // Every merit row must have an amount field
    for (const m of res.body) {
      expect(m).toHaveProperty('amount');
      expect(m).toHaveProperty('reason');
    }
  });
});

describe('GET /api/rewards/medals', () => {
  test('returns empty array when no medals exist', async () => {
    const res = await request.get('/api/rewards/medals');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('returns earned medals after check-in', async () => {
    const habitId = insertHabit();

    await request
      .post('/api/checkins')
      .send({ habit_id: habitId, date: '2026-03-01' });

    const res = await request.get('/api/rewards/medals');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });
});

describe('first_checkin medal', () => {
  test('is awarded after first check-in for a habit', async () => {
    const habitId = insertHabit();

    await request
      .post('/api/checkins')
      .send({ habit_id: habitId, date: '2026-03-01' });

    const medal = testDb
      .prepare("SELECT * FROM medals WHERE habit_id = ? AND code = 'first_checkin'")
      .get(habitId);

    expect(medal).toBeDefined();
    expect(medal.code).toBe('first_checkin');
  });

  test('is awarded only once per habit (idempotent)', async () => {
    const habitId = insertHabit();

    await request
      .post('/api/checkins')
      .send({ habit_id: habitId, date: '2026-03-01' });
    await request
      .post('/api/checkins')
      .send({ habit_id: habitId, date: '2026-03-02' });

    const medals = testDb
      .prepare("SELECT * FROM medals WHERE habit_id = ? AND code = 'first_checkin'")
      .all(habitId);

    expect(medals).toHaveLength(1);
  });
});

describe('streak_7 medal', () => {
  test('is awarded after 7 consecutive check-ins', async () => {
    const habitId = insertHabit();

    // evaluateRewards calculates streak from today (2026-03-23) backwards.
    // Pre-insert days 6 days before today so streak is consecutive up to today.
    const dates = [
      '2026-03-17', '2026-03-18', '2026-03-19',
      '2026-03-20', '2026-03-21', '2026-03-22',
    ];
    for (const d of dates) {
      testDb
        .prepare('INSERT INTO checkins (habit_id, date) VALUES (?, ?)')
        .run(habitId, d);
    }

    // Day 7 = today, via API — completes 7-day streak ending on today
    const res = await request
      .post('/api/checkins')
      .send({ habit_id: habitId, date: '2026-03-23' });

    expect(res.status).toBe(201);

    const medal = testDb
      .prepare("SELECT * FROM medals WHERE habit_id = ? AND code = 'streak_7'")
      .get(habitId);

    expect(medal).toBeDefined();
    expect(medal.code).toBe('streak_7');
  });

  test('is not awarded twice for the same habit', async () => {
    const habitId = insertHabit();

    // Build a 7-day streak ending on today (2026-03-23)
    const dates = [
      '2026-03-17', '2026-03-18', '2026-03-19',
      '2026-03-20', '2026-03-21', '2026-03-22',
    ];
    for (const d of dates) {
      testDb
        .prepare('INSERT INTO checkins (habit_id, date) VALUES (?, ?)')
        .run(habitId, d);
    }

    // Day 7 — triggers first award
    await request
      .post('/api/checkins')
      .send({ habit_id: habitId, date: '2026-03-23' });

    // Insert day 8 directly and re-trigger rewards to verify idempotency
    testDb
      .prepare('INSERT INTO checkins (habit_id, date) VALUES (?, ?)')
      .run(habitId, '2026-03-24');

    const { checkAndAwardMedals } = await import('../engine/medals.js');
    checkAndAwardMedals(habitId, testDb);

    const medals = testDb
      .prepare("SELECT * FROM medals WHERE habit_id = ? AND code = 'streak_7'")
      .all(habitId);

    expect(medals).toHaveLength(1);
  });
});

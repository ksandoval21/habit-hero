/**
 * checkins.test.js
 *
 * Tests for POST /api/checkins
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
const { default: checkinsRouter } = await import('../routes/checkins.js');

function buildApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/checkins', checkinsRouter);
  return app;
}

const request = supertest(buildApp());

// Helper: insert a habit, return its id
function insertHabit(name = 'Test Habit') {
  return testDb
    .prepare('INSERT INTO habits (name) VALUES (?)')
    .run(name).lastInsertRowid;
}

// Helper: insert consecutive daily check-ins ending on endDate
function insertConsecutiveCheckins(habitId, endDate, count) {
  const d = new Date(endDate + 'T00:00:00Z');
  for (let i = count - 1; i >= 0; i--) {
    const cursor = new Date(d);
    cursor.setUTCDate(cursor.getUTCDate() - i);
    const dateStr = cursor.toISOString().slice(0, 10);
    testDb
      .prepare('INSERT INTO checkins (habit_id, date) VALUES (?, ?)')
      .run(habitId, dateStr);
  }
}

beforeEach(() => {
  testDb.exec('DELETE FROM merits');
  testDb.exec('DELETE FROM medals');
  testDb.exec('DELETE FROM checkins');
  testDb.exec('DELETE FROM goals');
  testDb.exec('DELETE FROM habits');
});

describe('POST /api/checkins', () => {
  test('creates a check-in and returns 201', async () => {
    const habitId = insertHabit();

    const res = await request
      .post('/api/checkins')
      .send({ habit_id: habitId, date: '2026-03-01', note: 'felt good' });

    expect(res.status).toBe(201);
    expect(res.body.checkin).toMatchObject({
      habit_id: habitId,
      date: '2026-03-01',
      note: 'felt good',
    });
    expect(res.body.checkin.id).toBeDefined();
  });

  test('returns 409 on duplicate check-in for same habit + date', async () => {
    const habitId = insertHabit();
    testDb
      .prepare('INSERT INTO checkins (habit_id, date) VALUES (?, ?)')
      .run(habitId, '2026-03-01');

    const res = await request
      .post('/api/checkins')
      .send({ habit_id: habitId, date: '2026-03-01' });

    expect(res.status).toBe(409);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 404 for unknown habit_id', async () => {
    const res = await request
      .post('/api/checkins')
      .send({ habit_id: 99999, date: '2026-03-01' });

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  test('merits table has +10 pts after a check-in', async () => {
    const habitId = insertHabit();

    await request
      .post('/api/checkins')
      .send({ habit_id: habitId, date: '2026-03-01' });

    const merits = testDb
      .prepare('SELECT * FROM merits WHERE habit_id = ?')
      .all(habitId);

    const dailyMerit = merits.find((m) => m.reason === 'checkin_2026-03-01');
    expect(dailyMerit).toBeDefined();
    expect(dailyMerit.amount).toBe(10);
  });

  test('3-day streak awards a 15-pt bonus', async () => {
    const habitId = insertHabit();

    // evaluateRewards calls getCurrentStreak(habit_id, db) with NO date arg,
    // so streak is computed from today (2026-03-23) backwards.
    // Pre-insert the 2 days immediately before today so the streak is consecutive.
    testDb
      .prepare('INSERT INTO checkins (habit_id, date) VALUES (?, ?)')
      .run(habitId, '2026-03-21');
    testDb
      .prepare('INSERT INTO checkins (habit_id, date) VALUES (?, ?)')
      .run(habitId, '2026-03-22');

    // Day 3 = today, via API — this completes a 3-day streak ending on today
    const res = await request
      .post('/api/checkins')
      .send({ habit_id: habitId, date: '2026-03-23' });

    expect(res.status).toBe(201);

    const bonus = testDb
      .prepare("SELECT * FROM merits WHERE habit_id = ? AND reason = 'streak_3_bonus'")
      .get(habitId);

    expect(bonus).toBeDefined();
    expect(bonus.amount).toBe(15);
  });

  test('streak_3_bonus is not awarded twice for same habit', async () => {
    const habitId = insertHabit();

    // Build a 3-day streak ending on today (2026-03-23)
    testDb
      .prepare('INSERT INTO checkins (habit_id, date) VALUES (?, ?)')
      .run(habitId, '2026-03-21');
    testDb
      .prepare('INSERT INTO checkins (habit_id, date) VALUES (?, ?)')
      .run(habitId, '2026-03-22');

    // First time reaching the 3-day milestone (day = today)
    await request
      .post('/api/checkins')
      .send({ habit_id: habitId, date: '2026-03-23' });

    // Manually insert tomorrow to simulate next day without time travel
    // and call evaluateRewards again to prove it won't double-award
    testDb
      .prepare('INSERT INTO checkins (habit_id, date) VALUES (?, ?)')
      .run(habitId, '2026-03-24');

    // Re-trigger rewards engine directly to verify idempotency
    const { evaluateRewards } = await import('../engine/merits.js');
    evaluateRewards(habitId, testDb, '2026-03-24');

    const bonuses = testDb
      .prepare("SELECT * FROM merits WHERE habit_id = ? AND reason = 'streak_3_bonus'")
      .all(habitId);

    expect(bonuses).toHaveLength(1);
  });
});

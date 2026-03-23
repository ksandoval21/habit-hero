/**
 * goals.test.js
 *
 * Tests for POST /api/goals and GET /api/goals.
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
const { default: goalsRouter } = await import('../routes/goals.js');
const { default: checkinsRouter } = await import('../routes/checkins.js');

function buildApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/goals', goalsRouter);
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

describe('POST /api/goals', () => {
  test('creates a goal and auto-calculates end_date from start_date + period_days', async () => {
    const habitId = insertHabit();

    const res = await request.post('/api/goals').send({
      habit_id: habitId,
      title: 'Run every day',
      type: 'frequency',
      target_days: 5,
      period_days: 7,
      start_date: '2026-03-01',
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      habit_id: habitId,
      title: 'Run every day',
      type: 'frequency',
      target_days: 5,
      period_days: 7,
      start_date: '2026-03-01',
      end_date: '2026-03-08', // 2026-03-01 + 7 days
      status: 'active',
    });
    expect(res.body.id).toBeDefined();
  });

  test('creates a goal without period_days (end_date is null)', async () => {
    const habitId = insertHabit();

    const res = await request.post('/api/goals').send({
      habit_id: habitId,
      title: 'Streak goal',
      type: 'streak',
      target_days: 30,
      start_date: '2026-03-01',
    });

    expect(res.status).toBe(201);
    expect(res.body.end_date).toBeNull();
  });

  test('returns 400 when target_days > period_days', async () => {
    const habitId = insertHabit();

    const res = await request.post('/api/goals').send({
      habit_id: habitId,
      title: 'Impossible goal',
      type: 'frequency',
      target_days: 10,
      period_days: 5,
      start_date: '2026-03-01',
    });

    // The API should reject target_days > period_days with 400
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 400 when required fields are missing', async () => {
    const res = await request.post('/api/goals').send({});
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});

describe('GET /api/goals', () => {
  test('returns progress_pct = 0 for a brand-new goal with no check-ins', async () => {
    const habitId = insertHabit();

    await request.post('/api/goals').send({
      habit_id: habitId,
      title: 'Fresh goal',
      type: 'frequency',
      target_days: 5,
      period_days: 7,
      start_date: '2026-03-01',
    });

    const res = await request.get('/api/goals');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].progress_pct).toBe(0);
  });

  test('returns correct progress_pct after check-ins within the goal window', async () => {
    const habitId = insertHabit();

    // Goal: 4 out of 7 days, period 2026-03-01 to 2026-03-08
    await request.post('/api/goals').send({
      habit_id: habitId,
      title: 'Partial progress',
      type: 'frequency',
      target_days: 4,
      period_days: 7,
      start_date: '2026-03-01',
    });

    // Insert 2 check-ins inside the goal window (past dates)
    testDb
      .prepare('INSERT INTO checkins (habit_id, date) VALUES (?, ?)')
      .run(habitId, '2026-03-01');
    testDb
      .prepare('INSERT INTO checkins (habit_id, date) VALUES (?, ?)')
      .run(habitId, '2026-03-02');

    const res = await request.get('/api/goals');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);

    // 2 / 4 = 50%
    expect(res.body[0].progress_pct).toBe(50);
  });

  test('returns empty array when no goals exist', async () => {
    const res = await request.get('/api/goals');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

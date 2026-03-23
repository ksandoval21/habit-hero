/**
 * habits.test.js
 *
 * Tests for GET /api/habits, POST /api/habits, DELETE /api/habits/:id
 * Uses an in-memory SQLite database — never touches the real DB.
 */

import { jest } from '@jest/globals';
import { createTestDb } from './helpers/testDb.js';

const testDb = createTestDb();

// Mock the database module before importing routes/server
jest.unstable_mockModule('../db/database.js', () => ({
  default: testDb,
}));

const { default: supertest } = await import('supertest');
const { default: express } = await import('express');
const { default: habitsRouter } = await import('../routes/habits.js');

function buildApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/habits', habitsRouter);
  return app;
}

const request = supertest(buildApp());

// Clean up habits table before each test
beforeEach(() => {
  testDb.exec('DELETE FROM merits');
  testDb.exec('DELETE FROM medals');
  testDb.exec('DELETE FROM checkins');
  testDb.exec('DELETE FROM goals');
  testDb.exec('DELETE FROM habits');
});

describe('GET /api/habits', () => {
  test('returns empty array when no habits exist', async () => {
    const res = await request.get('/api/habits');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('returns created habit in list', async () => {
    testDb
      .prepare('INSERT INTO habits (name, icon, color) VALUES (?, ?, ?)')
      .run('Exercise', '🏋️', '#ff0000');

    const res = await request.get('/api/habits');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].name).toBe('Exercise');
  });
});

describe('POST /api/habits', () => {
  test('creates a habit and returns 201 with the new habit', async () => {
    const res = await request
      .post('/api/habits')
      .send({ name: 'Read Books', icon: '📚', color: '#00ff00' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      name: 'Read Books',
      icon: '📚',
      color: '#00ff00',
      is_active: 1,
    });
    expect(res.body.id).toBeDefined();
  });

  test('returns 400 when name is missing', async () => {
    const res = await request
      .post('/api/habits')
      .send({ icon: '📚', color: '#00ff00' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('returns 400 when name is empty string', async () => {
    const res = await request
      .post('/api/habits')
      .send({ name: '   ' });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});

describe('DELETE /api/habits/:id', () => {
  test('soft-deletes an existing habit', async () => {
    const info = testDb
      .prepare('INSERT INTO habits (name) VALUES (?)')
      .run('Meditation');

    const res = await request.delete(`/api/habits/${info.lastInsertRowid}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('message');

    // Verify habit is now inactive
    const habit = testDb
      .prepare('SELECT is_active FROM habits WHERE id = ?')
      .get(info.lastInsertRowid);
    expect(habit.is_active).toBe(0);
  });

  test('returns 404 for unknown id', async () => {
    const res = await request.delete('/api/habits/99999');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });
});

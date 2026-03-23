import { Router } from 'express';
import db from '../db/database.js';
import { evaluateRewards } from '../engine/merits.js';

const router = Router();

/**
 * addDays(dateStr, n) — returns YYYY-MM-DD string n days after dateStr.
 */
function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/**
 * computeProgress(goal) — returns { progress_pct, days_remaining }.
 *
 * For 'streak' type goals, target_days is the streak length required.
 * For 'frequency' type goals, target_days is check-ins within period_days.
 * We unify both by counting check-ins in the goal's window.
 */
function computeProgress(goal) {
  const today = new Date().toISOString().slice(0, 10);

  const checkinCount = db
    .prepare(
      `SELECT COUNT(*) AS cnt FROM checkins
       WHERE habit_id = ?
         AND date >= ?
         AND date <= ?`
    )
    .get(goal.habit_id, goal.start_date, goal.end_date || today).cnt;

  const progress_pct = goal.target_days > 0
    ? Math.min(100, Math.round((checkinCount / goal.target_days) * 100))
    : 0;

  let days_remaining = null;
  if (goal.end_date) {
    const msPerDay = 86400000;
    const diff = Math.ceil(
      (new Date(goal.end_date + 'T00:00:00Z') - new Date(today + 'T00:00:00Z')) / msPerDay
    );
    days_remaining = Math.max(0, diff);
  }

  return { progress_pct, days_remaining };
}

// GET /api/goals
router.get('/', (req, res) => {
  try {
    const goals = db
      .prepare('SELECT * FROM goals ORDER BY start_date DESC')
      .all();

    const enriched = goals.map((goal) => ({
      ...goal,
      ...computeProgress(goal),
    }));

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/goals  { habit_id, title, type, target_days, period_days, start_date }
router.post('/', (req, res) => {
  try {
    const { habit_id, title, type, target_days, period_days = null, start_date } = req.body;

    if (!habit_id) return res.status(400).json({ error: 'habit_id is required' });
    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'title is required' });
    }
    if (!type) return res.status(400).json({ error: 'type is required' });
    if (!target_days || target_days < 1) {
      return res.status(400).json({ error: 'target_days must be a positive integer' });
    }
    if (!start_date || !/^\d{4}-\d{2}-\d{2}$/.test(start_date)) {
      return res.status(400).json({ error: 'start_date is required and must be YYYY-MM-DD' });
    }
    if (period_days !== null && target_days > period_days) {
      return res.status(400).json({ error: 'target_days cannot exceed period_days' });
    }

    // Verify habit exists
    const habit = db.prepare('SELECT id FROM habits WHERE id = ?').get(habit_id);
    if (!habit) return res.status(404).json({ error: 'Habit not found' });

    // Auto-calculate end_date from start_date + period_days
    const end_date = period_days ? addDays(start_date, period_days) : null;

    const info = db
      .prepare(
        `INSERT INTO goals (habit_id, title, type, target_days, period_days, start_date, end_date)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(habit_id, title.trim(), type, target_days, period_days, start_date, end_date);

    const goal = db.prepare('SELECT * FROM goals WHERE id = ?').get(info.lastInsertRowid);

    res.status(201).json({ ...goal, ...computeProgress(goal) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/goals/:id
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const goal = db.prepare('SELECT id FROM goals WHERE id = ?').get(id);
    if (!goal) return res.status(404).json({ error: 'Goal not found' });

    db.prepare('DELETE FROM goals WHERE id = ?').run(id);

    res.json({ message: 'Goal deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

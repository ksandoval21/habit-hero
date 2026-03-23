import { Router } from 'express';
import db from '../db/database.js';
import { evaluateRewards } from '../engine/merits.js';

const router = Router();

// POST /api/checkins  { habit_id, date, note }
router.post('/', (req, res) => {
  try {
    const { habit_id, date, note = null } = req.body;

    if (!habit_id) {
      return res.status(400).json({ error: 'habit_id is required' });
    }
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'date is required and must be YYYY-MM-DD' });
    }

    // Verify habit exists
    const habit = db.prepare('SELECT id FROM habits WHERE id = ?').get(habit_id);
    if (!habit) {
      return res.status(404).json({ error: 'Habit not found' });
    }

    let info;
    try {
      info = db
        .prepare('INSERT INTO checkins (habit_id, date, note) VALUES (?, ?, ?)')
        .run(habit_id, date, note);
    } catch (err) {
      // UNIQUE constraint violation = duplicate check-in for this date
      if (err.message && err.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ error: 'Check-in already exists for this habit on this date' });
      }
      throw err;
    }

    const checkin = db
      .prepare('SELECT * FROM checkins WHERE id = ?')
      .get(info.lastInsertRowid);

    // Trigger rewards engine after every successful insert
    const rewards = evaluateRewards(habit_id, db, date);

    res.status(201).json({ checkin, rewards });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/checkins/:id
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const checkin = db.prepare('SELECT id FROM checkins WHERE id = ?').get(id);
    if (!checkin) {
      return res.status(404).json({ error: 'Check-in not found' });
    }

    db.prepare('DELETE FROM checkins WHERE id = ?').run(id);

    res.json({ message: 'Check-in deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

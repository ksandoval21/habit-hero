import { Router } from 'express';
import db from '../db/database.js';

const router = Router();

// GET /api/habits
router.get('/', (req, res) => {
  try {
    const habits = db
      .prepare('SELECT * FROM habits WHERE is_active = 1 ORDER BY created_at ASC')
      .all();
    res.json(habits);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/habits  { name, icon, color }
router.post('/', (req, res) => {
  try {
    const { name, icon = null, color = null } = req.body;

    if (!name || typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'name is required' });
    }

    const info = db
      .prepare('INSERT INTO habits (name, icon, color) VALUES (?, ?, ?)')
      .run(name.trim(), icon, color);

    const habit = db
      .prepare('SELECT * FROM habits WHERE id = ?')
      .get(info.lastInsertRowid);

    res.status(201).json(habit);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/habits/:id
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const habit = db.prepare('SELECT id FROM habits WHERE id = ?').get(id);
    if (!habit) {
      return res.status(404).json({ error: 'Habit not found' });
    }

    // Soft-delete: mark inactive rather than hard-delete to preserve history
    db.prepare('UPDATE habits SET is_active = 0 WHERE id = ?').run(id);

    res.json({ message: 'Habit deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

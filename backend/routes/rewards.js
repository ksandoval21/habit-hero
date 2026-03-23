import { Router } from 'express';
import db from '../db/database.js';

const router = Router();

// GET /api/rewards/merits
router.get('/merits', (req, res) => {
  try {
    const merits = db
      .prepare('SELECT * FROM merits ORDER BY awarded_at ASC')
      .all();
    res.json(merits);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/rewards/medals
router.get('/medals', (req, res) => {
  try {
    const medals = db
      .prepare('SELECT * FROM medals ORDER BY awarded_at ASC')
      .all();
    res.json(medals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/rewards/summary
router.get('/summary', (req, res) => {
  try {
    const totalMerits = db
      .prepare('SELECT COALESCE(SUM(amount), 0) AS total FROM merits')
      .get().total;

    const totalMedals = db
      .prepare('SELECT COUNT(*) AS total FROM medals')
      .get().total;

    const meritsByHabit = db
      .prepare(`
        SELECT h.id AS habit_id, h.name AS habit_name,
               COALESCE(SUM(m.amount), 0) AS total_merits
        FROM habits h
        LEFT JOIN merits m ON m.habit_id = h.id
        WHERE h.is_active = 1
        GROUP BY h.id
        ORDER BY total_merits DESC
      `)
      .all();

    const medalsByHabit = db
      .prepare(`
        SELECT h.id AS habit_id, h.name AS habit_name,
               COUNT(md.id) AS total_medals
        FROM habits h
        LEFT JOIN medals md ON md.habit_id = h.id
        WHERE h.is_active = 1
        GROUP BY h.id
        ORDER BY total_medals DESC
      `)
      .all();

    res.json({
      totalMerits,
      totalMedals,
      meritsByHabit,
      medalsByHabit,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

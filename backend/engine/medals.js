import { getCurrentStreak } from './streaks.js';

const MEDAL_DEFS = {
  first_checkin: { name: 'First Check-in', icon: '🌱' },
  streak_7:      { name: '7-Day Streak',   icon: '🔥' },
  streak_30:     { name: '30-Day Streak',  icon: '💎' },
  goal_getter:   { name: 'Goal Getter',    icon: '🏆' },
};

/**
 * Returns true if the habit already holds the given medal code.
 */
function alreadyAwarded(habit_id, code, db) {
  const row = db
    .prepare('SELECT id FROM medals WHERE habit_id = ? AND code = ?')
    .get(habit_id, code);
  return Boolean(row);
}

/**
 * Inserts a medal row; silently skips if already awarded (idempotent).
 */
function awardMedal(habit_id, code, db) {
  if (alreadyAwarded(habit_id, code, db)) return null;

  const def = MEDAL_DEFS[code];
  const info = db
    .prepare(
      'INSERT INTO medals (habit_id, code, name, icon) VALUES (?, ?, ?, ?)'
    )
    .run(habit_id, code, def.name, def.icon);

  return { id: info.lastInsertRowid, habit_id, code, ...def };
}

/**
 * checkAndAwardMedals(habit_id, db)
 *
 * Evaluates every medal condition for the given habit and awards
 * those that are newly earned.  Returns an array of newly awarded
 * medal objects (may be empty).
 */
export function checkAndAwardMedals(habit_id, db) {
  const awarded = [];

  // first_checkin — habit has at least one checkin
  const checkinCount = db
    .prepare('SELECT COUNT(*) AS cnt FROM checkins WHERE habit_id = ?')
    .get(habit_id).cnt;

  if (checkinCount >= 1) {
    const m = awardMedal(habit_id, 'first_checkin', db);
    if (m) awarded.push(m);
  }

  // streak-based medals
  const streak = getCurrentStreak(habit_id, db);

  if (streak >= 7) {
    const m = awardMedal(habit_id, 'streak_7', db);
    if (m) awarded.push(m);
  }

  if (streak >= 30) {
    const m = awardMedal(habit_id, 'streak_30', db);
    if (m) awarded.push(m);
  }

  // goal_getter — at least one completed goal for this habit
  const completedGoal = db
    .prepare(
      "SELECT id FROM goals WHERE habit_id = ? AND status = 'completed' LIMIT 1"
    )
    .get(habit_id);

  if (completedGoal) {
    const m = awardMedal(habit_id, 'goal_getter', db);
    if (m) awarded.push(m);
  }

  return awarded;
}

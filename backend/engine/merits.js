import { getCurrentStreak } from './streaks.js';
import { checkAndAwardMedals } from './medals.js';

// streak milestone → bonus points and the reason string stored in DB
const STREAK_BONUSES = [
  { days: 3,  amount: 15,  reason: 'streak_3_bonus'  },
  { days: 7,  amount: 50,  reason: 'streak_7_bonus'  },
  { days: 30, amount: 200, reason: 'streak_30_bonus' },
];

/**
 * hasBonus(habit_id, reason, db)
 *
 * Returns true if a merit row with this reason already exists for
 * the habit, preventing double-awarding milestone bonuses.
 *
 * NOTE: Daily check-in merits use the reason 'checkin_YYYY-MM-DD'
 * so they are naturally unique per day.
 */
function hasBonus(habit_id, reason, db) {
  const row = db
    .prepare('SELECT id FROM merits WHERE habit_id = ? AND reason = ?')
    .get(habit_id, reason);
  return Boolean(row);
}

/**
 * insertMerit(habit_id, amount, reason, db) — thin insert helper.
 */
function insertMerit(habit_id, amount, reason, db) {
  return db
    .prepare(
      'INSERT INTO merits (habit_id, amount, reason) VALUES (?, ?, ?)'
    )
    .run(habit_id, amount, reason);
}

/**
 * evaluateRewards(habit_id, db, checkinDate?)
 *
 * Main entry point called after every POST /api/checkins.
 *
 * 1. Awards 10 pts for the daily check-in (idempotent per date).
 * 2. Evaluates streak milestones and awards bonuses once per milestone.
 * 3. Delegates medal evaluation to checkAndAwardMedals.
 *
 * Returns { meritsAwarded: [...], medalsAwarded: [...] }.
 */
export function evaluateRewards(habit_id, db, checkinDate = null) {
  const date = checkinDate || new Date().toISOString().slice(0, 10);
  const meritsAwarded = [];

  // 1. Daily check-in merit (10 pts) — keyed by date so it's idempotent
  const dailyReason = `checkin_${date}`;
  if (!hasBonus(habit_id, dailyReason, db)) {
    insertMerit(habit_id, 10, dailyReason, db);
    meritsAwarded.push({ amount: 10, reason: dailyReason });
  }

  // 2. Streak bonuses — each milestone awarded at most once per habit
  const streak = getCurrentStreak(habit_id, db);

  for (const { days, amount, reason } of STREAK_BONUSES) {
    if (streak >= days && !hasBonus(habit_id, reason, db)) {
      insertMerit(habit_id, amount, reason, db);
      meritsAwarded.push({ amount, reason });
    }
  }

  // 3. Medal evaluation
  const medalsAwarded = checkAndAwardMedals(habit_id, db);

  return { meritsAwarded, medalsAwarded };
}

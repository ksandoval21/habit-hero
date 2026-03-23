/**
 * getCurrentStreak(habit_id, db, asOfDate?)
 *
 * Queries the checkins table and counts consecutive days going
 * backwards from asOfDate (defaults to today).  Each step back
 * must land on a date that has exactly one checkin row for this
 * habit; the moment a day is missing the streak stops.
 *
 * Returns an integer >= 0.
 */
export function getCurrentStreak(habit_id, db, asOfDate = null) {
  const today = asOfDate || new Date().toISOString().slice(0, 10);

  // Pull every checked-in date for this habit as a sorted Set so
  // lookups are O(1).
  const rows = db
    .prepare('SELECT date FROM checkins WHERE habit_id = ? ORDER BY date DESC')
    .all(habit_id);

  if (rows.length === 0) return 0;

  const dateSet = new Set(rows.map((r) => r.date));

  // Walk backwards from today (or the supplied anchor date).
  let streak = 0;
  let cursor = new Date(today + 'T00:00:00Z');

  while (true) {
    const iso = cursor.toISOString().slice(0, 10);
    if (!dateSet.has(iso)) break;
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return streak;
}

# Habit Hero — Build Plan

## Status Legend
- ✅ Done
- 🔄 In Progress
- ⬜ Pending

---

## Phase 1 — Backend
✅ Scaffold Express + SQLite backend
✅ Database tables (habits, checkins, merits, medals, goals)
✅ Streak engine (consecutive day lookup on every check-in)
✅ Merit rules (10pts/checkin, streak bonuses at 3/7/30 days, 100pts goal)
✅ Medal logic (first_checkin, streak_7, streak_30, goal_getter)
✅ API routes: /api/habits, /api/checkins, /api/rewards, /api/goals
✅ Smoke tests pass — 45 merits, first_checkin medal confirmed

---

## Phase 2 — Frontend
🔄 Scaffold React + Vite + Tailwind
🔄 API layer (habits, checkins, rewards, goals)
🔄 Components: ProgressBar, StreakBadge, MeritCounter, CheckInButton,
   HabitCard, MedalShelf, GoalCard, HabitForm, GoalForm
🔄 Pages: Dashboard, HabitsPage, GoalsPage, RewardsPage
🔄 App.jsx — tab nav, global state, medal highlight on new award

---

## Phase 3 — Tests
⬜ Backend unit tests (streak engine, merit rules, medal logic)
⬜ Backend integration tests (all API routes via supertest)
⬜ Frontend component tests (vitest + testing-library)

---

## Phase 4 — Review & Polish
⬜ Security review (review-agent)
⬜ Fix any issues found in review
⬜ Final manual QA pass

---

## Key Decisions
- Streak counted by querying checkins table on every new check-in
- Dedup via reason-string check (merits) + UNIQUE constraint (medals)
- 409 returned on duplicate (habit_id, date) check-in
- Frontend re-fetches all data after every mutation
- Medal highlight shown when medals before check-in ≠ medals after

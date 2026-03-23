# Habit Hero — Project Memory

## What It Does
Track daily habits. Earn merits (points) and medals (badges)
for streaks. Set short-term and long-term goals.

## Stack
- Frontend: React + Vite + Tailwind — port 5173
- Backend: Node.js + Express + SQLite — port 3001

## Run Commands
- `npm run dev` — start everything
- `cd backend && npm test` — backend tests
- `cd frontend && npm test` — frontend tests

## Database Tables

### habits
id, name, icon, color, is_active (default 1), created_at

### checkins
id, habit_id, date (YYYY-MM-DD), note
UNIQUE constraint: (habit_id, date)

### merits
id, habit_id, amount, reason, awarded_at

### medals
id, habit_id, code, name, icon, awarded_at

### goals
id, habit_id, title, type, target_days,
period_days, start_date, end_date, status

## API Routes

### Habits
GET    /api/habits
POST   /api/habits       { name, icon, color }
DELETE /api/habits/:id

### Check-ins
POST   /api/checkins     { habit_id, date, note }
DELETE /api/checkins/:id

### Rewards
GET    /api/rewards/merits
GET    /api/rewards/medals
GET    /api/rewards/summary

### Goals
GET    /api/goals
POST   /api/goals        { habit_id, title, type,
                           target_days, period_days, start_date }
DELETE /api/goals/:id

## Merit Rules
- Daily check-in     = 10 pts
- 3-day streak       = 15 bonus pts
- 7-day streak       = 50 bonus pts
- 30-day streak      = 200 bonus pts
- Goal completed     = 100 pts

## Medal Definitions
- first_checkin  🌱  First ever check-in
- streak_7       🔥  7-day streak on any habit
- streak_30      💎  30-day streak on any habit
- goal_getter    🏆  First completed goal

## Error Response Shape
All errors: { "error": "message" }

## Coding Standards
- ES modules everywhere
- camelCase variables, PascalCase components
- Plain JavaScript — no TypeScript
- Functional React components + hooks only

## Agent Ownership
- backend-agent  → /backend
- frontend-agent → /frontend
- qa-agent       → all test files
- review-agent   → read-only, whole codebase
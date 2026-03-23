const BASE = 'http://localhost:3001/api'

export async function getGoals() {
  const res = await fetch(`${BASE}/goals`)
  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.error || 'Failed to fetch goals')
  }
  return res.json()
}

export async function createGoal({ habit_id, title, type, target_days, period_days, start_date }) {
  const res = await fetch(`${BASE}/goals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ habit_id, title, type, target_days, period_days, start_date }),
  })
  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.error || 'Failed to create goal')
  }
  return res.json()
}

export async function deleteGoal(id) {
  const res = await fetch(`${BASE}/goals/${id}`, { method: 'DELETE' })
  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.error || 'Failed to delete goal')
  }
  return res.json()
}

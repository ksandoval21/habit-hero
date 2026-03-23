const BASE = 'http://localhost:3001/api'

export async function createCheckin({ habit_id, date, note }) {
  const res = await fetch(`${BASE}/checkins`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ habit_id, date, note }),
  })
  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.error || 'Failed to create check-in')
  }
  return res.json()
}

export async function deleteCheckin(id) {
  const res = await fetch(`${BASE}/checkins/${id}`, { method: 'DELETE' })
  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.error || 'Failed to delete check-in')
  }
  return res.json()
}

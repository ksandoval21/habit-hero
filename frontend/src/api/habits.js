const BASE = 'http://localhost:3001/api'

export async function getHabits() {
  const res = await fetch(`${BASE}/habits`)
  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.error || 'Failed to fetch habits')
  }
  return res.json()
}

export async function createHabit({ name, icon, color }) {
  const res = await fetch(`${BASE}/habits`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, icon, color }),
  })
  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.error || 'Failed to create habit')
  }
  return res.json()
}

export async function deleteHabit(id) {
  const res = await fetch(`${BASE}/habits/${id}`, { method: 'DELETE' })
  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.error || 'Failed to delete habit')
  }
  return res.json()
}

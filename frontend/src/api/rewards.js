const BASE = 'http://localhost:3001/api'

export async function getMerits() {
  const res = await fetch(`${BASE}/rewards/merits`)
  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.error || 'Failed to fetch merits')
  }
  return res.json()
}

export async function getMedals() {
  const res = await fetch(`${BASE}/rewards/medals`)
  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.error || 'Failed to fetch medals')
  }
  return res.json()
}

export async function getRewardsSummary() {
  const res = await fetch(`${BASE}/rewards/summary`)
  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.error || 'Failed to fetch rewards summary')
  }
  return res.json()
}

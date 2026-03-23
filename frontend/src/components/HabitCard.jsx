import { useState } from 'react'
import StreakBadge from './StreakBadge'
import CheckInButton from './CheckInButton'
import { createCheckin } from '../api/checkins'

export default function HabitCard({ habit, todayDate, onCheckedIn, onDeleted }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const checkedIn = habit.checkedInToday === true || habit.checked_in_today === true || habit.checkedInToday === 1 || habit.checked_in_today === 1

  async function handleCheckIn() {
    setLoading(true)
    setError(null)
    try {
      await createCheckin({ habit_id: habit.id, date: todayDate, note: '' })
      if (onCheckedIn) onCheckedIn()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow"
      style={{ borderLeftWidth: 4, borderLeftColor: habit.color || '#6366f1' }}
    >
      <div className="flex items-center gap-3">
        <span className="text-2xl">{habit.icon || 'target'}</span>
        <div>
          <p className="font-semibold text-gray-800">{habit.name}</p>
          <StreakBadge streak={habit.streak || 0} />
        </div>
      </div>
      <div className="flex items-center gap-2">
        {error && <span className="text-xs text-red-500">{error}</span>}
        <CheckInButton checkedIn={checkedIn} loading={loading} onClick={handleCheckIn} />
        {onDeleted && (
          <button
            onClick={() => onDeleted(habit.id)}
            className="text-gray-400 hover:text-red-500 transition-colors text-lg leading-none px-1"
            title="Delete habit"
          >
            x
          </button>
        )}
      </div>
    </div>
  )
}

import { useState } from 'react'
import HabitCard from '../components/HabitCard'
import HabitForm from '../components/HabitForm'
import { createHabit, deleteHabit } from '../api/habits'

export default function HabitsPage({ habits, todayDate, loading, error, onRefresh }) {
  const [formLoading, setFormLoading] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  async function handleCreate(data) {
    setFormLoading(true)
    try {
      await createHabit(data)
      onRefresh()
    } finally {
      setFormLoading(false)
    }
  }

  async function handleDelete(id) {
    try {
      await deleteHabit(id)
      onRefresh()
    } catch (err) {
      setDeleteError(err.message)
    }
  }

  return (
    <div className="space-y-6">
      <HabitForm onSubmit={handleCreate} loading={formLoading} />

      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Your Habits ({habits.length})
        </h2>

        {loading && <p className="text-sm text-gray-400">Loading...</p>}
        {error && <p className="text-sm text-red-500">{error}</p>}
        {deleteError && <p className="text-sm text-red-500">{deleteError}</p>}

        {!loading && habits.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-8">No habits yet. Add one above!</p>
        )}

        <div className="space-y-3">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              todayDate={todayDate}
              onCheckedIn={onRefresh}
              onDeleted={handleDelete}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

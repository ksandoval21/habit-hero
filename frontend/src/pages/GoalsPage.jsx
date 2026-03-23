import { useState } from 'react'
import GoalCard from '../components/GoalCard'
import GoalForm from '../components/GoalForm'
import { createGoal, deleteGoal } from '../api/goals'

export default function GoalsPage({ goals, habits, loading, error, onRefresh }) {
  const [formLoading, setFormLoading] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  async function handleCreate(data) {
    setFormLoading(true)
    try {
      await createGoal(data)
      onRefresh()
    } finally {
      setFormLoading(false)
    }
  }

  async function handleDelete(id) {
    try {
      await deleteGoal(id)
      onRefresh()
    } catch (err) {
      setDeleteError(err.message)
    }
  }

  const activeGoals = goals.filter((g) => g.status === 'active')
  const completedGoals = goals.filter((g) => g.status === 'completed')
  const failedGoals = goals.filter((g) => g.status === 'failed')

  return (
    <div className="space-y-6">
      <GoalForm habits={habits} onSubmit={handleCreate} loading={formLoading} />

      {loading && <p className="text-sm text-gray-400">Loading...</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}
      {deleteError && <p className="text-sm text-red-500">{deleteError}</p>}

      {activeGoals.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Active ({activeGoals.length})
          </h2>
          <div className="space-y-3">
            {activeGoals.map((goal) => (
              <GoalCard key={goal.id} goal={goal} onDeleted={handleDelete} />
            ))}
          </div>
        </section>
      )}

      {completedGoals.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-green-600 uppercase tracking-wide mb-3">
            Completed ({completedGoals.length})
          </h2>
          <div className="space-y-3">
            {completedGoals.map((goal) => (
              <GoalCard key={goal.id} goal={goal} onDeleted={handleDelete} />
            ))}
          </div>
        </section>
      )}

      {failedGoals.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-red-500 uppercase tracking-wide mb-3">
            Failed ({failedGoals.length})
          </h2>
          <div className="space-y-3">
            {failedGoals.map((goal) => (
              <GoalCard key={goal.id} goal={goal} onDeleted={handleDelete} />
            ))}
          </div>
        </section>
      )}

      {!loading && goals.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">No goals yet. Add one above!</p>
      )}
    </div>
  )
}

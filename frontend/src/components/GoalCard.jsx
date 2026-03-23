import ProgressBar from './ProgressBar'

export default function GoalCard({ goal, onDeleted }) {
  const checkinDays = goal.checkin_days || 0
  const targetDays = goal.target_days || 1
  const endDate = goal.end_date ? new Date(goal.end_date) : null
  const today = new Date()
  const daysRemaining = endDate ? Math.max(0, Math.ceil((endDate - today) / (1000 * 60 * 60 * 24))) : null

  const statusColors = {
    active: 'bg-blue-100 text-blue-700',
    completed: 'bg-green-100 text-green-700',
    failed: 'bg-red-100 text-red-600',
  }

  const statusLabel = goal.status
    ? goal.status.charAt(0).toUpperCase() + goal.status.slice(1)
    : 'Active'

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-800 truncate">{goal.title}</p>
          <p className="text-xs text-gray-500 mt-0.5">
            {goal.type === 'short' ? 'Short-term' : 'Long-term'}
            {goal.habit_name ? ` · ${goal.habit_name}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2 ml-2">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColors[goal.status] || statusColors.active}`}>
            {statusLabel}
          </span>
          {onDeleted && (
            <button
              onClick={() => onDeleted(goal.id)}
              className="text-gray-400 hover:text-red-500 transition-colors text-lg leading-none px-1"
              title="Delete goal"
            >
              x
            </button>
          )}
        </div>
      </div>

      <ProgressBar
        value={checkinDays}
        max={targetDays}
        label={`${checkinDays} / ${targetDays} days`}
      />

      {daysRemaining !== null && goal.status === 'active' && (
        <p className="text-xs text-gray-400 mt-2">
          {daysRemaining === 0 ? 'Due today' : `${daysRemaining} day${daysRemaining !== 1 ? 's' : ''} remaining`}
        </p>
      )}
    </div>
  )
}

import { useState } from 'react'

export default function GoalForm({ habits = [], onSubmit, loading }) {
  const [title, setTitle] = useState('')
  const [type, setType] = useState('short')
  const [habitId, setHabitId] = useState('')
  const [targetDays, setTargetDays] = useState(7)
  const [periodDays, setPeriodDays] = useState(30)
  const [error, setError] = useState(null)

  const today = new Date().toISOString().split('T')[0]

  async function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) {
      setError('Title is required')
      return
    }
    if (!habitId) {
      setError('Please select a habit')
      return
    }
    setError(null)
    try {
      await onSubmit({
        habit_id: Number(habitId),
        title: title.trim(),
        type,
        target_days: Number(targetDays),
        period_days: Number(periodDays),
        start_date: today,
      })
      setTitle('')
      setType('short')
      setHabitId('')
      setTargetDays(7)
      setPeriodDays(30)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-4">
      <h2 className="text-base font-semibold text-gray-700">New Goal</h2>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Run 5 days this week"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">Type</label>
        <div className="flex gap-3">
          {['short', 'long'].map((t) => (
            <label key={t} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="type"
                value={t}
                checked={type === t}
                onChange={() => setType(t)}
                className="accent-indigo-500"
              />
              <span className="text-sm text-gray-700 capitalize">{t === 'short' ? 'Short-term' : 'Long-term'}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">Habit</label>
        <select
          value={habitId}
          onChange={(e) => setHabitId(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          <option value="">Select a habit...</option>
          {habits.map((h) => (
            <option key={h.id} value={h.id}>{h.name}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Target days</label>
          <input
            type="number"
            min={1}
            value={targetDays}
            onChange={(e) => setTargetDays(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Period days</label>
          <input
            type="number"
            min={1}
            value={periodDays}
            onChange={(e) => setPeriodDays(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-indigo-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-600 disabled:opacity-50 transition-colors"
      >
        {loading ? 'Adding...' : 'Add Goal'}
      </button>
    </form>
  )
}

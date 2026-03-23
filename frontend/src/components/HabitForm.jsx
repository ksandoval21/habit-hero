import { useState } from 'react'

const ICON_OPTIONS = ['target', 'run', 'book', 'heart', 'brain', 'water', 'sleep', 'food', 'music', 'code']
const COLOR_SWATCHES = [
  '#6366f1', '#ec4899', '#f97316', '#eab308',
  '#22c55e', '#14b8a6', '#3b82f6', '#8b5cf6',
]

export default function HabitForm({ onSubmit, loading }) {
  const [name, setName] = useState('')
  const [icon, setIcon] = useState(ICON_OPTIONS[0])
  const [color, setColor] = useState(COLOR_SWATCHES[0])
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) {
      setError('Name is required')
      return
    }
    setError(null)
    try {
      await onSubmit({ name: name.trim(), icon, color })
      setName('')
      setIcon(ICON_OPTIONS[0])
      setColor(COLOR_SWATCHES[0])
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-4">
      <h2 className="text-base font-semibold text-gray-700">New Habit</h2>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Morning run"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-2">Icon</label>
        <div className="flex flex-wrap gap-2">
          {ICON_OPTIONS.map((ic) => (
            <button
              key={ic}
              type="button"
              onClick={() => setIcon(ic)}
              className={`w-9 h-9 rounded-lg border-2 text-sm flex items-center justify-center transition-colors ${
                icon === ic ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-400'
              }`}
            >
              {ic.slice(0, 2)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-2">Color</label>
        <div className="flex flex-wrap gap-2">
          {COLOR_SWATCHES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={`w-8 h-8 rounded-full border-4 transition-transform ${
                color === c ? 'border-gray-800 scale-110' : 'border-transparent'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-indigo-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-600 disabled:opacity-50 transition-colors"
      >
        {loading ? 'Adding...' : 'Add Habit'}
      </button>
    </form>
  )
}

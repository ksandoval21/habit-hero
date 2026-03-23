import MedalShelf from '../components/MedalShelf'

export default function RewardsPage({ medals, merits, summary, loading, error, newlyEarned }) {
  const totalMerits = summary?.total_merits || 0

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Medals</h2>
        {loading && <p className="text-sm text-gray-400">Loading...</p>}
        {error && <p className="text-sm text-red-500">{error}</p>}
        {!loading && <MedalShelf medals={medals} newlyEarned={newlyEarned} />}
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Merit History</h2>
          <span className="text-sm font-bold text-yellow-600">Total: {totalMerits.toLocaleString()} pts</span>
        </div>

        {loading && <p className="text-sm text-gray-400">Loading...</p>}

        {!loading && merits.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-6">No merits earned yet. Start checking in!</p>
        )}

        <div className="space-y-2">
          {merits.map((merit) => (
            <div
              key={merit.id}
              className="flex items-center justify-between bg-white border border-gray-100 rounded-lg px-4 py-3 shadow-sm"
            >
              <div>
                <p className="text-sm font-medium text-gray-700">{merit.reason}</p>
                <p className="text-xs text-gray-400">
                  {merit.habit_name && <span>{merit.habit_name} · </span>}
                  {new Date(merit.awarded_at).toLocaleDateString()}
                </p>
              </div>
              <span className="text-sm font-bold text-yellow-600">+{merit.amount}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

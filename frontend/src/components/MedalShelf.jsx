const ALL_MEDALS = [
  { code: 'first_checkin', name: 'First Check-in', icon: 'seed', description: 'Complete your very first check-in' },
  { code: 'streak_7',      name: '7-Day Streak',   icon: 'fire', description: 'Maintain a 7-day streak on any habit' },
  { code: 'streak_30',     name: '30-Day Streak',  icon: 'gem',  description: 'Maintain a 30-day streak on any habit' },
  { code: 'goal_getter',   name: 'Goal Getter',    icon: 'trophy', description: 'Complete your first goal' },
]

export default function MedalShelf({ medals = [], newlyEarned = [] }) {
  const earnedCodes = new Set(medals.map((m) => m.code))

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {ALL_MEDALS.map((def) => {
        const earned = earnedCodes.has(def.code)
        const isNew = newlyEarned.includes(def.code)
        return (
          <div
            key={def.code}
            className={`flex flex-col items-center p-4 rounded-xl border text-center transition-all ${
              earned
                ? isNew
                  ? 'bg-yellow-50 border-yellow-400 ring-2 ring-yellow-300 shadow-lg'
                  : 'bg-white border-gray-200 shadow-sm'
                : 'bg-gray-50 border-gray-200 opacity-50 grayscale'
            }`}
          >
            <span className="text-4xl mb-2">{def.icon}</span>
            <p className={`text-sm font-semibold ${earned ? 'text-gray-800' : 'text-gray-400'}`}>{def.name}</p>
            <p className="text-xs text-gray-400 mt-1">{def.description}</p>
            {!earned && <span className="mt-2 text-xs text-gray-300 font-medium">locked</span>}
            {isNew && <span className="mt-2 text-xs text-yellow-600 font-bold">NEW!</span>}
          </div>
        )
      })}
    </div>
  )
}

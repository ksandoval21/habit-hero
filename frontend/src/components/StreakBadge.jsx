export default function StreakBadge({ streak = 0 }) {
  let colorClass = 'bg-gray-100 text-gray-600'
  let icon = 'streak'

  if (streak >= 30) {
    colorClass = 'bg-purple-100 text-purple-700'
    icon = 'streak_30'
  } else if (streak >= 7) {
    colorClass = 'bg-orange-100 text-orange-600'
    icon = 'streak_7'
  } else if (streak >= 3) {
    colorClass = 'bg-yellow-100 text-yellow-600'
    icon = 'streak_3'
  }

  const label =
    icon === 'streak_30'
      ? `${streak} days`
      : icon === 'streak_7'
      ? `${streak} days`
      : icon === 'streak_3'
      ? `${streak} days`
      : `${streak} days`

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
      {streak >= 7 ? 'fire' : 'streak'} {label}
    </span>
  )
}

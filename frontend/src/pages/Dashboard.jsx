import MeritCounter from '../components/MeritCounter'
import HabitCard from '../components/HabitCard'
import GoalCard from '../components/GoalCard'

export default function Dashboard({ habits, goals, summary, todayDate, loading, error, onRefresh }) {
  const totalMerits = summary?.total_merits || 0
  const activeGoals = goals.filter((g) => g.status === 'active').slice(0, 3)

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Today</h1>
          <p className="text-sm text-gray-400">{new Date(todayDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        <MeritCounter total={totalMerits} />
      </div>

      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Habits</h2>

        {loading && <p className="text-sm text-gray-400">Loading...</p>}
        {error && <p className="text-sm text-red-500">{error}</p>}

        {!loading && habits.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-6">
            No habits yet. Go to Habits to add some!
          </p>
        )}

        <div className="space-y-3">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              todayDate={todayDate}
              onCheckedIn={onRefresh}
            />
          ))}
        </div>
      </section>

      {activeGoals.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Active Goals
          </h2>
          <div className="space-y-3">
            {activeGoals.map((goal) => (
              <GoalCard key={goal.id} goal={goal} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

import { useState, useEffect, useCallback, useRef } from 'react'
import Dashboard from './pages/Dashboard'
import HabitsPage from './pages/HabitsPage'
import GoalsPage from './pages/GoalsPage'
import RewardsPage from './pages/RewardsPage'
import { getHabits } from './api/habits'
import { getGoals } from './api/goals'
import { getMerits, getMedals, getRewardsSummary } from './api/rewards'

const TODAY = new Date().toISOString().split('T')[0]

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'habits',    label: 'Habits' },
  { id: 'goals',     label: 'Goals' },
  { id: 'rewards',   label: 'Rewards' },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')

  const [habits, setHabits] = useState([])
  const [goals, setGoals] = useState([])
  const [merits, setMerits] = useState([])
  const [medals, setMedals] = useState([])
  const [summary, setSummary] = useState(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const [newlyEarned, setNewlyEarned] = useState([])
  const prevMedalCodesRef = useRef(null)

  const fetchAll = useCallback(async ({ detectNewMedals = false } = {}) => {
    setLoading(true)
    setError(null)
    try {
      const [habitsData, goalsData, meritsData, medalsData, summaryData] = await Promise.all([
        getHabits(),
        getGoals(),
        getMerits(),
        getMedals(),
        getRewardsSummary(),
      ])

      setHabits(habitsData)
      setGoals(goalsData)
      setMerits(meritsData)
      setSummary(summaryData)

      if (detectNewMedals && prevMedalCodesRef.current !== null) {
        const oldCodes = prevMedalCodesRef.current
        const newCodes = medalsData.map((m) => m.code)
        const earned = newCodes.filter((c) => !oldCodes.includes(c))
        if (earned.length > 0) {
          setNewlyEarned(earned)
          setTimeout(() => setNewlyEarned([]), 5000)
        }
      }

      prevMedalCodesRef.current = medalsData.map((m) => m.code)
      setMedals(medalsData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  function handleRefresh() {
    fetchAll({ detectNewMedals: true })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex items-center justify-between py-3">
            <h1 className="text-lg font-bold text-indigo-600">HabitHero</h1>
          </div>
          <nav className="flex gap-1 pb-0">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {newlyEarned.length > 0 && (
        <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-3 text-center">
          <p className="text-sm font-semibold text-yellow-700">
            You earned a new medal: {newlyEarned.join(', ')}
          </p>
        </div>
      )}

      <main className="max-w-2xl mx-auto px-4 py-6">
        {activeTab === 'dashboard' && (
          <Dashboard
            habits={habits}
            goals={goals}
            summary={summary}
            todayDate={TODAY}
            loading={loading}
            error={error}
            onRefresh={handleRefresh}
          />
        )}

        {activeTab === 'habits' && (
          <HabitsPage
            habits={habits}
            todayDate={TODAY}
            loading={loading}
            error={error}
            onRefresh={handleRefresh}
          />
        )}

        {activeTab === 'goals' && (
          <GoalsPage
            goals={goals}
            habits={habits}
            loading={loading}
            error={error}
            onRefresh={handleRefresh}
          />
        )}

        {activeTab === 'rewards' && (
          <RewardsPage
            medals={medals}
            merits={merits}
            summary={summary}
            loading={loading}
            error={error}
            newlyEarned={newlyEarned}
          />
        )}
      </main>
    </div>
  )
}

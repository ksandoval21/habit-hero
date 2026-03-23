export default function CheckInButton({ checkedIn, loading, onClick }) {
  if (checkedIn) {
    return (
      <button
        disabled
        className="px-3 py-1.5 rounded-lg text-sm font-medium bg-green-100 text-green-700 border border-green-300 cursor-not-allowed opacity-80"
      >
        Checked in
      </button>
    )
  }

  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="px-3 py-1.5 rounded-lg text-sm font-medium bg-green-500 text-white hover:bg-green-600 active:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
      {loading ? 'Saving...' : 'Check in'}
    </button>
  )
}

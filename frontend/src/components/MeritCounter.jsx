export default function MeritCounter({ total = 0 }) {
  return (
    <div className="inline-flex items-center gap-2 bg-yellow-50 border border-yellow-200 px-4 py-2 rounded-xl">
      <span className="text-xl">star</span>
      <span className="font-bold text-yellow-700 text-lg">{total.toLocaleString()}</span>
      <span className="text-yellow-600 text-sm font-medium">merits</span>
    </div>
  )
}

import { useState } from 'react'

export default function SearchBox({ onSearch, loading }: { onSearch: (q: string) => void, loading: boolean }) {
  const [query, setQuery] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) onSearch(query)
  }

  return (
    <div className="glass p-8 rounded-3xl">
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask me anything about VWO tests..."
          className="w-full bg-slate-100/50 border border-slate-200 rounded-2xl py-4 px-6 pr-16 text-lg font-medium focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all placeholder:text-slate-400"
        />
        <button
          disabled={loading || !query.trim()}
          className="absolute right-2 top-2 bottom-2 bg-blue-600 text-white px-6 rounded-xl font-bold hover:bg-blue-700 active:scale-95 disabled:bg-slate-300 disabled:scale-100 transition-all shadow-lg shadow-blue-200"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            'Ask'
          )}
        </button>
      </form>
      <div className="mt-4 flex gap-4 text-xs font-semibold text-slate-400 uppercase tracking-widest px-1">
        <span>Powered by Groq + GPT-120B</span>
        <span className="text-slate-200">|</span>
        <span>Hybrid Retrieval Active</span>
      </div>
    </div>
  )
}

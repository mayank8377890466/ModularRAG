export default function AnswerPane({ answer, thought, sources }: { answer: string; thought?: string; sources: any[] }) {
  return (
    <div className="space-y-6 animate-fade-in">
      {thought && (
        <div className="bg-slate-900 rounded-3xl p-8 text-slate-300 border border-slate-800">
          <h3 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
            Internal Analysis (CoT)
          </h3>
          <div className="text-sm font-mono leading-relaxed opacity-80 whitespace-pre-wrap">
            {thought}
          </div>
        </div>
      )}

      <div className="glass p-8 rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 -mr-12 -mt-12 rounded-full blur-3xl opacity-50"></div>
        
        <h3 className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-6 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          Final Response
        </h3>
        
        <div className="prose prose-slate max-w-none text-slate-800 leading-relaxed text-lg font-medium whitespace-pre-wrap">
          {answer}
        </div>
      </div>

      <div className="glass p-8 rounded-3xl">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Source Citations</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sources.map((src, i) => (
            <div key={i} className="bg-slate-50/80 p-4 rounded-2xl border border-slate-100 transition-hover hover:border-blue-200 group">
              <div className="text-xs font-bold text-blue-500 mb-2 font-mono">[{i+1}] {src.source}</div>
              <p className="text-sm text-slate-600 line-clamp-3 italic leading-relaxed">
                "{src.text}"
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

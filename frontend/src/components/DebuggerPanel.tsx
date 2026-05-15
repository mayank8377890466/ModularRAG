import { useState } from 'react'
import axios from 'axios'

export default function ExplorerPanel() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [trace, setTrace] = useState<any>(null)

  const runTrace = async () => {
    if (!query) return
    setLoading(true)
    try {
      const response = await axios.post('http://localhost:8000/api/query/', {
        question: query,
        mode: 'debug'
      })
      
      const { trace, answer } = response.data
      setTrace({
        ...trace,
        context_count: response.data.sources.length,
        answer: answer
      })
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
           <span className="text-blue-600">Q</span> RAG Explorer - debug every answer
        </h1>
        <p className="text-slate-500 text-sm mt-2">
          Replay a question and see every stage — query rewrite, router decision, per-collection<br/>
          dense+sparse hits, RRF fusion, rerank, the exact context blocks sent to the LLM, and the final<br/>
          answer. No black boxes.
        </p>
      </div>

      <div className="glass rounded-3xl p-8 mb-8 border border-slate-100 shadow-xl shadow-blue-500/5">
        <textarea 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="List P0 Blocker test cases for the Admin module"
          className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl p-6 text-slate-700 font-medium focus:ring-2 focus:ring-blue-500 outline-none min-h-[120px]"
        />
        
        <div className="mt-6 flex items-center justify-between">
          <div className="flex gap-2">
            {['Selenium', 'Playwright', 'Test Cases', 'PRDs / Docs', 'JIRA Bugs'].map(tag => (
              <button key={tag} className="px-4 py-2 bg-white border border-slate-200 rounded-full text-[10px] font-black text-slate-400 hover:text-blue-600 hover:border-blue-600 transition-all uppercase tracking-widest">
                {tag}
              </button>
            ))}
          </div>
          <button 
            onClick={runTrace}
            disabled={loading}
            className="px-8 py-3 bg-blue-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2"
          >
            {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : '▶ Run Trace'}
          </button>
        </div>
      </div>

      {trace && (
        <div className="space-y-4">
          <TraceStep 
            num="01" 
            title="Query Rewrite" 
            content={(
              <div className="grid grid-cols-[100px_1fr] gap-4 text-xs font-bold">
                <span className="text-slate-400">Original</span>
                <span className="text-slate-900">{trace.query_rewrite.original}</span>
                <span className="text-slate-400">Rewritten</span>
                <span className="text-slate-900">{trace.query_rewrite.rewritten}</span>
              </div>
            )}
          />

          <TraceStep 
            num="02" 
            title="Router Decision" 
            content={(
              <div className="space-y-2">
                <span className="px-3 py-1 bg-cyan-50 text-cyan-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-cyan-100">{trace.router.decision}</span>
                <p className="text-xs text-slate-500 italic mt-2">{trace.router.reason}</p>
              </div>
            )}
          />

          <TraceStep 
            num="03" 
            title="Per-Collection Hits (dense / sparse / fused)" 
            content={(
              <div className="flex gap-4">
                {Object.entries(trace.per_collection_hits).map(([col, count]: any) => (
                  <div key={col} className="bg-slate-50 border border-slate-100 p-3 rounded-xl">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{col}</p>
                    <p className="text-xl font-black text-slate-900">{count}</p>
                  </div>
                ))}
              </div>
            )}
          />

          <TraceStep 
            num="04" 
            title="Rerank (cross-encoder)" 
            content={(
              <table className="w-full text-[10px] text-left">
                <thead>
                  <tr className="text-slate-400 uppercase tracking-widest">
                    <th className="py-2">#</th>
                    <th>CHUNK_ID</th>
                    <th>COLLECTION</th>
                    <th>RERANK</th>
                    <th>FUSED</th>
                  </tr>
                </thead>
                <tbody className="font-bold text-slate-700">
                  {trace.rerank.map((row: any, i: number) => (
                    <tr key={i} className="border-t border-slate-50">
                      <td className="py-3 text-slate-400">{i+1}</td>
                      <td>{row.id}</td>
                      <td>{row.collection}</td>
                      <td className="text-blue-600">{row.score.toFixed(4)}</td>
                      <td className="text-slate-400">{row.fused}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          />

          <TraceStep 
            num="05" 
            title={`Final Context Blocks (${trace.context_count})`} 
            content={(
              <div className="space-y-4">
                {trace.final_context.map((block: any) => (
                  <div key={block.id} className="bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">CHUNK {block.id}</span>
                       <span className="text-[9px] font-mono text-slate-400">{block.source}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 italic font-medium leading-relaxed">"{block.text}"</p>
                  </div>
                ))}
              </div>
            )}
          />

          <TraceStep 
            num="06" 
            title="LLM Call" 
            content={<span className="text-xs font-bold text-slate-900">{trace.llm_call}</span>}
          />

          <TraceStep 
            num="07" 
            title="Answer" 
            content={<p className="text-sm text-slate-700 leading-relaxed font-medium">{trace.answer}</p>}
          />
        </div>
      )}
    </div>
  )
}

function TraceStep({ num, title, content, isCollapsed }: any) {
  const [open, setOpen] = useState(!isCollapsed)

  return (
    <div className="glass border border-slate-100 rounded-2xl overflow-hidden">
      <div 
        onClick={() => setOpen(!open)}
        className="px-6 py-4 flex items-center justify-between cursor-pointer hover:bg-slate-50/50 transition-colors"
      >
        <div className="flex items-center gap-4">
          <span className="text-blue-600 font-black text-xs uppercase tracking-widest">{num}</span>
          <span className="text-slate-900 font-black text-xs uppercase tracking-widest">{title}</span>
        </div>
        <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 text-slate-300 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
      {open && content && (
        <div className="px-6 pb-6 pt-2 animate-slide-down">
          {content}
        </div>
      )}
    </div>
  )
}

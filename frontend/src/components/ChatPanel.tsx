import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import UploadPanel from './UploadPanel'

export default function ChatPanel({ onUploadSuccess }: { onUploadSuccess: () => void }) {
  const [messages, setMessages] = useState<any[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState<'general' | 'testcase'>('general')
  const [testType, setTestType] = useState<'manual' | 'auto'>('manual')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return
    
    const userMsg = { role: 'user', content: input }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await axios.post('http://localhost:8000/api/query/', { 
        question: input,
        mode: mode === 'testcase' ? `generate_${testType}` : 'general'
      })
      const aiMsg = { 
        role: 'assistant', 
        content: res.data.answer,
        sources: res.data.sources
      }
      setMessages(prev => [...prev, aiMsg])
    } catch (err) {
      console.error(err)
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error." }])
    } finally {
      setLoading(false)
    }
  }

  const lastSources = [...messages].reverse().find(m => m.role === 'assistant')?.sources || []

  return (
    <div className="flex h-full overflow-hidden font-sans">
      {/* Left Column: Chat */}
      <div className="flex-1 flex flex-col bg-white border-r border-slate-200">
        <header className="p-6 border-b border-slate-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
           <div>
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Co-Pilot Intelligence</h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Llama-3.3-70B Refinement active</p>
           </div>
           
           <div className="flex bg-slate-100 p-1 rounded-xl">
              <button 
                onClick={() => setMode('general')}
                className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${mode === 'general' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
              >
                Assistant
              </button>
              <button 
                onClick={() => setMode('testcase')}
                className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${mode === 'testcase' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
              >
                Generator
              </button>
           </div>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 bg-[#fdfdfe]">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center p-12">
              <div className="w-20 h-20 bg-blue-50 rounded-[32px] flex items-center justify-center text-4xl mb-6 animate-pulse">🚀</div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">System Ready.</h2>
              <p className="text-slate-500 max-w-sm mt-3 text-sm font-medium leading-relaxed">
                Toggle <span className="text-blue-600 font-bold">Generator</span> mode to create high-fidelity test assets from your project context.
              </p>
            </div>
          )}
       {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
              <div className={`max-w-[90%] p-6 rounded-3xl text-[14px] leading-relaxed shadow-sm ${
                m.role === 'user' 
                ? 'bg-slate-900 text-white rounded-tr-none font-semibold' 
                : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none whitespace-pre-wrap font-medium'
              }`}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
               <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-none shadow-sm flex gap-2 items-center">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
               </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-6 border-t border-slate-100 bg-white/80 backdrop-blur-md">
          {mode === 'testcase' && (
            <div className="flex gap-4 mb-6 animate-slide-up">
               <button 
                onClick={() => setTestType('manual')}
                className={`flex-1 p-4 rounded-2xl border-2 transition-all text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 ${testType === 'manual' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-slate-50 text-slate-400'}`}
               >
                 📝 Manual Test Cases
               </button>
               <button 
                onClick={() => setTestType('auto')}
                className={`flex-1 p-4 rounded-2xl border-2 transition-all text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 ${testType === 'auto' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-slate-50 text-slate-400'}`}
               >
                 🤖 Automation Script
               </button>
            </div>
          )}
          <div className="max-w-4xl mx-auto flex gap-4">
            <input 
              className="flex-1 bg-slate-50 border border-slate-200 rounded-[24px] px-8 py-5 text-[15px] font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/5 transition-all placeholder:text-slate-300"
              placeholder={mode === 'testcase' ? "Paste requirement or describe feature..." : "Ask a technical question..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={handleSend}
              disabled={loading}
              className="bg-blue-600 text-white px-10 py-5 rounded-[24px] font-black text-xs uppercase tracking-[0.2em] hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20 disabled:opacity-50"
            >
              Generate
            </button>
          </div>
        </div>
      </div>

      {/* Right Sidebar */}
      <div className="w-[400px] min-w-[400px] flex-shrink-0 flex flex-col bg-[#fdfdfe] p-8 overflow-y-auto space-y-10 border-l border-slate-100 no-scrollbar">
        <UploadPanel onUploadSuccess={onUploadSuccess} />

        <div className="space-y-6">
          <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3">
            <span className="w-1.5 h-6 bg-blue-600 rounded-full"></span>
            Sources for last answer
          </h3>
          {lastSources.length === 0 ? (
            <div className="text-center py-24 border-2 border-dashed border-slate-100 rounded-[32px] text-slate-300 text-[10px] font-black uppercase tracking-[0.3em]">
              No evidence gathered
            </div>
          ) : (
            <div className="space-y-5">
              {lastSources.map((src, i) => (
                <div key={i} className="bg-white p-6 rounded-[28px] border border-slate-100 shadow-xl shadow-slate-200/40 animate-fade-in" style={{ animationDelay: `${i*100}ms` }}>
                  <div className="flex justify-between items-center mb-4">
                     <div className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-black uppercase tracking-tighter">[{i+1}] {src.source}</div>
                     <div className="text-[10px] font-mono font-bold text-slate-300 italic">{src.score.toFixed(4)}</div>
                  </div>
                  <p className="text-[12px] text-slate-500 line-clamp-5 leading-relaxed font-medium italic">"{src.text}"</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

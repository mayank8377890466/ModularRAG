import { useState, useEffect } from 'react'
import axios from 'axios'
import ChatPanel from './components/ChatPanel'
import ExplorerPanel from './components/DebuggerPanel'
import FilesPanel from './components/FilesPanel'
import StatusPanel from './components/StatusPanel'
import StatsDashboard from './components/StatsDashboard'

const API_BASE_URL = 'http://localhost:8000/api'

type View = 'chat' | 'explorer' | 'knowledge' | 'architecture' | 'status'

export default function App() {
  const [view, setView] = useState<View>('chat')
  const [stats, setStats] = useState({ total_docs: 0, total_vectors: 0, storage_kb: 0 })

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/manage/stats`)
      setStats(res.data)
    } catch (err) {
      console.error('Failed to fetch stats', err)
    }
  }

  useEffect(() => {
    fetchStats()
    const interval = setInterval(fetchStats, 10000)
    return () => clearInterval(interval)
  }, [])

  const NavItem = ({ id, label, icon }: { id: View; label: string; icon: string }) => (
    <button 
      onClick={() => setView(id)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
        view === id ? 'bg-blue-600 text-white shadow-xl shadow-blue-200' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      <span className="text-xl grayscale-0">{icon}</span>
      {label}
    </button>
  )

  return (
    <div className="h-screen bg-[#f8fafc] flex overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-80 bg-white border-r border-slate-200 p-8 flex flex-col hidden lg:flex shadow-sm">
        <div className="mb-10">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            QA <span className="text-blue-600">Co-Pilot</span>
          </h1>
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">V2.0 FIRST BUILD</p>
        </div>

        <nav className="space-y-2 flex-1">
          <NavItem id="chat" label="Chat Interface" icon="💬" />
          <NavItem id="explorer" label="RAG Explorer" icon="🔍" />
          <NavItem id="status" label="System Status" icon="⚡" />
          <NavItem id="knowledge" label="Knowledge Base" icon="📚" />
          <NavItem id="architecture" label="Architecture" icon="🗺️" />
        </nav>

        <div className="mt-auto pt-8 border-t border-slate-100">
          <StatsDashboard stats={{ doc_count: stats.total_docs || 0, vector_count: stats.total_vectors, storage_bytes: stats.storage_kb * 1024 }} />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 relative bg-white">
        {view === 'chat' && <ChatPanel onUploadSuccess={fetchStats} />}
        {view === 'explorer' && <ExplorerPanel />}
        {view === 'status' && <StatusPanel />}
        {view === 'knowledge' && <FilesPanel />}
        {view === 'architecture' && (
           <div className="p-12 h-full animate-fade-in bg-slate-50/30 overflow-y-auto">
              <div className="max-w-5xl mx-auto bg-white p-12 rounded-[40px] shadow-sm border border-slate-200">
                <h2 className="text-4xl font-black text-slate-900 mb-6 tracking-tight">System Architecture</h2>
                <p className="text-slate-600 leading-relaxed text-lg font-medium">
                  The QA Co-Pilot V2.0 is an advanced RAG platform built for deep observability.
                </p>
                <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="p-8 bg-slate-50 rounded-3xl">
                    <h3 className="text-xs font-black text-blue-600 uppercase tracking-widest mb-4">Core Engine</h3>
                    <p className="text-sm text-slate-500 font-bold leading-relaxed">FastAPI + Qdrant Cloud + Groq LLM</p>
                  </div>
                  <div className="p-8 bg-slate-50 rounded-3xl">
                    <h3 className="text-xs font-black text-blue-600 uppercase tracking-widest mb-4">AI Stack</h3>
                    <p className="text-sm text-slate-500 font-bold leading-relaxed">BGE-M3 Embeddings + Llama-3.3-70B</p>
                  </div>
                </div>
              </div>
           </div>
        )}
      </main>
    </div>
  )
}

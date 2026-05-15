import { useState, useEffect } from 'react'
import axios from 'axios'

export default function StatusPanel() {
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/manage/stats')
        setStats(response.data)
      } catch (err) {
        console.error(err)
      }
    }
    fetchStats()
  }, [])

  return (
    <div className="max-w-6xl mx-auto p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-slate-900">System status</h1>
        <p className="text-slate-500 text-sm mt-2">Health probe + per-collection counts + ingest controls.</p>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-12">
        <div className="glass rounded-3xl p-8 border border-slate-100">
           <div className="grid grid-cols-2 gap-y-4 text-xs">
              <span className="text-slate-400 font-bold uppercase tracking-widest">Groq model</span>
              <span className="text-slate-700 font-black">{stats?.models?.llm || 'loading...'}</span>
              
              <span className="text-slate-400 font-bold uppercase tracking-widest">Rerank model</span>
              <span className="text-slate-700 font-black">{stats?.models?.rerank || 'loading...'}</span>

              <span className="text-slate-400 font-bold uppercase tracking-widest">Embed model</span>
              <span className="text-slate-700 font-black">{stats?.models?.embed || 'loading...'}</span>

              <span className="text-slate-400 font-bold uppercase tracking-widest">Qdrant</span>
              <span className="text-blue-600 font-black truncate">aws.cloud.qdrant.io</span>
           </div>
        </div>
      </div>

      <div className="mb-12">
        <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Collections</h2>
        <div className="grid grid-cols-5 gap-4">
          {[
            { id: 'selenium_code', key: 'selenium_code' },
            { id: 'playwright_code', key: 'playwright_code' },
            { id: 'vwo_testcases', key: 'vwo_testcases' },
            { id: 'vwo_docs', key: 'vwo_docs' },
            { id: 'vwo_bugs', key: 'vwo_bugs' }
          ].map(col => (
            <div key={col.id} className="glass border border-slate-100 p-6 rounded-2xl">
              <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2">{col.id}</p>
              <p className="text-3xl font-black text-slate-900">{stats?.collections?.[col.key] || 0}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-12">
        <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Ingest</h2>
        <div className="space-y-3">
          {['selenium', 'playwright', 'testcases', 'pdfs', 'jira'].map(type => (
            <div key={type} className="flex items-center gap-4">
               <span className="w-24 text-[10px] font-black text-slate-400 uppercase tracking-widest">{type}</span>
               <button className="px-4 py-1.5 bg-cyan-50 text-cyan-600 rounded-lg text-[9px] font-black uppercase tracking-widest border border-cyan-100 hover:bg-cyan-100 transition-colors">run</button>
               <button className="px-4 py-1.5 bg-red-50 text-red-600 rounded-lg text-[9px] font-black uppercase tracking-widest border border-red-100 hover:bg-red-100 transition-colors">recreate</button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Data paths</h2>
        <div className="space-y-2 font-mono text-[9px] text-slate-400">
           <div className="flex gap-4"><span className="w-32 font-bold text-slate-500">selenium_repo</span> <span>/Users/promode/Documents/AITesterBlueprint2x/data/selenium_repo</span></div>
           <div className="flex gap-4"><span className="w-32 font-bold text-slate-500">playwright_repo</span> <span>/Users/promode/Documents/AITesterBlueprint2x/data/playwright_repo</span></div>
           <div className="flex gap-4"><span className="w-32 font-bold text-slate-500">testcases_csv</span> <span>/Users/promode/Documents/AITesterBlueprint2x/data/csv/testcases_vwo_100.csv</span></div>
           <div className="flex gap-4"><span className="w-32 font-bold text-slate-500">pdfs_dir</span> <span>/Users/promode/Documents/AITesterBlueprint2x/data/pdf</span></div>
        </div>
      </div>
    </div>
  )
}

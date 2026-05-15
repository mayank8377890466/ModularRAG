import { useState, useEffect } from 'react'
import axios from 'axios'

export default function UploadPanel({ onUploadSuccess }: { onUploadSuccess: () => void }) {
  const [files, setFiles] = useState<File[]>([])
  const [ingesting, setIngesting] = useState(false)
  const [progress, setProgress] = useState(0)

  // Auto-trigger ingestion when files are selected
  useEffect(() => {
    if (files.length > 0 && !ingesting) {
      handleUpload()
    }
  }, [files])

  const handleUpload = async () => {
    setIngesting(true)
    setProgress(0)
    console.log("🚀 Auto-Ingesting:", files.map(f => f.name))
    
    const formData = new FormData()
    files.forEach(f => formData.append('files', f))

    try {
      const res = await axios.post('http://localhost:8000/api/ingest/', formData, {
        timeout: 600000, 
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1))
          setProgress(percent)
        }
      })
      console.log("✅ Ingestion Response:", res.data)
      setFiles([])
      onUploadSuccess()
    } catch (err: any) {
      console.error("❌ INGESTION ERROR:", err)
      alert(`Upload Failed: ${err.message}`)
      setFiles([]) // Reset on error to allow retry
    } finally {
      setIngesting(false)
      setProgress(0)
    }
  }

  return (
    <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-xl shadow-slate-200/50 space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-2 h-8 bg-blue-600 rounded-full"></div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Knowledge Ingestion</h2>
      </div>
      
      <p className="text-[11px] text-slate-400 font-bold leading-relaxed uppercase tracking-widest">
        {ingesting ? "⚡ Processing Vectors..." : "Upload manuals or code repos to index."}
      </p>

      {!ingesting ? (
        <div className="relative group">
          <input 
            type="file" 
            multiple 
            onChange={(e) => setFiles(Array.from(e.target.files || []))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="border-2 border-dashed border-slate-100 rounded-[28px] p-12 flex flex-col items-center justify-center gap-4 group-hover:border-blue-200 transition-all bg-slate-50/30">
            <div className="w-16 h-16 bg-blue-50 rounded-[24px] flex items-center justify-center text-3xl group-hover:scale-110 transition-all">☁️</div>
            <div className="text-center">
              <p className="text-sm font-black text-slate-700 tracking-tight">Drop files or click to upload</p>
              <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] mt-1">AUTO-INGEST ENABLED</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-pulse">
           <div className="h-32 bg-slate-50 rounded-[28px] flex flex-col items-center justify-center gap-4 border border-blue-100">
              <div className="text-2xl animate-bounce">📦</div>
              <div className="text-center">
                 <p className="text-xs font-black text-blue-600 uppercase tracking-widest">Streaming to Qdrant</p>
                 <p className="text-[10px] font-bold text-slate-400 mt-1">{progress}% Synced</p>
              </div>
           </div>
           <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-blue-600 h-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
           </div>
        </div>
      )}

      {files.length > 0 && !ingesting && (
         <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 text-[10px] font-bold text-blue-600 uppercase tracking-widest text-center">
            {files.length} file(s) queued...
         </div>
      )}
    </div>
  )
}

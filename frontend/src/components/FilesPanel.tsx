import { useState, useEffect } from 'react'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000/api'

export default function FilesPanel() {
  const [files, setFiles] = useState<string[]>([])
  const [selectedFiles, setSelectedFiles] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)

  const formatBytes = (bytes: number | undefined | null) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const fetchFiles = async () => {
    setLoading(true)
    try {
      const res = await axios.get(`${API_BASE_URL}/manage/files`)
      setFiles(res.data.files || [])
    } catch (err) {
      console.error('Failed to fetch files', err)
    } finally {
      setLoading(false)
    }
  }

  const toggleFile = (file: string) => {
    setSelectedFiles(prev => 
      prev.includes(file) ? prev.filter(f => f !== file) : [...prev, file]
    )
  }

  const deleteSelected = async () => {
    if (selectedFiles.length === 0) return
    if (!confirm(`Are you sure you want to delete ${selectedFiles.length} file(s)?`)) return

    setDeleting(true)
    try {
      for (const file of selectedFiles) {
        await axios.delete(`${API_BASE_URL}/manage/files?filename=${encodeURIComponent(file)}`)
      }
      setSelectedFiles([])
      // Small delay to allow Qdrant to commit deletions
      setTimeout(fetchFiles, 1000)
    } catch (err) {
      alert('Error deleting files')
    } finally {
      setDeleting(false)
    }
  }

  useEffect(() => {
    fetchFiles()
  }, [])

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Knowledge Base</h2>
          <p className="text-slate-500 text-sm">Manage your indexed source files and documentation.</p>
        </div>
        <div className="flex gap-4">
          {selectedFiles.length > 0 && (
            <button 
              onClick={deleteSelected}
              disabled={deleting}
              className="px-4 py-2 bg-red-50 text-red-600 rounded-lg font-bold hover:bg-red-100 disabled:opacity-50 transition-all border border-red-200"
            >
              {deleting ? 'Deleting...' : `Delete Selected (${selectedFiles.length})`}
            </button>
          )}
          <button 
            onClick={fetchFiles}
            className="px-4 py-2 text-slate-500 hover:bg-slate-50 rounded-lg font-bold transition-all border border-slate-200"
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-20 bg-slate-50 rounded-xl animate-pulse"></div>)}
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
          <div className="text-4xl mb-4">📭</div>
          <p className="text-slate-400 font-medium">No files indexed yet. Upload files in the Dashboard.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {files.map((file, i) => (
            <div 
              key={i} 
              onClick={() => toggleFile(file)}
              className={`group relative flex items-center p-5 rounded-2xl border transition-all cursor-pointer ${
                selectedFiles.includes(file) 
                ? 'bg-blue-50 border-blue-400 shadow-sm' 
                : 'bg-white border-slate-100 hover:border-slate-300'
              }`}
            >
              <div className={`w-6 h-6 rounded-full border-2 mr-4 flex items-center justify-center transition-all ${
                selectedFiles.includes(file) ? 'bg-blue-600 border-blue-600' : 'bg-white border-slate-200'
              }`}>
                {selectedFiles.includes(file) && <span className="text-white text-[10px]">✓</span>}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-bold truncate ${selectedFiles.includes(file) ? 'text-blue-900' : 'text-slate-700'}`}>
                  {file}
                </p>
                <p className="text-[10px] text-slate-400 font-mono uppercase mt-0.5 tracking-wider">Source Document</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

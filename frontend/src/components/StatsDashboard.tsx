export default function StatsDashboard({ stats }: { stats: { doc_count: number, vector_count: number, storage_bytes: number } }) {
  const formatBytes = (bytes: number | undefined | null) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const docCount = stats.doc_count || 0;
  const vectorCount = stats.vector_count || 0;

  return (
    <div className="flex gap-6">
      <div className="text-right">
        <div className="text-2xl font-black text-slate-900">{docCount.toLocaleString()}</div>
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Docs</div>
      </div>
      <div className="w-px bg-slate-200"></div>
      <div className="text-right">
        <div className="text-2xl font-black text-slate-900">{vectorCount.toLocaleString()}</div>
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Vectors</div>
      </div>
      <div className="w-px bg-slate-200"></div>
      <div className="text-right">
        <div className="text-2xl font-black text-slate-900">{formatBytes(stats.storage_bytes)}</div>
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Storage</div>
      </div>
    </div>
  )
}

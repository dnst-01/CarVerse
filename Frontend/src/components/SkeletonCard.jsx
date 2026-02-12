const SkeletonCard = () => (
  <div className="card animate-pulse overflow-hidden">
    <div className="h-40 bg-white/5" />
    <div className="p-4 space-y-3">
      <div className="h-5 bg-white/5 rounded w-3/4" />
      <div className="h-4 bg-white/5 rounded w-1/2" />
      <div className="flex gap-3">
        <div className="h-4 bg-white/5 rounded w-16" />
        <div className="h-4 bg-white/5 rounded w-20" />
      </div>
      <div className="h-10 bg-white/5 rounded" />
    </div>
  </div>
)

export default SkeletonCard










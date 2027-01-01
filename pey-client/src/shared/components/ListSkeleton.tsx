export function ListSkeleton() {
  return (
    <div role="status" aria-label="Yükleniyor" className="animate-pulse space-y-3">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="h-20 rounded-xl border border-line bg-panel" />
      ))}
    </div>
  )
}

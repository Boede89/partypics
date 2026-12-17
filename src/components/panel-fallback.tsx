export function PanelFallback({ label = "Wird geladen …" }: { label?: string }) {
  return (
    <div className="animate-pulse rounded-[2rem] border border-line bg-paper/80 px-6 py-16 text-center text-muted">
      {label}
    </div>
  )
}

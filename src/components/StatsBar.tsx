interface StatsBarProps {
  total: number
  casks: number
  outdated: number
}

export function StatsBar({ total, casks, outdated }: StatsBarProps) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {[
        { label: "Installed", value: total },
        { label: "Casks", value: casks },
        { label: "Outdated", value: outdated, warn: outdated > 0 },
      ].map((s) => (
        <div key={s.label} className="bg-muted/50 rounded-lg px-4 py-3">
          <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
          <p className={`text-2xl font-medium ${s.warn ? "text-amber-600 dark:text-amber-400" : ""}`}>
            {s.value}
          </p>
        </div>
      ))}
    </div>
  )
}

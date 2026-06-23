import { Package, RefreshCw, Search, Monitor } from "lucide-react"
import { cn } from "@/lib/utils"
import type { NavSection } from "@/types"

interface SidebarProps {
  active: NavSection
  onChange: (s: NavSection) => void
  outdatedCount: number
}

const items: { id: NavSection; label: string; icon: React.ReactNode }[] = [
  { id: "installed", label: "Installed", icon: <Package className="h-4 w-4" /> },
  { id: "outdated", label: "Updates", icon: <RefreshCw className="h-4 w-4" /> },
  { id: "search", label: "Search", icon: <Search className="h-4 w-4" /> },
]

export function Sidebar({ active, onChange, outdatedCount }: SidebarProps) {
  return (
    <aside className="w-48 shrink-0 flex flex-col gap-1 py-4">
      <div className="flex items-center gap-2 px-3 mb-4">
        <Monitor className="h-5 w-5 text-muted-foreground" />
        <span className="font-semibold text-sm">Homebrew</span>
      </div>
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onChange(item.id)}
          className={cn(
            "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-left transition-colors",
            active === item.id
              ? "bg-secondary text-foreground font-medium"
              : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
          )}
        >
          {item.icon}
          {item.label}
          {item.id === "outdated" && outdatedCount > 0 && (
            <span className="ml-auto text-xs bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 px-1.5 py-0.5 rounded-full">
              {outdatedCount}
            </span>
          )}
        </button>
      ))}
    </aside>
  )
}

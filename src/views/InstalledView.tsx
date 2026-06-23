import { useState } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { PackageTable } from "@/components/PackageTable"
import type { Package } from "@/types"

interface InstalledViewProps {
  packages: Package[]
  onUpgrade: (pkg: Package) => void
  onUninstall: (pkg: Package) => void
}

export function InstalledView({ packages, onUpgrade, onUninstall }: InstalledViewProps) {
  const [filter, setFilter] = useState("")

  const filtered = packages.filter(
    (p) =>
      p.name.toLowerCase().includes(filter.toLowerCase()) ||
      p.description.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Filter packages…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="pl-9"
        />
      </div>
      <PackageTable
        packages={filtered}
        onUpgrade={onUpgrade}
        onUninstall={onUninstall}
      />
    </div>
  )
}

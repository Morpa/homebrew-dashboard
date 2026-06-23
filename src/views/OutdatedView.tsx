import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PackageTable } from "@/components/PackageTable"
import type { Package } from "@/types"

interface OutdatedViewProps {
  packages: Package[]
  onUpgrade: (pkg: Package) => void
  onUpgradeAll: () => void
  onUninstall: (pkg: Package) => void
}

export function OutdatedView({ packages, onUpgrade, onUpgradeAll, onUninstall }: OutdatedViewProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {packages.length} package{packages.length !== 1 ? "s" : ""} with updates available
        </p>
        {packages.length > 0 && (
          <Button size="sm" onClick={onUpgradeAll}>
            <RefreshCw className="h-3.5 w-3.5 mr-2" />
            Update all
          </Button>
        )}
      </div>
      <PackageTable
        packages={packages}
        showLatest
        onUpgrade={onUpgrade}
        onUninstall={onUninstall}
      />
    </div>
  )
}

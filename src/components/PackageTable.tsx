import { RefreshCw, Trash2, ArrowUpCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { Package } from "@/types"

interface PackageTableProps {
  packages: Package[]
  showLatest?: boolean
  onUpgrade?: (pkg: Package) => void
  onUninstall?: (pkg: Package) => void
  onInstall?: (pkg: Package) => void
  isSearchResult?: boolean
}

export function PackageTable({
  packages,
  showLatest = false,
  onUpgrade,
  onUninstall,
  onInstall,
  isSearchResult = false,
}: PackageTableProps) {
  if (packages.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground text-sm">
        No packages found.
      </div>
    )
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/30">
            <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">Package</th>
            <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">Type</th>
            <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
              {showLatest ? "Installed" : "Version"}
            </th>
            {showLatest && (
              <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">Latest</th>
            )}
            {!isSearchResult && (
              <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">Status</th>
            )}
            <th className="text-right px-4 py-2.5 font-medium text-muted-foreground text-xs">Actions</th>
          </tr>
        </thead>
        <tbody>
          {packages.map((pkg) => (
            <tr key={pkg.name} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
              <td className="px-4 py-3">
                <div className="font-medium">{pkg.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{pkg.description}</div>
              </td>
              <td className="px-4 py-3">
                <Badge variant={pkg.type === "formula" ? "formula" : "cask"}>
                  {pkg.type}
                </Badge>
              </td>
              <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                {pkg.version}
              </td>
              {showLatest && (
                <td className="px-4 py-3 font-mono text-xs text-green-600 dark:text-green-400">
                  {pkg.latestVersion}
                </td>
              )}
              {!isSearchResult && (
                <td className="px-4 py-3">
                  {pkg.outdated ? (
                    <Badge variant="outdated">outdated</Badge>
                  ) : (
                    <Badge variant="uptodate">up to date</Badge>
                  )}
                </td>
              )}
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1.5">
                  {isSearchResult ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onInstall?.(pkg)}
                    >
                      <ArrowUpCircle className="h-3.5 w-3.5 mr-1" />
                      Install
                    </Button>
                  ) : (
                    <>
                      {pkg.outdated && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => onUpgrade?.(pkg)}
                          title="Update"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => onUninstall?.(pkg)}
                        title="Uninstall"
                        className="hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

import { useState, useEffect, useCallback } from "react"
import { Sidebar } from "@/components/Sidebar"
import { StatsBar } from "@/components/StatsBar"
import { OutputDrawer } from "@/components/OutputDrawer"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import { InstalledView } from "@/views/InstalledView"
import { OutdatedView } from "@/views/OutdatedView"
import { SearchView } from "@/views/SearchView"
import {
  listInstalled, listOutdated, searchPackages,
  upgradePackage, upgradeAll, uninstallPackage, installPackage,
} from "@/lib/brew"
import type { Package, NavSection, CommandOutput } from "@/types"

export default function App() {
  const [section, setSection] = useState<NavSection>("installed")
  const [installed, setInstalled] = useState<Package[]>([])
  const [outdated, setOutdated] = useState<Package[]>([])
  const [loading, setLoading] = useState(true)

  const [output, setOutput] = useState<CommandOutput>({ lines: [], status: "idle" })
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerTitle, setDrawerTitle] = useState("")

  const [confirmPkg, setConfirmPkg] = useState<Package | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [inst, out] = await Promise.all([listInstalled(), listOutdated()])
      setInstalled(inst)
      setOutdated(out)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  function startOutput(title: string) {
    setDrawerTitle(title)
    setOutput({ lines: [], status: "running" })
    setDrawerOpen(true)
  }

  function appendLine(line: string) {
    setOutput((prev) => ({ ...prev, lines: [...prev.lines, line] }))
  }

  function finishOutput(success: boolean) {
    setOutput((prev) => ({ ...prev, status: success ? "success" : "error" }))
    if (success) refresh()
  }

  function handleUpgrade(pkg: Package) {
    startOutput(`Upgrading ${pkg.name}…`)
    upgradePackage(pkg.name, appendLine, finishOutput)
  }

  function handleUpgradeAll() {
    startOutput("Updating all packages…")
    upgradeAll(appendLine, finishOutput)
  }

  function handleUninstall(pkg: Package) {
    setConfirmPkg(pkg)
  }

  async function confirmUninstall() {
    if (!confirmPkg) return
    const name = confirmPkg.name
    setConfirmPkg(null)
    startOutput(`Uninstalling ${name}…`)
    try {
      await uninstallPackage(name)
      appendLine(`✓ ${name} uninstalled`)
      finishOutput(true)
    } catch (e) {
      appendLine(`Error: ${e}`)
      finishOutput(false)
    }
  }

  function handleInstall(pkg: Package) {
    startOutput(`Installing ${pkg.name}…`)
    installPackage(pkg.name, appendLine, finishOutput)
  }

  const caskCount = installed.filter((p) => p.type === "cask").length

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <div className="border-r">
        <Sidebar
          active={section}
          onChange={setSection}
          outdatedCount={outdated.length}
        />
      </div>

      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="p-6 border-b">
          <h1 className="text-base font-semibold mb-4">
            {section === "installed" && "Installed packages"}
            {section === "outdated" && "Available updates"}
            {section === "search" && "Search packages"}
          </h1>
          {section !== "search" && !loading && (
            <StatsBar
              total={installed.length}
              casks={caskCount}
              outdated={outdated.length}
            />
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
              Loading packages…
            </div>
          ) : (
            <>
              {section === "installed" && (
                <InstalledView
                  packages={installed}
                  onUpgrade={handleUpgrade}
                  onUninstall={handleUninstall}
                />
              )}
              {section === "outdated" && (
                <OutdatedView
                  packages={outdated}
                  onUpgrade={handleUpgrade}
                  onUpgradeAll={handleUpgradeAll}
                  onUninstall={handleUninstall}
                />
              )}
              {section === "search" && (
                <SearchView
                  onInstall={handleInstall}
                  searchFn={searchPackages}
                />
              )}
            </>
          )}
        </div>
      </main>

      <OutputDrawer
        open={drawerOpen}
        title={drawerTitle}
        output={output}
        onClose={() => setDrawerOpen(false)}
      />

      <ConfirmDialog
        open={!!confirmPkg}
        title={`Uninstall ${confirmPkg?.name}?`}
        description={`This will remove ${confirmPkg?.name} from your system. This action cannot be undone.`}
        confirmLabel="Uninstall"
        destructive
        onConfirm={confirmUninstall}
        onCancel={() => setConfirmPkg(null)}
      />
    </div>
  )
}

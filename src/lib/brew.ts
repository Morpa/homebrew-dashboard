import { invoke } from "@tauri-apps/api/core"
import { listen } from "@tauri-apps/api/event"
import type { Package } from "@/types"

export async function listInstalled(): Promise<Package[]> {
  return invoke<Package[]>("list_installed")
}

export async function listOutdated(): Promise<Package[]> {
  return invoke<Package[]>("list_outdated")
}

export async function searchPackages(query: string): Promise<Package[]> {
  return invoke<Package[]>("search_packages", { query })
}

export async function upgradePackage(
  name: string,
  onOutput: (line: string) => void,
  onDone: (success: boolean) => void
) {
  const unlisten = await listen<string>("brew-output", (event) => {
    onOutput(event.payload)
  })

  try {
    await invoke("upgrade_package", { name })
    onDone(true)
  } catch {
    onDone(false)
  } finally {
    unlisten()
  }
}

export async function upgradeAll(
  onOutput: (line: string) => void,
  onDone: (success: boolean) => void
) {
  const unlisten = await listen<string>("brew-output", (event) => {
    onOutput(event.payload)
  })

  try {
    await invoke("upgrade_all")
    onDone(true)
  } catch {
    onDone(false)
  } finally {
    unlisten()
  }
}

export async function uninstallPackage(name: string): Promise<void> {
  return invoke("uninstall_package", { name })
}

export async function installPackage(
  name: string,
  onOutput: (line: string) => void,
  onDone: (success: boolean) => void
) {
  const unlisten = await listen<string>("brew-output", (event) => {
    onOutput(event.payload)
  })

  try {
    await invoke("install_package", { name })
    onDone(true)
  } catch {
    onDone(false)
  } finally {
    unlisten()
  }
}

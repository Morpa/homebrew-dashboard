export type PackageType = "formula" | "cask"

export interface Package {
  name: string
  version: string
  latestVersion: string
  type: PackageType
  description: string
  outdated: boolean
}

export type NavSection = "installed" | "outdated" | "search"

export interface CommandOutput {
  lines: string[]
  status: "idle" | "running" | "success" | "error"
}

# Homebrew Dashboard

A desktop GUI for managing Homebrew packages on macOS, built with Tauri, React, and shadcn/ui.

![Homebrew Dashboard](https://img.shields.io/badge/platform-macOS-lightgrey) ![Tauri](https://img.shields.io/badge/Tauri-2-blue) ![React](https://img.shields.io/badge/React-18-61dafb) ![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8)

## Features

- **Installed packages** — browse all installed formulae and casks with inline filter
- **Updates** — see outdated packages at a glance, update individually or all at once
- **Search** — find and install new packages from the Homebrew registry
- **Real-time output** — live stream of `brew` command output while updates/installs run
- **Uninstall** — remove packages with a confirmation dialog

## Stack

| Layer    | Tech                       |
| -------- | -------------------------- |
| Shell    | Tauri 2                    |
| Frontend | React 18 + TypeScript      |
| Styling  | Tailwind CSS 4 + shadcn/ui |
| Backend  | Rust (async via Tokio)     |
| Build    | Vite + @tailwindcss/vite   |

## Prerequisites

- macOS (Apple Silicon or Intel)
- [Homebrew](https://brew.sh) installed
- [Rust](https://rustup.rs) toolchain
- Node.js 18+

## Getting Started

```bash
# Install dependencies
pnpm install

# Run in development
pnpm run tauri dev

# Build for production
pnpm run tauri build
```

## Project Structure

```
homebrew-dashboard/
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn/ui primitives (Button, Badge, Dialog, …)
│   │   ├── ConfirmDialog.tsx
│   │   ├── OutputDrawer.tsx # Live brew output stream
│   │   ├── PackageTable.tsx
│   │   ├── Sidebar.tsx
│   │   └── StatsBar.tsx
│   ├── views/
│   │   ├── InstalledView.tsx
│   │   ├── OutdatedView.tsx
│   │   └── SearchView.tsx
│   ├── lib/
│   │   ├── brew.ts          # Tauri command bindings
│   │   └── utils.ts
│   ├── types/index.ts
│   └── App.tsx
└── src-tauri/
    └── src/
        ├── commands.rs      # Rust: brew invocation + streaming
        └── lib.rs           # Tauri builder + command registration
```

## Tauri Commands

| Command             | Description                                      |
| ------------------- | ------------------------------------------------ |
| `list_installed`    | Parses `brew info --json=v2 --installed`         |
| `list_outdated`     | Filters installed packages where `outdated=true` |
| `search_packages`   | Runs `brew search` + fetches info for results    |
| `upgrade_package`   | Streams `brew upgrade <name>` output             |
| `upgrade_all`       | Streams `brew upgrade` output                    |
| `uninstall_package` | Runs `brew uninstall <name>`                     |
| `install_package`   | Streams `brew install <name>` output             |

The Rust backend automatically detects the Homebrew prefix — `/opt/homebrew` on Apple Silicon and `/usr/local` on Intel.

## Notes

- Brew commands that stream output (install, upgrade) emit `brew-output` Tauri events consumed by the `OutputDrawer` component
- Dark mode is enabled by default via `document.documentElement.classList.add("dark")` in `main.tsx`
- shadcn/ui CSS variables are bridged to Tailwind v4 via `@theme inline` in `index.css`

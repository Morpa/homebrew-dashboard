import { useState } from "react"
import { Search, Loader2, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { PackageTable } from "@/components/PackageTable"
import type { Package } from "@/types"

interface SearchViewProps {
  onInstall: (pkg: Package) => void
  searchFn: (q: string) => Promise<Package[]>
}

export function SearchView({ onInstall, searchFn }: SearchViewProps) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<Package[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  async function handleSearch() {
    if (!query.trim()) return
    setLoading(true)
    setSearched(true)
    setResults([])
    try {
      const res = await searchFn(query)
      setResults(res)
    } finally {
      setLoading(false)
    }
  }

  function handleClear() {
    setQuery("")
    setResults([])
    setSearched(false)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search formulae and casks…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="pl-9 pr-9"
          />
          {query && (
            <button
              onClick={handleClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Button onClick={handleSearch} disabled={loading || !query.trim()}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
        </Button>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12 text-sm text-muted-foreground gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          Searching…
        </div>
      )}

      {!loading && searched && (
        <PackageTable
          packages={results}
          onInstall={onInstall}
          isSearchResult
        />
      )}
    </div>
  )
}

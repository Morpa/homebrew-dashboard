import { useEffect, useRef } from "react"
import { CheckCircle2, XCircle, Loader2, X } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { CommandOutput } from "@/types"

interface OutputDrawerProps {
  open: boolean
  title: string
  output: CommandOutput
  onClose: () => void
}

export function OutputDrawer({ open, title, output, onClose }: OutputDrawerProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [output.lines])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={output.status !== "running" ? onClose : undefined} />
      <div className="relative z-50 w-full max-w-2xl bg-background border rounded-xl shadow-2xl flex flex-col max-h-[60vh]">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <div className="flex items-center gap-2.5">
            {output.status === "running" && <Loader2 className="h-4 w-4 animate-spin text-blue-500" />}
            {output.status === "success" && <CheckCircle2 className="h-4 w-4 text-green-500" />}
            {output.status === "error" && <XCircle className="h-4 w-4 text-destructive" />}
            <span className="font-medium text-sm">{title}</span>
          </div>
          {output.status !== "running" && (
            <Button size="icon" variant="ghost" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        <ScrollArea className="flex-1 p-4">
          <div className="font-mono text-xs space-y-0.5">
            {output.lines.map((line, i) => (
              <div
                key={i}
                className={cn(
                  "leading-5",
                  line.startsWith("Error") || line.startsWith("error")
                    ? "text-destructive"
                    : "text-muted-foreground"
                )}
              >
                {line}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}

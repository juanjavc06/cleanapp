import { cn } from "@/lib/utils"
import { Loader2 } from "lucide-react"

interface SpinProps {
  spinning: boolean
  children?: React.ReactNode
  fullscreen?: boolean
  className?: string
}

export function Spin({ spinning, children, fullscreen = false, className }: SpinProps) {
  return (
    <div className={cn("relative", className)}>
      {spinning && (
        <div
          className={cn(
            "absolute inset-0 z-10 flex items-center justify-center bg-background/60 backdrop-blur-sm",
            fullscreen && "fixed w-screen h-screen top-0 left-0"
          )}
        >
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}
      <div className={cn(spinning && "opacity-40 pointer-events-none")}>
        {children}
      </div>
    </div>
  )
}

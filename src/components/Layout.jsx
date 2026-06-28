import { Link } from "react-router-dom"
import { Shield } from "lucide-react"
import { STACK_AGENCY } from "@/components/StackDiagram"

export function Layout({ children }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2.5 font-semibold">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/25">
              <Shield className="h-4 w-4 text-primary" />
            </div>
            <div className="leading-tight">
              <span className="block">SignalFlow</span>
              <span className="block text-[10px] font-normal text-muted-foreground">
                {STACK_AGENCY} · AI Growth Engineer
              </span>
            </div>
          </Link>
          <div className="hidden items-center gap-3 text-[11px] text-muted-foreground sm:flex">
            <TechPill>Convex Workflow</TechPill>
            <TechPill>Orange Slice</TechPill>
            <TechPill>OpenAI</TechPill>
            <TechPill>HubSpot · Attio · Slack</TechPill>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 md:py-8">{children}</main>
    </div>
  )
}

function TechPill({ children }) {
  return (
    <span className="rounded-full border border-border/60 bg-muted/30 px-2 py-0.5">
      {children}
    </span>
  )
}

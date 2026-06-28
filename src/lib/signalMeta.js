import {
  Building2,
  Cloud,
  Container,
  Globe,
  KeyRound,
  MessageSquare,
  Scale,
  Shield,
  Sparkles,
  TrendingUp,
} from "lucide-react"

export const SIGNAL_META = {
  multi_cloud: {
    icon: Cloud,
    border: "border-sky-500/25",
    gradient: "from-sky-500/15 to-transparent",
    iconColor: "text-sky-400",
  },
  kubernetes: {
    icon: Container,
    border: "border-violet-500/25",
    gradient: "from-violet-500/15 to-transparent",
    iconColor: "text-violet-400",
  },
  identity: {
    icon: KeyRound,
    border: "border-amber-500/25",
    gradient: "from-amber-500/15 to-transparent",
    iconColor: "text-amber-400",
  },
  assets: {
    icon: TrendingUp,
    border: "border-emerald-500/25",
    gradient: "from-emerald-500/15 to-transparent",
    iconColor: "text-emerald-400",
  },
  buying_intent: {
    icon: MessageSquare,
    border: "border-orange-500/25",
    gradient: "from-orange-500/15 to-transparent",
    iconColor: "text-orange-400",
  },
  business_growth: {
    icon: Building2,
    border: "border-blue-500/25",
    gradient: "from-blue-500/15 to-transparent",
    iconColor: "text-blue-400",
  },
  compliance: {
    icon: Shield,
    border: "border-teal-500/25",
    gradient: "from-teal-500/15 to-transparent",
    iconColor: "text-teal-400",
  },
  governance: {
    icon: Scale,
    border: "border-indigo-500/25",
    gradient: "from-indigo-500/15 to-transparent",
    iconColor: "text-indigo-400",
  },
  global: {
    icon: Globe,
    border: "border-cyan-500/25",
    gradient: "from-cyan-500/15 to-transparent",
    iconColor: "text-cyan-400",
  },
}

const DEFAULT_META = {
  icon: Sparkles,
  border: "border-primary/25",
  gradient: "from-primary/15 to-transparent",
  iconColor: "text-primary",
}

export function getSignalMeta(id) {
  return SIGNAL_META[id] ?? DEFAULT_META
}

export function scoreTone(score) {
  if (score >= 85)
    return { label: "Hot", className: "text-emerald-400", ring: "ring-emerald-500/30" }
  if (score >= 70)
    return { label: "Warm", className: "text-amber-400", ring: "ring-amber-500/30" }
  return { label: "Monitor", className: "text-muted-foreground", ring: "ring-border" }
}

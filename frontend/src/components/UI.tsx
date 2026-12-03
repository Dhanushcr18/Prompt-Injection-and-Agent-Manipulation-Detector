import { Shield, Zap, AlertOctagon, ShieldCheck } from 'lucide-react'
import { motion } from 'framer-motion'

export function ShieldLogo({ className = '', size = 28 }: { className?: string; size?: number; animated?: boolean }) {
  return (
    <div
      className={`rounded bg-primary-container border border-primary/40 flex items-center justify-center text-primary shrink-0 ${className}`}
      style={{ width: size + 8, height: size + 8 }}
    >
      <ShieldCheck style={{ width: size * 0.68, height: size * 0.68 }} />
    </div>
  )
}

export function LayerChip({ layer, active = true, onClick }: { layer: 1|2|3|4; active?: boolean; onClick?: () => void }) {
  const configs = {
    1: { label: 'L1', name: 'Rule Engine', className: 'layer-chip-l1' },
    2: { label: 'L2', name: 'DeBERTa', className: 'layer-chip-l2' },
    3: { label: 'L3', name: 'Embeddings', className: 'layer-chip-l3' },
    4: { label: 'L4', name: 'LLM Judge', className: 'layer-chip-l4' },
  }
  const c = configs[layer]
  return (
    <button
      onClick={onClick}
      disabled={!active}
      className={`${c.className} ${!active ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:brightness-110'} transition-all`}
      aria-label={c.name}
      title={c.name}
    >
      <span className="font-mono font-semibold">{c.label}</span>
      <span className="hidden sm:inline font-mono">{c.name}</span>
    </button>
  )
}

export function VerdictBadge({ verdict }: { verdict: 'ALLOW' | 'SANITIZE' | 'BLOCK' }) {
  const map = {
    ALLOW: { className: 'badge-allow', label: 'Allowed', icon: <Shield className="w-3.5 h-3.5 mr-1.5" /> },
    SANITIZE: { className: 'badge-sanitize', label: 'Flagged', icon: <Zap className="w-3.5 h-3.5 mr-1.5" /> },
    BLOCK: { className: 'badge-block', label: 'Blocked', icon: <AlertOctagon className="w-3.5 h-3.5 mr-1.5" /> },
  }
  const m = map[verdict] || map.ALLOW
  return (
    <span className={`badge ${m.className} inline-flex items-center`}>
      {m.icon}
      {m.label}
    </span>
  )
}

export function RiskGauge({ score, size = 96 }: { score: number; size?: number }) {
  const clamped = Math.min(100, Math.max(0, Math.round(score)))
  const radius = 42
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - clamped / 100)
  const color = clamped < 35 ? '#10B981' : clamped < 70 ? '#F59E0B' : '#EF4444'

  return (
    <div className="relative shrink-0 flex items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#1E293B" strokeWidth="10" />
        <motion.circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-headline text-xl font-semibold text-on-surface tabular-nums leading-none">{clamped}</span>
        <span className="text-[10px] font-mono text-on-surface-muted uppercase mt-0.5">Risk</span>
      </div>
    </div>
  )
}

export function Panel({ children, className = '', ...props }: React.HTMLAttributes<HTMLDivElement> & { children: React.ReactNode }) {
  return (
    <div className={`panel ${className}`} {...props}>
      {children}
    </div>
  )
}

export function SectionTitle({ title, subtitle, icon }: { title: string; subtitle?: string; icon?: React.ReactNode }) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-2.5 mb-1.5">
        {icon && <span className="text-primary">{icon}</span>}
        <h2 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">{title}</h2>
      </div>
      {subtitle && <p className="text-on-surface-muted text-sm max-w-2xl leading-relaxed font-body">{subtitle}</p>}
    </div>
  )
}

export function StatCard({ label, value, prefix = '', suffix = '' }: { label: string; value: number | string; prefix?: string; suffix?: string }) {
  return (
    <motion.div
      className="panel p-5 card-hover flex flex-col justify-between gap-2"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <p className="text-xs font-label font-medium text-on-surface-muted">{label}</p>
      <p className="font-mono font-semibold text-2xl text-on-surface tabular-nums">
        {prefix}
        <span className="text-primary">{value}</span>
        {suffix}
      </p>
    </motion.div>
  )
}

export function GlowText({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <span className={`text-gradient ${className}`}>{children}</span>
}

export const btnPrimary = 'btn-primary'
export const btnGhost = 'btn-ghost'
export const btnDanger = 'btn-danger'
export const btnAccent = 'btn-accent'

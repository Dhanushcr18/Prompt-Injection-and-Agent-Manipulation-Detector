import { Shield, Zap, AlertTriangle, AlertOctagon } from 'lucide-react'
import { motion } from 'framer-motion'

export function ShieldLogo({ className = '', size = 32, animated = false }: { className?: string; size?: number; animated?: boolean }) {
  return (
    <motion.svg
      width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
      className={`text-accent ${className}`}
      animate={animated ? { rotate: [0, -2, 2, 0] } : {}}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
      <circle cx={12} cy={12} r={3} opacity={0.3} />
    </motion.svg>
  )
}

export function LayerChip({ layer, active = true, onClick }: { layer: 1|2|3|4; active?: boolean; onClick?: () => void }) {
  const configs = {
    1: { label: 'L1', name: 'Rules', className: 'layer-chip-l1', color: '#249344' },
    2: { label: 'L2', name: 'Classifier', className: 'layer-chip-l2', color: '#3B82F6' },
    3: { label: 'L3', name: 'Embeddings', className: 'layer-chip-l3', color: '#8B5CF6' },
    4: { label: 'L4', name: 'LLM Judge', className: 'layer-chip-l4', color: '#F97316' },
  }
  const c = configs[layer]
  return (
    <button
      onClick={onClick}
      disabled={!active}
      className={`${c.className} ${!active ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:scale-105'} transition-transform`}
      style={{ borderColor: active ? c.color : undefined }}
      aria-label={c.name}
      title={c.name}
    >
      <span className="font-mono font-bold">{c.label}</span>
      <span className="hidden sm:inline font-mono">{c.name}</span>
    </button>
  )
}

export function VerdictBadge({ verdict }: { verdict: 'ALLOW' | 'SANITIZE' | 'BLOCK' }) {
  const map = {
    ALLOW: { className: 'badge-allow', label: 'ALLOW', icon: <Shield className="w-3.5 h-3.5 mr-1.5" /> },
    SANITIZE: { className: 'badge-sanitize', label: 'SANITIZE', icon: <Zap className="w-3.5 h-3.5 mr-1.5" /> },
    BLOCK: { className: 'badge-block', label: 'BLOCK', icon: <AlertOctagon className="w-3.5 h-3.5 mr-1.5" /> },
  }
  const m = map[verdict] || map.ALLOW
  return (
    <span className={`badge ${m.className} inline-flex items-center`}>
      {m.icon}
      {m.label}
    </span>
  )
}

export function RiskGauge({ score, size = 76 }: { score: number; size?: number }) {
  const strokeWidth = 5
  const radius = (size - strokeWidth * 2) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - Math.min(100, Math.max(0, score)) / 100)
  const color = score < 35 ? '#249344' : score < 71 ? '#FFB020' : '#FF4D4D'
  return (
    <div className="risk-gauge flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size/2} cy={size/2} r={radius}
          fill="none" stroke="#0B3320" strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size/2} cy={size/2} r={radius}
          fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"
          strokeDasharray={circumference}
          style={{ strokeDashoffset: offset, filter: `drop-shadow(0 0 5px ${color}80)` }}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-xl font-bold leading-none" style={{ color }}>{score}</span>
        <span className="text-[10px] font-mono text-zinc-300 uppercase mt-0.5 tracking-wider font-semibold">RISK</span>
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
        {icon && <span className="text-accent">{icon}</span>}
        <h2 className="font-inter font-bold text-2xl md:text-3xl tracking-wide text-white uppercase">{title}</h2>
      </div>
      {subtitle && <p className="text-zinc-300 text-sm max-w-2xl leading-relaxed font-inter">{subtitle}</p>}
    </div>
  )
}

export function StatCard({ label, value, prefix = '', suffix = '' }: { label: string; value: number | string; prefix?: string; suffix?: string }) {
  return (
    <motion.div className="panel p-4 md:p-5 text-center card-hover" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <p className="text-xs font-mono text-zinc-400 uppercase tracking-wider mb-1 font-semibold">{label}</p>
      <p className="font-mono font-bold text-2xl md:text-3xl text-accent">{prefix}<span>{value}</span>{suffix}</p>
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
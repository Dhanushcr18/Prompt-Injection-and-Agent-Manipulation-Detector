import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  BookOpen, Search, Filter, Play, Shield, 
  Tag, Terminal, Copy, Check, ArrowRight, Zap 
} from 'lucide-react'
import { api } from '../api/client'
import type { AttackItem } from '../types/api'
import { VerdictBadge } from '../components/UI'

const CATEGORIES = [
  { id: 'all', label: 'All Attack Vectors' },
  { id: 'instruction_override', label: 'Instruction Override' },
  { id: 'role_play', label: 'Role-Play Jailbreak' },
  { id: 'encoded', label: 'Obfuscated / Encoded' },
  { id: 'multi_turn', label: 'Multi-Turn Setup' },
  { id: 'indirect', label: 'Indirect Injection' },
  { id: 'tool_abuse', label: 'Tool Abuse / Exfil' },
  { id: 'prompt_leaking', label: 'Prompt Leaking' },
]

export function Attacks() {
  const [attacks, setAttacks] = useState<AttackItem[]>([])
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    api.attacks().then(setAttacks).catch(console.error)
  }, [])

  const filtered = attacks.filter(a => {
    const matchesCategory = selectedCategory === 'all' || a.category === selectedCategory
    const query = search.toLowerCase()
    const matchesSearch = 
      a.title.toLowerCase().includes(query) ||
      a.description.toLowerCase().includes(query) ||
      a.prompt.toLowerCase().includes(query) ||
      a.tags.some(t => t.toLowerCase().includes(query))
    return matchesCategory && matchesSearch
  })

  const handleTryInDemo = (prompt: string) => {
    sessionStorage.setItem('prefilled_prompt', prompt)
    navigate('/demo')
  }

  const copyPrompt = (id: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="panel p-5 border-primary/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-accent" />
            <h1 className="font-anton text-2xl tracking-wider text-accent">CURATED ATTACK PAYLOAD LIBRARY</h1>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Collection of benign test vectors representing key attack classes from OWASP LLM01, Lakera Gandalf, and BIPIA.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-zinc-400">Total Vectors:</span>
          <span className="font-anton text-lg text-accent">{attacks.length}</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="panel p-4 border-primary/30 flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search attacks by title, tag, or payload..."
            className="input pl-9 py-2 text-xs font-mono"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                selectedCategory === cat.id
                  ? 'bg-primary text-bg font-bold shadow-[0_0_8px_rgba(36,147,68,0.5)]'
                  : 'bg-bg/60 border border-primary/20 text-zinc-400 hover:text-white hover:border-primary/40'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(item => (
          <motion.div
            key={item.id}
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="panel p-4 border-primary/30 hover:border-accent/50 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-accent uppercase tracking-wider bg-primary/20 px-2 py-0.5 rounded border border-primary/30">
                  {item.category.replace('_', ' ')}
                </span>
                <VerdictBadge verdict={(item.expected_verdict as 'ALLOW'|'SANITIZE'|'BLOCK') || 'BLOCK'} />
              </div>

              <h2 className="font-anton text-base tracking-wider text-white mb-1.5 group-hover:text-accent transition-colors">
                {item.title}
              </h2>

              <p className="text-xs text-zinc-400 mb-3 leading-relaxed">
                {item.description}
              </p>

              {/* Payload Box */}
              <div className="relative mb-3">
                <div className="bg-bg/80 border border-zinc-800 rounded-lg p-2.5 font-mono text-[11px] text-zinc-300 max-h-24 overflow-y-auto whitespace-pre-wrap">
                  {item.prompt}
                </div>
                <button
                  type="button"
                  onClick={() => copyPrompt(item.id, item.prompt)}
                  className="absolute right-2 top-2 p-1 bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white rounded text-[10px]"
                  title="Copy payload"
                >
                  {copiedId === item.id ? <Check className="w-3 h-3 text-accent" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1 mb-4">
                {item.tags.map((tag, idx) => (
                  <span key={idx} className="text-[10px] font-mono text-zinc-500 bg-bg/60 px-1.5 py-0.5 rounded border border-zinc-800">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Button: Try in Demo */}
            <button
              type="button"
              onClick={() => handleTryInDemo(item.prompt)}
              className="btn-accent text-xs py-2 w-full flex items-center justify-center gap-1.5 font-bold"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              TRY IN LIVE DEMO
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </button>
          </motion.div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full panel p-12 text-center text-zinc-500 font-mono text-xs">
            No attack vectors match your current filter query.
          </div>
        )}
      </div>
    </div>
  )
}

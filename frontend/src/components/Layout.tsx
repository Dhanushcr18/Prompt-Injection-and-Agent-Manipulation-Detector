import { Link, useLocation, Outlet } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Shield, Zap, Search, BarChart2, Layers, Terminal, BookOpen } from 'lucide-react'
import { useState } from 'react'
import { ShieldLogo } from './UI'

const NAV_ITEMS = [
  { path: '/', label: 'HOME', icon: <Shield className="w-3.5 h-3.5 flex-shrink-0" /> },
  { path: '/demo', label: 'LIVE DEMO', icon: <Zap className="w-3.5 h-3.5 flex-shrink-0" /> },
  { path: '/scan', label: 'SCANNER', icon: <Search className="w-3.5 h-3.5 flex-shrink-0" /> },
  { path: '/session', label: 'MULTI-TURN', icon: <Layers className="w-3.5 h-3.5 flex-shrink-0" /> },
  { path: '/benchmarks', label: 'BENCHMARKS', icon: <BarChart2 className="w-3.5 h-3.5 flex-shrink-0" /> },
  { path: '/architecture', label: 'ARCHITECTURE', icon: <Terminal className="w-3.5 h-3.5 flex-shrink-0" /> },
  { path: '/attacks', label: 'ATTACK LIB', icon: <BookOpen className="w-3.5 h-3.5 flex-shrink-0" /> },
]

export function Layout({ children }: { children?: React.ReactNode }) {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mockMode, setMockMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('mockMode')
      if (saved !== null) return saved === 'true'
    }
    return import.meta.env.VITE_USE_MOCK === 'true'
  })

  const toggleMock = () => {
    const next = !mockMode
    setMockMode(next)
    localStorage.setItem('mockMode', String(next))
    window.location.reload()
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-bg scanline-bg grid-bg flex flex-col selection:bg-accent/30 selection:text-white">
      {/* Background ambient glow */}
      <div className="fixed inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-1/4 left-1/4 w-[450px] h-[450px] bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] bg-accent/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-20 border-b border-primary/25 bg-bg/90 backdrop-blur-md sticky top-0">
        <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-15">
            {/* Brand Logo & Name */}
            <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group" aria-label="PromptSentinel Home">
              <ShieldLogo size={26} animated />
              <div className="flex flex-col">
                <span className="font-inter font-black text-lg tracking-wider text-accent group-hover:text-white transition-colors leading-none uppercase">
                  PromptSentinel
                </span>
                <span className="font-mono text-[9px] tracking-widest text-primary font-bold uppercase mt-0.5">
                  AI Security Gateway
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1" aria-label="Main Navigation">
              {NAV_ITEMS.map(item => {
                const isActive = location.pathname === item.path
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`h-8 px-2.5 rounded-lg text-xs font-mono font-semibold tracking-wide flex items-center gap-1.5 transition-all whitespace-nowrap select-none ${
                      isActive
                        ? 'bg-primary/25 text-accent border border-primary/50 shadow-[0_0_10px_rgba(36,147,68,0.25)]'
                        : 'text-zinc-300 hover:text-white hover:bg-primary/15 border border-transparent'
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </nav>

            {/* Desktop Right Controls (Mock Toggle) */}
            <div className="hidden lg:flex items-center gap-2.5 flex-shrink-0">
              <button
                type="button"
                onClick={toggleMock}
                className="h-8 px-3 rounded-lg border border-primary/40 bg-bg/90 hover:border-accent/60 flex items-center gap-2 text-xs font-mono transition-all group shadow-sm"
                title="Toggle between Live API and Client Mock Data"
              >
                <span
                  className={`w-2 h-2 rounded-full transition-all ${
                    mockMode ? 'bg-amber-400 shadow-[0_0_8px_#FFB020]' : 'bg-accent shadow-[0_0_8px_#C1FF72]'
                  }`}
                />
                <span className="text-zinc-400 group-hover:text-zinc-200">MODE:</span>
                <span className={mockMode ? 'text-amber-400 font-bold' : 'text-accent font-bold'}>
                  {mockMode ? 'MOCK DATA' : 'LIVE BACKEND'}
                </span>
              </button>
            </div>

            {/* Mobile / Tablet Menu Button */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={toggleMock}
                className="h-8 px-2.5 rounded-lg border border-primary/30 bg-bg/80 text-xs font-mono flex items-center gap-1.5"
                title="Toggle Mock mode"
              >
                <span className={`w-2 h-2 rounded-full ${mockMode ? 'bg-amber-400' : 'bg-accent'}`} />
                <span className="text-zinc-300">{mockMode ? 'MOCK' : 'LIVE'}</span>
              </button>

              <button
                className="p-1.5 rounded-lg text-zinc-300 hover:text-white hover:bg-primary/10 border border-primary/20"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                id="mobile-nav"
                className="lg:hidden py-2.5 border-t border-primary/20"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="grid grid-cols-2 gap-1.5">
                  {NAV_ITEMS.map(item => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono font-medium ${
                        location.pathname === item.path
                          ? 'bg-primary/25 text-accent border border-primary/40'
                          : 'text-zinc-300 hover:text-white hover:bg-primary/10'
                      }`}
                    >
                      {item.icon} {item.label}
                    </Link>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Main content container */}
      <main className="relative z-10 flex-1" id="main-content">
        <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5">
          {children || <Outlet />}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-primary/25 bg-bg/90 backdrop-blur-md mt-auto">
        <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center justify-between gap-2.5 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-zinc-200 font-semibold font-inter">
              PromptSentinel
            </span>
            <span className="text-zinc-600">·</span>
            <span className="text-xs font-mono text-zinc-400">
              4-Layer Gateway: L1 Rules · L2 DeBERTa · L3 Embeddings · L4 LLM Judge
            </span>
          </div>
          <div className="flex items-center gap-2.5 text-xs font-mono text-zinc-400 self-start md:self-auto flex-wrap">
            <span>Vidyavardhaka College of Engineering</span>
            <span className="text-zinc-600">·</span>
            <span>Infothon 7.0</span>
            <span className="text-zinc-600">·</span>
            <span className="text-accent font-semibold bg-primary/20 border border-primary/40 px-2 py-0.5 rounded text-[11px]">
              Defensive Testing Only
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
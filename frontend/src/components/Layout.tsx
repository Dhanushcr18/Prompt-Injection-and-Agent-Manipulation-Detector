import { Link, useLocation, Outlet } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Menu, X, ShieldCheck, LayoutDashboard, SplitSquareHorizontal,
  Search, Layers, Gauge, Network, BookOpen, PanelLeftClose, PanelLeftOpen, Terminal
} from 'lucide-react'
import { useState } from 'react'
import { ShieldLogo } from './UI'

const CONSOLE_NAV = [
  { path: '/demo', label: 'Live Attack Simulator', icon: <SplitSquareHorizontal className="w-4 h-4 shrink-0" /> },
  { path: '/scan', label: 'Document Scanner', icon: <Search className="w-4 h-4 shrink-0" /> },
  { path: '/session', label: 'Multi-Turn Tracker', icon: <Layers className="w-4 h-4 shrink-0" /> },
  { path: '/benchmarks', label: 'Security Benchmarks', icon: <Gauge className="w-4 h-4 shrink-0" /> },
  { path: '/architecture', label: 'Architecture', icon: <Network className="w-4 h-4 shrink-0" /> },
  { path: '/attacks', label: 'Attack Library', icon: <BookOpen className="w-4 h-4 shrink-0" /> },
]

const PAGE_TITLES: Record<string, string> = {
  '/demo': 'Live Attack Simulator',
  '/scan': 'Indirect Injection Scanner',
  '/session': 'Multi-Turn Session Tracker',
  '/benchmarks': 'Security Benchmarks & Telemetry',
  '/architecture': '4-Layer Architecture Blueprint',
  '/attacks': 'Adversarial Attack Library',
}

export function Layout({ children }: { children?: React.ReactNode }) {
  const location = useLocation()
  const isLanding = location.pathname === '/'
  const [collapsed, setCollapsed] = useState(false)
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

  // Marketing Landing Shell (Obsidian Cyber Header)
  if (isLanding) {
    return (
      <div className="min-h-screen bg-background text-on-surface font-body flex flex-col">
        <header className="sticky top-0 z-40 bg-background/85 backdrop-blur-md border-b border-outline-variant">
          <div className="max-w-[1360px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
              <ShieldLogo size={28} />
              <span className="font-headline text-xl font-semibold text-on-surface tracking-tight">PromptSentinel</span>
            </Link>

            <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
              <Link to="/architecture" className="text-sm font-label font-medium text-on-surface-muted hover:text-on-surface transition-colors">
                Architecture
              </Link>
              <Link to="/demo" className="text-sm font-label font-medium text-on-surface-muted hover:text-on-surface transition-colors">
                Live Simulator
              </Link>
              <Link to="/scan" className="text-sm font-label font-medium text-on-surface-muted hover:text-on-surface transition-colors">
                Scanner
              </Link>
              <Link to="/benchmarks" className="text-sm font-label font-medium text-on-surface-muted hover:text-on-surface transition-colors">
                Benchmarks
              </Link>
            </nav>

            <div className="flex items-center gap-3">
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-card border border-outline-variant font-label text-xs text-on-surface-muted">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
                <span>4-Layer Engine v2.4</span>
              </span>
              <Link
                to="/demo"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-sm font-semibold transition-colors hover:bg-on-primary-container shadow-[0_0_20px_rgba(0,229,255,0.22)] whitespace-nowrap"
              >
                <Terminal className="w-4 h-4" />
                <span>Launch Security Console</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1">
          {children || <Outlet />}
        </main>

        <footer className="border-t border-outline-variant bg-surface-secondary/70">
          <div className="max-w-[1360px] mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-on-surface-muted">
            <p className="font-body">PromptSentinel — 4-Layer AI Security Gateway (L1 Rules · L2 DeBERTa · L3 Embeddings · L4 LLM Judge)</p>
            <p className="font-mono">Vidyavardhaka College of Engineering · Infothon 7.0</p>
          </div>
        </footer>
      </div>
    )
  }

  // Security Console Shell (Collapsible Left Sidebar + Workspace Header)
  const pageTitle = PAGE_TITLES[location.pathname] || 'Security Console'

  return (
    <div className="min-h-screen bg-background text-on-surface font-body flex">
      {/* Desktop Collapsible Left Sidebar */}
      <aside
        className={`hidden lg:flex flex-col justify-between shrink-0 bg-surface-secondary border-r border-outline-variant transition-all duration-200 sticky top-0 h-screen ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div>
          {/* Sidebar Brand Header */}
          <div className="h-16 px-4 border-b border-outline-variant flex items-center justify-between gap-2">
            <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
              <ShieldLogo size={24} />
              {!collapsed && (
                <span className="font-headline text-base font-semibold text-on-surface whitespace-nowrap">
                  PromptSentinel
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              aria-label="Toggle sidebar"
              className="w-8 h-8 rounded bg-surface-card border border-outline-variant flex items-center justify-center text-on-surface-muted hover:text-primary transition-colors shrink-0"
            >
              {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          </div>

          {/* Console Links */}
          <nav className="p-2 flex flex-col gap-1" aria-label="Security Console">
            <Link
              to="/"
              className="flex items-center gap-3 px-3 py-2.5 rounded text-on-surface-muted hover:text-on-surface hover:bg-surface-card font-label text-xs font-medium transition-colors"
              title="Overview"
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Overview</span>}
            </Link>

            {CONSOLE_NAV.map(item => {
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  title={item.label}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded font-label text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-container/70 text-primary border border-primary/30'
                      : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-card border border-transparent'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.icon}
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Sidebar Footer: Mode Switcher */}
        <div className="p-3 border-t border-outline-variant">
          <button
            type="button"
            onClick={toggleMock}
            className="w-full rounded bg-surface-card border border-outline-variant hover:border-primary/40 p-2.5 flex items-center gap-2.5 transition-colors text-left"
            title="Switch between Live Backend API and Simulated Mode"
          >
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                mockMode ? 'bg-warning shadow-[0_0_8px_#F59E0B]' : 'bg-success shadow-[0_0_8px_#10B981]'
              }`}
              aria-hidden="true"
            />
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-label text-xs font-medium text-on-surface truncate">
                  {mockMode ? 'Simulated Mode' : 'Live Backend'}
                </p>
                <p className="font-body text-[11px] text-on-surface-muted truncate">
                  {mockMode ? 'Sandbox fixtures' : 'FastAPI engine active'}
                </p>
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Console Bar */}
        <header className="h-16 px-4 sm:px-6 border-b border-outline-variant bg-background/90 backdrop-blur-md flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              className="lg:hidden p-2 rounded bg-surface-card border border-outline-variant text-on-surface-muted hover:text-on-surface"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h1 className="font-headline text-lg sm:text-xl font-semibold text-on-surface truncate">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleMock}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-label text-xs font-medium transition-colors ${
                mockMode
                  ? 'bg-warning-container text-on-warning-container border-warning/30'
                  : 'bg-success-container text-on-success-container border-success/30'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${mockMode ? 'bg-warning' : 'bg-success'}`} />
              <span>{mockMode ? 'Simulated Sandbox' : 'Live Engine'}</span>
            </button>

            <Link
              to="/demo"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary text-on-primary font-label text-xs font-semibold hover:bg-on-primary-container transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Attack Arena</span>
            </Link>
          </div>
        </header>

        {/* Mobile Nav Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              className="lg:hidden bg-surface-secondary border-b border-outline-variant p-3"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="grid grid-cols-2 gap-1.5">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded text-xs font-label text-on-surface-muted hover:text-on-surface hover:bg-surface-card"
                >
                  <LayoutDashboard className="w-4 h-4" /> Overview
                </Link>
                {CONSOLE_NAV.map(item => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-3 py-2 rounded text-xs font-label ${
                      location.pathname === item.path
                        ? 'bg-primary-container/70 text-primary border border-primary/30'
                        : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-card'
                    }`}
                  >
                    {item.icon} {item.label}
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  )
}

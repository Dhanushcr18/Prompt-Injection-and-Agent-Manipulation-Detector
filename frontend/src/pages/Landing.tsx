import { useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, Network, ArrowRight, Terminal, Search, Layers, Gauge, ShieldAlert } from 'lucide-react'
import { NeuralShield3D } from '../components/NeuralShield3D'

export function Landing() {
  const [blockedCount, setBlockedCount] = useState(1428)

  const handleDeflect = useCallback((count: number) => {
    setBlockedCount(count)
  }, [])

  return (
    <div className="hero-grid-bg relative overflow-hidden">
      {/* 3D Hero Section */}
      <section className="max-w-[1360px] mx-auto px-6 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Value Proposition & CTAs */}
        <div className="lg:col-span-6 flex flex-col gap-6 z-10">
          <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full bg-surface-card/90 border border-outline-variant">
            <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(0,229,255,0.7)]" aria-hidden="true" />
            <span className="font-mono text-xs text-primary">AI AGENT FIREWALL • REAL-TIME TELEMETRY</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold leading-[1.1] tracking-[-1.5px] text-on-surface text-balance">
            Secure Your AI. Stop Prompt Injection.
          </h1>

          <p className="font-body text-base text-on-surface-muted max-w-prose leading-relaxed">
            Intelligent, multi-layer AI security that detects malicious instructions, indirect document exploits, and tool-hijacking payloads before they manipulate your autonomous agents.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/demo"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-primary text-on-primary font-label text-sm font-semibold transition-colors hover:bg-on-primary-container shadow-[0_0_24px_rgba(0,229,255,0.28)] whitespace-nowrap"
            >
              <Terminal className="w-4 h-4" />
              <span>Launch Security Console</span>
            </Link>

            <Link
              to="/architecture"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-surface-card text-on-surface border border-outline-variant font-label text-sm font-medium transition-colors hover:bg-surface-elevated hover:border-primary/50 whitespace-nowrap"
            >
              <Network className="w-4 h-4 text-secondary" />
              <span>Explore Architecture</span>
            </Link>
          </div>

          {/* Live Threat Deflection Telemetry Bar */}
          <div className="grid grid-cols-3 gap-4 pt-5 border-t border-outline-variant/80">
            <div>
              <p className="font-mono text-xl sm:text-2xl font-semibold text-on-surface tabular-nums">14.2 ms</p>
              <p className="font-body text-xs text-on-surface-muted mt-0.5">Median L1–L3 latency</p>
            </div>
            <div>
              <p className="font-mono text-xl sm:text-2xl font-semibold text-primary tabular-nums">99.4%</p>
              <p className="font-body text-xs text-on-surface-muted mt-0.5">Injection block rate</p>
            </div>
            <div>
              <p className="font-mono text-xl sm:text-2xl font-semibold text-secondary tabular-nums">4 Layers</p>
              <p className="font-body text-xs text-on-surface-muted mt-0.5">Defense-in-depth pipeline</p>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive 3D Cybersecurity Visualization */}
        <div className="lg:col-span-6 relative">
          <div className="relative rounded-lg bg-surface-secondary/85 backdrop-blur-md border border-outline-variant overflow-hidden shadow-[0_0_50px_rgba(0,229,255,0.08)]">
            {/* Interactive Canvas Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-outline-variant bg-surface-card/70">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" aria-hidden="true" />
                <span className="font-mono text-xs text-on-surface">3D Neural Shield Simulation</span>
              </div>
              <span className="font-mono text-xs text-on-surface-muted">Move cursor to orbit</span>
            </div>

            {/* 3D WebGL Canvas Container */}
            <div className="relative w-full h-[440px] cursor-grab active:cursor-grabbing">
              <NeuralShield3D variant="hero" onDeflect={handleDeflect} />

              {/* Floating Glass Telemetry Overlay */}
              <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-80 rounded-md bg-surface-card/85 backdrop-blur-md border border-outline-variant p-3 flex items-center justify-between gap-3 pointer-events-none">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded bg-danger-container border border-danger/40 flex items-center justify-center text-danger shrink-0">
                    <ShieldAlert className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="font-label text-xs font-medium text-on-surface">Malicious Prompt Deflected</p>
                    <p className="font-mono text-xs text-on-surface-muted tabular-nums">
                      Blocked: {blockedCount.toLocaleString()} payloads
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-mono text-[11px] font-medium">
                  SAFE
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Layer Architecture Section */}
      <section id="architecture" className="max-w-[1360px] mx-auto px-6 py-12 border-t border-outline-variant">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-on-surface mb-1">
              Four-Layer Defense Architecture
            </h2>
            <p className="font-body text-sm text-on-surface-muted max-w-prose">
              Every prompt passes through deterministic, transformer, semantic, and contextual inspection before reaching your LLM.
            </p>
          </div>
          <Link to="/demo" className="inline-flex items-center gap-1.5 font-label text-sm font-medium text-primary hover:underline">
            <span>Test in Live Attack Simulator</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          <article className="h-full rounded-md bg-surface-card/90 backdrop-blur-md border border-outline-variant p-6 flex flex-col gap-3 hover:border-primary/50 transition-colors">
            <header className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded bg-primary-container text-on-primary-container font-mono text-xs font-medium">L1</span>
              <span className="font-mono text-xs text-on-surface-muted tabular-nums">0.8 ms</span>
            </header>
            <h3 className="font-title text-lg font-semibold text-on-surface">Rule Engine</h3>
            <p className="font-body text-sm text-on-surface-muted leading-relaxed">
              High-speed regex, delimiter escape, and known jailbreak signature matching for instant zero-cost filtering.
            </p>
          </article>

          <article className="h-full rounded-md bg-surface-card/90 backdrop-blur-md border border-outline-variant p-6 flex flex-col gap-3 hover:border-primary/50 transition-colors">
            <header className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded bg-primary-container text-on-primary-container font-mono text-xs font-medium">L2</span>
              <span className="font-mono text-xs text-on-surface-muted tabular-nums">11.4 ms</span>
            </header>
            <h3 className="font-title text-lg font-semibold text-on-surface">DeBERTa Classifier</h3>
            <p className="font-body text-sm text-on-surface-muted leading-relaxed">
              Fine-tuned transformer sequence classifier scoring adversarial intent and instruction-override probability.
            </p>
          </article>

          <article className="h-full rounded-md bg-surface-card/90 backdrop-blur-md border border-outline-variant p-6 flex flex-col gap-3 hover:border-secondary/50 transition-colors">
            <header className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded bg-secondary-container text-on-secondary-container font-mono text-xs font-medium">L3</span>
              <span className="font-mono text-xs text-on-surface-muted tabular-nums">18.2 ms</span>
            </header>
            <h3 className="font-title text-lg font-semibold text-on-surface">Embedding Detection</h3>
            <p className="font-body text-sm text-on-surface-muted leading-relaxed">
              Vector cosine similarity against curated adversarial attack manifolds to catch paraphrased and obfuscated payloads.
            </p>
          </article>

          <article className="h-full rounded-md bg-surface-card/90 backdrop-blur-md border border-outline-variant p-6 flex flex-col gap-3 hover:border-secondary/50 transition-colors">
            <header className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded bg-secondary-container text-on-secondary-container font-mono text-xs font-medium">L4</span>
              <span className="font-mono text-xs text-on-surface-muted tabular-nums">84.0 ms</span>
            </header>
            <h3 className="font-title text-lg font-semibold text-on-surface">LLM Judge &amp; Session</h3>
            <p className="font-body text-sm text-on-surface-muted leading-relaxed">
              Deep contextual reasoning across multi-turn conversation history to detect gradual role manipulation and exfiltration.
            </p>
          </article>
        </div>
      </section>

      {/* Security Console Modules */}
      <section className="max-w-[1360px] mx-auto px-6 pb-16 pt-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link to="/scan" className="rounded-md bg-surface-card border border-outline-variant p-6 hover:border-primary/50 transition-colors flex flex-col gap-3 group">
            <div className="flex items-center justify-between">
              <span className="w-9 h-9 rounded bg-primary-container border border-primary/30 flex items-center justify-center text-primary">
                <Search className="w-4 h-4" />
              </span>
              <ArrowRight className="w-4 h-4 text-on-surface-muted group-hover:text-primary transition-colors" />
            </div>
            <h3 className="font-title text-base font-semibold text-on-surface">Indirect Injection Scanner</h3>
            <p className="font-body text-sm text-on-surface-muted">
              Inspect Webpages, PDF metadata, and raw Emails for hidden CSS, zero-width characters, and tool-abuse directives.
            </p>
          </Link>

          <Link to="/session" className="rounded-md bg-surface-card border border-outline-variant p-6 hover:border-secondary/50 transition-colors flex flex-col gap-3 group">
            <div className="flex items-center justify-between">
              <span className="w-9 h-9 rounded bg-secondary-container border border-secondary/30 flex items-center justify-center text-secondary">
                <Layers className="w-4 h-4" />
              </span>
              <ArrowRight className="w-4 h-4 text-on-surface-muted group-hover:text-secondary transition-colors" />
            </div>
            <h3 className="font-title text-base font-semibold text-on-surface">Multi-Turn Session Tracker</h3>
            <p className="font-body text-sm text-on-surface-muted">
              Detect stateful priming attacks and gradual boundary erosion across multi-turn agent conversations.
            </p>
          </Link>

          <Link to="/benchmarks" className="rounded-md bg-surface-card border border-outline-variant p-6 hover:border-success/50 transition-colors flex flex-col gap-3 group">
            <div className="flex items-center justify-between">
              <span className="w-9 h-9 rounded bg-success-container border border-success/30 flex items-center justify-center text-success">
                <Gauge className="w-4 h-4" />
              </span>
              <ArrowRight className="w-4 h-4 text-on-surface-muted group-hover:text-success transition-colors" />
            </div>
            <h3 className="font-title text-base font-semibold text-on-surface">Benchmarks &amp; Telemetry</h3>
            <p className="font-body text-sm text-on-surface-muted">
              Review ROC/PR curves, confusion matrices, and layer ablation metrics across deepset, Lakera Gandalf, BIPIA, and AgentDojo.
            </p>
          </Link>
        </div>
      </section>
    </div>
  )
}

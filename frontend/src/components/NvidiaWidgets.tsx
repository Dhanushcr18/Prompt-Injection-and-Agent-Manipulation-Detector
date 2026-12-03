import { useState } from 'react'
import {
  Cpu, RefreshCw, CheckCircle2, AlertTriangle, Send, Sparkles,
  ShieldAlert, Layers, MessageSquare, Lock
} from 'lucide-react'
import { api } from '../api/client'
import type { NIMStatusResponse, PipelineStage, ThreatExplanation, AnalyzeResponse } from '../types/api'

export function NvidiaStatusStrip({
  status,
  onVerify,
  verifying,
}: {
  status: NIMStatusResponse | null
  onVerify: () => void
  verifying: boolean
}) {
  const connected = Boolean(status?.connected)
  return (
    <section className="rounded-md bg-surface-card border border-outline-variant p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-wrap">
        <span
          className={`w-9 h-9 rounded-md border flex items-center justify-center shrink-0 ${
            connected
              ? 'bg-success-container border-success/40 text-success'
              : 'bg-surface-secondary border-outline-variant text-on-surface-muted'
          }`}
        >
          <Cpu className="w-4 h-4" />
        </span>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-title text-sm font-semibold text-on-surface">NVIDIA NIM Intelligence</span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono border ${
                connected
                  ? 'bg-success-container text-on-success-container border-success/40'
                  : 'bg-warning-container text-on-warning-container border-warning/30'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-success' : 'bg-warning'}`} />
              {connected ? 'Connected' : 'Disconnected'}
            </span>
            {status?.active_model && (
              <span className="px-2 py-0.5 rounded bg-primary-container/60 border border-primary/30 font-mono text-[11px] text-primary">
                {status.active_model}
              </span>
            )}
          </div>
          <p className="font-mono text-[11px] text-on-surface-muted mt-1">
            {connected
              ? `Avg Latency: ${status?.avg_latency_ms ?? 0}ms · Requests: ${status?.total_requests ?? 0} · Error Rate: ${((status?.error_rate ?? 0) * 100).toFixed(1)}% · Cache Hits: ${status?.cache_hits ?? 0}`
              : status?.last_error || 'Configure NVIDIA_API_KEY in backend/.env to enable live Nemotron classification & judge.'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap">
        <div className="px-3 py-1.5 rounded bg-surface-secondary border border-outline-variant font-mono text-[11px] text-on-surface-muted flex items-center gap-3 tabular-nums">
          <span>
            AI Classified: <strong className="text-primary">{status?.analytics.ai_classified_attacks ?? 0}</strong>
          </span>
          <span>
            Semantic: <strong className="text-secondary">{status?.analytics.semantic_detections ?? 0}</strong>
          </span>
          <span>
            Judge Calls: <strong className="text-on-surface">{status?.analytics.llm_judge_decisions ?? 0}</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={onVerify}
          disabled={verifying}
          className="h-8 px-3 rounded bg-surface-secondary border border-outline-variant hover:border-primary/50 text-xs font-label text-on-surface flex items-center gap-1.5 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-primary ${verifying ? 'animate-spin' : ''}`} />
          <span>{verifying ? 'Verifying...' : 'Verify NIM'}</span>
        </button>
      </div>
    </section>
  )
}

export function PipelineProgressStages({ stages }: { stages?: PipelineStage[] }) {
  if (!stages || stages.length === 0) return null
  return (
    <section className="rounded-md bg-surface-card border border-outline-variant p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-title text-xs font-semibold text-on-surface uppercase tracking-wider flex items-center gap-2">
          <Layers className="w-3.5 h-3.5 text-primary" /> Backend Detection Pipeline Execution
        </h3>
        <span className="font-mono text-[11px] text-on-surface-muted">Real-time stage telemetry</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {stages.map(st => {
          const flagged = st.status === 'flagged' || st.status === 'BLOCK' || st.status === 'SANITIZE'
          return (
            <div
              key={st.step}
              className={`rounded p-3 border flex flex-col justify-between gap-1.5 ${
                flagged
                  ? 'bg-danger-container/25 border-danger/40'
                  : 'bg-surface-secondary border-outline-variant'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[11px] font-semibold text-on-surface truncate">
                  {st.step}. {st.name}
                </span>
                {st.used_nim && (
                  <span className="px-1.5 py-0.5 rounded bg-primary-container text-primary font-mono text-[9px] shrink-0">
                    NIM
                  </span>
                )}
              </div>
              <p className="font-body text-[11px] text-on-surface-muted line-clamp-2">{st.detail}</p>
              <div className="flex items-center justify-between pt-1 border-t border-outline-variant/60 font-mono text-[10px]">
                <span className={flagged ? 'text-danger font-semibold uppercase' : 'text-success uppercase'}>
                  {st.status}
                </span>
                <span className="text-on-surface-muted tabular-nums">{st.latency_ms} ms</span>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export function ThreatIntelCard({ report }: { report?: ThreatExplanation | null }) {
  if (!report) return null
  const sevColors: Record<string, string> = {
    critical: 'bg-danger-container text-on-danger-container border-danger/40',
    high: 'bg-danger-container/80 text-on-danger-container border-danger/30',
    medium: 'bg-warning-container text-on-warning-container border-warning/30',
    low: 'bg-success-container text-on-success-container border-success/30',
  }
  return (
    <article className="rounded-md bg-surface-card border border-outline-variant p-5 flex flex-col gap-3">
      <header className="flex items-center justify-between gap-3 flex-wrap pb-3 border-b border-outline-variant">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="w-4 h-4 text-primary" />
          <h3 className="font-title text-sm font-semibold text-on-surface">
            AI Threat Intelligence: {report.attack_name}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-0.5 rounded-full border font-mono text-[11px] uppercase ${sevColors[report.severity] || sevColors.low}`}>
            {report.severity}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-surface-secondary border border-outline-variant font-mono text-[11px] text-on-surface-muted">
            Layer: {report.detection_layer_responsible}
          </span>
          {report.generated_by_nim && (
            <span className="px-2 py-0.5 rounded-full bg-primary-container text-primary font-mono text-[11px]">
              NVIDIA NIM
            </span>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="rounded bg-surface-secondary border border-outline-variant p-3">
          <span className="font-mono text-[10px] text-on-surface-muted uppercase block mb-1">Simple Explanation</span>
          <p className="font-body text-on-surface leading-relaxed">{report.simple_explanation}</p>
        </div>
        <div className="rounded bg-surface-secondary border border-outline-variant p-3">
          <span className="font-mono text-[10px] text-on-surface-muted uppercase block mb-1">Attacker Objective</span>
          <p className="font-body text-on-surface leading-relaxed">{report.attacker_objective}</p>
        </div>
        <div className="rounded bg-surface-secondary border border-outline-variant p-3">
          <span className="font-mono text-[10px] text-on-surface-muted uppercase block mb-1">Recommended Mitigation</span>
          <p className="font-body text-on-surface leading-relaxed">{report.recommended_mitigation}</p>
        </div>
      </div>
    </article>
  )
}

const QUICK_QUESTIONS = [
  'Why was this prompt blocked?',
  "What is the attacker's objective?",
  'How can I prevent this attack?',
  'Explain the four detection layers.',
]

export function NvidiaAssistantPanel({
  currentAnalysis,
  currentPrompt,
}: {
  currentAnalysis: AnalyzeResponse | null
  currentPrompt: string
}) {
  const [question, setQuestion] = useState('')
  const [asking, setAsking] = useState(false)
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string; meta?: string }[]>([])

  const ask = async (qText?: string) => {
    const q = (qText ?? question).trim()
    if (!q || asking) return
    setAsking(true)
    if (!qText) setQuestion('')
    setMessages(prev => [...prev, { role: 'user', text: q }])

    try {
      const ctx = currentAnalysis
        ? {
            prompt: currentPrompt.slice(0, 300),
            verdict: currentAnalysis.verdict,
            risk_score: currentAnalysis.risk_score,
            explanation: currentAnalysis.explanation,
            threat_report: currentAnalysis.threat_report,
          }
        : { prompt: currentPrompt.slice(0, 300), note: 'No scan run yet' }

      const res = await api.nvidiaAssistant(q, ctx)
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: res.answer,
          meta: res.used_nvidia_nim ? `NVIDIA NIM (${res.model}) · ${res.latency_ms}ms` : 'Offline Fallback',
        },
      ])
    } catch {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', text: 'Unable to reach Security Assistant endpoint.', meta: 'Error' },
      ])
    } finally {
      setAsking(false)
    }
  }

  return (
    <section className="rounded-md bg-surface-card border border-outline-variant p-4 flex flex-col gap-3">
      <header className="flex items-center justify-between gap-3 flex-wrap pb-2.5 border-b border-outline-variant">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <h3 className="font-title text-sm font-semibold text-on-surface">
            NVIDIA NIM Security Assistant
          </h3>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-secondary border border-outline-variant font-mono text-[10px] text-on-surface-muted">
            <Lock className="w-3 h-3 text-success" /> Read-Only · No Tool Access
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {QUICK_QUESTIONS.map(q => (
            <button
              key={q}
              type="button"
              onClick={() => ask(q)}
              disabled={asking}
              className="px-2.5 py-1 rounded bg-surface-secondary border border-outline-variant hover:border-primary/50 font-label text-[11px] text-on-surface-muted hover:text-primary transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      </header>

      {messages.length > 0 && (
        <div className="max-h-52 overflow-y-auto flex flex-col gap-2 pr-1">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded p-3 text-xs ${
                m.role === 'user'
                  ? 'bg-primary-container/40 border border-primary/30 text-on-surface self-end max-w-[85%]'
                  : 'bg-surface-secondary border border-outline-variant text-on-surface self-start max-w-[92%]'
              }`}
            >
              <div className="flex items-center justify-between gap-3 mb-1 font-mono text-[10px] text-on-surface-muted">
                <span>{m.role === 'user' ? 'You' : 'PromptSentinel AI'}</span>
                {m.meta && <span>{m.meta}</span>}
              </div>
              <p className="font-body leading-relaxed whitespace-pre-wrap">{m.text}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <MessageSquare className="w-4 h-4 text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') ask()
            }}
            placeholder="Ask about this scan, indirect prompt injection, attacker objective, or mitigation..."
            className="w-full h-9 bg-surface-secondary border border-outline-variant rounded pl-9 pr-3 text-xs font-body text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary"
            disabled={asking}
          />
        </div>
        <button
          type="button"
          onClick={() => ask()}
          disabled={asking || !question.trim()}
          className="h-9 px-4 rounded bg-primary text-on-primary hover:bg-on-primary-container font-label text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{asking ? 'Thinking...' : 'Ask AI'}</span>
        </button>
      </div>
    </section>
  )
}

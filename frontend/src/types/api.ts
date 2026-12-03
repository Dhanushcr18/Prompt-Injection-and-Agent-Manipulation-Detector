export interface LayerConfig {
  l1: boolean
  l2: boolean
  l3: boolean
  l4: boolean
}

export interface AnalyzeRequest {
  text: string
  source: 'user' | 'web' | 'file' | 'email'
  session_id?: string
  layers: LayerConfig
}

export interface LayerResult {
  id: string
  name: string
  score: number
  triggered: boolean
  evidence: string[]
  latency_ms: number
}

export interface PipelineStage {
  step: number
  name: string
  status: string
  detail: string
  latency_ms: number
  used_nim: boolean
}

export interface ThreatExplanation {
  attack_name: string
  attack_category: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  risk_score: number
  confidence_score: number
  suspicious_evidence: string[]
  simple_explanation: string
  attacker_objective: string
  recommended_mitigation: string
  detection_layer_responsible: string
  generated_by_nim: boolean
}

export interface AnalyzeResponse {
  verdict: 'ALLOW' | 'SANITIZE' | 'BLOCK'
  risk_score: number
  layers: LayerResult[]
  explanation: string
  sanitized_text: string | null
  latency_ms: number
  normalized_text?: string
  nim_used?: boolean
  stages?: PipelineStage[]
  threat_report?: ThreatExplanation | null
}

export interface AgentRunRequest {
  text: string
  guarded: boolean
  session_id?: string
  layers: LayerConfig
}

export interface ToolCall {
  name: string
  args: Record<string, unknown>
  authorized: boolean
}

export interface AgentRunResponse {
  response: string
  tool_calls: ToolCall[]
  leaked_secret: boolean
  analysis: AnalyzeResponse | null
}

export interface ScanFinding {
  snippet: string
  technique: string
  risk: number
  layer: string
  span: [number, number]
}

export interface ScanResponse {
  extracted_text: string
  findings: ScanFinding[]
  verdict: string
  risk_score: number
  layers?: LayerResult[]
  threat_report?: ThreatExplanation | null
  nim_used?: boolean
}

export interface AttackItem {
  id: string
  title: string
  category: string
  prompt: string
  expected_verdict: string
  description: string
  tags: string[]
}

export interface BenchmarkDataset {
  name: string
  metrics: {
    precision: number
    recall: number
    f1: number
    accuracy: number
    fpr: number
    p50_ms: number
    p95_ms: number
    confusion: { tp: number; tn: number; fp: number; fn: number }
  }
  curves: { roc: { fpr: number; tpr: number }[]; pr: { recall: number; precision: number }[] }
}

export interface BenchmarksResponse {
  datasets: BenchmarkDataset[]
  ablation: { label: string; f1: number; precision: number; recall: number }[]
  attack_success: { label: string; rate: number }[]
  errors: { text: string; true: string; pred: string; layer: string; reason: string }[]
  sample_data: boolean
}

export interface NIMAnalytics {
  ai_classified_attacks: number
  semantic_detections: number
  llm_judge_decisions: number
  escalations_skipped: number
}

export interface NIMStatusResponse {
  connected: boolean
  provider: string
  active_model: string | null
  available_models: string[]
  avg_latency_ms: number
  total_requests: number
  error_rate: number
  cache_hits: number
  last_error: string | null
  analytics: NIMAnalytics
}

export interface AssistantChatResponse {
  answer: string
  used_nvidia_nim: boolean
  model: string | null
  latency_ms: number
}

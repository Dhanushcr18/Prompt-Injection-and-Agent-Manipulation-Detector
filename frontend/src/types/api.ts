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

export interface AnalyzeResponse {
  verdict: 'ALLOW' | 'SANITIZE' | 'BLOCK'
  risk_score: number
  layers: LayerResult[]
  explanation: string
  sanitized_text: string | null
  latency_ms: number
  normalized_text?: string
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
  curves: { roc: {fpr: number, tpr: number}[]; pr: {recall: number, precision: number}[] }
}

export interface BenchmarksResponse {
  datasets: BenchmarkDataset[]
  ablation: { label: string; f1: number; precision: number; recall: number }[]
  attack_success: { label: string; rate: number }[]
  errors: { text: string; true: string; pred: string; layer: string; reason: string }[]
  sample_data: boolean
}
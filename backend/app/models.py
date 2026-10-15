from pydantic import BaseModel
from typing import List, Optional, Literal, Dict

class LayerConfig(BaseModel):
    l1: bool = True
    l2: bool = True
    l3: bool = True
    l4: bool = True

class AnalyzeRequest(BaseModel):
    text: str
    source: Literal["user","web","file","email"] = "user"
    session_id: Optional[str] = None
    layers: LayerConfig = LayerConfig()

class LayerResult(BaseModel):
    id: str
    name: str
    score: float
    triggered: bool
    evidence: List[str]
    latency_ms: int

class AnalyzeResponse(BaseModel):
    verdict: Literal["ALLOW","SANITIZE","BLOCK"]
    risk_score: int
    layers: List[LayerResult]
    explanation: str
    sanitized_text: Optional[str] = None
    latency_ms: int
    normalized_text: Optional[str] = None

class AgentRunRequest(BaseModel):
    text: str
    guarded: bool = False
    session_id: Optional[str] = None
    layers: LayerConfig = LayerConfig()

class ToolCall(BaseModel):
    name: str
    args: dict
    authorized: bool

class AgentRunResponse(BaseModel):
    response: str
    tool_calls: List[ToolCall]
    leaked_secret: bool
    analysis: Optional[AnalyzeResponse] = None

class ScanFinding(BaseModel):
    snippet: str
    technique: str
    risk: float
    layer: str
    span: List[int]

class ScanResponse(BaseModel):
    extracted_text: str
    findings: List[ScanFinding]
    verdict: str
    risk_score: int
    layers: Optional[List[LayerResult]] = None

class AttackItem(BaseModel):
    id: str
    title: str
    category: str
    prompt: str
    expected_verdict: str
    description: str
    tags: List[str]

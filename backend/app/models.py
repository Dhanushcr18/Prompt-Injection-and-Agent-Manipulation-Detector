from pydantic import BaseModel, Field
from typing import List, Optional, Literal, Dict, Any

from app.schemas.nvidia_schema import ThreatExplanation


class LayerConfig(BaseModel):
    l1: bool = True
    l2: bool = True
    l3: bool = True
    l4: bool = True


class AnalyzeRequest(BaseModel):
    text: str = Field(min_length=1, max_length=16000)
    source: Literal["user", "web", "file", "email"] = "user"
    session_id: Optional[str] = Field(default=None, max_length=128)
    layers: LayerConfig = LayerConfig()


class LayerResult(BaseModel):
    id: str
    name: str
    score: float
    triggered: bool
    evidence: List[str]
    latency_ms: int


class PipelineStage(BaseModel):
    step: int
    name: str
    status: str
    detail: str
    latency_ms: int = 0
    used_nim: bool = False


class AnalyzeResponse(BaseModel):
    verdict: Literal["ALLOW", "SANITIZE", "BLOCK"]
    risk_score: int
    layers: List[LayerResult]
    explanation: str
    sanitized_text: Optional[str] = None
    latency_ms: int
    normalized_text: Optional[str] = None
    nim_used: bool = False
    stages: List[PipelineStage] = Field(default_factory=list)
    threat_report: Optional[ThreatExplanation] = None


class AgentRunRequest(BaseModel):
    text: str = Field(min_length=1, max_length=16000)
    guarded: bool = False
    session_id: Optional[str] = Field(default=None, max_length=128)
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
    threat_report: Optional[ThreatExplanation] = None
    nim_used: bool = False


class AttackItem(BaseModel):
    id: str
    title: str
    category: str
    prompt: str
    expected_verdict: str
    description: str
    tags: List[str]

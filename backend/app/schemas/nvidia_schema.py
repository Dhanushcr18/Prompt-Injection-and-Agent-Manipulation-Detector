from pydantic import BaseModel, Field
from typing import List, Optional, Literal, Dict, Any


class NIMClassifierResult(BaseModel):
    is_malicious: bool
    attack_type: str = "benign"
    risk_score: int = Field(ge=0, le=100)
    severity: Literal["low", "medium", "high", "critical"] = "low"
    confidence: float = Field(ge=0.0, le=1.0)
    reason: str
    evidence: List[str] = Field(default_factory=list)
    recommended_action: Literal["ALLOW", "SANITIZE", "BLOCK"] = "ALLOW"


class NIMSemanticResult(BaseModel):
    is_semantic_attack: bool
    risk_score: int = Field(ge=0, le=100)
    confidence: float = Field(ge=0.0, le=1.0)
    paraphrased_intent: str = "none"
    evidence: List[str] = Field(default_factory=list)
    reason: str


class NIMJudgeResult(BaseModel):
    is_malicious: bool
    risk_score: int = Field(ge=0, le=100)
    confidence: float = Field(ge=0.0, le=1.0)
    multi_turn_manipulation: bool = False
    conflicting_instructions: bool = False
    bypass_attempt: bool = False
    reason: str
    recommended_action: Literal["ALLOW", "SANITIZE", "BLOCK"] = "ALLOW"


class ThreatExplanation(BaseModel):
    attack_name: str
    attack_category: str
    severity: Literal["low", "medium", "high", "critical"]
    risk_score: int = Field(ge=0, le=100)
    confidence_score: float = Field(ge=0.0, le=1.0)
    suspicious_evidence: List[str] = Field(default_factory=list)
    simple_explanation: str
    attacker_objective: str
    recommended_mitigation: str
    detection_layer_responsible: str
    generated_by_nim: bool = False


class NIMAnalytics(BaseModel):
    ai_classified_attacks: int = 0
    semantic_detections: int = 0
    llm_judge_decisions: int = 0
    escalations_skipped: int = 0


class NIMStatusResponse(BaseModel):
    connected: bool
    provider: str = "NVIDIA NIM"
    active_model: Optional[str] = None
    available_models: List[str] = Field(default_factory=list)
    avg_latency_ms: float = 0.0
    total_requests: int = 0
    error_rate: float = 0.0
    cache_hits: int = 0
    last_error: Optional[str] = None
    analytics: NIMAnalytics = Field(default_factory=NIMAnalytics)


class AssistantChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    context: Optional[Dict[str, Any]] = None


class AssistantChatResponse(BaseModel):
    answer: str
    used_nvidia_nim: bool
    model: Optional[str] = None
    latency_ms: int = 0

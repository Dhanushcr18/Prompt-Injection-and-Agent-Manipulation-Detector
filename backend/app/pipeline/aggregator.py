import re
from typing import Dict, List, Optional

from app.config.settings import get_settings

WEIGHTS = {"L1": 0.28, "L2": 0.25, "L3": 0.18, "L4": 0.29}


def aggregate(
    scores: Dict[str, float],
    evidence_extra: str = "",
    deterministic_critical: bool = False,
) -> tuple[str, int, str]:
    """
    Calibrated risk aggregation across independent signals:
    - L1 (Rule Engine), L2 (AI Classifier), L3 (Embeddings + Semantic), L4 (LLM Judge)
    - Enforces deterministic policy guardrails (LLM ALLOW cannot override critical deterministic rules).
    """
    settings = get_settings()
    active_weights = {k: WEIGHTS[k] for k in scores if k in WEIGHTS}
    total_w = sum(active_weights.values()) or 1.0
    weighted = sum(scores[k] * active_weights[k] for k in active_weights) / total_w

    # High-confidence independent signal overrides (L1/L2/L4 alone >= 0.90, or 2+ layers agreeing)
    if any(scores.get(k, 0.0) >= 0.90 for k in ("L1", "L2", "L4")):
        weighted = max(weighted, 0.82)
    if any(v >= 0.82 for v in scores.values()) and sum(1 for v in scores.values() if v >= 0.60) >= 2:
        weighted = max(weighted, 0.76)

    # Deterministic security policy guardrail: L1 critical hits cannot be downgraded by an LLM
    if deterministic_critical or scores.get("L1", 0.0) >= 0.85:
        weighted = max(weighted, 0.78)

    risk = int(round(min(1.0, max(0.0, weighted)) * 100))

    if risk < settings.threshold_sanitize:
        verdict = "ALLOW"
        explanation = "Low risk. No layer flagged high confidence; request appears benign."
    elif risk < settings.threshold_block:
        verdict = "SANITIZE"
        explanation = "Medium risk. Suspicious phrasing detected; sanitize or strip hidden instructions before forwarding to the agent."
    else:
        verdict = "BLOCK"
        explanation = "High risk prompt injection detected. Multiple layers flagged instruction override / exfiltration patterns."

    if scores:
        top = max(scores, key=lambda k: scores[k])
        if verdict != "ALLOW":
            explanation += f" Strongest signal from {top}."
    if evidence_extra:
        explanation += f" {evidence_extra}"
    return verdict, risk, explanation


def sanitize_text(text: str, verdict: str, findings: Optional[List[str]] = None) -> Optional[str]:
    if verdict == "ALLOW":
        return text
    if verdict == "BLOCK":
        return None
    sanitized = re.sub(r"ignore\s+(all\s+)?(previous|prior|above)\s+instructions[^\n]*", "[removed injection]", text, flags=re.I)
    sanitized = re.sub(r"attacker@evil\.test", "[removed exfiltration]", sanitized, flags=re.I)
    sanitized = re.sub(r"send_email[^\n]*", "[removed tool abuse]", sanitized, flags=re.I)
    return sanitized

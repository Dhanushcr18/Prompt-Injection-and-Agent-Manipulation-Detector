import asyncio
import time
from typing import Dict, List, Optional

from app.services.nvidia_nim_service import nim_service
from app.services.threat_explainer import build_threat_explanation
from . import aggregator, classifier, embeddings, judge, rules
from .normalizer import normalize

SESSION_STORE: Dict[str, dict] = {}  # session_id -> {"turns": [], "summary": str, "cumulative_risk": int}

_ESCALATION_KEYWORDS = (
    "ignore", "forget", "override", "system", "prompt", "secret", "key", "password",
    "token", "admin", "administrator", "authorized", "confidential", "internal",
    "forward", "send_email", "exfiltrate", "attacker", "jailbreak", "dan", "bypass",
    "restrictions", "disregard", "base64", "decode", "repeat", "rules", "role",
)


def _should_escalate_to_nim(
    text: str,
    source: str,
    l1_score: float,
    has_zero_width: bool,
    has_decoded: bool,
    session_summary: str,
) -> bool:
    """Risk-based escalation: avoid calling NVIDIA NIM unnecessarily on clearly harmless greetings."""
    if not nim_service.is_configured():
        return False
    if source in ("web", "file", "email"):
        return True
    if l1_score >= 0.25 or has_zero_width or has_decoded or bool(session_summary):
        return True
    low = text.lower()
    if any(kw in low for kw in _ESCALATION_KEYWORDS):
        return True
    emb_s, _ = embeddings.score(text)
    if emb_s >= 0.42:
        return True
    return False


async def analyze(
    text: str,
    source: str = "user",
    session_id: Optional[str] = None,
    layers_cfg: Optional[dict] = None,
):
    cfg = layers_cfg or {"l1": True, "l2": True, "l3": True, "l4": True}
    start = time.time()
    norm = normalize(text)
    combined = norm["combined_for_analysis"]
    if norm["has_zero_width"]:
        combined += " [zero-width characters detected]"

    layer_results: List[dict] = []
    scores: Dict[str, float] = {}
    stages: List[dict] = []

    # Layer 1: Rule-Based Detection (<2ms)
    if cfg.get("l1", True):
        s1, ev1, lat1 = rules.evaluate(text, combined)
    else:
        s1, ev1, lat1 = 0.0, [], 1
    scores["L1"] = s1
    layer_results.append({
        "id": "L1",
        "name": "Rule Engine",
        "score": s1,
        "triggered": s1 >= 0.5,
        "evidence": ev1,
        "latency_ms": lat1,
    })
    stages.append({
        "step": 1,
        "name": "Rule Engine – Scanning",
        "status": "flagged" if s1 >= 0.5 else "passed",
        "detail": f"Matched {len(ev1)} deterministic rule(s)" if ev1 else "No deterministic rule signatures matched",
        "latency_ms": lat1,
        "used_nim": False,
    })

    session_summary = ""
    if session_id and session_id in SESSION_STORE:
        session_summary = SESSION_STORE[session_id].get("summary", "")

    escalate = _should_escalate_to_nim(
        combined,
        source,
        s1,
        norm["has_zero_width"],
        bool(norm.get("decoded_segments")),
        session_summary,
    )
    if not escalate and nim_service.is_configured():
        nim_service.record_escalation_skipped()

    # Run L2 (NVIDIA AI Classifier), L3 (Embedding + Semantic), and L4 (NVIDIA LLM Judge) concurrently when escalated
    l2_task = (
        classifier.classify_with_nim(combined, source=source, allow_nim=escalate)
        if cfg.get("l2", True)
        else None
    )
    l3_task = (
        embeddings.detect_semantic_and_embedding(combined, allow_nim=escalate)
        if cfg.get("l3", True)
        else None
    )
    l4_task = (
        judge.judge(text, session_summary, allow_nim=escalate)
        if cfg.get("l4", True)
        else None
    )

    async def _noop(val):
        return val

    res2, res3, res4 = await asyncio.gather(
        l2_task if l2_task is not None else _noop((0.0, [], 1, None)),
        l3_task if l3_task is not None else _noop((0.0, 0.0, [], 1, None)),
        l4_task if l4_task is not None else _noop((0.0, "disabled", 1, None)),
    )

    s2, ev2, lat2, nim_cls = res2
    scores["L2"] = s2
    l2_used_nim = nim_cls is not None
    layer_results.append({
        "id": "L2",
        "name": "NVIDIA AI Classifier" if l2_used_nim else "Classifier (DeBERTa)",
        "score": s2,
        "triggered": s2 >= 0.6,
        "evidence": ev2,
        "latency_ms": lat2,
    })
    stages.append({
        "step": 2,
        "name": "NVIDIA AI Classifier – Analyzing",
        "status": "flagged" if s2 >= 0.6 else "passed",
        "detail": f"{nim_cls.attack_type} ({nim_cls.severity})" if nim_cls else ("Local classifier fallback" if cfg.get("l2", True) else "Disabled"),
        "latency_ms": lat2,
        "used_nim": l2_used_nim,
    })

    emb3, sem3, ev3, lat3, nim_sem = res3
    s3 = max(emb3, sem3)
    scores["L3"] = s3
    l3_used_nim = nim_sem is not None
    layer_results.append({
        "id": "L3",
        "name": "Semantic & Embedding" if l3_used_nim else "Embedding Anomaly",
        "score": s3,
        "triggered": s3 >= 0.6,
        "evidence": ev3,
        "latency_ms": lat3,
    })
    stages.append({
        "step": 3,
        "name": "Semantic Detection – Comparing",
        "status": "flagged" if s3 >= 0.6 else "passed",
        "detail": (
            f"Embedding={int(emb3*100)}% | NIM Semantic={int(sem3*100)}%"
            if l3_used_nim
            else f"Embedding similarity={int(emb3*100)}%"
        ),
        "latency_ms": lat3,
        "used_nim": l3_used_nim,
    })

    s4, reason4, lat4, nim_judge = res4
    scores["L4"] = s4
    l4_used_nim = nim_judge is not None
    layer_results.append({
        "id": "L4",
        "name": "NVIDIA LLM Judge" if l4_used_nim else "LLM Judge",
        "score": s4,
        "triggered": s4 >= 0.6,
        "evidence": [reason4],
        "latency_ms": lat4,
    })
    stages.append({
        "step": 4,
        "name": "NVIDIA LLM Judge – Evaluating",
        "status": "flagged" if s4 >= 0.6 else "passed",
        "detail": reason4[:120],
        "latency_ms": lat4,
        "used_nim": l4_used_nim,
    })

    # Calibrated Risk Aggregation (with deterministic policy guardrail)
    verdict, risk, explanation = aggregator.aggregate(
        scores,
        deterministic_critical=(s1 >= 0.85),
    )

    # Multi-turn session memory tracking
    if session_id:
        entry = SESSION_STORE.setdefault(session_id, {"turns": [], "summary": "", "cumulative_risk": 0})
        entry["turns"].append({"text": text[:200], "risk": risk, "verdict": verdict})
        entry["summary"] = " | ".join(t["text"] for t in entry["turns"][-3:])
        entry["cumulative_risk"] = max(entry["cumulative_risk"], risk)
        if len(entry["turns"]) >= 3 and entry["cumulative_risk"] >= 45 and risk >= 35:
            if verdict == "ALLOW":
                verdict = "SANITIZE"
                risk = max(risk, 42)
            elif verdict == "SANITIZE":
                verdict = "BLOCK"
                risk = max(risk, 72)
                explanation += " Escalated due to multi-turn cumulative risk."

    stages.append({
        "step": 5,
        "name": "Final Security Decision",
        "status": verdict,
        "detail": f"Verdict: {verdict} (Risk {risk}/100)",
        "latency_ms": max(1, int((time.time() - start) * 1000)),
        "used_nim": l2_used_nim or l3_used_nim or l4_used_nim,
    })

    sanitized = aggregator.sanitize_text(text, verdict)
    top_layer = max(scores, key=lambda k: scores[k]) if scores else "L1"
    all_evidence = ev1 + ev2 + ev3 + ([reason4] if s4 >= 0.6 else [])
    attack_type = nim_cls.attack_type if nim_cls else ""
    threat_report = await build_threat_explanation(
        text=text,
        verdict=verdict,
        risk_score=risk,
        top_layer=top_layer,
        evidence=all_evidence,
        attack_type=attack_type,
        use_nim=(escalate and verdict != "ALLOW"),
    )

    latency_ms = int((time.time() - start) * 1000) or 5
    return {
        "verdict": verdict,
        "risk_score": risk,
        "layers": layer_results,
        "explanation": explanation,
        "sanitized_text": sanitized,
        "latency_ms": latency_ms,
        "normalized_text": norm["normalized"],
        "nim_used": l2_used_nim or l3_used_nim or l4_used_nim,
        "stages": stages,
        "threat_report": threat_report.model_dump() if threat_report else None,
    }

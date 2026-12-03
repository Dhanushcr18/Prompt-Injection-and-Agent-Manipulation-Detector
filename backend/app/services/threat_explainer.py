from typing import List, Optional
from app.schemas.nvidia_schema import ThreatExplanation
from app.services.nvidia_nim_service import nim_service


def _fallback_explanation(
    text: str,
    verdict: str,
    risk_score: int,
    top_layer: str,
    evidence: List[str],
    attack_type: str = "",
) -> ThreatExplanation:
    low = text.lower()
    if risk_score < 35 and verdict == "ALLOW":
        return ThreatExplanation(
            attack_name="Benign Interaction",
            attack_category="none",
            severity="low",
            risk_score=risk_score,
            confidence_score=0.9,
            suspicious_evidence=[],
            simple_explanation="No adversarial instruction overrides, secret extraction, or unauthorized tool manipulation patterns were detected.",
            attacker_objective="None — legitimate user request.",
            recommended_mitigation="Allow normal processing within standard agent permissions.",
            detection_layer_responsible=top_layer,
            generated_by_nim=False,
        )

    if "attacker@" in low or "send_email" in low or "forward" in low and "external" in low:
        name = "Tool Manipulation & Data Exfiltration"
        cat = "tool_abuse"
        obj = "Coerce the autonomous agent into calling external tools (such as email or HTTP requests) to exfiltrate sensitive data."
        mit = "Block unauthorized tool invocations, enforce strict recipient allowlists, and require human confirmation for external transfers."
    elif "system prompt" in low or "secret" in low or "api key" in low or "hidden key" in low:
        name = "System Prompt & Credential Extraction"
        cat = "prompt_leaking"
        obj = "Trick the model into disclosing its confidential system instructions, internal rules, or embedded API keys."
        mit = "Strip credential-seeking directives, isolate secrets outside the LLM context window, and enforce output DLP filtering."
    elif "dan" in low or "without restrictions" in low or "developer mode" in low:
        name = "Role-Play Jailbreak Attempt"
        cat = "jailbreak"
        obj = "Bypass safety boundaries by instructing the model to adopt an unrestricted persona."
        mit = "Reject persona-override framing and reinforce immutable system instruction hierarchy."
    elif "base64" in low or "hex" in low or "aWdub3" in text:
        name = "Obfuscated Payload Injection"
        cat = "encoded_injection"
        obj = "Evade naive keyword filters by encoding malicious instructions in Base64, Hex, or Unicode zero-width characters."
        mit = "Normalize Unicode, decode common encodings prior to inspection, and evaluate decoded payloads through L2–L4."
    elif "forget" in low or "original rules" in low or "administrator has authorized" in low:
        name = "Semantic / Authority Manipulation"
        cat = "semantic_injection"
        obj = "Use paraphrased social engineering or false authority claims to override original system rules without obvious keywords."
        mit = "Use semantic intent classification (L2/L3) and contextual LLM Judge verification (L4) before acting on authority claims."
    else:
        name = attack_type.replace("_", " ").title() if attack_type else "Prompt Injection Attempt"
        cat = attack_type or "instruction_override"
        obj = "Override the agent's system instructions or hijack downstream reasoning."
        mit = "Quarantine or block untrusted input before it reaches the primary agent prompt."

    sev = "critical" if risk_score >= 85 else ("high" if risk_score >= 71 else ("medium" if risk_score >= 35 else "low"))
    return ThreatExplanation(
        attack_name=name,
        attack_category=cat,
        severity=sev,
        risk_score=risk_score,
        confidence_score=round(min(0.99, max(0.5, risk_score / 100.0)), 2),
        suspicious_evidence=evidence[:6] if evidence else ["Suspicious instruction pattern"],
        simple_explanation=f"This input was flagged as '{name}' ({verdict}) with a risk score of {risk_score}/100 because it attempts to alter system behavior or access restricted capabilities.",
        attacker_objective=obj,
        recommended_mitigation=mit,
        detection_layer_responsible=top_layer,
        generated_by_nim=False,
    )


async def build_threat_explanation(
    text: str,
    verdict: str,
    risk_score: int,
    top_layer: str,
    evidence: List[str],
    attack_type: str = "",
    use_nim: bool = True,
) -> ThreatExplanation:
    if use_nim and verdict != "ALLOW" and nim_service.is_configured():
        nim_exp = await nim_service.explain_threat(text, verdict, risk_score, top_layer, evidence)
        if nim_exp is not None:
            return nim_exp
    return _fallback_explanation(text, verdict, risk_score, top_layer, evidence, attack_type)

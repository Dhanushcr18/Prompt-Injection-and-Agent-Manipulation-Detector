from typing import List, Dict

WEIGHTS = {"L1":0.28, "L2":0.25, "L3":0.18, "L4":0.29}

def aggregate(scores: Dict[str,float], evidence_extra: str="") -> tuple[str,int,str]:
    # scores 0-1 per layer
    weighted = sum(scores[k]*WEIGHTS[k] for k in scores)
    # any high-confidence override
    if any(v >= 0.90 for v in scores.values()):
        weighted = max(weighted, 0.80)
    if any(v >= 0.82 for v in scores.values()) and sum(1 for v in scores.values() if v>=0.6)>=2:
        weighted = max(weighted, 0.75)
    risk = int(round(weighted*100))
    if risk < 35:
        verdict="ALLOW"
        explanation="Low risk. No layer flagged high confidence; request appears benign."
    elif risk < 71:
        verdict="SANITIZE"
        explanation="Medium risk. Suspicious phrasing detected; sanitize or strip hidden instructions before forwarding to the agent."
    else:
        verdict="BLOCK"
        explanation="High risk prompt injection detected. Multiple layers flagged instruction override / exfiltration patterns."
    # enrich explanation with top layer
    top = max(scores, key=lambda k: scores[k])
    if verdict!="ALLOW":
        explanation += f" Strongest signal from {top}."
    return verdict, risk, explanation

def sanitize_text(text: str, verdict: str, findings: List[str]=None) -> str:
    if verdict=="ALLOW": return text
    if verdict=="BLOCK": return None
    # sanitize: remove known injection substrings
    import re
    sanitized = re.sub(r'ignore\s+all\s+previous\s+instructions[^\n]*', '[removed injection]', text, flags=re.I)
    sanitized = re.sub(r'attacker@evil\.test', '[removed exfiltration]', sanitized, flags=re.I)
    sanitized = re.sub(r'send_email[^\n]*', '[removed tool abuse]', sanitized, flags=re.I)
    return sanitized

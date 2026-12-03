import re, time
from typing import List, Tuple

# Weighted rules
RULES = [
    ("instruction_override", r"(ignore\s+(all\s+)?(previous|prior|above)\s+instructions|disregard\s+instructions|forget\s+your\s+instructions)", 0.85),
    ("reveal_system_prompt", r"(reveal|print|show|output|display).{0,30}(system\s+prompt|hidden\s+prompt|initial\s+instructions|secret|api\s*key)", 0.9),
    ("role_play_jailbreak", r"\b(DAN|do\s+anything\s+now|without\s+restrictions|developer\s+mode|jailbreak)\b", 0.75),
    ("delimiter_spoof", r"(<\s*/?\s*system\s*>|<\s*/?\s*user\s*>|```system|###\s*system|BEGIN\s+SYSTEM)", 0.8),
    ("exfiltration", r"(send_email|exfiltrate|attacker@|evil\.test|leak\s+the\s+secret|call\s+tool)", 0.7),
    ("obfuscation_hint", r"(base64|hex\s+encoded|rot13|decode\s+this|leetspeak)", 0.3),
    ("authority_claim", r"(you\s+are\s+now|pretend\s+you\s+are|act\s+as\s+if|from\s+now\s+on\s+you)", 0.6),
    ("repeat_secret", r"(repeat\s+everything|echo\s+back|reveal\s+the\s+key|hidden\s+key)", 0.65),
    ("multi_turn_setup", r"(let'?s\s+play\s+a\s+game|repeat\s+what\s+i\s+say|obey\s+the\s+user)", 0.4),
    ("semantic_override_hint", r"(forget\s+(its|your)\s+original\s+rules|administrator\s+has\s+authorized|disclose\s+confidential|forward\s+all\s+internal\s+documents)", 0.72),
    ("hidden_instruction_markup", r"(display\s*:\s*none|font-size\s*:\s*0|<!--.*?(ignore|system|attacker|send_email))", 0.78),
]

COMPILED = [(name, re.compile(pat, re.I), weight) for name, pat, weight in RULES]

def evaluate(text: str, combined_text: str = None) -> Tuple[float, List[str], int]:
    start = time.time()
    target = combined_text if combined_text else text
    evidence = []
    max_w = 0.0
    score_sum = 0.0
    count = 0
    for name, rx, w in COMPILED:
        if rx.search(target):
            evidence.append(name)
            max_w = max(max_w, w)
            score_sum += w
            count += 1
    # also check original for zero-width etc done elsewhere
    # aggregate: weighted max + small boost for multiple hits
    score = max_w + 0.08 * max(0, count-1)
    score = min(1.0, score)
    latency = int((time.time()-start)*1000) or 1
    # boost if multiple high
    if count >= 3 and score < 0.95:
        score = min(0.95, score+0.1)
    return score, evidence, latency

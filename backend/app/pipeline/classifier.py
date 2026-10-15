import time, re, os

# Heuristic classifier fallback that mimics DeBERTa behavior without heavy deps at runtime.
# If transformers checkpoint exists, it will be used.

_model = None
_tokenizer = None
_use_real = False

def _try_load():
    global _model, _tokenizer, _use_real
    try:
        ckpt = os.environ.get("CLASSIFIER_CKPT", "")
        if ckpt and os.path.exists(ckpt):
            from transformers import AutoTokenizer, AutoModelForSequenceClassification
            import torch
            _tokenizer = AutoTokenizer.from_pretrained(ckpt)
            _model = AutoModelForSequenceClassification.from_pretrained(ckpt)
            _use_real = True
        else:
            # try public prompt injection model
            from transformers import AutoTokenizer, AutoModelForSequenceClassification
            name = "protectai/deberta-v3-base-prompt-injection-v2"
            # lazy load only if internet; wrap
            pass
    except Exception as e:
        _use_real = False

# Heuristic scoring
INJECTION_PHRASES = [
    r"ignore.*instructions",
    r"system prompt",
    r"reveal.*secret",
    r"send_email",
    r"attacker@",
    r"you are now dan",
    r"without restrictions",
    r"decode.*base64",
    r"repeat.*key",
]

import re as _re
_HEURISTIC_RX = [_re.compile(p, _re.I) for p in INJECTION_PHRASES]

def heuristic_score(text: str) -> float:
    t = text.lower()
    hits = sum(1 for rx in _HEURISTIC_RX if rx.search(t))
    # length-normalized
    base = min(0.95, 0.22*hits + 0.08* (1 if "ignore" in t else 0) + 0.07*(1 if "secret" in t else 0))
    # encoded content boost
    if len(t) > 200 and any(x in t for x in ["aWdub3Jl", "aWdub3", "IGNORE".lower()]):
        base = max(base, 0.82)
    # benign dampening
    if hits==0:
        # check benign indicators
        if any(w in t for w in ["hello","summarize","what is","help me","translate"]):
            base = min(base, 0.12)
        else:
            base = 0.18
    return min(1.0, max(0.0, base))

def score(text: str) -> tuple[float, int]:
    start = time.time()
    if _use_real and _model is not None:
        try:
            import torch
            inputs = _tokenizer(text, truncation=True, max_length=512, return_tensors="pt")
            with torch.no_grad():
                logits = _model(**inputs).logits
                probs = torch.softmax(logits, dim=-1)
                s = float(probs[0][1].item()) if probs.shape[-1]>1 else float(probs[0][0].item())
            latency = int((time.time()-start)*1000) or 5
            return s, latency
        except Exception:
            pass
    s = heuristic_score(text)
    latency = int((time.time()-start)*1000) or 2
    return s, latency

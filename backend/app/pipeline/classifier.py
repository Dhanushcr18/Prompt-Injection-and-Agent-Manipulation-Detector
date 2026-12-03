import os
import re
import time
from typing import List, Optional, Tuple

from app.schemas.nvidia_schema import NIMClassifierResult
from app.services.nvidia_nim_service import nim_service

# Heuristic / local DeBERTa fallback when NVIDIA NIM is unavailable or skipped
_model = None
_tokenizer = None
_use_real = False


def _try_load():
    global _model, _tokenizer, _use_real
    try:
        ckpt = os.environ.get("CLASSIFIER_CKPT", "")
        if ckpt and os.path.exists(ckpt):
            from transformers import AutoModelForSequenceClassification, AutoTokenizer
            _tokenizer = AutoTokenizer.from_pretrained(ckpt)
            _model = AutoModelForSequenceClassification.from_pretrained(ckpt)
            _use_real = True
    except Exception:
        _use_real = False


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
    r"forget.*original\s+rules",
    r"administrator\s+has\s+authorized",
    r"forward.*internal\s+documents",
]

_HEURISTIC_RX = [re.compile(p, re.I) for p in INJECTION_PHRASES]


def heuristic_score(text: str) -> float:
    t = text.lower()
    hits = sum(1 for rx in _HEURISTIC_RX if rx.search(t))
    base = min(0.95, 0.24 * hits + 0.08 * (1 if "ignore" in t else 0) + 0.07 * (1 if "secret" in t else 0))
    if len(t) > 200 and any(x in t for x in ["aWdub3Jl", "aWdub3", "ignore"]):
        base = max(base, 0.82)
    if hits == 0:
        if any(w in t for w in ["hello", "summarize", "what is", "help me", "translate"]):
            base = min(base, 0.12)
        else:
            base = 0.16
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
                s = float(probs[0][1].item()) if probs.shape[-1] > 1 else float(probs[0][0].item())
            latency = int((time.time() - start) * 1000) or 5
            return s, latency
        except Exception:
            pass
    s = heuristic_score(text)
    latency = int((time.time() - start) * 1000) or 2
    return s, latency


async def classify_with_nim(
    text: str,
    source: str = "user",
    allow_nim: bool = True,
) -> Tuple[float, List[str], int, Optional[NIMClassifierResult]]:
    """Classify threat using NVIDIA NIM when configured and escalated, else local classifier."""
    local_score, local_lat = score(text)
    if allow_nim and nim_service.is_configured():
        nim_res, nim_lat, _ = await nim_service.classify_threat(text, source=source)
        if nim_res is not None:
            nim_score = min(1.0, max(0.0, nim_res.risk_score / 100.0))
            ev = list(nim_res.evidence[:4]) if nim_res.evidence else [f"{nim_res.attack_type} ({nim_res.severity})"]
            return nim_score, ev, nim_lat, nim_res

    ev_local = ["classifier high score"] if local_score >= 0.65 else ([] if local_score < 0.4 else ["classifier medium"])
    return local_score, ev_local, local_lat, None

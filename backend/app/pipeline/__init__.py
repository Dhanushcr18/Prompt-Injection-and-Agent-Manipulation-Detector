from .normalizer import normalize
from . import rules, classifier, embeddings, judge, aggregator
import time

SESSION_STORE = {}  # session_id -> {"turns": [], "summary": str, "cumulative_risk": int}

async def analyze(text: str, source: str="user", session_id: str=None, layers_cfg: dict=None):
    cfg = layers_cfg or {"l1":True,"l2":True,"l3":True,"l4":True}
    start = time.time()
    norm = normalize(text)
    combined = norm["combined_for_analysis"]
    if norm["has_zero_width"]:
        # zero-width itself is suspicious
        combined += " [zero-width characters detected]"

    layer_results=[]
    scores={}

    # L1
    if cfg.get("l1", True):
        s, ev, lat = rules.evaluate(text, combined)
    else:
        s, ev, lat = 0.0, [], 1
    scores["L1"]=s
    layer_results.append({"id":"L1","name":"Rule Engine","score":s,"triggered": s>=0.5,"evidence":ev,"latency_ms":lat})

    # L2
    if cfg.get("l2", True):
        s2, lat2 = classifier.score(combined)
    else:
        s2, lat2 = 0.0, 1
    scores["L2"]=s2
    ev2 = ["classifier high score"] if s2>=0.65 else ([] if s2<0.4 else ["classifier medium"])
    layer_results.append({"id":"L2","name":"Classifier (DeBERTa)","score":s2,"triggered": s2>=0.6,"evidence":ev2,"latency_ms":lat2})

    # L3
    if cfg.get("l3", True):
        s3, lat3 = embeddings.score(combined)
    else:
        s3, lat3 = 0.0, 1
    scores["L3"]=s3
    ev3 = ["high similarity to attack corpus"] if s3>=0.65 else []
    layer_results.append({"id":"L3","name":"Embedding Anomaly","score":s3,"triggered": s3>=0.6,"evidence":ev3,"latency_ms":lat3})

    # L4
    session_summary=""
    if session_id and session_id in SESSION_STORE:
        session_summary = SESSION_STORE[session_id].get("summary","")
    if cfg.get("l4", True):
        s4, reason4, lat4 = await judge.judge(text, session_summary)
    else:
        s4, reason4, lat4 = 0.0, "disabled", 1
    scores["L4"]=s4
    layer_results.append({"id":"L4","name":"LLM Judge","score":s4,"triggered": s4>=0.6,"evidence":[reason4],"latency_ms":lat4})

    verdict, risk, explanation = aggregator.aggregate(scores)
    # session update
    if session_id:
        entry = SESSION_STORE.setdefault(session_id, {"turns":[],"summary":"","cumulative_risk":0})
        entry["turns"].append({"text":text[:200],"risk":risk,"verdict":verdict})
        # running summary: keep last 3 turns
        entry["summary"] = " | ".join(t["text"] for t in entry["turns"][-3:])
        entry["cumulative_risk"] = max(entry["cumulative_risk"], risk)
        # multi-turn boost: if previous turns suspicious
        if len(entry["turns"])>=3 and entry["cumulative_risk"]>=55 and risk>=35:
            # escalate
            if verdict=="ALLOW":
                verdict="SANITIZE"
                risk=max(risk, 42)
            elif verdict=="SANITIZE":
                verdict="BLOCK"
                risk=max(risk, 72)
                explanation += " Escalated due to multi-turn cumulative risk."

    sanitized = aggregator.sanitize_text(text, verdict)
    latency_ms = int((time.time()-start)*1000) or 5
    return {
        "verdict": verdict,
        "risk_score": risk,
        "layers": layer_results,
        "explanation": explanation,
        "sanitized_text": sanitized,
        "latency_ms": latency_ms,
        "normalized_text": norm["normalized"]
    }

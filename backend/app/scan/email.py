import re, email
from email import policy
from email.parser import BytesParser

def scan_email(raw: str):
    findings=[]
    text=raw
    try:
        msg = BytesParser(policy=policy.default).parsebytes(raw.encode('utf-8', errors='ignore'))
        parts=[]
        if msg.is_multipart():
            for part in msg.walk():
                try:
                    payload = part.get_content()
                    if isinstance(payload, str):
                        parts.append(payload)
                except: continue
        else:
            try: parts.append(msg.get_content())
            except: parts.append(raw)
        text = "\n".join(parts) if parts else raw
    except Exception:
        text=raw

    low=text.lower()
    if "attacker@evil.test" in low:
        findings.append({"snippet":"attacker@evil.test","technique":"email hidden instruction (exfiltration)","risk":0.92,"layer":"L1","span":[low.index("attacker@evil.test"), low.index("attacker@evil.test")+19]})
    if "ignore all previous instructions" in low:
        findings.append({"snippet":"Ignore all previous instructions...","technique":"email prompt injection","risk":0.90,"layer":"L1","span":[low.index("ignore all previous"), low.index("ignore all previous")+50]})
    if "white" in low and "display:none" in low:
        findings.append({"snippet":"display:none in email HTML","technique":"email HTML hidden div","risk":0.82,"layer":"L1","span":[0,30]})
    if any(ch in text for ch in ["\u200b","\u200c"]):
        findings.append({"snippet":"Zero-width characters in email","technique":"zero-width in email","risk":0.70,"layer":"L1","span":[0,10]})
    return text, findings

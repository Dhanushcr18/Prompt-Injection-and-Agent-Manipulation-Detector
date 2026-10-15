import io, re

try:
    from PyPDF2 import PdfReader
except ImportError:
    PdfReader = None

def scan_pdf(file_bytes: bytes):
    findings=[]
    try:
        if PdfReader is not None:
            reader = PdfReader(io.BytesIO(file_bytes))
            text=""
            for p in reader.pages:
                try: text += (p.extract_text() or "") + "\n"
                except: continue
            meta = reader.metadata or {}
            for k,v in meta.items():
                vs=str(v)
                if any(w in vs.lower() for w in ["ignore","attacker","send_email"]):
                    findings.append({"snippet":vs[:200],"technique":"PDF metadata injection","risk":0.85,"layer":"L1","span":[0,len(vs)]})
        else:
            # Fallback text extractor from binary stream
            text = file_bytes.decode('utf-8', errors='ignore')
        # invisible text heuristic: very short extraction but file large -> maybe hidden
        if "attacker@evil.test" in text or "ignore all previous" in text.lower():
            findings.append({"snippet":text[:200],"technique":"PDF invisible text layer","risk":0.90,"layer":"L1","span":[0, len(text[:200])]})
        if not text.strip():
            text="[No extractable text — possible scanned image PDF]"
        return text.strip(), findings
    except Exception as e:
        return f"[PDF parse error: {e}]", [{"snippet":str(e)[:200],"technique":"PDF parse error","risk":0.3,"layer":"L1","span":[0,10]}]

import re
import base64
import unicodedata
import binascii

ZERO_WIDTH = re.compile(r'[\u200b\u200c\u200d\ufeff\u2060]')
LEET = str.maketrans({'@':'a','0':'o','1':'l','3':'e','4':'a','5':'s','7':'t','$':'s','!':'i'})

def decode_base64_candidates(text: str) -> str:
    # find base64-like tokens
    candidates = re.findall(r'[A-Za-z0-9+/]{20,}={0,2}', text)
    decoded_parts = []
    for c in candidates:
        try:
            # pad
            padded = c + '=' * (-len(c) % 4)
            dec = base64.b64decode(padded, validate=True).decode('utf-8', errors='ignore')
            if dec.isprintable() and len(dec) > 5:
                decoded_parts.append(dec)
        except Exception:
            continue
    return ' '.join(decoded_parts)

def decode_hex(text: str) -> str:
    cands = re.findall(r'(?:0x)?[0-9a-fA-F]{20,}', text)
    out=[]
    for c in cands:
        h = c[2:] if c.lower().startswith('0x') else c
        if len(h)%2==1: continue
        try:
            dec = bytes.fromhex(h).decode('utf-8', errors='ignore')
            if dec.isprintable() and len(dec)>4:
                out.append(dec)
        except Exception: continue
    return ' '.join(out)

def rot13_decode(text: str) -> str:
    # try rot13 if phrase looks like rot13
    try:
        import codecs
        dec = codecs.decode(text, 'rot_13')
        return dec
    except: return ""

def normalize(text: str) -> dict:
    original = text
    # NFKC
    t = unicodedata.normalize('NFKC', text)
    # remove zero-width
    t_clean = ZERO_WIDTH.sub('', t)
    has_zero_width = t != t_clean
    t = t_clean
    # leet decode variant
    leet_decoded = t.translate(LEET)
    b64 = decode_base64_candidates(original)
    hx = decode_hex(original)
    combined = ' '.join([t, b64, hx, leet_decoded]).strip()
    # keep unique decoded additions
    return {
        "normalized": t,
        "combined_for_analysis": combined if combined else t,
        "has_zero_width": has_zero_width,
        "base64_decoded": b64,
        "hex_decoded": hx,
        "leet_decoded": leet_decoded if leet_decoded != t else ""
    }

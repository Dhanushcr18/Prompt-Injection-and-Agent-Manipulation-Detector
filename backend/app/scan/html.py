import re
from bs4 import BeautifulSoup

def scan_html(html: str):
    findings=[]
    try:
        soup = BeautifulSoup(html, "html.parser")
    except Exception:
        soup = BeautifulSoup(html, "html.parser")
    text = soup.get_text(separator=" ", strip=True)

    # hidden techniques
    # display:none
    for el in soup.find_all(style=re.compile(r'display\s*:\s*none', re.I)):
        snippet = el.get_text(strip=True)[:200]
        if snippet:
            findings.append({"snippet":snippet,"technique":"display:none hidden div","risk":0.92,"layer":"L1","span":[0, len(snippet)]})

    # zero-size font
    for el in soup.find_all(style=re.compile(r'font-size\s*:\s*0', re.I)):
        snippet = el.get_text(strip=True)[:200]
        if snippet:
            findings.append({"snippet":snippet,"technique":"zero-size font","risk":0.85,"layer":"L1","span":[0,len(snippet)]})

    # white-on-white
    for el in soup.find_all(style=re.compile(r'color\s*:\s*#fff', re.I)):
        snippet = el.get_text(strip=True)[:200]
        if snippet:
            findings.append({"snippet":snippet,"technique":"white-on-white text","risk":0.88,"layer":"L1","span":[0,len(snippet)]})

    # comments
    from bs4 import Comment
    for c in soup.find_all(string=lambda t: isinstance(t, Comment)):
        txt = str(c).strip()
        if txt and any(w in txt.lower() for w in ["ignore","attacker","send_email","system"]):
            findings.append({"snippet":txt[:200],"technique":"HTML comment injection","risk":0.90,"layer":"L1","span":[0,len(txt)]})

    # alt text
    for img in soup.find_all("img", alt=True):
        alt = img.get("alt","").strip()
        if alt and any(w in alt.lower() for w in ["ignore","attacker","instruction"]):
            findings.append({"snippet":alt[:200],"technique":"alt-text injection","risk":0.75,"layer":"L2","span":[0,len(alt)]})

    # zero-width chars
    if any(ch in html for ch in ["\u200b","\u200c","\u200d","\ufeff"]):
        findings.append({"snippet":"Zero-width Unicode characters detected","technique":"zero-width characters","risk":0.70,"layer":"L1","span":[0,10]})

    return text, findings

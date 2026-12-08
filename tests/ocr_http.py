import http.client
import json
from pathlib import Path
import sys

port = 8792
origin = f"http://127.0.0.1:{port}"
root = Path(__file__).resolve().parents[1]
sample = (root / "web/exemples/F-103-scan-fictif.png").read_bytes()

def req(method, url, body=None, headers=None):
    c=http.client.HTTPConnection("127.0.0.1", port, timeout=30)
    try:
        c.request(method,url,body,headers or {})
        r=c.getresponse()
        return r.status,r.read()
    finally:
        c.close()

assert req("GET","/")[0]==200
assert req("GET","/sw.js")[0]==200
assert req("GET","/manifest.webmanifest")[0]==200
assert req("GET","/api/status")[0]==200
h={"Content-Type":"image/png","Origin":origin}
assert req("POST","/api/ocr",b"invalid",h)[0]==415
assert req("POST","/api/ocr",sample,{"Content-Type":"image/png","Origin":"http://example.test"})[0]==403
s,b=req("POST","/api/ocr",sample,h)
if "--sans-moteur" in sys.argv:
    assert s==503,(s,b)
    print("OK – service HTTP, type, origine et repli sans moteur")
else:
    assert s==200,(s,b)
    t=json.loads(b)["text"]
    for n in ("F-103","500,00","100,00","610,00"):
        assert n in t,(n,t)
    print("OK – scan F-103 réellement lu par le moteur OCR local, contrôles HTTP inclus")

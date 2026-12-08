"""Serveur pédagogique. Ne pas exposer sur un réseau."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
import json, os, re, shutil, subprocess

ROOT = Path(__file__).resolve().parent / "web"
PORT = 8792
HOSTS = {f"127.0.0.1:{PORT}", f"localhost:{PORT}"}
LIMIT = 5 * 1024 * 1024

def moteur():
    candidates = [os.environ.get("TESSERACT_CMD"), shutil.which("tesseract")]
    if os.name == "nt":
        candidates.append(str(Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "Tesseract-OCR" / "tesseract.exe"))
    return next((p for p in candidates if p and Path(p).is_file()), None)

class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".mjs": "text/javascript", ".js": "text/javascript", ".wasm": "application/wasm"}
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)
    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()
    def reply(self, status, obj):
        data = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control","no-store")
        self.send_header("Content-Length",str(len(data)))
        self.end_headers()
        self.wfile.write(data)
    def hostok(self):
        return self.headers.get("Host") in HOSTS
    def do_GET(self):
        if not self.hostok():
            return self.send_error(403)
        if self.path == "/api/status":
            return self.reply(200, {"ocr":bool(moteur())})
        if self.path.split("?")[0].endswith("/"):
            if self.path != "/":
                return self.send_error(404)
        super().do_GET()
    def do_HEAD(self):
        if not self.hostok():
            return self.send_error(403)
        super().do_HEAD()
    def do_POST(self):
        if not self.hostok() or self.headers.get("Origin") != "http://" + self.headers.get("Host",""):
            return self.reply(403, {"error":"Origine locale attendue."})
        if self.path != "/api/ocr":
            return self.reply(404, {"error":"Route inconnue."})
        kind = self.headers.get_content_type()
        if kind not in ("image/png","image/jpeg"):
            return self.reply(415, {"error":"Image PNG ou JPEG attendue."})
        length = self.headers.get("Content-Length","")
        if not re.fullmatch(r"[0-9]{1,8}", length) or not 0 < int(length) <= LIMIT:
            return self.reply(413, {"error":"Image de 5 Mio maximum."})
        binary = self.rfile.read(int(length))
        signature = b"\x89PNG\r\n\x1a\n" if kind == "image/png" else b"\xff\xd8\xff"
        if not binary.startswith(signature):
            return self.reply(415, {"error":"Signature image invalide."})
        exe = moteur()
        if not exe:
            return self.reply(503, {"error":"Tesseract introuvable. Utilisez la saisie manuelle ou le jeu F-103."})
        try:
            with TemporaryDirectory(prefix="lnia-ocr-") as temp:
                scan = Path(temp) / ("scan.png" if kind == "image/png" else "scan.jpg")
                scan.write_bytes(binary)
                args = [exe, str(scan), "stdout", "-l", os.environ.get("TESSERACT_LANG","eng"), "--psm","6"]
                result = subprocess.run(args, capture_output=True, timeout=25, check=True)
            return self.reply(200, {"text":result.stdout.decode("utf-8", "replace")[:20000]})
        except (OSError,subprocess.SubprocessError):
            return self.reply(422, {"error":"OCR impossible ou langue non installée. Transcrivez la pièce à la main."})

if __name__ == "__main__":
    print(f"LN-IA : ouvrez http://127.0.0.1:{PORT} dans Chrome ou Edge.", flush=True)
    with ThreadingHTTPServer(("127.0.0.1", PORT), Handler) as server:
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".mjs":"text/javascript", ".js":"text/javascript", ".wasm":"application/wasm"}
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=os.environ.get('PWA_SITE_DIR','web'),**kwargs)
    def translate_path(self,path):
        if path.startswith('/web/'):
            path=path[4:]
        return super().translate_path(path)
with ThreadingHTTPServer(("127.0.0.1",8793),Handler) as s:
    s.serve_forever()

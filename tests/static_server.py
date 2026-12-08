from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".mjs":"text/javascript", ".js":"text/javascript", ".wasm":"application/wasm"}
    def translate_path(self, path):
        if not path.startswith('/web/'):
            path = '/web' + path
        return super().translate_path(path)
with ThreadingHTTPServer(("127.0.0.1",8793),Handler) as s:
    s.serve_forever()

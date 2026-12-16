import http.server, functools, sys
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
http.server.ThreadingHTTPServer(('', 8899), functools.partial(H, directory=sys.argv[1])).serve_forever()

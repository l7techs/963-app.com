"""Local preview of the site that behaves like GitHub Pages: a path with no file gets /404.html
(with status 404), so /listing/<id> and /s/<slug> work locally.

    python tools/serve.py            # http://localhost:8963
    python tools/serve.py 8080

Store pages read the hosted database. To test against the local backend of the app repo, open
http://localhost:8963/s/<slug>?api=local after setting, in that browser tab's console,
localStorage.store_api_url ('http://127.0.0.1:55421' by default) and localStorage.store_api_key
(the local anon key). ?api=local is ignored on any host other than localhost / 127.0.0.1.
"""
import functools
import http.server
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Handler(http.server.SimpleHTTPRequestHandler):
    def send_error(self, code, message=None, explain=None):
        if code == 404:
            try:
                with open(os.path.join(ROOT, "404.html"), "rb") as f:
                    body = f.read()
            except OSError:
                return super().send_error(code, message, explain)
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)
            return
        super().send_error(code, message, explain)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8963
    handler = functools.partial(Handler, directory=ROOT)
    with http.server.ThreadingHTTPServer(("127.0.0.1", port), handler) as httpd:
        print(f"Serving {ROOT} at http://localhost:{port}")
        httpd.serve_forever()


if __name__ == "__main__":
    main()

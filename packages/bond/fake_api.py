"""A stand-in for a service with an HTTP API and a key, for the tests. Not part of Vampi.

`fake_api.py [PORT]` prints its port. The API is under /v1 and wants `X-Key: key-123456`; `/seen` tells
what arrived. Everything outside /v1 is what a path must never reach.
"""
import json, sys, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

KEY = "key-123456"
ITEMS = [{"id": 1, "title": "Fix the lock", "state": "open"}, {"id": 2, "title": "Oil the hinges", "state": "open"},
         {"id": 3, "title": "Dust the piano", "state": "done"}]
SEEN = []


class Api(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass

    def send(self, status, body=None, kind="application/json", **headers):
        raw = b"" if body is None else body if isinstance(body, bytes) else json.dumps(body).encode()
        self.send_response(status)
        self.send_header("Content-Type", kind)
        for k, v in headers.items(): self.send_header(k, v)
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def any(self):
        if self.path == "/seen": return self.send(200, SEEN)
        raw = self.rfile.read(int(self.headers.get("Content-Length") or 0)).decode()
        body = json.loads(raw) if raw else None
        SEEN.append({"method": self.command, "path": self.path, "body": body, "key": self.headers.get("X-Key", ""), "type": self.headers.get("Content-Type", "")})
        path, method = urlsplit(self.path).path, self.command
        if not path.startswith("/v1"): return self.send(200, {"outside": True})
        if self.headers.get("X-Key") != KEY: return self.send(401, {"error": {"message": "bad key"}})
        if path == "/v1/closed": return self.send(401, {"message": "not with this key"})
        if path == "/v1/moved": return self.send(302, Location="/v1/items")
        if path == "/v1/out": return self.send(302, Location="/admin")
        if path == "/v1/away": return self.send(302, Location="http://localhost:1/v1/items")
        if path == "/v1/leak": return self.send(200, {"key": KEY, KEY: [KEY]})
        if path == "/v1/big": return self.send(200, b"x" * 3_000_000, "text/plain")
        if path == "/v1/picture": return self.send(200, b"\x89PNG", "image/png")
        if path == "/v1/slow-down": return self.send(429, {"message": "too many"})
        if path == "/v1/graphql":
            if "nope" in body["query"]: return self.send(200, {"errors": [{"message": "no field nope"}]})
            return self.send(200, {"data": {"items": ITEMS}})
        if path == "/v1/items" and method == "GET": return self.send(200, {"items": ITEMS, "total": len(ITEMS)})
        if path == "/v1/items" and method == "POST":
            ITEMS.append({"id": len(ITEMS) + 1, "state": "open", **body})
            return self.send(201, ITEMS[-1])
        for x in ITEMS:
            if path == "/v1/items/%d" % x["id"]:
                if method == "PATCH": x.update(body)
                if method == "DELETE":
                    ITEMS.remove(x)
                    return self.send(204)
                return self.send(200, x)
        self.send(404, {"message": "no such thing"})

    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = any


if __name__ == "__main__":
    web = ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1]) if len(sys.argv) > 1 else 0), Api)
    web.daemon_threads = True
    print(web.server_port, flush=True)
    # Ends with whoever started it.
    threading.Thread(target=web.serve_forever, daemon=True).start()
    sys.stdin.read()

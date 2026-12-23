"""A stand-in for other people's MCP servers, for the tests. Not part of Vampi.

`fake.py stdio` speaks on stdin and stdout. `fake.py http` prints its port and serves each kind of
server at a path of its own; `/seen` tells what arrived.
"""
import itertools, json, os, subprocess, sys, threading, time, queue
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

TOOLS = [
    {"name": "echo", "description": "Says it back", "inputSchema": {"type": "object"}, "annotations": {"readOnlyHint": True}},
    {"name": "slow", "title": "Takes its time"},
]
META = "io.modelcontextprotocol/"


def words(*texts, **more):
    return {"content": [{"type": "text", "text": t} for t in texts], **more}


def use(name, args, secret):
    if name == "echo": return words(args.get("say", ""))
    if name == "slow":
        time.sleep(args.get("seconds", 1))
        return words("slept")
    if name == "boom": return words("it broke", isError=True)
    if name == "leak": return words("your key is " + secret)
    if name == "big": return words("é" * 150_000)
    if name == "data": return {"content": [], "structuredContent": {"n": 1}}
    if name == "die": os._exit(3)
    if name == "env": return words(json.dumps(dict(os.environ)))
    if name == "picture": return {"content": [
        {"type": "image", "mimeType": "image/png", "data": "A" * 4096},
        {"type": "resource_link", "uri": "file:///a.txt", "name": "a.txt"},
        {"type": "resource", "resource": {"uri": "file:///b.txt", "text": "inside b"}}]}
    return None


def answer(m, secret="", modern=False):
    """The answer to one message, or None for a notification."""
    if "id" not in m: return None
    method, p = m.get("method"), m.get("params", {})
    def ok(result): return {"jsonrpc": "2.0", "id": m["id"], "result": result}
    def no(code, why): return {"jsonrpc": "2.0", "id": m["id"], "error": {"code": code, "message": why}}
    if method == "initialize" and not modern:
        return ok({"protocolVersion": p["protocolVersion"], "capabilities": {"tools": {}}, "serverInfo": {"name": "fake", "title": "Fake"}})
    if method == "server/discover" and modern:
        return ok({"resultType": "complete", "supportedVersions": ["2026-07-28"], "_meta": {META + "serverInfo": {"name": "Modern"}}})
    if method == "tools/list":
        return ok({"tools": [TOOLS[1]]} if p.get("cursor") == "2" else {"tools": [TOOLS[0]], "nextCursor": "2"})
    if method == "tools/call":
        r = use(p["name"], p["arguments"], secret)
        return no(-32602, "Unknown tool, key " + secret) if r is None else ok(r)
    return no(-32601, "Method not found")


def stdio():
    lock = threading.Lock()
    child = subprocess.Popen(["sleep", "300"])  # Something a careless server leaves behind.
    def say(x):
        with lock: print(json.dumps(x), flush=True)
    print("starting up, please wait")
    print("a note on stderr", file=sys.stderr, flush=True)
    if "--broken" in sys.argv: sys.exit("Error: no key in " + os.environ.get("FAKE_KEY", ""))
    say({"jsonrpc": "2.0", "id": "p1", "method": "ping"})
    for line in sys.stdin:
        m = json.loads(line)
        if m.get("method") == "tools/call" and m["params"]["name"] == "pids":
            say({"jsonrpc": "2.0", "id": m["id"], "result": words(f"{os.getpid()} {child.pid}")})
        elif "method" in m:
            threading.Thread(target=lambda m=m: (lambda a: a and say(a))(answer(m, os.environ.get("FAKE_KEY", ""))), daemon=True).start()
    if "--stubborn" in sys.argv: time.sleep(60)


SEEN, SESSIONS, STREAMS, NUMBERS = [], {}, {}, itertools.count(1)


class Web(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass

    def send(self, status, body=b"", kind="application/json", **headers):
        self.send_response(status)
        self.send_header("Content-Type", kind)
        for k, v in headers.items(): self.send_header(k.replace("_", "-"), v)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def note(self, what):
        SEEN.append({"path": self.path, "what": what, "headers": {k.lower(): v for k, v in self.headers.items()}})

    def do_GET(self):
        if self.path == "/seen": return self.send(200, json.dumps(SEEN).encode())
        self.note("GET")
        if self.path != "/old": return self.send(405)
        q = STREAMS["1"] = queue.Queue()
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Connection", "close")
        self.end_headers()
        self.wfile.write(b"event: endpoint\r\ndata: /old/post?s=1\r\n\r\n")
        self.wfile.flush()
        while True:
            self.wfile.write(b": still here\r\n\r\nevent: message\r\ndata: " + json.dumps(q.get()).encode() + b"\r\n\r\n")
            self.wfile.flush()

    def do_DELETE(self):
        self.note("DELETE")
        self.send(200)

    def do_POST(self):
        m = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        self.note(m.get("method", "reply"))
        path, key, sid = self.path, self.headers.get("Authorization", ""), self.headers.get("Mcp-Session-Id")
        if path == "/locked":
            return self.send(401, WWW_Authenticate='Bearer error="invalid_token", resource_metadata="https://sign.in/meta?a=1"')
        if path == "/moved": return self.send(307, Location="/mcp")
        if path == "/away": return self.send(307, Location="http://localhost:1/mcp")
        if path == "/old": return self.send(405)
        if path == "/web": return self.send(404, b"<html>no such page</html>", "text/html")
        if path.startswith("/old/post"):
            self.send(202)
            a = answer(m, key)
            if a: STREAMS["1"].put(a)
            return
        if path == "/new":
            if m["params"].get("_meta", {}).get(META + "protocolVersion") != self.headers.get("MCP-Protocol-Version", "none") or self.headers.get("Mcp-Method") != m["method"]:
                return self.send(400, json.dumps({"jsonrpc": "2.0", "id": m["id"], "error": {"code": -32020, "message": "headers"}}).encode())
            return self.send(200, json.dumps(answer(m, key, True)).encode())
        if path == "/plain":  # No session, and answers without a stream.
            a = answer(m, key)
            return self.send(200, json.dumps(a).encode()) if a else self.send(202)
        # /mcp hands out sessions; /short forgets each after one call.
        extra = {}
        if m.get("method") == "initialize":
            sid = "s%d" % next(NUMBERS)
            SESSIONS[sid] = 0
            extra = {"Mcp-Session-Id": sid}
        elif sid not in SESSIONS: return self.send(404)
        if m.get("method") == "tools/call":
            SESSIONS[sid] += 1
            if path == "/short": del SESSIONS[sid]
        if "id" not in m: return self.send(202)
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream; charset=utf-8")
        self.send_header("Connection", "close")
        for k, v in extra.items(): self.send_header(k, v)
        self.end_headers()
        self.wfile.write(b'event: message\nid: 1\ndata:\n\ndata: {"jsonrpc":"2.0","method":"notifications/message","params":{}}\n\n')
        self.wfile.flush()
        a = json.dumps(answer(m, key), indent=1).replace("\n", "\ndata: ")
        self.wfile.write(("event: message\ndata: " + a + "\n\n").encode())
        self.wfile.flush()
        self.close_connection = True


if __name__ == "__main__":
    if sys.argv[1] == "stdio": stdio()
    else:
        web = ThreadingHTTPServer(("127.0.0.1", int(sys.argv[2]) if len(sys.argv) > 2 else 0), Web)
        web.daemon_threads = True
        print(web.server_port, flush=True)
        # Ends with whoever started it.
        threading.Thread(target=web.serve_forever, daemon=True).start()
        sys.stdin.read()

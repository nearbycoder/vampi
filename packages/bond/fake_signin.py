"""A stand-in for a service that signs people in, for the tests and for trying the flow by hand. Not
part of Vampi. `fake_signin.py [PORT]` prints its port and serves an MCP server at `/mcp` and its
authorization server at `/as`. Other ways in are broken in a way each: `/<way>/mcp`.

`/set?life=3` changes how it behaves (see `S`), `/end` ends every access token, `/log` tells what
arrived.
"""
import base64, hashlib, json, secrets, sys, threading, time
from html import escape
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlencode, urlsplit

S = {"life": 3600, "iss": "", "down": "", "rotate": "1", "open": ""}
apps, codes, access, refresh, log = {}, {}, {}, {}, []
lock = threading.RLock()
TOOLS = [
    {"name": "list_notes", "description": "Lists notes", "inputSchema": {"type": "object"}, "annotations": {"readOnlyHint": True}},
    {"name": "add_note", "description": "Adds a note", "inputSchema": {"type": "object"}},
]


class H(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass

    def say(self, status, body=b"", kind="application/json", **headers):
        if not isinstance(body, bytes): body = json.dumps(body).encode()
        self.send_response(status)
        for k, v in headers.items(): self.send_header(k.replace("_", "-"), v)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        u = urlsplit(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query, keep_blank_values=True).items()}
        base = "http://" + self.headers["Host"]
        if u.path == "/set": S.update(q); return self.say(200, S)
        if u.path == "/end": access.clear(); return self.say(200, {})
        if u.path == "/log": return self.say(200, log)
        known = "/.well-known/oauth-protected-resource"
        if u.path.startswith(known):
            way = u.path[len(known):].removesuffix("/mcp").strip("/")
            if way == "moved": return self.say(302, Location=base + known + "/mcp")
            if way == "big": return self.say(200, {"resource": base, "x": "y" * 900_000})
            at = {"private": "https://10.0.0.1", "link-local": "https://169.254.169.254", "plain": "http://example.com", "own-net": "https://router.local"}
            return self.say(200, {
                "resource": base + ("/elsewhere" if way == "other" else f"/{way}/mcp" if way else "/mcp"),
                "authorization_servers": [at.get(way, base + (f"/as-{way}" if way in ("liar", "no-pkce", "no-apps", "inside") else "/as"))],
                "scopes_supported": ["notes:read", "notes:write"]})
        known = "/.well-known/oauth-authorization-server/as"
        if u.path.startswith(known):
            way = u.path[len(known):].strip("-")
            m = {"issuer": base + "/as" + (f"-{way}" if way else ""), "authorization_endpoint": base + "/as/authorize", "token_endpoint": base + "/as/token",
                 "registration_endpoint": base + "/as/register", "revocation_endpoint": base + "/as/revoke", "scopes_supported": ["notes:read", "offline_access"],
                 "code_challenge_methods_supported": ["S256"], "authorization_response_iss_parameter_supported": True}
            if way == "liar": m["issuer"] = "https://accounts.example.com"
            if way == "no-pkce": del m["code_challenge_methods_supported"]
            if way == "no-apps": del m["registration_endpoint"]
            if way == "inside": m["token_endpoint"] = "https://192.168.1.1/token"
            return self.say(200, m)
        if u.path == "/as/authorize":
            with lock: log.append(["authorize", q])
            app = apps.get(q.get("client_id"))
            if q.get("client_id") != "own-app" and (not app or q["redirect_uri"] not in app["redirect_uris"]): return self.say(400, b"unknown app", "text/plain")
            if "go" not in q:
                more = escape(self.path)
                return self.say(200, f"""<!doctype html><meta name=viewport content="width=device-width"><title>Notes</title><h1>Notes</h1><p>Let {escape((app or {}).get("client_name", "your app"))} use {escape(q.get("scope", ""))}?</p>
                    <a id=allow href="{more}&amp;go=allow">Allow</a> <a id=deny href="{more}&amp;go=deny">Don't allow</a>""".encode(), "text/html")
            back = {"state": q["state"], "iss": S["iss"] or base + "/as"}
            if q["go"] == "deny": back |= {"error": "access_denied", "error_description": "<script>no</script>"}
            else:
                back["code"] = secrets.token_urlsafe(16)
                codes[back["code"]] = q
            return self.say(302, Location=q["redirect_uri"] + "?" + urlencode(back))
        self.say(404, {})

    def do_POST(self):
        raw = self.rfile.read(int(self.headers.get("Content-Length", 0))).decode()
        base, path = "http://" + self.headers["Host"], urlsplit(self.path).path
        auth = self.headers.get("Authorization", "")
        with lock:
            if path == "/as/register":
                app = json.loads(raw)
                log.append(["register", app])
                i = "app-" + secrets.token_hex(4)
                apps[i] = app
                return self.say(201, app | {"client_id": i})
            if path == "/as/revoke":
                f = {k: v[0] for k, v in parse_qs(raw).items()}
                log.append(["revoke", f["token_type_hint"], f["token"] in refresh or f["token"] in access])
                refresh.pop(f["token"], None); access.pop(f["token"], None)
                return self.say(200, {})
            if path == "/as/token":
                f = {k: v[0] for k, v in parse_qs(raw).items()}
                log.append(["token", f.get("grant_type"), f.get("resource"), f.get("client_id", ""), auth.split(" ")[0]])
                def no(why): return self.say(400, {"error": why, "error_description": f"{why} {f.get('code') or f.get('refresh_token')}"})
                if S["down"]: return self.say(503, {})
                if auth.startswith("Basic ") and base64.b64decode(auth[6:]) != b"own-app:own-secret": return self.say(401, {"error": "invalid_client"})
                if f["grant_type"] == "authorization_code":
                    was = codes.pop(f["code"], None)
                    if not was or was["redirect_uri"] != f["redirect_uri"] or was["resource"] != f["resource"]: return no("invalid_grant")
                    if base64.urlsafe_b64encode(hashlib.sha256(f["code_verifier"].encode()).digest()).decode().rstrip("=") != was["code_challenge"]: return no("invalid_grant")
                elif f["refresh_token"] not in refresh: return no("invalid_grant")
                elif S["rotate"]:
                    # As real servers do, a renewal ends the tokens before it.
                    refresh.pop(f["refresh_token"]); access.clear()
                a, r = "at-" + secrets.token_hex(12), "rt-" + secrets.token_hex(12)
                access[a] = time.time() + float(S["life"])
                out = {"access_token": a, "token_type": "bearer", "expires_in": int(S["life"])}
                if S["rotate"] or f["grant_type"] == "authorization_code": refresh[r] = 1; out["refresh_token"] = r
                return self.say(200, out)
        if path.endswith("/mcp"):
            m = json.loads(raw)
            if access.get(auth.removeprefix("Bearer "), 0) < time.time():
                with lock: log.append(["401", m.get("method")])
                way = path.removesuffix("mcp")
                return self.say(401, {"error": "invalid_token"}, WWW_Authenticate=f'Bearer error="invalid_token", scope="notes:read notes:write", resource_metadata="{base}/.well-known/oauth-protected-resource{way}mcp"')
            if "id" not in m: return self.say(202)
            r = {"initialize": {"protocolVersion": "2025-06-18", "capabilities": {"tools": {}}, "serverInfo": {"name": "Notes"}}, "tools/list": {"tools": TOOLS}}.get(m["method"])
            if m["method"] == "tools/call":
                with lock: log.append(["call", m["params"]["name"]])
                r = {"content": [{"type": "text", "text": "did " + m["params"]["name"] + " with " + auth}]}
            return self.say(200, {"jsonrpc": "2.0", "id": m["id"], "result": r})
        self.say(404, {})


server = ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1]) if len(sys.argv) > 1 else 0), H)
print(server.server_address[1], flush=True)
server.serve_forever()

"""Render the actual plugin templates in a local, synthetic UI harness."""

import json
import sys
from datetime import datetime, timedelta, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape

ROOT = Path(__file__).resolve().parents[3] / "CTFd/plugins/kn1ghts"
STATIC_URL = "/kn1ghts/static"
ROUTES = {
    "auth.register": "/register",
    "auth.login": "/login",
    "auth.logout": "/logout",
    "scoreboard.listing": "/scoreboard",
    "challenges.listing": "/challenges",
    "teams.private": "#room",
    "kn1ghts.index": "#room",
}


def render(*, demo=False):
    env = Environment(
        loader=FileSystemLoader(ROOT / "templates"),
        autoescape=select_autoescape(),
    )

    def url_for(endpoint, **kwargs):
        if endpoint == "kn1ghts.static":
            return f"{STATIC_URL}/{kwargs['filename']}"
        return ROUTES[endpoint]

    env.globals.update(
        url_for=url_for, authed=lambda: demo, registration_visible=lambda: True
    )
    template = env.get_template("kn1ghts/shell.html")
    if not demo:
        return template.render()

    # Serve fictional cases only in this local harness, outside the Flask plugin.
    markup = template.render(
        Session={"nonce": ""}, request={"args": {}, "script_root": ""}
    )
    return markup.replace(
        "</head>", '<link rel="stylesheet" href="/demo.css"></head>'
    ).replace("</body>", '<script src="/demo.js"></script></body>')


def mock_bootstrap():
    now = datetime.now(timezone.utc)
    return {
        "success": True,
        "data": {
            "event": {
                "name": "KN1GHTS synthetic preview",
                "start_at": (now + timedelta(days=1)).isoformat(),
                "end_at": None,
                "server_now": now.isoformat(),
                "state": "upcoming",
            },
        },
    }


class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT / "static"), **kwargs)

    def send_content(self, content, mime):
        data = content.encode()
        self.send_response(200)
        self.send_header("Content-Type", f"{mime}; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path in ("/", "/kn1ghts/"):
            self.send_content(render(), "text/html")
        elif path == "/kn1ghts/demo/":
            self.send_content(render(demo=True), "text/html")
        elif path in ("/concepts/", "/concepts/study.css", "/concepts/study.js"):
            name = path.removeprefix("/concepts/") or "index.html"
            study = ROOT.parents[2] / "design-explorations" / name
            text = study.read_text(encoding="utf-8")
            # The standalone studies use relative paths when opened from disk.
            text = text.replace("../CTFd/plugins/kn1ghts/static/", STATIC_URL + "/")
            self.send_content(text, self.guess_type(str(study)))
        elif path in ("/demo.css", "/demo.js"):
            fixture = Path(__file__).with_name(path[1:])
            mime = "text/css" if path.endswith(".css") else "application/javascript"
            self.send_content(fixture.read_text(encoding="utf-8"), mime)
        elif path == "/api/v1/kn1ghts/bootstrap":
            self.send_content(json.dumps(mock_bootstrap()), "application/json")
        elif path == "/api/v1/kn1ghts/standings":
            self.send_content(
                json.dumps(
                    {
                        "success": True,
                        "data": {"state": "live", "items": [], "next_cursor": None},
                    }
                ),
                "application/json",
            )
        elif path == "/api/v1/kn1ghts/wanted":
            self.send_content(
                json.dumps(
                    {"success": True, "data": {"items": [], "next_cursor": None}}
                ),
                "application/json",
            )
        elif path.startswith(STATIC_URL + "/"):
            self.path = path.removeprefix(STATIC_URL)
            super().do_GET()
        else:
            self.send_error(404)


if __name__ == "__main__":
    if sys.argv[1:] == ["--render"]:
        print(render())
    else:
        print("Synthetic preview: http://127.0.0.1:8002/kn1ghts/ and #room", flush=True)
        print(
            "Creator demo at http://127.0.0.1:8002/kn1ghts/demo/#missions", flush=True
        )
        ThreadingHTTPServer(("127.0.0.1", 8002), Preview).serve_forever()

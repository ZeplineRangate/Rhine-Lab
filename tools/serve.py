"""本地预览服务器：py tools/serve.py [--open]，默认地址 http://127.0.0.1:4180
只监听本机。端口上已经有这个站在运行时，直接打开它；被别的程序占用时，换下一个端口。"""
import functools
import http.client
import http.server
import os
import pathlib
import sys
import urllib.request
import webbrowser

ROOT = pathlib.Path(__file__).resolve().parent.parent
PORT = 4180


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".woff2": "font/woff2",
        ".webp": "image/webp",
        ".svg": "image/svg+xml",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        if len(args) > 1 and str(args[1]).startswith(("4", "5")):
            super().log_message(fmt, *args)


class Server(http.server.ThreadingHTTPServer):
    # Windows 上打开这个选项，会让两个程序同时占用一个端口
    allow_reuse_address = os.name != "nt"
    daemon_threads = True


def already_ours(url):
    try:
        with urllib.request.urlopen(url, timeout=1) as page:
            return "rl-site-merged" in page.read(1500).decode("utf-8", "ignore")
    except (OSError, http.client.HTTPException):
        return False


def main():
    show = webbrowser.open if "--open" in sys.argv else lambda url: None
    for port in range(PORT, PORT + 20):
        url = f"http://127.0.0.1:{port}/"
        if already_ours(url):
            print(f"Rhine Lab is already running at {url}")
            show(url)
            return
        try:
            httpd = Server(("127.0.0.1", port), functools.partial(Handler, directory=str(ROOT)))
        except OSError:
            continue
        with httpd:
            print(f"Rhine Lab running at {url}  (Ctrl+C to stop)")
            show(url)
            try:
                httpd.serve_forever()
            except KeyboardInterrupt:
                pass
        return
    sys.exit("No free port between 4180 and 4199.")


if __name__ == "__main__":
    main()

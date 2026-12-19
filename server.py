#!/usr/bin/env python3
"""Satranç Analiz için yerel sunucu (yalnızca Python standart kütüphanesi).

- Çok çekirdekli Stockfish için gereken izolasyon başlıklarını (COOP/COEP) gönderir.
- Önbelleği kapatır; böylece güncellemeden sonra eski dosyalar çalışmaz.
- Yalnızca bu bilgisayardan (127.0.0.1) erişilebilir.

Kullanım:  python3 server.py [port]
"""
import http.server
import os
import sys
import webbrowser

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
PORT = int(ARGS[0]) if ARGS else 8765
ROOT = os.path.dirname(os.path.abspath(__file__))


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm'}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Embedder-Policy', 'require-corp')
        self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, fmt, *args):  # sessiz
        pass


if __name__ == '__main__':
    url = f'http://127.0.0.1:{PORT}'
    with http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Handler) as httpd:
        print(f'Satranç Analiz çalışıyor: {url}  (kapatmak için Ctrl+C)')
        if '--no-browser' not in sys.argv:
            webbrowser.open(url)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass

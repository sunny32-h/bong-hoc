"""Server chạy thử app trên máy (chỉ dùng khi phát triển).
Chạy: python3 tools/serve.py   rồi mở http://localhost:8765
Tắt bộ nhớ đệm để sửa file là thấy ngay.
"""
import http.server
import os
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get('PORT', 8765))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class NoCache(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.json': 'application/json'}

    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


if __name__ == '__main__':
    print(f'Bông học đang chạy ở http://localhost:{PORT}  (Ctrl+C để dừng)', flush=True)
    http.server.ThreadingHTTPServer(('127.0.0.1', PORT), NoCache).serve_forever()

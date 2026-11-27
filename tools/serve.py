"""Server chạy thử app trên máy (chỉ dùng khi phát triển).
Chạy: python3 tools/serve.py   rồi mở http://localhost:8765
Thử trên điện thoại cùng Wi-Fi:  python3 tools/serve.py --lan   rồi mở địa chỉ in ra trên điện thoại.
  (Ở chế độ này, mọi máy cùng mạng Wi-Fi đều xem được thư mục dự án khi server đang chạy. Dùng ở mạng nhà, xong thì Ctrl+C.)
  Lưu ý: điện thoại mở qua địa chỉ http://192.168… không phải "nơi an toàn" (HTTPS) nên trình duyệt KHÔNG cho
  chạy offline (service worker), cài lên màn hình chính, và thường không cho thu âm. Giao diện, giọng đọc, game thì thử được.
Tắt bộ nhớ đệm để sửa file là thấy ngay.
"""
import http.server
import os
import socket
import sys

LAN = '--lan' in sys.argv
ARGS = [a for a in sys.argv[1:] if a != '--lan']
PORT = int(ARGS[0]) if ARGS else int(os.environ.get('PORT', 8765))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class NoCache(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.json': 'application/json'}

    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('10.255.255.255', 1))  # không gửi gì đi, chỉ để hỏi máy đang dùng địa chỉ mạng nào
        return s.getsockname()[0]
    except Exception:
        return '127.0.0.1'
    finally:
        s.close()


if __name__ == '__main__':
    host = '0.0.0.0' if LAN else '127.0.0.1'
    print(f'Bông học đang chạy ở http://localhost:{PORT}  (Ctrl+C để dừng)', flush=True)
    if LAN:
        print(f'Trên điện thoại (cùng Wi-Fi), mở: http://{lan_ip()}:{PORT}', flush=True)
        print('Chú ý: mọi máy cùng Wi-Fi đều xem được thư mục dự án khi server chạy. Xong thì bấm Ctrl+C.', flush=True)
    http.server.ThreadingHTTPServer((host, PORT), NoCache).serve_forever()

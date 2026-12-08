"""本机联调服务器，无需第三方依赖。不是可公开部署的鉴权后端。"""
import argparse
import json
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
from profile_store import ProfileStore

ROOT = Path(__file__).resolve().parents[1]


def make_handler(store):
    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(ROOT), **kwargs)

        def reply(self, code, payload):
            data = json.dumps(payload, ensure_ascii=False).encode('utf-8')
            self.send_response(code)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def route(self):
            path = urlsplit(self.path).path
            match = re.fullmatch(r'/api/users/([^/]+)/profile', path)
            return path, unquote(match[1]) if match else None

        def do_GET(self):
            path, user_id = self.route()
            if path == '/api/health':
                return self.reply(200, {'ok': True, 'mode': 'local-demo-only'})
            if path == '/api/jobs':
                return self.reply(200, {'jobs': json.loads((ROOT / 'server/demo_jobs.json').read_text(encoding='utf-8'))})
            if user_id:
                return self.reply(200, {'profile': store.get(user_id)})
            if path.startswith('/api/'):
                return self.reply(404, {'error': '未实现的接口'})
            return super().do_GET()

        def do_PUT(self):
            _, user_id = self.route()
            if not user_id:
                return self.reply(404, {'error': '未实现的接口'})
            try:
                size = int(self.headers.get('Content-Length', '0'))
                if not 0 < size <= 262144:
                    return self.reply(413, {'error': '请求体必须在1至262144字节之间'})
                body = json.loads(self.rfile.read(size))
                return self.reply(200, {'profile': store.put(user_id, body.get('profile'))})
            except (ValueError, TypeError, AttributeError) as exc:
                return self.reply(400, {'error': str(exc)})

        def do_DELETE(self):
            _, user_id = self.route()
            if not user_id:
                return self.reply(404, {'error': '未实现的接口'})
            store.delete(user_id)
            return self.reply(200, {'deleted': True})

        def do_POST(self):
            return self.reply(501, {'error': '统一分析服务由B接入；当前没有真实LLM分析接口'})

    return Handler


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=8765)
    parser.add_argument('--db', default=str(ROOT / 'runtime/profiles.sqlite3'))
    args = parser.parse_args()
    server = ThreadingHTTPServer(('127.0.0.1', args.port), make_handler(ProfileStore(args.db)))
    print(f'Open http://127.0.0.1:{server.server_port}  (local demo, no authentication)', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == '__main__':
    main()

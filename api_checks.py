"""真实HTTP请求验证；只使用临时数据库和虚构夹具。"""
import json
import sys
import tempfile
import threading
import unittest
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from http.server import ThreadingHTTPServer

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'server'))
from demo_server import make_handler
from profile_store import ProfileStore


class ApiChecks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.db = Path(cls.tmp.name) / 'test.sqlite3'
        cls.store = ProfileStore(cls.db)
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), make_handler(cls.store))
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base = 'http://127.0.0.1:' + str(cls.server.server_port)

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.thread.join()
        cls.server.server_close()
        cls.tmp.cleanup()

    def request(self, path, method='GET', body=None):
        data = json.dumps(body).encode() if body is not None else None
        req = Request(self.base + path, data=data, method=method, headers={'Content-Type': 'application/json'})
        try:
            with urlopen(req, timeout=5) as response:
                return response.status, json.load(response)
        except HTTPError as response:
            return response.code, json.load(response)

    def fixture(self):
        return json.loads((ROOT / 'docs/profile.request.json').read_text(encoding='utf-8'))

    def test_profile_lifecycle_and_isolation(self):
        path = '/api/users/student-a/profile'
        self.assertIsNone(self.request(path)[1]['profile'])
        fixture = self.fixture()
        self.assertEqual(self.request(path, 'PUT', fixture)[0], 200)
        self.assertEqual(self.request(path)[1], fixture)
        self.assertIsNone(self.request('/api/users/student-b/profile')[1]['profile'])
        self.assertEqual(ProfileStore(self.db).get('student-a'), fixture['profile'])
        self.assertEqual(self.request(path, 'DELETE')[1], {'deleted': True})
        self.assertIsNone(self.request(path)[1]['profile'])

    def test_reject_demo_and_wrong_user_and_invalid_shape(self):
        path = '/api/users/student-a/profile'
        for change in ({'is_demo': True}, {'user_id': 'someone-else'}, {'profile_version': True}, {'skills': None}):
            data = self.fixture()
            data['profile'].update(change)
            self.assertEqual(self.request(path, 'PUT', data)[0], 400)

    def test_jobs_and_missing_llm(self):
        code, body = self.request('/api/jobs')
        self.assertEqual(code, 200)
        self.assertEqual(len(body['jobs']), 11)
        self.assertTrue(all(j['is_demo'] for j in body['jobs']))
        self.assertEqual(self.request('/api/analyze', 'POST', {})[0], 501)
        self.assertEqual(self.request('/api/unknown')[0], 404)

    def test_static_files_and_health(self):
        self.assertTrue(self.request('/api/health')[1]['ok'])
        for path in ('/', '/a/config.js', '/a/app.js', '/a/integration.js', '/a/remote-analysis.js', '/a/styles.css', '/b.html', '/community.html'):
            with urlopen(self.base + path, timeout=5) as response:
                self.assertEqual(response.status, 200)
                self.assertGreater(len(response.read()), 0)


if __name__ == '__main__':
    unittest.main(verbosity=2)

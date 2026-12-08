"""可复用的画像JSON存储；身份鉴权由正式项目的宿主后端负责。"""
import json
import sqlite3
from contextlib import contextmanager
from pathlib import Path


class ProfileStore:
    def __init__(self, path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self.connect() as db:
            db.execute('CREATE TABLE IF NOT EXISTS profiles (user_id TEXT PRIMARY KEY, payload TEXT NOT NULL)')

    @contextmanager
    def connect(self):
        db = sqlite3.connect(self.path)
        try:
            with db:
                yield db
        finally:
            db.close()

    def get(self, user_id):
        with self.connect() as db:
            row = db.execute('SELECT payload FROM profiles WHERE user_id=?', (user_id,)).fetchone()
        return json.loads(row[0]) if row else None

    def put(self, user_id, profile):
        if not isinstance(profile, dict) or profile.get('is_demo') is not False:
            raise ValueError('仅接收明确标注is_demo=false的个人画像；拒绝课堂示例入库')
        if profile.get('user_id') != user_id:
            raise ValueError('画像user_id与路径不一致')
        if profile.get('confirmation_status') not in ('draft', 'confirmed'):
            raise ValueError('confirmation_status必须为draft或confirmed')
        if type(profile.get('profile_version')) is not int or profile['profile_version'] < 1:
            raise ValueError('缺少有效画像版本')
        for field in ('skills', 'experiences', 'career_interests', 'available_weekdays'):
            if not isinstance(profile.get(field), list):
                raise ValueError(field + '必须为数组')
        for field in ('preferences', 'field_status', 'activity_interests'):
            if not isinstance(profile.get(field), dict):
                raise ValueError(field + '必须为对象')
        payload = json.dumps(profile, ensure_ascii=False, allow_nan=False)
        with self.connect() as db:
            db.execute('INSERT INTO profiles VALUES (?,?) ON CONFLICT(user_id) DO UPDATE SET payload=excluded.payload', (user_id, payload))
        return profile

    def delete(self, user_id):
        with self.connect() as db:
            db.execute('DELETE FROM profiles WHERE user_id=?', (user_id,))

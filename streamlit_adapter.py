"""可复制到views/profile_view.py，或由总入口导入render。"""
import json
from urllib.parse import urlencode, quote
from urllib.request import urlopen


def render(user_id, module_url='http://127.0.0.1:8765'):
    import streamlit as st
    src = module_url.rstrip('/') + '/?' + urlencode({'user_id': user_id})
    if hasattr(st, 'iframe'):
        st.iframe(src, height=1000)
    else:
        import streamlit.components.v1 as components
        components.iframe(src, height=1000, scrolling=True)


def load_profile(user_id, api_base='http://127.0.0.1:8765/api'):
    """B模块从共享API读取已同步画像，不直接读取iframe的localStorage。"""
    url = api_base.rstrip('/') + '/users/' + quote(str(user_id), safe='') + '/profile'
    with urlopen(url, timeout=10) as response:
        return json.load(response)['profile']

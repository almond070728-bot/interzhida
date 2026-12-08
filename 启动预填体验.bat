@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ==========================================
echo Intern职达 V1.3.14 - 简历预设与 A4 版式版
echo ==========================================
echo.
echo 当前目录：%CD%
echo 正在使用端口 8787，避免连到旧版服务。
echo.
start "" "http://127.0.0.1:8787/index.html?prefill=1"
py -3 server\demo_server.py --port 8787
if errorlevel 1 (
  echo.
  echo py 启动失败，尝试使用 python 命令...
  python server\demo_server.py --port 8787
)
if errorlevel 1 (
  echo.
  echo 启动失败。请检查 Python 是否安装，或将此窗口截图发给项目维护者。
  pause
)

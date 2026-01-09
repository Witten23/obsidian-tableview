@echo off
REM Obsidian 插件部署脚本 (Windows)

SET PLUGIN_DIR=D:\个人资料\obsidian\知识库\.obsidian\plugins\obsidian-tableview

echo 正在部署插件到 Obsidian...
echo.

REM 创建插件目录(如果不存在)
if not exist "%PLUGIN_DIR%" mkdir "%PLUGIN_DIR%"

REM 复制必需的文件
echo 复制文件...

copy /Y main.js "%PLUGIN_DIR%\main.js" >nul
echo [√] 已复制 main.js

copy /Y manifest.json "%PLUGIN_DIR%\manifest.json" >nul
echo [√] 已复制 manifest.json

copy /Y styles\main.css "%PLUGIN_DIR%\styles.css" >nul
echo [√] 已复制 styles.css

echo.
echo ================================
echo 插件部署成功！
echo ================================
echo 位置: %PLUGIN_DIR%
echo.
echo 下一步操作:
echo 1. 打开 Obsidian
echo 2. 进入 设置 ^> 社区插件
echo 3. 如果启用了安全模式,请先关闭
echo 4. 点击"刷新"按钮或重启 Obsidian
echo 5. 启用 "TableView Enhanced" 插件
echo.
pause

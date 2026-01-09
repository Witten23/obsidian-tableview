#!/bin/bash

# Obsidian 插件部署脚本

# 设置目标目录
PLUGIN_DIR="D:/个人资料/obsidian/知识库/.obsidian/plugins/obsidian-tableview"

# 创建插件目录(如果不存在)
mkdir -p "$PLUGIN_DIR"

# 复制必需的文件
echo "Copying files to Obsidian plugin directory..."

# 复制 main.js
cp main.js "$PLUGIN_DIR/main.js"
echo "✓ Copied main.js"

# 复制 manifest.json
cp manifest.json "$PLUGIN_DIR/manifest.json"
echo "✓ Copied manifest.json"

# 复制样式文件
cp styles/main.css "$PLUGIN_DIR/styles.css"
echo "✓ Copied styles.css"

echo ""
echo "✅ Plugin deployed successfully!"
echo "📍 Location: $PLUGIN_DIR"
echo ""
echo "Next steps:"
echo "1. Open Obsidian"
echo "2. Go to Settings > Community plugins"
echo "3. Disable Safe Mode if enabled"
echo "4. Click 'Reload' or restart Obsidian"
echo "5. Enable 'TableView Enhanced' plugin"

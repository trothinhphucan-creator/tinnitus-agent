#!/bin/bash
# ============================================================
# Tinnitus Agent — Start Script
# Tự động vá lỗi Node.js v25 và khởi động Metro Bundler
# ============================================================

echo "🔧 Đang vá Metro cho Node.js v25..."
node scripts/patch-metro.js

echo ""
echo "🚀 Đang khởi động Expo với Tunnel..."
npm start --workspace=apps/mobile -- --tunnel

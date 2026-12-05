#!/bin/bash
# Cài bot thành dịch vụ chạy nền, tự khởi động lại: ./install-service.sh <tên hồ sơ>   (mặc định: default)
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
P="${1:-default}"
NODE="$(command -v node)" || { echo "Chưa cài Node.js (cần bản 18 trở lên)."; exit 1; }
[ -f "$HOME/.zalo_claude/$P/credentials.json" ] || { echo "Chưa đăng nhập hồ sơ '$P'. Chạy trước: npm run login -- --profile $P"; exit 1; }
[ -f "$HOME/.zalo_claude/$P/config.json" ] || { echo "Chưa có $HOME/.zalo_claude/$P/config.json (chép từ examples/config.json rồi sửa ownerUid)."; exit 1; }
mkdir -p "$HOME/.config/systemd/user"
sed "s#__DIR__#$PWD#; s#__NODE__#$NODE#" systemd/zalo-claude@.service > "$HOME/.config/systemd/user/zalo-claude@.service"
systemctl --user daemon-reload
systemctl --user enable --now "zalo-claude@$P.service"
echo "Đã chạy: zalo-claude@$P.service   (xem nhật ký: journalctl --user -u zalo-claude@$P -f)"

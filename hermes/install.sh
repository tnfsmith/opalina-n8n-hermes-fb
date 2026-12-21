#!/usr/bin/env bash
# Cài 2 skill Opalina cho Hermes Agent (chạy trên máy Hermes 192.168.1.7, user chạy Hermes).
# Dùng: bash hermes/install.sh [profile]   (mặc định profile opalina_cskh)
set -euo pipefail
PROFILE="${1:-opalina_cskh}"
SRC="$(cd "$(dirname "$0")" && pwd)/skills"
HERMES_HOME="${HERMES_HOME:-$HOME/.hermes}"
# Hermes đọc skill chung ở ~/.hermes/skills và skill riêng profile ở ~/.hermes/profiles/<profile>/skills (nếu bản Hermes hỗ trợ profile).
for DEST in "$HERMES_HOME/skills/opalina" "$HERMES_HOME/profiles/$PROFILE/skills/opalina"; do
  if [ -d "$(dirname "$DEST")" ] || [ "$DEST" = "$HERMES_HOME/skills/opalina" ]; then
    mkdir -p "$DEST"
    rm -rf "$DEST/opalina-fb-content" "$DEST/opalina-event-visual"
    cp -r "$SRC/opalina-fb-content" "$SRC/opalina-event-visual" "$DEST/"
    echo "Đã chép skill vào $DEST"
  fi
done
echo "Khởi động lại Hermes (gateway/API server) để nạp skill, rồi thử: hermes chat -q '/opalina-fb-content viết bài cho bông tai nụ Moissanite xanh lá'"

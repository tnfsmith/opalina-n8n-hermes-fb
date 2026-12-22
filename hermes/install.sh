#!/usr/bin/env bash
# Cài 3 skill Opalina cho một profile Hermes Agent (chạy trên máy Hermes 192.168.1.7, đúng user chạy Hermes).
# Dùng: bash hermes/install.sh [profile]      (mặc định opalina_cskh; "default" = profile mặc định)
# Mỗi profile Hermes là một HERMES_HOME riêng có thư mục skills/ riêng:
#   profile mặc định : ~/.hermes/skills/<category>/<skill>/SKILL.md
#   profile có tên   : ~/.hermes/profiles/<profile>/skills/<category>/<skill>/SKILL.md
# Repo này dùng category "opalina", nên với opalina_cskh:
#   ~/.hermes/profiles/opalina_cskh/skills/opalina/opalina-fb-content/{SKILL.md,references/}
#   ~/.hermes/profiles/opalina_cskh/skills/opalina/opalina-event-visual/{SKILL.md,references/}
#   ~/.hermes/profiles/opalina_cskh/skills/opalina/opalina-web-product/{SKILL.md,references/}
set -euo pipefail
PROFILE="${1:-opalina_cskh}"
SRC="$(cd "$(dirname "$0")" && pwd)/skills"
ROOT="${HERMES_ROOT:-$HOME/.hermes}"
if [ "$PROFILE" = "default" ]; then HOME_DIR="$ROOT"; else HOME_DIR="$ROOT/profiles/$PROFILE"; fi
[ -d "$HOME_DIR" ] || { echo "Không thấy $HOME_DIR (profile '$PROFILE' chưa có?). Xem: hermes profile list" >&2; exit 1; }
DEST="$HOME_DIR/skills/opalina"
mkdir -p "$DEST"
for s in opalina-fb-content opalina-event-visual opalina-web-product; do
  rm -rf "$DEST/$s"; cp -r "$SRC/$s" "$DEST/"; echo "Đã cài $DEST/$s"
done
echo "Khởi động lại Hermes (gateway/API server của profile $PROFILE) để nạp skill."
echo "Kiểm: hermes -p $PROFILE skills list | grep opalina   (hoặc hỏi Hermes: 'What skills do you have?')"

#!/usr/bin/env bash
# Cài 3 skill Opalina cho một profile Hermes Agent rồi đối chiếu version (chạy trên máy Hermes 192.168.1.7, đúng user chạy Hermes).
# Dùng: bash hermes/install.sh [profile]          cài hoặc cập nhật, in version trước và sau của từng skill
#       bash hermes/install.sh [profile] --kiem   chỉ đối chiếu, không đổi gì
# Mặc định profile opalina_cskh; "default" = profile mặc định. Dòng cuối ghi ĐỦ là xong, ghi THIẾU thì lệnh trả lỗi.
# Mỗi profile Hermes là một HERMES_HOME riêng có thư mục skills/ riêng:
#   profile mặc định : ~/.hermes/skills/<category>/<skill>/SKILL.md
#   profile có tên   : ~/.hermes/profiles/<profile>/skills/<category>/<skill>/SKILL.md
# Repo này dùng category "opalina", nên với opalina_cskh:
#   ~/.hermes/profiles/opalina_cskh/skills/opalina/opalina-fb-content/{SKILL.md,references/}
#   ~/.hermes/profiles/opalina_cskh/skills/opalina/opalina-event-visual/{SKILL.md,references/}
#   ~/.hermes/profiles/opalina_cskh/skills/opalina/opalina-web-product/{SKILL.md,references/}
set -euo pipefail
PROFILE="opalina_cskh"; KIEM=0
for a in "$@"; do case "$a" in --kiem) KIEM=1 ;; -*) echo "Không hiểu '$a'. Dùng: bash hermes/install.sh [profile] [--kiem]" >&2; exit 2 ;; *) PROFILE="$a" ;; esac; done
REPO="$(cd "$(dirname "$0")/.." && pwd)"; SRC="$REPO/hermes/skills"
ROOT="${HERMES_ROOT:-$HOME/.hermes}"
if [ "$PROFILE" = "default" ]; then HOME_DIR="$ROOT"; else HOME_DIR="$ROOT/profiles/$PROFILE"; fi
[ -d "$HOME_DIR" ] || { echo "Không thấy $HOME_DIR (profile '$PROFILE' chưa có?). Xem: hermes profile list" >&2; exit 1; }
DEST="$HOME_DIR/skills/opalina"
ban() { local v=""; [ -f "$1/SKILL.md" ] && v="$(sed -n 's/^version:[[:space:]]*//p' "$1/SKILL.md" | head -n 1 | tr -d '\r')"; echo "${v:-chua-co}"; }
[ "$KIEM" = 1 ] || mkdir -p "$DEST"
DUNG=0; TONG=0; BANG=""
for s in opalina-fb-content opalina-event-visual opalina-web-product; do
  TRUOC="$(ban "$DEST/$s")"; CAN="$(ban "$SRC/$s")"
  if [ "$KIEM" = 0 ]; then rm -rf "$DEST/$s"; cp -r "$SRC/$s" "$DEST/"; fi
  NAY="$(ban "$DEST/$s")"; TONG=$((TONG + 1)); KQ="SAI VERSION"
  # Đúng số version chưa đủ: từng tệp trong references/ cũng phải giống bản trong repo.
  if [ "$NAY" = "$CAN" ] && [ "$CAN" != "chua-co" ]; then if diff -rq "$SRC/$s" "$DEST/$s" >/dev/null 2>&1; then KQ="DUNG"; DUNG=$((DUNG + 1)); else KQ="LECH TEP"; fi; fi
  BANG="$BANG$(printf '%-22s %-10s %-10s %-10s %s' "$s" "$TRUOC" "$NAY" "$CAN" "$KQ")
"
done
COMMIT="$(git -C "$REPO" log -1 --format='%h ngày %cd' --date=format-local:'%d/%m/%Y %H:%M' 2>/dev/null || echo 'không rõ')"
echo
echo "Version skill của profile $PROFILE (repo: commit $COMMIT)"
printf '%-22s %-10s %-10s %-10s %s\n' "SKILL" "TRUOC" "DANG CAI" "CAN CO" "KET QUA"
printf '%s' "$BANG"
echo
if [ "$DUNG" != "$TONG" ]; then
  echo "THIẾU: mới đúng $DUNG/$TONG skill. Chạy lại: git pull && bash hermes/install.sh $PROFILE" >&2; exit 1
fi
echo "ĐỦ $DUNG/$TONG skill đúng version trong repo."
if [ "$KIEM" = 0 ]; then
  echo "Khởi động lại Hermes để nạp skill:  hermes -p $PROFILE gateway restart"
  echo "Kiểm lại version bất cứ lúc nào:    bash hermes/install.sh $PROFILE --kiem"
fi

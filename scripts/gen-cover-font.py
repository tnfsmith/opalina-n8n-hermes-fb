# Sinh data/cover-font.json. Tải trước 3 gói npm (giấy phép OFL) vào great-vibes/ playfair-display/ be-vietnam-pro/:
#   npm pack @fontsource/great-vibes @fontsource/playfair-display @fontsource/be-vietnam-pro  (giải nén mỗi gói vào thư mục cùng tên)
#   pip install fonttools brotli && python3 /đường/dẫn/repo/scripts/gen-cover-font.py  → cover-font.json ở thư mục đang đứng, chép vào data/
import json,re,sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.cu2quPen import Cu2QuPen
# Tiêu đề viết tay lấy thẳng từ data/cover-kit.json (mọi dịp, mọi kiểu trang trí) nên thêm tiêu đề mới chỉ cần chạy lại tệp này.
import os
KIT=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"../data/cover-kit.json"),encoding="utf8"))
HEAD=["Ưu Đãi Cuối Tuần"]+[x["title"] for k,v in KIT.items() if k!="_doc" for x in [v,*v.get("kieu",{}).values()] if x.get("title")]
CAP="TINH HOA NGỌC TRAI · NGHỆ THUẬT CHẾ TÁC TRANG SỨC BẠC ĐÁ QUÝ OPALINA 0123456789/&.–BẠC S925"
# Chữ đậm không chân cho nhãn khuyến mãi và giá. Chữ hoa đủ bảng chữ Việt để nhãn tự đặt cũng in được.
VOWEL="AĂÂEÊIOÔƠUƯY"
import unicodedata
SANS=''.join(sorted(set("ABCDEFGHIJKLMNOPQRSTUVWXYZĐ"+''.join(unicodedata.normalize('NFC',v+t) for v in VOWEL for t in ('','\u0300','\u0301','\u0303','\u0309','\u0323'))+"0123456789.,:%-+/&!·–đ"+"giá niêm yết gốc tiết kiệm giảm đến hết còn chỉ")-{" "}))
def glyphs(files,text,scale):
  out={}
  need=set(text)
  for f in files:
    t=TTFont(f);cm=t.getBestCmap();gs=t.getGlyphSet();k=scale/t['head'].unitsPerEm
    for c in list(need):
      if ord(c) not in cm: continue
      need.discard(c);g=cm[ord(c)];p=DecomposingRecordingPen(gs);gs[g].draw(p)
      s='';
      for op,a in p.value:
        n=lambda q:f"{round(q[0]*k)} {round(-q[1]*k)}"
        if op=='moveTo': s+='M'+n(a[0])
        elif op=='lineTo': s+='L'+n(a[0])
        elif op=='curveTo': s+='C'+' '.join(n(x) for x in a)
        elif op=='qCurveTo':
          a=list(a)
          for i in range(len(a)-1):
            c0=a[i]; e=a[i+1] if i==len(a)-2 else ((a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2)
            s+='Q'+n(c0)+' '+n(e)
        elif op in('closePath','endPath'): s+='Z'
      out[c]=[round(gs[g].width*k),s.replace(' -','-')]
  print('thiếu',need,file=sys.stderr)
  return out
d={'_doc':'Nét chữ (vector) dựng sẵn từ Great Vibes, Playfair Display và Be Vietnam Pro (giấy phép OFL 1.1) để chữ tiếng Việt trên bìa luôn đúng chính tả. Đơn vị: 500/em. Sinh bằng fonttools; chỉ có các ký tự dùng trong tiêu đề bìa (data/cover-kit.json) và nhãn khuyến mãi (sans).',
 'script':glyphs([f'great-vibes/package/files/great-vibes-{s}-400-normal.woff2' for s in('latin','latin-ext','vietnamese')],''.join(HEAD)+'0123456789.',500),
 'serif':glyphs([f'playfair-display/package/files/playfair-display-{s}-400-normal.woff2' for s in('latin','latin-ext','vietnamese')],CAP,500),
 'sans':glyphs([f'be-vietnam-pro/package/files/be-vietnam-pro-{s}-800-normal.woff2' for s in('latin','latin-ext','vietnamese')],SANS,500)}
json.dump(d,open('cover-font.json','w'),ensure_ascii=False,separators=(',',':'))

# Sinh data/cover-font.json. Tải trước 3 gói npm (giấy phép OFL) vào great-vibes/ playfair-display/ be-vietnam-pro/:
#   npm pack @fontsource/great-vibes @fontsource/playfair-display @fontsource/be-vietnam-pro  (giải nén mỗi gói vào thư mục cùng tên)
#   pip install fonttools brotli && python3 gen-cover-font.py  → cover-font.json, chép vào data/
import json,re,sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.cu2quPen import Cu2QuPen
HEAD=["Quà Giáng Sinh","Chào Năm Mới","Xuân An Khang","Gửi Người Thương","Dành Tặng Nàng","Gửi Mẹ Yêu","Trăng Rằm Sum Vầy","Gửi Trao Yêu Thương","Tri Ân Thầy Cô","Nét Đẹp Việt","Mừng Quốc Khánh","Mừng Đại Lễ","Ngày Đôi Rực Rỡ","Black Friday","Ưu Đãi Cuối Tuần","Tinh Hoa Ngọc Trai","Dấu Ấn Tinh Tế","Dấu Ấn Riêng Nàng","Tri Ân Khách Hàng","Mùa Tạ Ơn"]
CAP="TINH HOA NGỌC TRAI · NGHỆ THUẬT CHẾ TÁC TRANG SỨC BẠC ĐÁ QUÝ OPALINA 0123456789/&.–BẠC S925"
# Chữ đậm không chân cho nhãn khuyến mãi và giá. Chữ hoa đủ bảng chữ Việt để nhãn tự đặt cũng in được.
VOWEL="AĂÂEÊIOÔƠUƯY"
import unicodedata
SANS=''.join(sorted(set("ABCDEFGHIJKLMNOPQRSTUVWXYZĐ"+''.join(unicodedata.normalize('NFC',v+t) for v in VOWEL for t in ('','\u0300','\u0301','\u0303','\u0309','\u0323'))+"0123456789.,:%-+/&!·–đ"+"giá niêm yết tiết kiệm đến hết còn chỉ")-{" "}))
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

# Ghép các bìa mẫu của một dịp thành một tấm, tên style ghi bên dưới. gen-style-anh.mjs gọi, không chạy riêng.
import json, sys
from PIL import Image, ImageDraw, ImageFont
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'
d = json.load(open(sys.argv[1], encoding='utf8')); dam, thuong = ImageFont.truetype(F % '-Bold', 15), ImageFont.truetype(F % '', 12)
def gon(v, s, f, w):
    if v.textlength(s, font=f) <= w: return s
    while v.textlength(s + '…', font=f) > w: s = s[:-1]
    return s.rstrip() + '…'
for b in d['bang']:
    o, cot = b['o'], 4 if len(b['o']) > 6 else 3; w, h, le, cao = o[0]['w'], o[0]['h'], 14, 48; hang = -(-len(o) // cot)
    im = Image.new('RGB', (cot * (w + le) + le, hang * (h + cao + le) + le), '#f6f1ea'); v = ImageDraw.Draw(im)
    for i, x in enumerate(o):
        X, Y = le + (i % cot) * (w + le), le + (i // cot) * (h + cao + le); im.paste(Image.frombytes('RGB', (w, h), open(x['f'], 'rb').read()), (X, Y))
        v.text((X, Y + h + 6), gon(v, x['ten'], dam, w), fill='#3b2a20', font=dam); v.text((X, Y + h + 27), gon(v, x['phu'], thuong, w), fill='#7d6a5c', font=thuong)
    im.save(d['dich'] + '/' + b['th'] + '.jpg', quality=82, progressive=True)

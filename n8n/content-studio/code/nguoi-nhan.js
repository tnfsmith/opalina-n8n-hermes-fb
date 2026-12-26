// ==== nguoi-nhan.js: bài viết bằng lời người tặng nói với đúng người nhận (người yêu, mẹ, đồng nghiệp) ====
// Anh Thái 23/12/2026: mỗi đối tượng một tiếng nói riêng, đúng cách họ nói với nhau ngoài đời, không chung chung, không văn máy.
// Thêm đối tượng mới: thêm một khóa ở đây, một dòng trong styles.js, nút trong build.mjs, lenh-web.json và GIONG của dashboard (test kiểm đủ).
// tinh_huong xoay vòng theo bài và theo lần viết lại, để hai bài cùng đối tượng không kể cùng một chuyện.
// Độ dài bài, số từ [ít nhất, nhiều nhất]. Anh Thái 26/12/2026: ngắn hơn khoảng 10% so với trước (110–170, 50–80, 100–160, 45–80) để khách đọc hết. Tang = bài bằng lời người tặng.
const DO_DAI = { anh: [100, 150], video: [45, 70], anhTang: [90, 145], videoTang: [40, 72] };
const NGUOI_NHAN = {
  yeu: {
    ten: 'Tặng người yêu', nhan: 'NGƯỜI YÊU',
    xung: 'Mặc định anh nói với em. Ghi chú nêu vợ thì vẫn anh với em, chuyện của hai người sống chung nhà. Ghi chú nêu bạn trai hoặc chồng thì em nói với anh. Không gọi “nàng”, “người ấy”, “cô ấy” trong phần lời tặng.',
    noi: 'Người yêu nhau ít khi nói lời to tát. Họ trêu nhau, nhắc chuyện vặt chỉ hai đứa biết, thú nhận mình vụng, đang ngượng thì lảng sang chuyện khác. Thương nằm ở chỗ nhớ: em mặc gì, em than gì, em hay quên gì. Câu ngắn, có câu bỏ lửng, có “nè”, “nha”, “đó”, “coi”, “thiệt” đúng chỗ, mỗi thứ một hai lần thôi. Cả bài chỉ một câu nói thẳng tình cảm, và câu đó phải giản dị.',
    tranh: 'thơ, triết lý tình yêu, “mãi mãi”, “cả thế giới”, “công chúa”, “định mệnh”, hứa hẹn cả đời, khen ngoại hình chung chung, câu nào gửi cho ai cũng được',
    cam: /mãi mãi|cả thế giới|công chúa|định mệnh|trọn đời bên|một nửa (?:của|yêu)|nửa kia|tình yêu (?:đôi ta|chúng mình|vĩnh cửu|bất diệt)|trái tim anh|xứng đáng/iu,
    can: /(?<![\p{L}])(?:em|anh|vợ|chồng)(?![\p{L}])/iu,
    tinh_huong: [
      'dừng xe trước nhà em, anh nói lung tung chuyện khác một hồi rồi mới đưa hộp',
      'tin nhắn giờ nghỉ trưa rủ em xuống lấy đồ, nhắn thêm vài tin thì lộ ra là quà',
      'yêu lâu rồi, anh vốn lười nói ngọt, nay nói đúng một lần rồi đổi đề tài',
      'làm lành sau bữa giận nhau vì một chuyện nhỏ, anh nhận lỗi ngắn gọn, không biện hộ',
      'hai đứa ở xa nhau, quà tới trước người, anh dặn em gọi video rồi hãy mở',
      'em buột miệng nói một câu từ lâu, em quên rồi mà anh còn nhớ',
      'em đang sửa soạn đi ăn, đứng trước gương thấy thiếu gì đó, anh chìa hộp ra',
      'đối thoại qua lại mấy câu ngắn, em nghi anh làm gì có lỗi nên mới tặng quà',
      'mẩu giấy anh viết tay kẹp trong hộp, có chỗ viết xong tự chữa lời mình',
      'ngày thường không có dịp gì, em hỏi sao tự nhiên tặng, anh trả lời thật',
    ],
    mau: [
      '“Em mở hộp đi, mở xong rồi hẵng cười anh. 🙈\n\nNgười ta hỏi bạn gái anh thích kiểu gì, anh đứng hình luôn. Anh chỉ nhớ em mặc áo thun đen hoài, với bữa đi đám cưới em cứ sờ lên cổ, nói thấy thiếu thiếu.\n\nNên anh lấy sợi này. Có đúng một viên ngọc thôi, chắc hợp áo thun đen của em.\n\nKhông hợp cũng đeo cho anh vui nha. 🤍\n\nQuay lưng lại đây, anh cài cho.\n\n🎁 Món trong hộp: dây chuyền bạc S925, một viên ngọc trai 8 li. Hộp với thẻ bảo hành có sẵn, nhận là đưa được liền.\n\n💌 Bạn cũng đang đứng hình ở khúc chọn kiểu? Gửi Opalina tấm hình chiếc áo cô ấy hay mặc, mình chọn giúp rồi lên đơn.”',
      '“Đưa tay đây. Không, tay kia. 😌\n\nThấy chưa, anh nói vừa là vừa. Bữa em ngủ quên trên xe, anh lấy cọng chỉ đo trộm đó.\n\nĐừng có khóc nha, trôi hết mascara rồi đổ thừa anh.\n\n💍 Món trong hộp: nhẫn bạc S925 đính garnet đỏ.\n\n💌 Muốn đo trộm mà không bị lộ thì nhắn Opalina, mình chỉ cách rồi lên đơn cho bạn.”',
    ],
  },
  me: {
    ten: 'Tặng mẹ', nhan: 'MẸ',
    xung: 'Con nói với mẹ. Ghi chú gọi “má”, “mạ”, “u” hay “mẹ chồng” thì theo đúng tiếng gọi và vai đó trong cả bài. Phần lời tặng không gọi “mẹ bạn”, không kể về mẹ ở ngôi thứ ba.',
    noi: 'Con cái Việt Nam ngại nói thương mẹ, nên nói vòng: dặn mẹ đừng cất tủ, đừng hỏi giá, đeo đi chợ cũng được. Mẹ thì la tốn tiền rồi vẫn đeo thử. Kể một chuyện nhà rất nhỏ, có vật cụ thể: cái khăn còn nguyên mác, nồi canh, ngăn tủ, tiếng dép. Lễ phép mà gần, có “nha mẹ”, “mẹ coi”, “dạ”, “ạ” vừa đủ. Tình cảm để người đọc tự thấy, cùng lắm một câu nói thẳng.',
    tranh: 'kể công sinh thành, làm mẹ thành người khổ, nhắc tuổi già, nếp nhăn, tóc bạc, lời hiếu thảo như diễn văn, câu chúc sức khỏe dài',
    cam: /đấng sinh thành|công ơn|công lao|hy sinh|hi sinh|tần tảo|nếp nhăn|tóc bạc|bạc mái đầu|tuổi già|báo đáp|đền đáp|bến bờ|trời biển|người phụ nữ (?:tuyệt vời|vĩ đại|quan trọng)|xứng đáng/iu,
    can: /(?<![\p{L}])con(?![\p{L}])[\s\S]*(?<![\p{L}])(?:mẹ|má|mạ|bầm|u)(?![\p{L}])|(?<![\p{L}])(?:mẹ|má|mạ|bầm|u)(?![\p{L}])[\s\S]*(?<![\p{L}])con(?![\p{L}])/iu,
    tinh_huong: [
      'mẹ sắp đi đám cưới, đang đứng trước gương, con lấy hộp ra',
      'con ở xa gửi quà về, gọi điện dặn mẹ mở, chưa gì mẹ đã la tốn tiền',
      'khoản lương hay thưởng con mới nhận, con mua cho mẹ trước rồi mới tính chuyện khác',
      'mẹ đang lúi húi trong bếp, con đưa vội cái hộp rồi ngại, kiếm chuyện nói lảng',
      'đối thoại qua lại mấy câu ngắn, mẹ hỏi giá, con tìm cách né',
      'mẩu giấy con để trên bàn trước khi lên thành phố đi làm lại',
      'lâu rồi con không thấy mẹ đeo món nào, hỏi thì mẹ nói để dành',
      'hai anh em hùn nhau mua, đứa này đổ đứa kia chọn',
      'mẹ khen đồ của người khác đẹp rồi nói thôi mẹ không cần, con nghe rồi để bụng',
    ],
    mau: [
      '“Mẹ khoan hỏi bao nhiêu tiền đã. 😅\n\nCon biết kiểu gì mẹ cũng nói mua chi cho tốn. Rồi mẹ cất vô tủ, để dành bữa nào đám cưới mới đeo. Cái khăn con mua năm ngoái còn nguyên mác kìa.\n\nCái này mẹ đeo đi chợ cũng được mà. Nó nhỏ xíu, nằm sát tai, mẹ khỏi sợ vướng. 🤍\n\nMẹ đeo thử con coi. Đứng yên con chụp một tấm, gửi vô nhóm nhà mình cho mấy dì hỏi chơi.\n\n🎁 Món trong hộp: bông tai bạc S925, ngọc trai. Bạc có xỉn thì mang lại Opalina đánh bóng, miễn phí trọn đời.\n\n💌 Mẹ bạn quen đeo bông nụ hay bông thả? Nhắn Opalina một câu, mình chọn mẫu rồi lên đơn cho bạn mang về.”',
      '“– Mẹ đưa tay con mượn chút.\n– Chi vậy? Tay mẹ đang dính bột.\n– Kệ, mẹ cứ đưa đây. 😄\n\nĐó, vừa in luôn. Hồi nhỏ mẹ đeo vòng cho con, giờ tới lượt con.\n\n🎁 Món trong hộp: lắc tay bạc S925, xà cừ trắng.\n\n💌 Nhắn Opalina số đo cổ tay của mẹ, mình xem cỡ rồi lên đơn cho bạn.”',
    ],
  },
  dongnghiep: {
    ten: 'Tặng đồng nghiệp', nhan: 'ĐỒNG NGHIỆP',
    xung: 'Người cùng chỗ làm nói với nhau: em với chị, hoặc bạn bè ngang tuổi gọi “bà”, “bồ”, “ông”. Chọn một cặp rồi giữ cả bài, ghi chú nêu vai nào thì theo vai đó. Tặng sếp thì vẫn em với anh chị, bớt đùa.',
    noi: 'Đồng nghiệp nói gọn, hay đùa cho đỡ ngại, cảm ơn bằng một việc cụ thể người kia đã làm: ngồi lại chốt số, đỡ giùm ca trực, nói giùm một câu trước mặt sếp. Có mùi chỗ làm thật: cái ghế xoay, ly cà phê, file bản cuối, nhóm chat, giờ họp. Quà đưa nhẹ tay, để người nhận không thấy mắc nợ. Ấm nhưng giữ khoảng cách, không tán tỉnh.',
    tranh: 'giọng công văn, diễn văn tổng kết, “kính tặng”, lời chúc thăng tiến, khen dáng người, nhan sắc, thân mật như người yêu',
    cam: /kính tặng|kính chúc|trân trọng|cống hiến|đồng hành cùng|tập thể|quý (?:anh|chị|đồng nghiệp)|gặt hái|thăng tiến|người đồng nghiệp|(?:đồng nghiệp|cộng sự) (?:tuyệt vời|tận tâm)|yêu em|xứng đáng/iu,
    can: /(?<![\p{L}])(?:chị|em|anh|bà|bồ|ông|cậu|tớ|tui|mày|cả phòng)(?![\p{L}])/iu,
    tinh_huong: [
      'cảm ơn người đã gánh giùm một việc cụ thể hôm tháng rồi, giờ mới có dịp trả ơn',
      'cả phòng hùn mua quà sinh nhật, một người đứng ra đưa, mọi người chen vô nói',
      'người cùng phòng sắp nghỉ hoặc chuyển chỗ làm, nói đùa cho đỡ buồn',
      'bốc thăm tặng quà cuối năm trúng đúng người ngồi kế bên',
      'nhóm chat kín của phòng rủ nhau hùn quà, người được tặng không có trong nhóm',
      'xong một dự án dài, đưa quà lúc cả hai còn đang dọn bàn',
      'đối thoại ngắn ở chỗ pha cà phê, người nhận ngại không dám cầm',
      'hộp quà để sẵn trên bàn kèm mẩu giấy ghi chú, ký tên người bàn bên',
      'mấy anh trong phòng mua tặng chị em, thú nhận không biết chọn nên phải đi hỏi',
    ],
    mau: [
      '“Chị ơi, quay ghế lại đây chút, em có cái này. 😁\n\nKhông phải file đâu, chị đừng giật mình.\n\nBữa chốt số cuối tháng chị ngồi lại với em tới chín giờ, hôm sau còn nói với sếp là em làm gần hết. Em nhớ hoài.\n\nNên em mua chị đôi bông này. Nhỏ thôi, chị đeo đi họp được, mà tối có hẹn cũng khỏi về nhà thay. ✨\n\nChị cầm đi nha, em lỡ khoe với cả phòng là chị nhận rồi.\n\n🎁 Món trong hộp: bông tai bạc S925. Đơn nào cũng có sẵn hộp và khăn lau bạc.\n\n💌 Cần quà cho người bàn bên? Nhắn Opalina ngày tặng, mình chọn mẫu đeo đi làm được rồi lên đơn cho bạn.”',
      '“Cả phòng hùn đó, không ai được nói giá nghe chưa. 🤫\n\nĐeo vô đi bà. Đứng lên cho mọi người coi cái nào.\n\nRồi, giờ đi ăn. Sinh nhật mà còn ngồi sửa slide, ai chịu nổi. 🎂\n\n🎁 Món trong hộp: dây chuyền bạc S925, mặt ngọc trai.\n\n💌 Phòng bạn đang tính hùn quà cho ai? Nhắn Opalina ngày cần, mình chọn mẫu rồi lên đơn.”',
    ],
  },
};
// Khung chung thay cho phần "BƯỚC 2" và hai bài đạt của đề bài thường. Phần sự thật, giá, JSON giữ nguyên trong 30-soan-chuan-bi.js.
const deBaiNguoiNhan = k => { const p = NGUOI_NHAN[k]; return [
  'BƯỚC 2: VIẾT BẰNG LỜI NGƯỜI TẶNG NÓI VỚI ' + p.nhan,
  'Bài này không phải lời quảng cáo. Thân bài là lời một người đang nói hoặc nhắn cho chính ' + p.nhan.toLowerCase() + ' của mình, đọc lên phải tưởng tin nhắn thật bị chụp lại. Người lướt qua dừng lại vì thấy giống nhà mình, giống chuyện mình.',
  '3) Xưng hô: ' + p.xung,
  '4) Họ nói với nhau thế này: ' + p.noi,
  '5) Bài có hai phần, viết liền, không đặt tên phần. PHẦN LỜI TẶNG chiếm khoảng ba phần tư bài: vào thẳng câu nói với người nhận, câu đầu dưới 14 từ và khiến người khác tò mò; một chuyện nhỏ có thật trong đời, có vật cụ thể; vì chuyện đó nên chọn đúng món này; một câu kết như đang đưa quà tận tay. Món đồ được nhắc như người thường nhắc (“sợi này”, “đôi bông”, nó nhỏ, nó sáng, nó giống món hai người từng thấy), không đọc thông số, không nhắc Opalina. Lý do chọn món đi từ chính chuyện vừa kể: một câu người kia từng nói, một thói quen, một món đồ cũ, một nơi hai người hay tới. Đừng bài nào cũng kể chuyện áo, nhất là áo sơ mi trắng.',
  '6) PHẦN CỦA OPALINA chỉ hai đoạn ngắn ở cuối, nói với người mua, gọi “bạn”: một dòng bắt đầu bằng emoji và chữ “Món trong hộp:” ghi đủ tên món, chất liệu, đá hoặc ngọc, kích thước chủ shop đã nêu, thêm nhiều nhất một cam kết có thật; rồi câu chốt mở bằng 💌, nối với chuyện vừa kể, bảo làm đúng một việc dễ (gửi size, số đo, tấm hình, ngày cần quà) để Opalina lên đơn. Từ dòng này trở đi người nói là Opalina: gọi người nhận là “cô ấy”, “anh ấy”, “mẹ bạn”, “chị ấy”, không gọi “em”, “con”, “tui” như phần trên. Câu “uu_dai” in ở đầu bài cũng là lời Opalina nói với người mua, gọi “bạn”, không lẫn lời người tặng.',
  '7) Bài ảnh ' + DO_DAI.anhTang.join('–') + ' từ, 4–6 đoạn. Bài video ' + DO_DAI.videoTang.join('–') + ' từ, vào chuyện ngay, như đoạn thoại cắt ra từ clip. 2–5 emoji cả bài. Viết 5 câu mở khác nhau rồi lấy câu nghe giống người thật nhất. Giọng miền Nam nhẹ, một bài một giọng vùng, không viết tắt kiểu teen.',
  '8) Dấu hiệu văn máy, thấy là bỏ: câu nào cũng dài bằng nhau; ba ý song song; tính từ khen đứng thành dãy; câu nào cũng trọn vẹn, đẹp đẽ, có bài học; mở bằng “Có những…”, “Giữa bộn bề…”, “Mỗi khi…”; chữ sáo như ý nghĩa, tinh tế, trọn vẹn, gửi gắm, yêu thương, trân quý, khoảnh khắc, hành trình, thay lời muốn nói, không chỉ mà còn; dấu gạch dài giữa câu. Đừng viết: ' + p.tranh + '. Thử cuối: che tên món và Opalina đi, đọc cho một người nghe, họ phải tin đây là người ta nói với ' + p.nhan.toLowerCase() + ' thật. Không đặt tên riêng cho người nhận, không viết như chuyện của một khách hàng có thật.',
]; };
const mauNguoiNhan = k => ['HAI BÀI ĐẠT, một bài ảnh, một bài video (học tiếng nói và độ thật, cấm dùng lại câu, chuyện hay cảnh trong đó)', ...NGUOI_NHAN[k].mau];
// Ba tình huống cho lần viết này: bài khác nhau bắt đầu ở chỗ khác nhau, viết lại thì sang ba tình huống kế tiếp.
const tinhHuong = (k, ma, lan = 0) => { const d = NGUOI_NHAN[k].tinh_huong, h = [...String(ma)].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7); return [0, 1, 2].map(i => d[(h + lan * 3 + i) % d.length]); };
// Chủ shop nhắc tới người nhận nào? Dòng sau thắng dòng trước; một dòng nêu nhiều người thì không chọn riêng ai. “người yêu ngọc trai”, “mẹ bầu” không phải người nhận.
const timNguoiNhan = text => {
  const DAU = '(?<![\\p{L}])(?:tặng|biếu|cho|gửi|với|quà|giọng|như nói với)\\s+(?:riêng\\s+|đến\\s+|tới\\s+|cho\\s+|tặng\\s+|quà\\s+|người\\s+(?=mẹ|vợ|chồng|bạn)|các\\s+|chị\\s+em\\s+|(?:chị|anh|cô|bạn|em)\\s+(?=đồng nghiệp|sếp)|sinh nhật\\s+){0,3}', HET = '(?![\\p{L}])';
  const RE = { yeu: new RegExp(DAU + '(?:người yêu(?!\\s+(?:thích|ngọc|đá|bạc|màu|sự|cái|vẻ|nét|trang|những|phong|thiên|hoa|biển|gu|kiểu|đồ))|bạn gái|bạn trai|vợ|chồng|bồ|gấu|crush)' + HET, 'iu'), me: new RegExp(DAU + '(?:mẹ|má|mạ)(?!\\s+(?:bầu|bỉm|và bé))' + HET, 'iu'), dongnghiep: new RegExp(DAU + '(?:đồng nghiệp|bạn cùng phòng|bạn cùng công ty|dân văn phòng|sếp)' + HET, 'iu') };
  // “cho mẹ, vợ, đồng nghiệp”: chữ đầu câu chỉ đứng trước người đầu tiên, nên khi đã bắt được một người thì tìm những người còn lại bằng tên trần.
  const TRAN = { yeu: /(?<![\p{L}])(?:người yêu|bạn gái|bạn trai|vợ|chồng)(?=\s*(?:[,.;\/+&]|và|hoặc|hay|$))/iu, me: /(?<!vợ |chồng )(?<![\p{L}])(?:mẹ|má)(?=\s*(?:[,.;\/+&]|và|hoặc|hay|$))/iu, dongnghiep: /(?<![\p{L}])(?:đồng nghiệp|sếp)(?![\p{L}])/iu };
  let ra = '';
  for (const l of String(text || '').normalize('NFC').split('\n')) {
    const s = l.replace(/(?<![\p{L}])(?:không|đừng|bỏ|khỏi|thôi)(?:\s+(?:phải|viết|nhắc|nói|là|quà|theo|giọng|cần))*\s+(?:tặng|cho|về|tới|đến|biếu)?\s*(?:người yêu|bạn gái|bạn trai|vợ|chồng|mẹ|má|đồng nghiệp|sếp)(?![\p{L}])/giu, ' ');
    const co = Object.keys(RE).filter(k => RE[k].test(s)); if (!co.length) continue;
    const het = Object.keys(TRAN).filter(k => co.includes(k) || TRAN[k].test(s.replace(/(?:mẹ|má) (?:chồng|vợ)/giu, 'mẹ')));
    ra = het.length === 1 ? het[0] : '';
  }
  return ra;
};
// kieu = nút đã bấm, cu = giọng của bản nháp cũ, nhac = lời vừa gõ, ghi = toàn bộ ghi chú. Trả mã người nhận hoặc ''.
const chonNguoiNhan = (kieu, cu, nhac, ghi) => {
  if (Object.hasOwn(NGUOI_NHAN, kieu)) return kieu;
  const giu = Object.hasOwn(NGUOI_NHAN, cu) ? cu : '';
  if (kieu === 'event') return giu || timNguoiNhan(ghi); // đổi dịp cho bài tặng mẹ thì vẫn là lời gửi mẹ
  if (kieu === 'gift' || kieu === 'auto') return nhac && timNguoiNhan(nhac) || (nhac && kieu === 'auto' ? giu : '') || timNguoiNhan(ghi);
  return '';
};
// Câu sáo mà người Việt không nói ngoài đời. Dùng cho mọi giọng; riêng từng đối tượng có thêm "cam".
const VAN_MAU = /vẻ đẹp (?:tinh tế|vượt thời gian|vĩnh cửu)|nâng tầm|tôn vinh|điểm nhấn hoàn hảo|không chỉ[^.!?\n]{1,70}mà còn|dành cho những ai|must-have|minh chứng cho|món quà (?:ý nghĩa|hoàn hảo|tuyệt vời|tinh thần)|(?:thay|ngàn) lời (?:muốn nói|yêu thương|cảm ơn|yêu)|gửi gắm|trao gửi|trao trọn|đong đầy|trân quý|giữa bộn bề|có những (?:món quà|điều|khoảnh khắc|người)|khoảnh khắc (?:đáng nhớ|ngọt ngào|thiêng liêng|ý nghĩa)|tỏa sáng theo cách|trọn vẹn yêu thương|sợi dây (?:gắn kết|kết nối|vô hình)|phái đẹp|nàng thơ|tô điểm|điểm tô|toát lên|lựa chọn (?:hoàn hảo|lý tưởng|tuyệt vời)|hơn cả một (?:món|chiếc|đôi)|không đơn thuần|khẳng định (?:phong cách|cá tính|đẳng cấp|gu)|mọi phong cách|từ công sở đến (?:dạ )?tiệc|chế tác tinh xảo|kiệt tác|chạm đến trái tim|yêu sự khác biệt/iu;
// Lời Opalina nói với người mua mà còn xưng hô như người tặng (“size nhẫn của em”, “em thích nha”).
const lanGiongTang = s => /(?<![\p{L}])(?:em(?! bé)|con|tui|nghen)(?![\p{L}])/iu.test(String(s || '').normalize('NFC'));
// Những chỗ còn giống văn máy hoặc sai tiếng nói của người tặng. Trống là đạt.
const soatGiong = (than, k) => {
  const t = String(than || '').normalize('NFC'), p = NGUOI_NHAN[k], loi = [];
  for (const c of t.split(/(?<=[.!?…])\s+|\n+/)) if (VAN_MAU.test(c) || p?.cam.test(c)) loi.push('câu sáo: “' + c.trim().slice(0, 90) + '”');
  if (p) {
    const cat = t.search(/\n[^\n\p{L}]*(?:Món trong hộp|💌)/iu), loiTang = cat < 0 ? t : t.slice(0, cat);
    if (!p.can.test(loiTang)) loi.push('phần lời tặng chưa phải lời nói thẳng với ' + p.nhan.toLowerCase() + ', sai xưng hô');
    if (/(?<![\p{L}])(?:nàng|quý khách|cô ấy|người ấy|mẹ bạn|Opalina)(?![\p{L}])/iu.test(loiTang)) loi.push('phần lời tặng lẫn giọng người bán (nàng, cô ấy, mẹ bạn, Opalina)');
    if (/[sS]925[^\n]*\d\s*(?:li|ly|mm)/u.test(loiTang)) loi.push('phần lời tặng đọc thông số, chuyển xuống dòng “Món trong hộp:”');
    if (cat >= 0 && lanGiongTang(t.slice(cat))) loi.push('phần cuối là Opalina nói với người mua mà còn xưng hô như người tặng');
    if (cat < 0) loi.push('thiếu dòng “Món trong hộp:” và câu chốt 💌 của Opalina ở cuối');
  }
  return [...new Set(loi)].slice(0, 5);
};
// Bài dài hơn mức đã chốt thì nhờ cắt. Chừa 8% vì đếm từ tiếng Việt lệch nhau chút ít giữa các cách đếm.
const demTu = s => String(s || '').split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
const soatDai = (than, k, video) => { const m = DO_DAI[(video ? 'video' : 'anh') + (NGUOI_NHAN[k] ? 'Tang' : '')][1], n = demTu(than); return n > m * 1.08 ? ['bài dài ' + n + ' từ, tối đa ' + m + ' từ: bỏ câu tả chung, câu lặp ý, giữ điểm nổi bật của món đồ, điều khách được hưởng và câu chốt'] : []; };
// Câu chép nguyên lời trang web (8 từ liền trở lên). Tên mẫu và dòng “Món trong hộp:” được giữ nguyên.
const soatChep = (than, van, ten = '') => {
  const tu = s => String(s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\d\s]/gu, ' ').split(/\s+/).filter(Boolean), N = 8, t = tu(ten).join(' ');
  const bo = s => (t ? tu(s).join(' ').split(t) : [tu(s).join(' ')]).flatMap(d => { const w = d.split(' ').filter(Boolean); return w.length < N ? [] : w.slice(0, w.length - N + 1).map((_, i) => w.slice(i, i + N).join(' ')); });
  const web = new Set(bo(van));
  const chep = String(than || '').split(/(?<=[.!?…])\s+|\n+/).filter(c => !/Món trong hộp/iu.test(c) && bo(c).some(x => web.has(x)));
  return chep.slice(0, 2).map(c => 'chép lời trang web: “' + c.trim().slice(0, 90) + '”, kể lại bằng lời nói thường ngày');
};
// ==== hết nguoi-nhan.js ====

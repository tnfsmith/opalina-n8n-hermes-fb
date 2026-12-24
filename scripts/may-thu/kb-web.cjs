// Kịch bản trình duyệt cho xem-web.mjs (cần Playwright). In ra kết quả từng bước, ảnh chụp ở /tmp/1.png … 7.png.
const { chromium } = require('playwright'); const B='http://127.0.0.1:8099/#', S=async()=>JSON.parse(await (await fetch('http://127.0.0.1:8098/')).text());
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:950}});const loi=[];p.on('pageerror',e=>loi.push('ERR '+e.message));p.on('console',m=>m.type()==='error'&&loi.push(m.text()));
const toast=async()=>(await p.locator('#toast').innerText().catch(()=>'')), cho=ms=>p.waitForTimeout(ms);
await p.goto(B+'/web/DOC1W');await p.waitForSelector('#hop-pl');await cho(800);
await p.locator('#ngan').screenshot({path:'/tmp/1.png'});
console.log('nhac:',(await p.locator('#hop-nhac').innerText()).slice(0,900));
// 1. đổi cả ảnh và danh mục
await p.locator('#hop-tep .tep-nut button',{hasText:'Bỏ'}).nth(1).click();await p.locator('#hop-dm button.tab',{hasText:'Ngọc Trai'}).click();await cho(200);
console.log('luu het:',await p.locator('.luu-het:visible button').allInnerTexts());
await p.locator('#hop-tep').screenshot({path:'/tmp/2.png'});
await p.locator('#hop-tep button',{hasText:'Lưu ảnh, clip'}).click();await cho(400);
console.log('dang luu, danh muc con chon:',await p.locator('#hop-dm button.tab.on').allInnerTexts());
await cho(4500);console.log('sau wm:',(await S()).so,'| dm con:',await p.locator('#hop-dm button.tab.on').allInnerTexts(),await toast());
await p.locator('#hop-dm button',{hasText:'Lưu danh mục'}).click();await cho(5000);console.log('sau wc:',(await S()).so.map(x=>x.slice(0,3)));
// 2. đổi cả ba, bấm một nút
await p.locator('#hop-tep .tep-nut button',{hasText:'+ Thêm'}).first().click();await p.locator('#hop-dm button.tab',{hasText:'Lắc Tay'}).click();
const o=p.locator('#hop-pl .pl-dong').first().locator('input');await o.nth(2).fill('1tr75');await cho(200);
console.log('luu het:',await p.locator('.luu-het:visible button').allInnerTexts());await p.locator('#hop-pl').screenshot({path:'/tmp/3.png'});
await p.locator('#hop-pl .luu-het button').click();await cho(13000);
let s=await S();console.log('sau luu het:',s.so.slice(2).map(x=>[x[0],x[2],x[3]]),'chua luu:',await p.evaluate(()=>phanChua().length));
const P=JSON.parse(s.row.product_json);console.log(P.variations.map(v=>v.ten+' '+(v.sale_price||v.regular_price)),P.danh_muc.ids,JSON.parse(s.row.media_json).length);
// 3. lỗi giữa chừng: giữ lựa chọn
await fetch('http://127.0.0.1:8098/hong/wm');await p.locator('#hop-tep .tep-nut button',{hasText:'Bỏ'}).last().click();await p.locator('#hop-dm button.tab',{hasText:'Lắc Tay'}).click();await cho(200);await p.locator('#hop-tep .luu-het button').click();await cho(6000);
s=await S();console.log('hong:',s.so.slice(5).map(x=>[x[0],x[2]]),'con giu:',await p.evaluate(()=>phanChua().map(x=>x.ten)),await toast());await fetch('http://127.0.0.1:8098/hong/');
await p.locator('#hop-tep .luu-het button').click();await cho(9000);s=await S();console.log('bam lai:',s.so.slice(6).map(x=>[x[0],x[2]]),await p.evaluate(()=>phanChua().length));
// 4. gõ sai
await o.nth(2).fill('abc');await cho(100);console.log('sai:',await p.locator('#hop-pl .tep-nhac').innerText());await p.locator('.nut-chinh button').first().click();await cho(200);console.log('chan:',await toast());await p.locator('#hop-pl button',{hasText:'Bỏ thay đổi'}).click();
await p.locator('#hop-pl button',{hasText:'+ Thêm phân loại'}).click();await p.locator('#hop-pl input').first().fill('OPL-PP-SHL-3');await cho(100);console.log('sku con:',await p.locator('#hop-pl .pl-dong').evaluateAll(d=>d.map(x=>[...x.querySelectorAll('input')].map(i=>i.value).join('|'))));await p.locator('#hop-pl button',{hasText:'Bỏ thay đổi'}).click();
// 5. ô bổ sung + nút gợi ý
await p.locator('#hop-nhac button',{hasText:'Tới ô Kiểu dáng'}).click();await cho(700);console.log('focus:',await p.evaluate(()=>document.activeElement.name));await p.locator('#hop-tt').screenshot({path:'/tmp/4.png'});
await p.locator('#hop-nhac button',{hasText:'Đổi thành'}).click();await cho(5000);s=await S();console.log('goi y:',s.so.at(-1));await p.locator('#ngan').screenshot({path:'/tmp/5.png'});
// 6. đang bán
await p.goto('about:blank');await p.goto(B+'/web/DP1W');await p.waitForSelector('#hop-pl');await cho(600);console.log('dang ban:',(await p.locator('#hop-pl, section:has(h3:text("phân loại"))').first().innerText()).slice(0,60).replace(/\n/g,' '),'| sửa được:',await p.locator('#hop-pl input').count());
await p.setViewportSize({width:390,height:844});await p.goto('about:blank');await p.goto(B+'/web/DOC1W');await p.waitForSelector('#hop-pl');await cho(600);await p.locator('#hop-pl').screenshot({path:'/tmp/6.png'});await p.locator('#hop-nhac').screenshot({path:'/tmp/7.png'});
console.log('loi trang:',loi);await b.close();})().catch(e=>{console.error(e);process.exit(1)});

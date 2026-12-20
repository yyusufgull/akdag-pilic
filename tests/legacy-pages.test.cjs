const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
test('ürün kataloğunda görseldeki çeşitler ve kemik bulunur', () => {
  const html = read('urunler.html');
  assert.equal((html.match(/class="catalog-card"/g) || []).length,28);
  for (const product of ['Tavuk Ciğeri','Taşlık Kıyma','Derisiz Baget','Piliç Topkapı','Bonfile Kıyma','Tavuk Burger','Kemik']) assert.ok(html.includes(product));
});
test('belgeler site içinde metin olarak açılır', () => {
  const html = read('belgeler.html');
  assert.equal((html.match(/class="digital-record"/g) || []).length,8);
  assert.doesNotMatch(html,/\.pdf|<iframe/i);
  for (const [record] of html.matchAll(/<details class="digital-record"[\s\S]*?<\/details>/g)) assert.doesNotMatch(record,/<img/i);
  assert.match(html,/ISO 22000:2018/);
  assert.match(html,/26.11.2026/);
});
test('iletişim ve sipariş bağlantıları güncel', () => {
  const html = read('index.html');
  assert.match(html,/\+90 536 219 11 32/);
  assert.match(html,/Arapzade Mahallesi/);
  assert.match(html,/Marmara Zeytin İşletmeleri/);
  assert.doesNotMatch(html,/trendyol\.com|getir\.com|id="tarifler"/i);
});

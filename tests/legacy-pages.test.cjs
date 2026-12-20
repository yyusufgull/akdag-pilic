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
test('belgeler tam boy görseller olarak açılır', () => {
  const html = read('belgeler.html');
  assert.equal((html.match(/class="certificate-card"/g) || []).length,8);
  assert.doesNotMatch(html,/\.pdf|<iframe/i);
  const images = [...html.matchAll(/<a href="(assets\/certificates\/[^\"]+\.jpg)"[^>]*><img src="\1"/g)];
  assert.equal(images.length,8);
  for (const [,file] of images) assert.ok(fs.existsSync(path.join(root,file)));
  assert.match(html,/ISO 22000:2018/);
});

test('galeri kaldırıldı ve Instagram üst menüde', () => {
  const html = read('index.html');
  assert.doesNotMatch(html,/id="galeri"|src="gallery\.js"/i);
  assert.match(html,/class="pill line nav-instagram" href="https:\/\/www\.instagram\.com\//);
});
test('iletişim ve sipariş bağlantıları güncel', () => {
  const html = read('index.html');
  assert.match(html,/\+90 536 219 11 32/);
  assert.match(html,/Arapzade Mahallesi/);
  assert.match(html,/Marmara Zeytin İşletmeleri/);
  assert.doesNotMatch(html,/trendyol\.com|getir\.com|id="tarifler"/i);
});

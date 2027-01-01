const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');

test('canonical adresleri ve favicon dosyaları tüm sayfalarda güncel', () => {
  for (const [file, suffix] of [['index.html','']]) {
    const html = read(file);
    assert.ok(html.includes('rel="canonical" href="https://akdagtavuk.com/'+suffix+'"'));
    assert.ok(html.includes('href="favicon.ico"'));
    assert.ok(html.includes('href="assets/mark.svg"'));
  }
  for (const file of ['favicon.ico','assets/mark.svg','assets/brand-icon-32.png','assets/brand-icon-180.png']) {
    assert.ok(fs.existsSync(path.join(root,file)));
  }
});
test('ürün kataloğunda görseldeki çeşitler ve kemik bulunur', () => {
  const html = read('index.html');
  assert.equal((html.match(/class="cut"/g) || []).length,28);
  for (const product of ['Tavuk Ciğeri','Taşlık Kıyma','Derisiz Baget','Piliç Topkapı','Bonfile Kıyma','Tavuk Burger','Kemik']) assert.ok(html.includes(product));
});
test('belgeler tam boy görseller olarak açılır', () => {
  const html = read('index.html').split('id="belgeler"')[1].split('</section>')[0];
  assert.equal((html.match(/class="certificate-card"/g) || []).length,8);
  assert.doesNotMatch(html,/\.pdf|<iframe/i);
  const images = [...html.matchAll(/href="(assets\/certificates\/[^"]+\.jpg)"><img src="([^"]+\.webp)"/g)];
  for(const [,original,preview] of images) assert.equal(preview,original.replace('.jpg','.webp'));
  for(const [,,file] of images) assert.ok(fs.existsSync(path.join(root,file)));
  assert.equal(images.length,8);
  for (const [,file] of images) assert.ok(fs.existsSync(path.join(root,file)));
  assert.match(html,/ISO 22000:2018/);
});

test('Google işletme yorumu ve yerel işletme verileri', () => {
  const html = read('index.html');
  assert.ok(html.includes('id="galeri"'));
  assert.ok(html.includes('href="#galeri"'));
  assert.equal((html.match(/class="photo"/g)||[]).length,7);
  for (const [,image] of html.matchAll(/href="(assets[^"]+)" class="photo"/g)) assert.ok(fs.existsSync(path.join(root,image)));
  assert.ok(!html.includes('view-switch'));
  assert.ok(fs.existsSync(path.join(root,'assets/magaza.png')));
  assert.ok(html.includes('href="https://g.page/r/CRQ-xql7Wqf7EBM/review"'));
  const business = JSON.parse(html.split('<script type="application/ld+json">')[1].split('</script>')[0]);
  assert.equal(business.telephone,'+905377914642');
  assert.equal(business.url,'https://akdagtavuk.com/');
  for (const [,id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes('id="'+id+'"'));
});
test('iletişim ve sipariş bağlantıları güncel', () => {
  const html = read('index.html');
  assert.match(html,/\+90 537 791 46 42/);
  assert.match(html,/Osmanbey Caddesi/);
  assert.doesNotMatch(html,/Arapzade|Çeltikçi|orhangaziakdagtavukculuk/i);
  assert.match(html,/Marmara Zeytin İşletmeleri/);
  assert.doesNotMatch(html,/trendyol\.com|getir\.com|id="tarifler"/i);
});

test('Ana sayfa katalogdaki her ürünü ve bağlantısını içeriyor',()=>{
  const html=read('index.html');
  const cards=[...html.matchAll(/class="cut" data-group="([^"]+)" href="([^"]+)"><img [^>]*src="([^"]+)"[^>]*>.*?<h3>(.*?)<\/h3>/g)];
  assert.equal(cards.length,28);
  const catalog = require('./products.cjs');
  assert.equal(catalog.length,28);
  for(const [,category,url,image,title] of cards){
    const index=catalog.findIndex(([name,group])=>name===title && group===category);
    assert.ok(index>=0,title);
    assert.equal(image,'assets/catalog/'+(index+1)+'.webp');
    assert.ok(url.startsWith('https://wa.me/905377914642?text='));
    assert.ok(new URL(url).searchParams.get('text').includes(title));
    assert.ok(fs.existsSync(path.join(root,image)));
  }
  assert.equal(new Set(cards.map(c=>c[4])).size,28);
});

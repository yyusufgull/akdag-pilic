const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const pages = ['index.html','hakkimizda.html','surec.html','urunler.html','belgeler.html','satis-noktalari.html','iletisim.html','politikalar.html'];
for (const page of pages) {
  test(page + ' yerel bağlantıları ve iletişim bilgisi', () => {
    const html = fs.readFileSync(path.join(root,page),'utf8');
    assert.match(html, /\+90 536 219 11 32/);
    assert.doesNotMatch(html, /573 00 00|Trendyol|Getir|tarifler\.html/i);
    for (const match of html.matchAll(/(?:href|src|data-document)="([^"]+)"/g)) {
      const url = match[1].split('?')[0];
      if (!url || /^(?:https?:|tel:|#)/.test(url)) continue;
      assert.ok(fs.existsSync(path.join(root,url)), page + ': ' + url);
    }
  });
}
test('belgeler PDF biçiminde', () => {
  const html = fs.readFileSync(path.join(root,'belgeler.html'),'utf8');
  const documents = [...html.matchAll(/data-document="([^"]+)"/g)];
  assert.equal(documents.length,8);
  for (const [,file] of documents) {
    const bytes = fs.readFileSync(path.join(root,file));
    assert.equal(bytes.subarray(0,8).toString(),'%PDF-1.4');
    assert.match(bytes.subarray(-20).toString(),/%%EOF/);
  }
});

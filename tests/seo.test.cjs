const test = require('node:test');
const assert = require('node:assert/strict');
const html = require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const [business, schema] = [...html.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
const [service, faq, list] = schema['@graph'];

test('Ürünlerin kalıcı adresleri, görselleri ve açıklamaları kartlarla eşleşiyor',()=>{
  assert.equal(list.itemListElement.length,28);
  assert.equal(new Set(list.itemListElement.map(x=>x.item.url)).size,28);
  for(const {item} of list.itemListElement){
    const id=new URL(item.url).hash.slice(1);
    const card=html.split('<a id="'+id+'" class="cut"')[1].split('</a>')[0];
    assert.ok(card.includes('<h3>'+item.name+'</h3>'));
    assert.ok(card.includes('<p>'+item.description+'</p>'));
    assert.ok(card.includes(item.image.slice(business.url.length)));
  }
});
test('Başlık, teslimat alanı ve SSS içeriği tutarlı',()=>{
  assert.equal(html.match(/<h1>/g).length,1);
  assert.equal(service.provider['@id'],business['@id']);
  assert.deepEqual(service.areaServed,business.areaServed);
  assert.equal(faq.mainEntity.length,13);
  const visible=html.split('id="sss"')[1].split('</section>')[0].replace(/<[^>]*>/g,'');
  for(const question of faq.mainEntity) assert.ok(visible.includes(question.name+question.acceptedAnswer.text));
});

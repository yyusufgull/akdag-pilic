const fs = require('node:fs');
const products = [
 ['Bütün Piliç','Bütün ürünler'],['Tavuk Ciğeri','Sakatat'],['Tavuk Yüreği','Sakatat'],
 ['Taşlık','Sakatat'],['Taşlık Kıyma','Sakatat'],['Tavuk But','Parça ürünler'],
 ['Special But','Parça ürünler'],['Kemikli Göğüs','Parça ürünler'],['Baget','Parça ürünler'],
 ['Derisiz Baget','Parça ürünler'],['Soslu / Sossuz Kelebek','Izgaralık'],['Soslu / Sossuz Kanat','Izgaralık'],
 ['Piliç Yaprak Kanat','Izgaralık'],['Soslu / Sossuz Pirzola','Izgaralık'],['Piliç Kanat Pirzola','Izgaralık'],
 ['But Şiş','Izgaralık'],['Bonfile Şiş','Izgaralık'],['Soslu / Sossuz Biftek','Izgaralık'],
 ['Tavuk İncik','Parça ürünler'],['Piliç Topkapı','Parça ürünler'],['Bonfile','Parça ürünler'],
 ['Bonfile Kıyma','Doğranmış ürünler'],['Bonfile Kuşbaşı','Doğranmış ürünler'],['But Kuşbaşı','Doğranmış ürünler'],
 ['Çorbalık','Parça ürünler'],['Tavuk Salam','İşlenmiş ürünler'],['Tavuk Burger','İşlenmiş ürünler'],
 ['Kemik','Diğer ürünler','Sokak hayvanlarını besleyenler için kemik satışı da bulunmaktadır.']
];
const records = [{"id":"isletme-onay","title":"İşletme Onay Belgesi","type":"İşletme belgesi"},{"id":"oda-uyelik","title":"Veteriner Hekim Oda Üyelik Belgesi","type":"Mesleki belge"},{"id":"k2","title":"K2 Yetki Belgesi","type":"Arşiv"},{"id":"ustalik","title":"Ustalık Belgesi","type":"Eğitim belgesi"},{"id":"hijyen","title":"Et ve Et Ürünleri İşlemeciliği Hijyen Eğitimi","type":"Eğitim belgesi"},{"id":"sanitasyon","title":"Hijyen ve Sanitasyon Katılım Belgesi","type":"Eğitim belgesi"},{"id":"iso-22000","title":"ISO 22000:2018","type":"Kalite belgesi"},{"id":"iso-9001","title":"ISO 9001:2015","type":"Kalite belgesi"}];
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const header = '<header class="catalog-header"><div class="catalog-header-inner"><a href="index.html"><img src="assets/brand-legacy.svg" alt="Akdağ Tavuk"></a><nav aria-label="Sayfa menüsü"><a href="index.html">Ana Sayfa</a><a href="urunler.html">Ürünler</a><a href="belgeler.html">Belgeler</a><a href="index.html#iletisim-konum">İletişim</a></nav></div></header>';
const shell = (title,body) => '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' | Akdağ Tavuk</title><link rel="icon" href="assets/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="legacy-pages.css"><script src="legacy-pages.js" defer></script></head><body>'+header+'<main class="catalog-main">'+body+'</main><footer class="catalog-footer"><a href="index.html">Akdağ Tavuk</a><a href="tel:+905377914642">+90 537 791 46 42</a><!-- Instagram profil bağlantısını buradan güncelleyin. --><a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">Instagram</a></footer></body></html>';
const categories = ['Tümü',...new Set(products.map(p=>p[1]))];
const filters = list => '<div class="catalog-filters" role="group" aria-label="Filtreler">'+list.map((c,i)=>'<button type="button" data-filter="'+escape(c)+'" aria-pressed="'+(!i)+'">'+escape(c)+'</button>').join('')+'</div>';
const productCards = products.map(([name,category,note],i) => '<article class="catalog-card" data-category="'+escape(category)+'"><div class="catalog-card-top"><span>'+String(i+1).padStart(2,'0')+'</span><span>'+escape(category)+'</span></div><h2>'+escape(name)+'</h2>'+(note?'<p>'+escape(note)+'</p>':'')+'<a class="catalog-action" href="https://wa.me/905377914642?text='+encodeURIComponent('Merhaba Akdağ Tavuk, '+name+' hakkında bilgi almak istiyorum.')+'" target="_blank" rel="noopener noreferrer">Bilgi al ↗</a></article>').join('');
const productPage = '<div class="catalog-intro"><div class="catalog-kicker">AKDAĞ TAVUK · 30 YILLIK TECRÜBE</div><h1>Ürünlerimiz</h1><p>Ürün çeşitlerimizi kategorilere göre inceleyin. Fiyat ve güncel stok için bize ulaşın.</p></div>'+filters(categories)+'<p class="catalog-count" aria-live="polite"></p><div class="catalog-grid">'+productCards+'</div>';
const docCards = records.map(r => '<article class="certificate-card" id="'+r.id+'" data-category="'+escape(r.type)+'"><a href="assets/certificates/'+r.id+'.jpg" target="_blank" rel="noopener noreferrer" aria-label="'+escape(r.title)+' görselini yeni sekmede aç"><img src="assets/certificates/'+r.id+'.jpg" alt="'+escape(r.title)+'" loading="lazy"/><span class="certificate-title">'+escape(r.title)+' <span aria-hidden="true">↗</span></span></a></article>').join('');
const docPage = '<div class="catalog-intro"><div class="catalog-kicker">KALİTE VE BELGELER</div><h1>Belgelerimiz</h1><p>Belgeyi tam boy açmak için görseline dokunun.</p></div>'+filters(['Tümü','Mesleki belge','Eğitim belgesi','İşletme belgesi','Kalite belgesi','Arşiv'])+'<p class="catalog-count" aria-live="polite"></p><div class="records-grid">'+docCards+'</div>';
fs.writeFileSync('urunler.html',shell('Ürünlerimiz',productPage));
fs.writeFileSync('belgeler.html',shell('Dijital belge arşivi',docPage));

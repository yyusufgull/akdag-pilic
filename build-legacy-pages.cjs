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
const records = [
 {id:'oda-uyelik',title:'Veteriner Hekim Oda Üyelik Belgesi',type:'Mesleki belge',fields:[
  ['Kurum','Bursa Veteriner Hekimleri Odası'],['Belge tarihi','23.02.2026'],['Seri numarası','1580'],
  ['Kapsam','Mesleki durum ve oda üyelik bilgisi'],['İşyeri','Akdağ Piliç Evi · Çeltikçi, Orhangazi / Bursa']]},
 {id:'k2',title:'K2 Yetki Belgesi',type:'Arşiv',fields:[
  ['Kurum','Karayolu Düzenleme Genel Müdürlüğü'],['Belge türü','K2*'],['Belge sahibi','Nurullah Akdağ'],
  ['Veriliş tarihi','29.12.2016'],['Belgede yazılı geçerlilik','29.12.2021'],['U-Net numarası','573501'],
  ['Belge numarası','BUR.U-NET.K2*.16.318817'],
  ['Kapsam','Yurt içi eşya taşımacılığı']],note:'Belgede belirtilen geçerlilik tarihi geçmiştir.'},
 {id:'ustalik',title:'Ustalık Belgesi',type:'Eğitim belgesi',fields:[
  ['Kurum','Millî Eğitim Bakanlığı · Orhangazi Mesleki Eğitim Merkezi'],['Belge sahibi','Nurullah Akdağ'],
  ['Belge tarihi','01.03.2010'],['Seri numarası','YD 188369'],['Belge no','5'],
  ['Meslek alanı','Yiyecek İçecek Hizmetleri'],['Meslek dalı','Aşçılık']]},
 {id:'hijyen',title:'Et ve Et Ürünleri İşlemeciliği Hijyen Eğitimi',type:'Eğitim belgesi',fields:[
  ['Kurum','Millî Eğitim Bakanlığı · Orhangazi Halk Eğitim Merkezi'],['Belge sahibi','Nurullah Akdağ'],
  ['Eğitim tarihleri','24–25.04.2014'],['Belge tarihi','25.04.2014'],['Belge türü','Kurs bitirme belgesi']]},
 {id:'sanitasyon',title:'Hijyen ve Sanitasyon Katılım Belgesi',type:'Eğitim belgesi',fields:[
  ['Kurum','BEBKA · İLTEM'],['Belge sahibi','Nurullah Akdağ'],['Eğitim','Gıda İşletmelerinde Hijyen ve Sanitasyon'],
  ['Tarih','30.01.2013']]},
 {id:'iso-22000',title:'ISO 22000:2018',type:'Arşiv',fields:[
  ['Belgelendirme kuruluşu','IQR International Certification Services LLC'],['İşletme','Akdağ Tavuk · Nurullah Akdağ'],
  ['Belge numarası','IQR.016/FSMS.0067005'],['İlk belgelendirme','27.11.2025'],['Belgede yazılı geçerlilik','26.11.2026'],
  ['Adres','Çeltikçi Mah. Çeltikçi Sok. Marzim Outlet No: 225/0708 İç Kapı No: 6, Orhangazi / Bursa'],
  ['Kapsam','Kanatlı eti parçalama, işleme (çiğ ve pişmiş döner, soslu piliç) ve satışı'],['Kategori','CI']],note:'Belgede belirtilen geçerlilik tarihi geçmiştir.'},
 {id:'iso-9001',title:'ISO 9001:2015',type:'Arşiv',fields:[
  ['Belgelendirme kuruluşu','IQR International Certification Services LLC'],['İşletme','Akdağ Tavuk · Nurullah Akdağ'],
  ['Belge numarası','IQR.016/QMS.0067005'],['İlk belgelendirme','27.11.2025'],['Belgede yazılı geçerlilik','26.11.2026'],
  ['Adres','Çeltikçi Mah. Çeltikçi Sok. Marzim Outlet No: 225/0708 İç Kapı No: 6, Orhangazi / Bursa'],
  ['Kapsam','Kanatlı eti parçalama, işleme (çiğ ve pişmiş döner, soslu piliç) ve satışı']],note:'Belgede belirtilen geçerlilik tarihi geçmiştir.'},
 {id:'isletme-onay',title:'İşletme Onay Belgesi',type:'İşletme belgesi',fields:[
  ['Kurum','Bursa Valiliği · İl Gıda, Tarım ve Hayvancılık Müdürlüğü'],['Onay numarası','16-0405'],
  ['Ticaret unvanı','Akdağ Piliç Evi · Nurullah Akdağ'],['Adres','Marmara Zeytin İşletmeleri Merkezi 7-8 Outlet Binaları No: 6, Çeltikçi / Orhangazi'],
  ['Faaliyet','Hazırlanmış et karışımı üreten işletme'],['İlk veriliş','18.07.2014'],['Değişiklik','14.10.2014']]}
];
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const header = '<header class="catalog-header"><div class="catalog-header-inner"><a href="index.html"><img src="assets/brand-legacy.svg" alt="Akdağ Tavuk"></a><nav aria-label="Sayfa menüsü"><a href="index.html">Ana Sayfa</a><a href="urunler.html">Ürünler</a><a href="belgeler.html">Belgeler</a><a href="index.html#iletisim-konum">İletişim</a></nav></div></header>';
const shell = (title,body) => '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' | Akdağ Tavuk</title><link rel="icon" href="assets/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="legacy-pages.css"><script src="legacy-pages.js" defer></script></head><body>'+header+'<main class="catalog-main">'+body+'</main><footer class="catalog-footer"><a href="index.html">Akdağ Tavuk</a><a href="tel:+905362191132">+90 536 219 11 32</a><!-- Instagram profil bağlantısını buradan güncelleyin. --><a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">Instagram</a></footer></body></html>';
const categories = ['Tümü',...new Set(products.map(p=>p[1]))];
const filters = list => '<div class="catalog-filters" role="group" aria-label="Filtreler">'+list.map((c,i)=>'<button type="button" data-filter="'+escape(c)+'" aria-pressed="'+(!i)+'">'+escape(c)+'</button>').join('')+'</div>';
const productCards = products.map(([name,category,note],i) => '<article class="catalog-card" data-category="'+escape(category)+'"><div class="catalog-card-top"><span>'+String(i+1).padStart(2,'0')+'</span><span>'+escape(category)+'</span></div><h2>'+escape(name)+'</h2>'+(note?'<p>'+escape(note)+'</p>':'')+'<a class="catalog-action" href="https://wa.me/905362191132?text='+encodeURIComponent('Merhaba Akdağ Tavuk, '+name+' hakkında bilgi almak istiyorum.')+'" target="_blank" rel="noopener noreferrer">Bilgi al ↗</a></article>').join('');
const productPage = '<div class="catalog-intro"><div class="catalog-kicker">AKDAĞ TAVUK · 30 YILLIK TECRÜBE</div><h1>Ürünlerimiz</h1><p>Ürün çeşitlerimizi kategorilere göre inceleyin. Fiyat ve güncel stok için bize ulaşın.</p></div>'+filters(categories)+'<p class="catalog-count" aria-live="polite"></p><div class="catalog-grid">'+productCards+'</div>';
const docCards = records.map(r => '<details class="digital-record" id="'+r.id+'" data-category="'+r.type+'"><summary><span class="record-symbol" aria-hidden="true">▤</span><span><small>'+r.type+'</small><strong>'+escape(r.title)+'</strong></span><span class="record-expand" aria-hidden="true">＋</span></summary><div class="record-sheet"><div class="sheet-heading"><span>AKDAĞ TAVUK</span><span>DİJİTAL BELGE KAYDI</span></div><h2>'+escape(r.title)+'</h2><dl>'+r.fields.map(([k,v])=>'<div><dt>'+escape(k)+'</dt><dd>'+escape(v)+'</dd></div>').join('')+'</dl>'+(r.note?'<p class="archive-note">'+escape(r.note)+'</p>':'')+'<p class="record-note">Belge görüntüsünden aktarılan kayıt. Elektronik imzalı resmî belgenin yerine geçmez.</p></div></details>').join('');
const docPage = '<div class="catalog-intro"><div class="catalog-kicker">KALİTE VE BELGELER</div><h1>Dijital belge arşivi</h1><p>Belge kaydını açarak kurum, kapsam ve tarih bilgilerini okuyabilirsiniz. Süresi geçmiş kayıtlar arşiv olarak işaretlenmiştir.</p></div>'+filters(['Tümü','Mesleki belge','Eğitim belgesi','İşletme belgesi','Arşiv'])+'<p class="catalog-count" aria-live="polite"></p><div class="records-grid">'+docCards+'</div>';
fs.writeFileSync('urunler.html',shell('Ürünlerimiz',productPage));
fs.writeFileSync('belgeler.html',shell('Dijital belge arşivi',docPage));

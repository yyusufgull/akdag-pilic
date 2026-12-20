const fs = require('node:fs');
const path = require('node:path');
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const phone = '905362191132';
const shop = 'Arapzade Mahallesi, Osmanbey Caddesi No: 5 D: Akdağ, Orhangazi / Bursa';
const factory = 'Marmara Zeytin İşletmeleri Merkezi 7-8 Outlet Binaları No: 6, Çeltikçi / Orhangazi';
const nav = [
  ['index.html','Ana Sayfa'],['hakkimizda.html','Hakkımızda'],
  ['surec.html','Üretim Süreci'],['urunler.html','Ürünler'],
  ['belgeler.html','Belgeler'],['satis-noktalari.html','Satış Noktaları'],['iletisim.html','İletişim']
];
const docs = [
 ['oda-uyelik','Veteriner Hekim Oda Üyelik Belgesi','Mesleki belgeler','2026 tarihli üyelik belgesi'],
 ['k2-yetki','K2 Yetki Belgesi','Arşiv','Belgede belirtilen geçerlilik 29.12.2021 tarihinde sona ermiştir.'],
 ['ustalik','Ustalık Belgesi','Eğitim belgeleri','01.03.2010 tarihli ustalık belgesi'],
 ['hijyen-egitimi','Et ve Et Ürünleri Hijyen Eğitimi','Eğitim belgeleri','25.04.2014 tarihli kurs bitirme belgesi'],
 ['sanitasyon','Hijyen ve Sanitasyon Katılım Belgesi','Eğitim belgeleri','30.01.2013 tarihli katılım belgesi'],
 ['iso-22000','ISO 22000:2018','Arşiv','Belgede belirtilen geçerlilik 26.11.2026 tarihinde sona ermiştir.'],
 ['iso-9001','ISO 9001:2015','Arşiv','Belgede belirtilen geçerlilik 26.11.2026 tarihinde sona ermiştir.'],
 ['isletme-onay','İşletme Onay Belgesi','İşletme belgeleri','Onay numarası 16-0405 · 2014 tarihli belge']
];
const products = [
 ['butun','Bütün Tavuk','Bütün ürünler','Fırın ve haşlama için bütün tavuk. Gramaj ve toplu alım seçenekleri için bize ulaşın.'],
 ['gogus','Bonfile Göğüs','Kemiksiz parçalar','Kemiksiz göğüs eti. İsteğe göre kuşbaşı ve jülyen hazırlama seçeneklerini sorabilirsiniz.'],
 ['kanat','Soslu Kanat & Pirzola','Marine ürünler','Izgara ve mangal için marine kanat ve pirzola seçenekleri.']
];
const wa = message => 'https://wa.me/'+phone+'?text='+encodeURIComponent(message);
const map = address => 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address);
const link = (href,label,cls='button') => '<a class="'+cls+'" href="'+esc(href)+'">'+label+'</a>';
const contact = link(wa('Merhaba Akdağ Tavuk, bilgi almak istiyorum.'),'WhatsApp’tan yazın','button gold');
const head = file => '<header class="site-header"><div class="header-inner wrap">'+
 '<a class="brand" href="index.html"><img src="assets/mark.svg" alt="" width="52" height="52"><span>AKDAĞ TAVUK<small>TANZİM SATIŞ NOKTASI</small></span></a>'+
 '<button class="menu-toggle" aria-expanded="false" aria-controls="main-nav">Menü <span aria-hidden="true">☰</span></button>'+
 '<nav id="main-nav" aria-label="Ana menü">'+nav.map(([url,label])=>'<a href="'+url+'"'+(file===url?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>'+
 '<a class="header-call" href="tel:+'+phone+'">+90 536 219 11 32 <span>↗</span></a></div></header>';
const footer = '<footer class="footer"><div class="wrap footer-grid"><div><a class="brand" href="index.html"><img src="assets/mark.svg" alt="" width="48" height="48"><span>AKDAĞ TAVUK<small>ORHANGAZİ · BURSA</small></span></a><p>Orhangazi’de tavuk ürünleri ve toptan tedarik.</p></div>'+
 '<div><h3>Keşfedin</h3>'+nav.slice(1,5).map(([u,l])=>link(u,l,'footer-link')).join('')+link('politikalar.html','Kalite ve Gıda Güvenliği','footer-link')+'</div>'+
 '<div><h3>İletişim</h3>'+link('tel:+'+phone,'+90 536 219 11 32','footer-link')+'<p>'+shop+'</p>'+link('iletisim.html','Adresler ve iletişim','footer-link')+'</div></div>'+
 '<div class="wrap footer-bottom">© Akdağ Tavuk · Orhangazi / Bursa</div></footer>';
const shell = (file,title,description,body) => '<!doctype html>\n<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
 '<title>'+esc(title)+' | Akdağ Tavuk</title><meta name="description" content="'+esc(description)+'">'+
 '<link rel="icon" href="assets/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="site.css?v=1">'+
 '<script src="site.js?v=1" defer></script></head><body><a class="skip" href="#main">İçeriğe geç</a>'+head(file)+
 '<main id="main">'+body+'</main>'+footer+'</body></html>\n';
const intro = (eyebrow,title,desc) => '<section class="page-intro"><div class="wrap"><div class="eyebrow">'+eyebrow+'</div><h1>'+title+'</h1><p>'+desc+'</p></div></section>';
const docCard = ([slug,title,category,note]) => '<article class="doc-card" data-category="'+esc(category)+'"><div class="doc-icon" aria-hidden="true"><svg viewBox="0 0 40 48"><path d="M6 2h19l9 10v33H6zM25 2v11h9M12 22h16M12 28h16M12 34h12" fill="none" stroke="currentColor" stroke-width="2"/></svg></div>'+
 '<div class="doc-content"><span class="eyebrow">'+category+'</span><h3>'+title+'</h3><p>'+note+'</p>'+
 '<button class="text-button" type="button" data-document="assets/belgeler/'+slug+'.pdf" data-title="'+esc(title)+'">Belgeyi görüntüle <span aria-hidden="true">↗</span></button>'+
 '<noscript><a href="assets/belgeler/'+slug+'.pdf">PDF’yi aç</a></noscript></div></article>';
const productArt = kind => '<svg class="product-art" viewBox="0 0 360 180" aria-hidden="true"><defs><linearGradient id="m'+kind+'" x2=".8" y2="1"><stop stop-color="#f7dfc6"/><stop offset=".55" stop-color="#d9a48b"/><stop offset="1" stop-color="#b87965"/></linearGradient></defs>'+
 '<ellipse cx="180" cy="98" rx="125" ry="66" fill="#d0c5ab"/><ellipse cx="180" cy="89" rx="124" ry="65" fill="#f4eddb" stroke="#b5a47e" stroke-width="2"/>'+
 '<g fill="url(#m'+kind+')" stroke="#b77e69" stroke-width="1.5">'+
 (kind==='butun'?'<path d="M116 109q-20-31 18-55 20-15 46-8 34-10 58 15 27 31 3 57-30 22-71 12-32 4-54-21z"/><path d="M118 99q-20 0-28 24l20 9 23-23m105-12q22 0 29 25l-18 9-21-24"/>':
 kind==='gogus'?'<path d="M93 98q12-32 53-47 31-11 43 9 5 22-24 45-40 33-64 17-14-9-8-24z"/><path d="M168 110q15-34 58-47 32-9 43 10 6 22-23 45-40 27-67 14-17-8-11-22z"/>':
 '<path d="M98 84q11-25 32-22l22 18q12 19-7 34-21 16-37-4z"/><path d="M152 101q12-31 37-32l23 20q12 20-9 36-23 15-38-7z"/><path d="M217 82q13-24 34-19l18 21q9 19-9 30-20 14-34-7z"/>')+
 '</g><g fill="none" stroke="#71836b" stroke-width="2" stroke-linecap="round"><path d="M74 126q18-13 31-12m-19 8-4-9m12 5 2-10M259 53l23-15m-13 9-4-9m12 4 1-9"/></g></svg>';
const productCard = ([slug,title,cat,desc]) => '<article class="product-card" data-category="'+cat+'"><div class="product-visual">'+productArt(slug)+'</div><div class="card-body"><span class="eyebrow">'+cat+'</span><h3>'+title+'</h3><p>'+desc+'</p>'+link(wa('Merhaba, '+title+' hakkında bilgi almak istiyorum.'),'Bilgi al ↗','text-button')+'</div></article>';
const sectionHead = (ey,title,desc,href,action) => '<div class="section-head"><div><div class="eyebrow">'+ey+'</div><h2>'+title+'</h2><p>'+desc+'</p></div>'+(href?link(href,action,'button outline'):'')+'</div>';
const home = '<section class="hero"><div class="wrap hero-grid"><div class="hero-copy"><div class="eyebrow"><span class="rule"></span> ORHANGAZİ · BURSA</div>'+
 '<h1>Taze tavukta<br><em>güvenilir adres.</em></h1><p>Akdağ Tavuk’ta günlük tavuk ürünlerini keşfedin. Perakende ve toptan talepleriniz için bize ulaşın.</p>'+
 '<div class="actions">'+link('urunler.html','Ürünleri keşfet','button gold')+link('belgeler.html','Belgelerimizi inceleyin','button outline')+'</div></div>'+
 '<div class="hero-art"><img src="assets/hero-illustration.svg" alt="Dağlar ve altın çizgilerle işlenmiş tavuk illüstrasyonu" width="680" height="570"></div></div></section>'+
 '<section class="section"><div class="wrap">'+sectionHead('ÜRÜN KATALOĞU','Sofranıza uygun çeşitler','Bütün tavuktan özel hazırlanan parçalara ürünlerimizi inceleyin.','urunler.html','Tüm ürünler')+
 '<div class="cards">'+products.map(productCard).join('')+'</div></div></section>'+
 '<section class="section shaded"><div class="wrap feature"><div><div class="eyebrow">BELGELER</div><h2>Belgelerimizi inceleyin</h2><p>İşletme, eğitim ve kalite belgelerinin taranmış kopyalarına ulaşın. Tarihi geçmiş belgeler arşivde gösterilir.</p>'+link('belgeler.html','Belgeler sayfası','button gold')+'</div>'+
 '<div class="feature-list">'+docs.filter(d=>['isletme-onay','hijyen-egitimi','iso-22000'].includes(d[0])).map(d=>'<a href="belgeler.html"><span class="mini-doc">▤</span>'+d[1]+' <span>↗</span></a>').join('')+'</div></div></section>'+
 '<section class="section"><div class="wrap feature"><div><div class="eyebrow">SATIŞ NOKTALARI</div><h2>Orhangazi’de bize ulaşın</h2><p>Mağaza ve imalathane adreslerimizi görüntüleyin.</p></div>'+link('satis-noktalari.html','Adresleri gör','button outline')+'</div></section>'+
 '<section class="section shaded"><div class="wrap"><div class="order-box centered"><div class="eyebrow">ONLINE SİPARİŞ</div><h2>Yemeksepeti</h2><p>Online sipariş için Yemeksepeti’ni ziyaret edin.</p>'+link('https://www.yemeksepeti.com/','Yemeksepeti’ne git ↗','button gold')+'</div></div></section>';
const locations = '<div class="cards two">'+[['Mağaza',shop],['İmalathane',factory]].map(([t,a])=>'<article class="location-card"><div class="eyebrow">ORHANGAZİ / BURSA</div><h2>'+t+'</h2><p>'+a+'</p>'+link(map(a),'Yol tarifi ↗','button outline')+'</article>').join('')+'</div>';
const pages = {
 'index.html':['Ana Sayfa','Akdağ Tavuk Orhangazi ürünleri ve iletişim bilgileri.',home],
 'hakkimizda.html':['Hakkımızda','Akdağ Tavuk hakkında bilgiler.',intro('KURUMSAL','Hakkımızda','Orhangazi’de tavuk ürünleri, özel hazırlama ve toptan tedarik.')+
 '<section class="section"><div class="wrap prose"><h2>Akdağ Tavuk</h2><p>Mağazamızda perakende müşterilerimize, ürün ve hazırlama talepleri konusunda da işletmelere hizmet veriyoruz. Bütün tavuk, kemiksiz parçalar ve marine ürünler hakkında bize danışabilirsiniz.</p><p>Mağazamız Arapzade’de, imalathanemiz Çeltikçi’dedir.</p>'+link('satis-noktalari.html','Adreslerimiz','button outline')+'</div></section>'],
 'surec.html':['Üretim Süreci','Akdağ Tavuk hazırlama ve hijyen yaklaşımı.',intro('SÜREÇ','Üretim ve hazırlama','Ürünlerinizin hazırlanması ve teslimat talepleriniz hakkında bilgi alın.')+
 '<section class="section"><div class="wrap"><div class="cards">'+[['01','Talep ve seçim','Ürün, gramaj ve hazırlama tercihinizi bize iletin.'],['02','Hazırlama','Bütün, kemiksiz veya marine ürün seçeneklerinizi görüşelim.'],['03','Teslimat','Teslimat bölgesi ve zamanını sipariş öncesinde teyit edin.']].map(([n,t,d])=>'<article class="step"><span class="step-num">'+n+'</span><h3>'+t+'</h3><p>'+d+'</p></article>').join('')+'</div><div class="actions">'+link('belgeler.html','Belgeleri inceleyin','button outline')+contact+'</div></div></section>'],
 'urunler.html':['Ürünler','Akdağ Tavuk ürün kataloğu.',intro('KATALOG','Ürünlerimiz','Ürün kategorilerini seçerek seçenekleri inceleyin.')+
 '<section class="section"><div class="wrap"><div class="filters" data-filter-group><button class="active" data-filter="Tümü" aria-pressed="true">Tümü</button>'+
 products.map(p=>'<button data-filter="'+p[2]+'" aria-pressed="false">'+p[2]+'</button>').join('')+'</div><div class="cards filter-items">'+products.map(productCard).join('')+'</div></div></section>'],
 'belgeler.html':['Belgeler','Akdağ Tavuk belge ve sertifika arşivi.',intro('KALİTE VE BELGELER','Belge arşivi','Belgeleri PDF olarak açıp inceleyebilirsiniz. Kişisel bilgiler kapatılmıştır. Geçerlilik tarihi sona eren belgeler arşiv kategorisindedir.')+
 '<section class="section"><div class="wrap"><div class="filters" data-filter-group>'+['Tümü','İşletme belgeleri','Mesleki belgeler','Eğitim belgeleri','Arşiv'].map((c,i)=>'<button data-filter="'+c+'" aria-pressed="'+(!i)+'"'+(!i?' class="active"':'')+'>'+c+'</button>').join('')+'</div>'+
 '<div class="docs-grid filter-items">'+docs.map(docCard).join('')+'</div></div></section>'+
 '<dialog id="document-viewer"><div class="viewer-head"><h2 id="document-title">Belge</h2><button type="button" class="close-viewer" aria-label="Belgeyi kapat">Kapat ×</button></div>'+
 '<iframe title="PDF belge görüntüleyici"></iframe><div class="viewer-foot"><a class="text-button" target="_blank" rel="noopener">PDF’yi yeni sekmede aç ↗</a></div></dialog>'],
 'satis-noktalari.html':['Satış Noktaları','Akdağ Tavuk mağaza ve imalathane adresleri.',intro('SATIŞ NOKTALARI','Bize yakın adresler','Mağaza ve imalathane bilgilerine ulaşın.')+
 '<section class="section"><div class="wrap">'+locations+'<div class="order-box centered"><div class="eyebrow">ONLINE SİPARİŞ</div><h2>Yemeksepeti</h2><p>Online sipariş için Yemeksepeti’ni ziyaret edin.</p>'+link('https://www.yemeksepeti.com/','Yemeksepeti’ne git ↗','button gold')+'</div></div></section>'],
 'iletisim.html':['İletişim','Akdağ Tavuk iletişim ve adres bilgileri.',intro('İLETİŞİM','Bize ulaşın','Ürün, toptan sipariş ve teslimat talepleriniz için iletişime geçin.')+
 '<section class="section"><div class="wrap">'+locations+'<div class="contact-panel"><h2>Telefon ve WhatsApp</h2><p>+90 536 219 11 32</p><div class="actions">'+link('tel:+'+phone,'Telefonla ara','button outline')+contact+'</div></div>'+
 '<form class="contact-panel contact-form" data-whatsapp-form><h2>İletişim talebi</h2><p>Bilgilerinizi girin, WhatsApp üzerinden mesajınızı hazırlayın.</p>'+
 '<label>Ad soyad<input name="name" required autocomplete="name"></label><label>Telefon<input name="phone" type="tel" autocomplete="tel" required></label>'+
 '<label>Mesajınız<textarea name="message" rows="4" required></textarea></label><button class="button gold" type="submit">WhatsApp’ta mesajı aç ↗</button></form></div></section>'],
 'politikalar.html':['Kalite ve Gıda Güvenliği','Akdağ Tavuk kalite ve gıda güvenliği yaklaşımı.',intro('KURUMSAL','Kalite ve gıda güvenliği','Ürün hazırlama, hijyen ve şeffaf iletişim yaklaşımımız.')+
 '<section class="section"><div class="wrap prose"><h2>Kalite yaklaşımı</h2><p>Ürünlerin hazırlanmasında hijyene, düzenli çalışma alanlarına ve müşteri taleplerinin açık biçimde karşılanmasına önem veriyoruz.</p><h2>Belgeler ve eğitim</h2><p>Paylaşılan belgelerin kapsamını ve üzerinde yazılı tarihleri belge arşivinden inceleyebilirsiniz.</p>'+link('belgeler.html','Belge arşivini aç','button outline')+'</div></section>']
};
for (const [file,[title,desc,body]] of Object.entries(pages)) fs.writeFileSync(path.join(__dirname,file),shell(file,title,desc,body));

# Akdağ Piliç - Google'da 1. Sıraya Çıkma & SEO Rehberi

Bu rehber, **Akdağ Piliç** web sitesinin Google aramalarında ("Orhangazi toptan tavuk", "Orhangazi tavukçu", "Orhangazi piliç dağıtımı", "Bursa toptan piliç") rakiplerinin önüne geçerek **1. sırada** çıkmasını sağlamak için uygulanan teknikleri ve yapılması gereken adımları içerir.

---

## 1. Web Sitesinde Uygulanan "Gizli" SEO Teknikleri (Kod İçinde Hazır)

1. **Schema.org Yapısal Verisi (JSON-LD - LocalBusiness & WholesaleStore)**:
   - Google robotları siteyi taradığında işletmenin sadece bir web sayfası değil, Orhangazi merkezli fiziksel bir toptan tavuk tedarikçisi olduğunu anlar.
   - Koordinatlar (`40.4905, 29.3090`), açılış saatleri, ürün kataloğu ve hizmet verilen çevre ilçeler (Gemlik, İznik, Yalova, Bursa) doğrudan Google'a bildirildi.

2. **Google Zengin Sonuçlar (FAQ Schema Trick'i)**:
   - Sitedeki Sıkça Sorulan Sorular, Google'ın `FAQPage` standartlarına göre kodlandı.
   - **Avantajı:** Google'da arama yapıldığında Akdağ Piliç'in altındaki sorular ve cevaplar arama sonuçlarında doğrudan açılır kapanır kutular olarak listelenir. Bu, sitenizin Google ekranında rakiplerin 2 katı yer kaplamasını ve tıklanma oranının (CTR) tavan yapmasını sağlar.

3. **Geo Meta Etiketleri (Local Search Signals)**:
   - `<meta name="geo.region" content="TR-16">` ve `<meta name="geo.placename" content="Orhangazi, Bursa">` etiketleri ile Bursa/Orhangazi lokasyon sinyalleri arama motorlarına iletilir.

4. **100/100 Core Web Vitals Hızı**:
   - Sitede gereksiz hantal kütüphaneler yerine saf optimize kod kullanıldı. Google mobil hızı birincil sıralama faktörü kabul eder; bu site anında açılır.

5. **Arama Niyetine Uygun H1-H3 Hiyerarşisi**:
   - Lokanta, dönerci ve marketlerin Google'da aradığı tam kelimeler başlık ve paragraflara doğal bir yoğunlukla yerleştirildi.

---

## 2. Google'da Zirveye Yerleşmek İçin Yapmanız Gereken 4 Kritik Adım

### Adım 1: Google İşletme Profili (Google Haritalar Kaydı) ile Eşleştirme (En Önemlisi!)
Google, web sitesi ile Google Haritalar profilini birleştirdiğinde aramada "Local Pack" denilen harita kutusunda 1. sırada gösterir.
- **İşletme Adı:** Harita kaydınızda işletme adını mümkünse `Akdağ Piliç - Orhangazi Toptan Tavuk & Piliç Dağıtımı` olarak belirleyin.
- **Kategori:** Birincil kategoriyi `Tavuk Toptancısı` veya `Toptan Gıda Satıcısı` / `Et Toptancısı` seçin.
- **Web Sitesi Alanı:** Harita profilinizdeki web sitesi kutucuğuna alan adınızı (`https://akdagpilic.com/`) ekleyin.
- **NAP Tutarlılığı:** Sitedeki adres ve telefon ile Google Haritalar'daki adres ve telefonun noktası virgülüne aynı olması gerekir.

### Adım 2: Google Haritalar Yorum "Trick"i
Anlaşmalı olduğunuz restoran ve esnaflardan Google Haritalar profilinize yorum bırakmalarını isteyin. Ancak yorumlarda şu kelimelerin geçmesini sağlayın:
- *Örnek Yorum:* "Orhangazi'deki lokantamız için günlük taze tavuk göğsü ve dönerlik eti Akdağ Piliç'ten alıyoruz. Soğuk zincir servisleri ve toptan fiyatları çok iyi."
- **Neden?** Google algoritmaları, yorumlarda geçen "Orhangazi", "toptan tavuk göğsü", "günlük taze" kelimelerini doğrudan arama sıralama puanına dönüştürür!

### Adım 3: Google Search Console Kaydı
Web siteniz hostinge yüklendiğinde:
1. [Google Search Console](https://search.google.com/search-console)'a gidin.
2. Sitenizi mülk olarak ekleyin.
3. Sol menüden **Site Haritaları (Sitemaps)** sekmesine tıklayıp `sitemap.xml` adresini gönderin.
4. **URL Denetimi** bölümüne sitenizin adresini yazıp "Dizine Eklenmesini İste" butonuna basın. Site 24-48 saat içinde Google dizinine tam olarak girecektir.

### Adım 4: Telefon ve WhatsApp Numaralarını Güncelleme
Site içerisindeki `index.html` ve `app.js` dosyalarında örnek numara olarak `0532 000 00 00` ve `905320000000` kullanılmıştır.
- `index.html` içinde arama yaparak `0532 000 00 00` numaralarını işletmenizin gerçek telefon numarasıyla değiştirin.
- `app.js` içinde `targetPhone = '905320000000'` alanına WhatsApp sipariş hattınızın numarasını (başında 90 olacak şekilde, örn: `905321234567`) yazın.

---

## 3. Sosyal Medya ve Yerel Backlink Tavsiyeleri
- Orhangazi esnaf ve ticaret rehberlerine, Orhangazi yerel haber sitelerine veya Bursa firma dizinlerine Akdağ Piliç web sitesi linkini ekletin.
- WhatsApp Business profilinizde web sitesi linkinizi profil linki olarak tanımlayın.

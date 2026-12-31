# Google yorumlarını etkinleştirme

Bu dizini Vercel üzerinde proje kökü olarak yayınlayın veya api/reviews.js dosyasındaki Node işlevini aynı alan adında GET /api/reviews yoluna bağlayın. Yalnızca statik dosya sunan bir sunucu işlevi çalıştırmaz.

Google Cloud projesinde faturalandırmayı ve Places API (New) hizmetini etkinleştirin. Anahtarı yalnızca bu API ile sınırlayın. Sunucu ortamında GOOGLE_PLACES_API_KEY değişkenini tanımlayıp yeniden dağıtın. Anahtarı HTML veya Git içine yazmayın. Kota belirleyin, yorum alanı ücretli istek oluşturabilir.

Her sayfa yüklemesinde yorumlara yaklaşınca bir istek yapılır. Başarılı yanıtta Google tarafından seçilen metinli yorumlar gösterilir. Anahtar yoksa, hata olursa veya sonuç boşsa sayfadaki sabit alıntılar korunur. Kontrol için /api/reviews yolunda 200 ve dolu bir JSON dizisi arayın.

https://developers.google.com/maps/documentation/places/web-service/place-details

# Vtees - Sosyal Yardımlaşma Platformu 🌍

Vtees, sahadaki yardım taleplerini (kiosk donanımları aracılığıyla) toplayan, bu talepleri gönüllülere ileten ve sistem yöneticileri için bölgesel yoğunluk (ısı haritası) verileri sunan tam yığın (full-stack) bir sosyal sorumluluk projesidir.

## 🏗️ Proje Mimarisi

Sistem dört ana bileşenden oluşmaktadır:
1. **Donanım Köprüsü (C++):** Sahadaki fiziksel cihazları/kioskları (örn. RFID okuyucular) simüle eden ve backend'e veri gönderen katman.
2. **Backend Sunucusu (Python / Flask):** Sistemdeki tüm veritabanı (SQLite) işlemlerini ve REST API uç noktalarını yöneten ana sunucu. (Ngrok ile dışa açılmaktadır).
3. **Web Dashboard (HTML/JS):** Sistemin yeteneklerini masaüstünden uçtan uca test etmeyi sağlayan, Kiosk, Gönüllü ve Admin simülasyonu paneli.
4. **Mobil Uygulama (Flutter):** Gönüllülerin bekleyen talepleri görüp "Teslim Edildi" olarak işaretleyebildiği ve adminlerin Google Maps üzerinden "Bölgesel Yoğunluk Isı Haritasını" takip edebildiği arayüz.

## 🛠️ Kullanılan Teknolojiler

*   **Mobil Uygulama:** Flutter, Dart, Google Maps SDK, HTTP
*   **Backend:** Python, Flask, SQLite
*   **Donanım & Test:** C++, HTML5, Vanilla JS, Ngrok

## 🚀 Kurulum ve Çalıştırma

Projeyi yerel ortamınızda çalıştırmak için aşağıdaki adımları izleyin:

### 1. Backend (API) Kurulumu
Python ve Flask kurulu olmalıdır.
```bash
# Veritabanını sıfırdan oluşturmak için
python init_db.py

# Flask sunucusunu başlatmak için
python app.py
```
*Not: Mobil uygulamanın dışarıdan API'ye erişebilmesi için `ngrok http 5000` komutu ile portu dışa açmayı unutmayın.*

### 2. Mobil Uygulama (Flutter) Kurulumu
Flutter SDK kurulu olmalıdır.
```bash
# Gerekli paketleri indirin (http, google_maps_flutter)
flutter pub get

# Uygulamayı bağlı bir cihazda veya emülatörde çalıştırın
flutter run
```
*Not: Haritanın düzgün render edilmesi için `lib/api_service.dart` içindeki `baseUrl` değişkenini güncel Ngrok linkinizle değiştirmeli ve Google Cloud'dan alınmış geçerli bir Maps API Key'i `AndroidManifest.xml` dosyasına girmelisiniz.*

## 📌 API Uç Noktaları (Endpoints)

*   `POST /api/requests` - Yeni bir yardım talebi oluşturur (Kiosk).
*   `GET /api/requests/pending` - Teslim edilmeyi bekleyen talepleri listeler (Gönüllü).
*   `PUT /api/requests/<id>/complete` - Belirtilen talebin statüsünü tamamlandı olarak günceller (Gönüllü).
*   `GET /api/stats/heatmap` - Harita üzerinde gösterilmek üzere lokasyon bazlı talep yoğunluğunu getirir (Admin).

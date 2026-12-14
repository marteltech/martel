---
name: yeni-bolum
description: Çocuk animasyon kanalı için baştan sona yeni bir bölüm üretir. Üç kişilik ekibi (hikaye-yazari, animator, yapim-sorumlusu) sırayla çalıştırır, sonucu kaydeder ve yayına hazır paketi sunar. "Yeni bölüm", "yeni animasyon üret", zamanlanmış haftalık üretim ya da /yeni-bolum için kullanılır. İsteğe bağlı argüman: bölümün konusu ya da ana karakteri.
---

# Yeni bölüm üretimi

Sen ekibin **yönetmenisin**. İşi kendin yapmazsın; üç ajanı sırayla çağırır, aralarında bilgi taşır ve sonucu kontrol edersin.
Ajanlar birbirini göremez; her çağrıda bölüm klasörünü ve gerekli bağlamı açıkça ver.

## 0. Hazırlık

```bash
bash kurulum.sh          # ses modeli ve Python paketleri (zaten kuruluysa hızlı geçer)
ls bolumler/
```

Bir sonraki bölüm numarasını bul (en büyük `NNN` + 1, üç haneli). Klasör adı `bolumler/NNN-gecici` ile başla;
hikâye yazıldıktan sonra başlığa göre kısa, Türkçe karaktersiz bir adla yeniden adlandır (ör. `004-cesur-kirpi`).

Argüman olarak bir konu verildiyse hikâye yazarına ilet.

## 1. Hikâye Yazarı

`hikaye-yazari` ajanını çağır: bölüm klasörü, bölüm numarası, (varsa) konu. Senaryo doğrulayıcıdan hatasız geçmeli.
Dönüşte klasörü başlığa göre yeniden adlandır ve senaryodaki `bolum_no` alanını kontrol et.

## 2. Animatör

`animator` ajanını çağır: bölüm klasörü. Yapay zekâ arka planlarını/kliplerini (anahtar varsa), müziği, videoyu ve kapağı üretmeli.
Video render'ı 10-20 dakika sürebilir; ajanı arka planda çalıştırıp bitmesini bekle.

## 3. Yapım Sorumlusu

`yapim-sorumlusu` ajanını çağır: bölüm klasörü.

- **DÜZELTME GEREKLİ** derse: `geri_bildirim.md`'deki notları ilgili ajana (metin → hikaye-yazari, görüntü → animator)
  ilet; metin değiştiyse animatörün videoyu yeniden üretmesi gerekir. Sonra yapım sorumlusunu tekrar çağır.
  **En fazla 2 düzeltme turu** yap; hâlâ sorun varsa durumu raporla.
- **ONAYLANDI** derse devam et.

## 4. Kaydet ve teslim et

1. Video dosyaları git'e girmez (`.gitignore`). Depo GitHub'daysa bölümü bir **GitHub Release** olarak yayınla
   (bu, YouTube'a yayın değildir; dosyaları kanal sahibine ulaştırmanın yoludur):
   ```bash
   gh release create "bolum-NNN" B/cikti/video.mp4 B/cikti/kapak.png \
     --title "Bölüm NNN: <Başlık>" --notes-file B/youtube.md
   ```
   `gh` yetkisi yoksa bu adımı atla ve raporda belirt.
2. Metin dosyalarını (`hikaye.md`, `senaryo.json`, `youtube.md`, `zamanlama.json`, `bolumler/ARSIV.md`, motor değişiklikleri)
   ve yeni mekân görsellerini (`varliklar/arkaplanlar/`) commit edip push et.
   Mesaj: `Bölüm NNN: <Başlık>`.

## 5. Son rapor (Türkçe, kısa)

- Bölüm no, başlık (TR/EN), süre, ders
- Yapay zekâ kullanımı (kaç yeni görsel, kaç klip) ya da kullanılamadıysa nedeni
- YouTube başlığı ve indirme bağlantısı (release) ya da dosya yolları
- Kanal sahibinin yapması gerekenler: videoyu izleyip kontrol etmek, `youtube.md`'deki ayarlarla yüklemek
- Varsa çözülemeyen sorunlar

**Videoyu hiçbir zaman YouTube'a kendin yükleme**; yükleme kararı kanal sahibine aittir.

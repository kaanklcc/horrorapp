# Bölüm 2: Alt Kat (yapıldı)

Kurye hikâyesi burada tamamen kapanır.

## Gerçek
- Adam kurye değil. Aylardır boş sanılan alt katta gizlice yaşıyor, tavandaki delikten Deniz'i izliyor.
- O gece kurye kılığına girdi. Gerçek kurye Ayşe erken gelince onu da alt kata kapattı.
- Alt kat Deniz'in evinin kopyası. Sofrada Deniz'in kazağını giyen bir manken oturuyor.

## Akış
1. **Delik:** "Üç ay önce." Oyuncu adamın gözünden bakar, bunu sonra anlar.
2. **Cep:** Yağmurluğun cebinde Ayşe'nin telefonu çalar.
3. **Merdiven:** Işık söner. Yanınca adam yukarıdadır ve Deniz'in evine girip kapıyı kilitler.
4. **Kopya ev:** Manken, fotoğraf duvarı, kilitli odadaki Ayşe. Delikten bakınca adam yukarıdan geri bakar.
5. **Sofra:** Bildiği saklanma yerleri işe yaramaz. Mankenin yerine oturulur, adam karşıya geçip konuşur.
6. **Anahtar:** Sessiz yürüme. Sonra seçim: Ayşe'yi çıkar ya da tek başına kaç.
7. **Tuzak:** Telefon banyoda çaldırılır, adam içeri girince kapı üstüne kilitlenir.
8. **Kovalamaca ve son kapı:** Polis gelir.
9. **Dokuz gün sonra:** Kapı yine çalar. Son karede delik kapanır.

## Sonlar
- **İki tabak:** Ayşe kurtarılır, sofraya oturur.
- **Tek tabak:** Deniz tek başına kaçar. Ayşe'yi polis çıkarır, geriye bir fiş kalır.

## Bölüm 1'den gelenler
Adını söylemek, yalnız olduğunu belli etmek, "babam içeride" yalanı ve kapıyı açmak, adamın sofradaki, delikteki ve günlükteki sözlerini değiştirir.

## Sonraya
Seslendirme yok: konuşma sözsüz mırıltı ve altyazı olarak kalır, oyun birçok dile çevrilecek. Nefes, kapı ve ayak sesleri gerçek kayıttır (`js/gercek.js`, `ses/kaynaklar.md`).

## Kovalama, kapı ve jumpscare (iki bölüm)
- **Jumpscare:** Bölüm başına en çok dört tane, her biri yerine özgü. Hikâyenin içinde, iyi oynayan da görür. Bölüm 1: dolap kapağının sökülmesi, cama kafa atıp yüzünü bastırması, delikte dişler. Bölüm 2: merdiven düğmesinde eline kapanan ıslak el, delikten giren çatal, sofrada omzundan uzanan yüz. Sahneler `js/anlar.js` içinde.
- **Sessiz anlar:** Bölüm 1 yerdeki delikte açılan gözle, Bölüm 2 tavandaki delikten çıkan parmakla biter.
- **Yakalanınca:** Avucu ekranı kapatır.
- **Oda kapıları:** Girerken avuçla itilir, çıkarken kolundan çekilir. Kanat oyuncunun içinden geçmez (`js/kanat.js`).
- **Dış kapı (Bölüm 1):** Adam gitmez. Kapıyı açmadıysan kilidi zorlayıp aralar, açtıysan elini çekmez. Hızlı basıp kapatılır, iki vuruş tutulur.
- **Mutfak camı (Bölüm 1):** Elektrik kesilince içeri dalar. Yatak odasına koşulur, sıkışan kapı omuzlanır, yüzüne kapatılır, üç vuruş tutulur. Sonra mutfağa döner, saklanma başlar.
- **Banyo (Bölüm 2):** Kapı üstüne hızlı basarak kapatılır, Ayşe kilidi takarken üç vuruş tutulur.
- **Merdiven (Bölüm 2):** Adam koşar, mesafe açılınca hızlanır. Yukarıda dış kapı sıkışır, omuzlanır.
- **Son kapı (Bölüm 2):** Yüzüne kapatılır, üç vuruş tutulur.
- **Bıçak:** Koşarken arkadan yetişirse bir kez kurtarır.
- Yakalandıkça bir sonraki deneme biraz kolaylaşır. Kod: `js/kapi.js`.

## Oyuncunun kararları (1 Ocak 2027)
- **Mesajlaşma (`js/mesaj.js`):** Adam oyun boyunca yazar. Cevap verilir ya da susulur, süre dolunca susmuş sayılır, oyun durmaz. Verilen cevap `S.msj` içinde kalır: yalan söylersen önce orayı arar, doğruyu yazarsan yolunu kısaltır, hangi yalanı söylediğini sonra yüzüne vurur. Üstteki telefon düğmesi sesi kapatır. Ses açıksa saklanırken telefon çalar. Bütün metinler `MSJ` tablosunda durur, çeviri oradan yapılır.
- **Işıklar (`js/ev.js`):** Salon, koridor ve mutfakta anahtar var. Işık yanan odada "Dışarıdan görünüyorsun" yazar. Karanlıkta adam cama yaklaşmaz ama oyuncu da az görür.
- **Tuzak (`js/ev.js`):** Mutfaktaki iki bardak istenen yerde kırılır. Adam basınca ses gelir, yavaşlar; oyuncu kendi camına basarsa kendi sesi çıkar. Banyoda su açık bırakılırsa ses örter. Kırk altı saniyelik hazırlık süresi "Hazırım" ile erken biter.

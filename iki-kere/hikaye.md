# İki Kere Çağırırsa

Köy evi, bir çocuk, anne ve baba. Kural: "Gece adını duyarsan cevap verme. Ben seni bir kere çağırırım. İki kere çağıran ben değilim."

## Bölüm 1: Cevap Verme
1. **Açılış.** Yatağın altı. Annenin sesi, ters ayaklar, ilk korkutma. "Dört saat önce."
2. **Sofra, 21.10.** Uzaktan davul. Annen kuralı söyler. Perdenin altında ters ayaklar; perde aralanır, anne baba görmez.
3. **Yatak, 01.10.** Davul ve zurna ahırdan gelir. Baban karanlıkta: "Duymadın."
4. **Avlu ve ahır.** Çamaşırdaki gölge, titreyen Karabaş, aralıktan görünen düğün, boş gelin koltuğu, yuvarlanan altın. Müzik susar, başlar arkaya döner.
5. **Kaçış.** Eve koş, kapıyı yüzlerine kapat, üç kez tut. Annen adını söyler, dışarıdakiler öğrenir.
6. **Kapıdaki ses.** Annenin, sonra babanın sesi. Kapının altından ayaklara bakabilirsin.
7. **Camdaki anne.** Dışarıda gerçekten annen gibi biri. Adını söyler, içeri girmek ister. Annenin sesi evin içinden gelir. Yüzü yavaşça değişir.
8. **Yatağın altı.** Kapı kırılır. Nefesini tut. Altın cebinden yuvarlanır.
9. **Bitiş.** Annen gelir, bir kere çağırır, sarılır. Baban dışarıdan: "Annen ahırda!" Kulağına adını bir kez daha söyler. Ayaklarına bakarsın.

## Bölüm 2: Gelin Alma
1. **Kucak.** Sahte anne seni düğüne taşır. Yumruklarınla çırpınıp kurtulursun, karanlık koridorda koşar, babanın odasının kapısını kapatırsın.
2. **Penceredeki baba.** Gerçek baban dışarıdadır, ayakları düzdür. Altın cebine geri konmuştur. Babası küçükken arkasına bakmış, kendi annesini kaybetmiştir. O konuşurken sahte anne kapıyı dinler: ağzını kapat, ses çıkarma.
3. **Çeyiz sandığı.** Sandığa girersin, seni ahıra kendileri taşır. Nefesini tut.
4. **Ahır.** Davul çalarken gözleri kapalıdır. Davulcu tokmağı havaya kaldırınca davul susacak demektir. Davul susunca kıpırdama.
5. **Halay.** Babanla soğuk elli birinin arasına girersin.
6. **Üç gelin.** Biri iki kere çağırır, birinin ayakları terstir. Gerçek annen "Git buradan" der.
7. **Altın.** "Altın sizin. Annem benim."
8. **Dönüş.** Eve girene kadar arkana bakma. Bakarsan kötü son.
9. **Kapı.** Koş, babanla kapıyı kapat, dinle. Horoz öter.
10. **İki son.** Sabah kahvaltısı ya da otuz yıl sonra.

**Yedi tuhaflık.** Yatak odasında üç, ahırda iki, sabah iki tane. Yedisi de bulunursa sabah kahvaltısı başka biter: ekmeğin içinden altın düşer, davul yeniden duyulur. Liste `js/tuhaf.js` içinde.

## Jumpscare ve kapı kuralları
- **Jumpscare:** Bölüm başına en çok dört tane, her biri yerine özgü. Bölüm 1: yataktan baş aşağı sarkan yüz, kapı aralığına giren parmaklar ve yüz, cama yapışan yüz, boynu arkaya dönen gelin. Bölüm 2: üstüne eğilen yüz, sandığın aralığındaki gözler, çarşafa içeriden basılan yüz. Kötü sonda kalabalık çemberi daraltır, kızın yüzü değişir. Sahneler `js/anlar.js` içinde.
- **Sessiz an:** Yatağın altından ayağın çekilmesi.
- **Yakalanınca:** İki uzun el gözlerini kapatır.
- **Oda kapıları:** Girerken elle itilir, çıkarken çubuk geri çekilerek açılır. Bırakınca kapı olduğu yerde kalır.

## Ayarlar
1. bölümün kovalama hızı ve gecikme payı: `js/bolum1.js` içinde `tick1` ve `kac`. Kapı boğuşması: `js/core.js` içinde `shove` ve `rams`. Sesler: `js/sound.js`. Konuşma sözsüz mırıltı olarak kalır (`talk`), seslendirme yapılmayacak. Gerçek kayıtlar: `js/gercek.js`, `ses/kaynaklar.md`.

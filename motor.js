// Hangi anime: arama motoru. Yapay zekâ ve internet yok; arşivdeki kelimeleri kişinin tarifiyle karşılaştırır.
(function (root) {
const fold = (s) => String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`]/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
const words = (s) => fold(s).split(' ').filter(Boolean);

// ── kök bulma: iki tarafa da aynı kural uygulanır, dilbilgisi kusursuz olmak zorunda değil ──
const EK = ('lerinden larindan lerinin larinin lerini larini lerine larina lerin larin leri lari ler lar ' +
  'iyorlar uyorlar iyolar uyolar iyordu uyordu iyodu uyodu iyor uyor iyo uyo yor yo ' +
  'digini dugunu tigini tugunu digi dugu tigi tugu diler dilar tiler dular mislar misler mis mus ecek acak eceg acag ' +
  'mek mak meye maya mesi masi mis arak erek ince unca iken ken ' +
  'sinin sunun sindan sinden sina sine sini sunu nin nun dan den tan ten yla yle nda nde ' +
  'lik luk lig lug siz suz li lu ci cu si su in un im um da de ta te di du ti tu la le ya ye yi yu ip up an en ar er ir ur i u a e').split(' ').sort((a, b) => b.length - a.length);
const SON = { b: 'p', d: 't', g: 'k' };
const cache = new Map();
function stem(w) {
  if (cache.has(w)) return cache.get(w);
  let s = w;
  for (let n = 0; n < 3; n++) { const e = EK.find((x) => s.endsWith(x) && s.length - x.length >= (x.length === 1 ? 4 : 3)); if (!e) break; s = s.slice(0, -e.length); }
  if (s.length > 3) s = s.slice(0, -1) + (SON[s.at(-1)] || s.at(-1));
  s = s.slice(0, 7); cache.set(w, s); return s;
}
const DUR = new Set(words('bir bi ve veya ile de da ki bu su o var vardi yok cok daha en gibi falan filan iste hani yani sey seyi seyler sanirim galiba bence anime animesi animeydi animede dizi film diye icin ama fakat sonra once hep her ne nasil neydi hangi olan oluyor oluyo oldu olur olmak ediyor ediyo etti yapiyor yapiyo yapti mi mu miydi hatirliyorum hatirlamiyorum onun onu ona ben bana sen kendi kendini kendisi bunlar onlar ya iki tane biri birinin birisi tam sadece bile hem baya bayagi asiri boyle oyle seri icinde icine icindeki yasiyor yasayan yasiyolar izledim izlemistim izliyordum adi adini ismi vs ise zaten artik hic bazi bisey bisi bise birsey birsi bileyim bilmiyorum unuttum valla vallahi lan ulan kanka knk aga hmm naber nasilsin misin musun aliyor aliyo aldi almak').map(stem));

// ── aynı anlama gelen günlük sözler ──
const ES = ['cocuk oglan genc delikanli', 'kiz kadin', 'erkek adam', 'ogrenci lise liseli okul sinif', 'dovus kavga savas', 'olmek olu olen olum olur vefat', 'oldurmek katil cinayet', 'zombi yuruyenolu titan', 'dev kocaman buyuk devasa iri', 'kucuk minik ufak kisa boylu', 'canavar yaratik', 'iblis seytan seytani demon', 'hayalet ruh', 'tanri ilah tanrica', 'robot mecha makine android', 'uzay gezegen yildiz uzayli', 'araba otomobil yaris', 'motor motosiklet', 'top futbol', 'basketbol basket pota', 'voleybol file', 'defter gunluk', 'yemek asci restoran lokanta mutfak', 'sarki muzik sarkici', 'gitar grup bando', 'kardes abi abla agabey', 'anne annesi', 'baba babasi', 'sevgili ask asik romantik sevmek', 'kilic samuray katana', 'buyu sihir buyucu sihirli', 'duvar sur', 'kiyamet yikilmis harabe', 'dedektif polis sorusturma', 'maske masket', 'sari sarisin', 'gozluk gozluklu', 'kedi kedicik', 'kopek kurt', 'ejderha ejder', 'gemi korsan', 'oyun oyuncu', 'hapis kapali mahsur', 'gecmis zaman gelecek', 'lanet lanetli', 'vampir kan', 'kan kanli', 'hasta hastalik hastane', 'intikam oc', 'krallik kraliyet kral prens prenses hukumdar hanedan taht saray', 'kraliyet krallik imparatorluk imparator', 'ingiliz ingiltere britanya londra', 'isgal istila fetih somurge', 'isyan isyanci direnis direnisci devrim baskaldiri ayaklanma ihtilal', 'japonya japon', 'iceriden icerden gizlice sizmak casus kostebek', 'amerika amerikali abd', 'almanya alman nazi', 'cin cinli', 'kuzeyli viking iskandinav', 'zengin milyoner para', 'mafya cete yakuza', 'bilim deney laboratuvar profesor', 'evlenmek evlilik dugun gelin nisanli', 'hirsiz soygun calmak', 'kole esir tutsak', 'hapishane mahkum', 'ucak pilot', 'siyah kara', 'lord soylu asil', 'yasli ihtiyar dede', 'bomba patlama', 'hafiza unutmak', 'lider baskan reis patron', 'ordu subay komutan', 'koy kasaba', 'orman agac', 'deniz okyanus sahil', 'doktor cerrah', 'asker ordu', 'yetim kimsesiz oksuz', 'ajan casus', 'suikastci kiralik katil', 'yumruk vurus boks', 'kel sacsiz', 'kuyruk kuyruklu', 'tilki kurama', 'ikiz ikizler', 'uyku ruya', 'beden vucut', 'aptal salak saf', 'zeki dahi', 'ogretmen hoca', 'tren istasyon', 'yagmur hava', 'kor sagir', 'yaris kosu', 'ev apartman yurt', 'hizmetci usak', 'melek kanat kanatli', 'top kart kartlar'];
const EV = { robot: 'robot dev robot pilot mecha', uzay: 'uzay gemi gezegen', gelecek: 'gelecek teknoloji', tarihi: 'eski tarih tarihi', fantastik: 'fantastik krallik', baskadunya: 'baska dunya isekai yeniden dogmak', okul: 'okul lise ogrenci', spor: 'spor takim mac turnuva', muzik: 'muzik sarki', yemek: 'yemek asci', romantik: 'ask romantik sevgili asik', komedi: 'komik komedi', korku: 'korku korkunc', gizem: 'gizem sir', polisiye: 'dedektif polis katil', dogaustu: 'dogaustu', buyu: 'buyu sihir', vampir: 'vampir kan', seytan: 'seytan iblis', hayalet: 'hayalet ruh', canavar: 'canavar yaratik', savas: 'savas asker', olumoyunu: 'olum oyunu', oyun: 'oyun', zaman: 'zaman gecmis', kilic: 'kilic', silah: 'silah', supergucler: 'guc super', kiz: 'kiz', erkek: 'erkek cocuk', hayvan: 'hayvan', huzunlu: 'huzunlu aglamak', sakin: 'sakin huzurlu', kanli: 'kanli vahset', korsan: 'korsan', ninja: 'ninja', samuray: 'samuray', intikam: 'intikam', aile: 'aile', buyulukiz: 'sihirli kiz', kiyamet: 'kiyamet yikilmis', harem: 'kizlar harem', cocukdizisi: 'cocuklugum televizyon' };
const SORU = { robot: 'İçinde robot var mıydı?', uzay: 'Uzayda mı geçiyordu?', tarihi: 'Eski çağlarda mı geçiyordu?', fantastik: 'Fantastik bir dünyada mı geçiyordu?', baskadunya: 'Karakter başka bir dünyaya mı gidiyordu?', okul: 'Okulda mı geçiyordu?', spor: 'Spor üzerine miydi?', muzik: 'Müzik önemli miydi?', romantik: 'Aşk hikâyesi ağır basıyor muydu?', komedi: 'Komik miydi?', korku: 'Korkutucu muydu?', polisiye: 'Dedektif ya da polis işi var mıydı?', buyu: 'Büyü var mıydı?', vampir: 'Vampir var mıydı?', seytan: 'Şeytan ya da iblis var mıydı?', hayalet: 'Hayalet ya da ruh var mıydı?', canavar: 'Canavarlarla mı dövüşüyorlardı?', savas: 'Savaş var mıydı?', olumoyunu: 'Ölümüne oynanan bir oyun var mıydı?', oyun: 'Bir oyunun içinde ya da oyun üzerine miydi?', zaman: 'Zamanda yolculuk var mıydı?', kilic: 'Kılıç kullanıyorlar mıydı?', silah: 'Silahlı çatışma var mıydı?', supergucler: 'Karakterlerin özel güçleri var mıydı?', kiz: 'Başrolde bir kız mı vardı?', erkek: 'Başrolde bir erkek mi vardı?', hayvan: 'Önemli bir hayvan karakter var mıydı?', huzunlu: 'Ağlatan bir hikâye miydi?', kanli: 'Kanlı sahneler var mıydı?', intikam: 'İntikam hikâyesi miydi?', kiyamet: 'Dünya yıkılmış mıydı?', film: 'Tek parça bir film miydi?' };
// etiketi eksik kayıt: özetinde bu köklerden biri geçiyorsa "belki" sayılır, cevap onu tam cezalandırmaz
const BELKI = { okul: 'okul lise ogrenci akademi sinif universite', supergucler: 'guc yetenek super', kilic: 'kilic katana samuray', silah: 'silah tabanca tufek', savas: 'savas ordu asker', buyu: 'buyu sihir buyucu', canavar: 'canavar yaratik iblis', seytan: 'seytan iblis', hayalet: 'hayalet ruh', robot: 'robot mecha android', uzay: 'uzay gezegen galaksi', korku: 'korku korkunc dehset', kanli: 'kanli ceset vahset', romantik: 'ask asik sevgili romantik', komedi: 'komik komedi', huzunlu: 'huzunlu aglamak olum hastalik', polisiye: 'dedektif polis cinayet sorusturma', tarihi: 'samuray tarih edo feodal ortacag', fantastik: 'fantastik krallik buyu ejderha elf', baskadunya: 'isekai baskadunya', hayvan: 'hayvan kedi kopek', intikam: 'intikam', muzik: 'muzik sarki grup konser', spor: 'spor turnuva mac takim', oyun: 'oyun oyuncu', zaman: 'zaman gecmis', kiyamet: 'kiyamet harabe', vampir: 'vampir', kiz: 'kiz kadin', erkek: 'cocuk oglan erkek adam' };
// tarife özel somut sorular: [anahtar, özetlerde aranan sözler, soru]
const AYRINTI = [
  ['maske', 'maske maskeli', 'Maske takan biri var mıydı?'],
  ['gozluk', 'gozluk gozluklu', 'Önemli karakterlerden biri gözlüklü müydü?'],
  ['sarisac', '=sarisin|sari sacl', 'Sarışın önemli biri var mıydı?'],
  ['pembesac', '=pembe sacl', 'Pembe saçlı önemli biri var mıydı?'],
  ['beyazsac', '=(beyaz|gumus|gri) sacl', 'Beyaz saçlı önemli biri var mıydı?'],
  ['kizilsac', '=(kizil|kirmizi|turuncu) sacl', 'Kızıl saçlı önemli biri var mıydı?'],
  ['sargi', 'sargili bandaj', 'Vücudu sargılı biri var mıydı?'],
  ['kanat', 'kanat kanatli kanatlar', 'Kanatlı biri var mıydı?'],
  ['kedi', 'kedi', 'Kedi var mıydı?'],
  ['kopek', 'kopek kurt', 'Köpek ya da kurt var mıydı?'],
  ['tavsan', 'tavsan', 'Tavşan var mıydı?'],
  ['tilki', 'tilki', 'Tilki var mıydı?'],
  ['balik', 'balik', 'Balıklar önemli miydi?'],
  ['bocek', 'bocek', 'Böcekler önemli miydi?'],
  ['ejderha', 'ejderha ejder', 'Ejderha var mıydı?'],
  ['peri', 'peri elf elfler', 'Peri ya da elf var mıydı?'],
  ['melek', 'melek melegi', 'Melek var mıydı?'],
  ['cadi', 'cadi', 'Cadı var mıydı?'],
  ['tanri', 'tanri tanrica tanrisi', 'Tanrı ya da tanrıça var mıydı?'],
  ['kral', 'kral kralice prens prenses', 'Kral, prens ya da prenses var mıydı?'],
  ['sovalye', 'sovalye zirh', 'Zırhlı ya da şövalye gibi biri var mıydı?'],
  ['imparatorluk', 'imparatorluk imparator', 'Bir imparatorluk var mıydı?'],
  ['isyan', 'isyan direnis devrim', 'Yönetime başkaldıranlar var mıydı?'],
  ['ninja', 'ninja', 'Ninja var mıydı?'],
  ['korsan', 'korsan', 'Korsan var mıydı?'],
  ['gemi', 'gemi kaptan', 'Gemi önemli miydi?'],
  ['tren', 'tren', 'Tren önemli miydi?'],
  ['araba', 'araba', 'Araba önemli miydi?'],
  ['motosiklet', 'motosiklet motorlu', 'Motosiklet var mıydı?'],
  ['ucak', 'ucak pilot', 'Uçak ya da pilot var mıydı?'],
  ['deniz', 'deniz okyanus sahil ada', 'Deniz ya da ada önemli miydi?'],
  ['orman', 'orman', 'Orman önemli miydi?'],
  ['dag', 'dag', 'Dağda mı geçiyordu?'],
  ['buz', 'buz karli', 'Kar ya da buz var mıydı?'],
  ['col', 'col', 'Çölde geçen yerler var mıydı?'],
  ['koy', 'koy kasaba ciftlik', 'Köy ya da kasabada mı geçiyordu?'],
  ['saray', 'saray kale sato', 'Saray, şato ya da kale var mıydı?'],
  ['tapinak', 'tapinak rahip rahibe', 'Tapınak ya da rahip var mıydı?'],
  ['kule', 'kule zindan', 'Zindan ya da kule var mıydı?'],
  ['yurt', 'yurt apartman pansiyon', 'Karakterler aynı evde ya da yurtta mı kalıyordu?'],
  ['dukkan', 'dukkan kafe lokanta restoran', 'Dükkân, kafe ya da lokanta önemli miydi?'],
  ['hastane', 'hastane doktor hemsire', 'Doktor ya da hastane var mıydı?'],
  ['hastalik', 'hasta hastalik', 'Ağır hasta biri var mıydı?'],
  ['hizmetci', 'hizmetci usak', 'Hizmetçi ya da uşak var mıydı?'],
  ['ogretmen', 'ogretmen hoca', 'Öğretmen önemli bir karakter miydi?'],
  ['kulup', 'kulup kulubu', 'Okul kulübü var mıydı?'],
  ['futbol', 'futbol', 'Futbol var mıydı?'],
  ['beyzbol', 'beyzbol', 'Beyzbol var mıydı?'],
  ['basketbol', 'basketbol', 'Basketbol var mıydı?'],
  ['boks', 'boks yumruk', 'Yumruk dövüşü öne çıkıyor muydu?'],
  ['yaris', 'yaris yarislari', 'Yarış var mıydı?'],
  ['turnuva', 'turnuva sampiyona', 'Turnuva var mıydı?'],
  ['kart', 'kart', 'Kart oyunu var mıydı?'],
  ['idol', 'idol sahne', 'Sahneye çıkan biri var mıydı?'],
  ['dans', 'dans', 'Dans önemli miydi?'],
  ['cizim', 'cizim ressam manga cizer', 'Çizim yapan biri var mıydı?'],
  ['kitap', 'kitap defter gunluk', 'Kitap ya da defter önemli miydi?'],
  ['telefon', 'telefon mesaj', 'Telefon ya da mesaj önemli miydi?'],
  ['sanal', 'sanal internet bilgisayar', 'İnternet ya da bilgisayar önemli miydi?'],
  ['deney', 'deney laboratuvar bilim', 'Bilim ya da deney önemli miydi?'],
  ['android', 'android yapay', 'İnsana benzeyen bir makine var mıydı?'],
  ['mafya', 'mafya cete', 'Mafya ya da çete var mıydı?'],
  ['hirsiz', 'hirsiz hazine', 'Hırsız ya da hazine var mıydı?'],
  ['suikast', 'suikastci katil', 'Kiralık katil ya da seri katil var mıydı?'],
  ['hapis', 'hapishane hapis mahkum', 'Hapishane var mıydı?'],
  ['hafiza', 'hafiza anilar anilarina', 'Hafızasını kaybeden biri var mıydı?'],
  ['ikiz', 'ikiz', 'İkiz kardeşler var mıydı?'],
  ['bebek', 'bebek', 'Bebek ya da çok küçük bir çocuk var mıydı?'],
  ['yetim', 'yetim yetimhane', 'Başrolün ailesi ölmüş müydü?'],
  ['yasli', 'yasli dede buyukanne', 'Yaşlı biri önemli miydi?'],
  ['kilikdegis', 'kiligi kilik', 'Karşı cinsin kılığına giren biri var mıydı?'],
  ['donusum', 'donusum donusumlerle donusen', 'Başka bir şeye dönüşen biri var mıydı?'],
  ['lanet', 'lanet lanetli', 'Lanet var mıydı?'],
  ['dilek', 'dilek', 'Dilek dilemek önemli miydi?'],
  ['ruya', 'ruya', 'Rüyalar önemli miydi?'],
  ['yildiz', 'yildiz gokyuzu', 'Ay ya da yıldızlar önemli miydi?'],
  ['ates', 'ates alev', 'Ateş gücü ya da yangın öne çıkıyor muydu?'],
  ['evlilik', 'evli evlenip evlenmek gelin', 'Evlilik önemli miydi?'],
  ['ihanet', 'ihanet', 'Birine ihanet ediliyor muydu?'],
  ['kacirma', 'kacirilmak kacirilan', 'Kaçırılan biri var mıydı?'],
];
const AYR = Object.fromEntries(AYRINTI.map(([a, , c]) => [a, c]));
const YILLAR = [1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020];

// ── adlar için ses anahtarı: "ataç on taytan" ile "Attack on Titan" yaklaşsın ──
const ses = (s) => fold(s).replace(/ /g, '').replace(/tio/g, 'syo').replace(/sch|sh/g, 's').replace(/ch|tch|j/g, 'c').replace(/ck|q/g, 'k').replace(/ph/g, 'f').replace(/w/g, 'v').replace(/x/g, 'ks').replace(/th/g, 't').replace(/ou|oo/g, 'u').replace(/ee|y/g, 'i').replace(/(.)\1+/g, '$1');
function uzak(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const c = [i]; let low = i; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); low = Math.min(low, c[j]); } if (low > max) return max + 1; p = c; }
  return p[b.length];
}

// ── ikinci katman: konusu olmayan animeler yalnız adından bulunur; tarifin çoğu bir ada benzemiyorsa hiç karışmaz ──
const TUR = ['dizi', 'film', 'ova'];
const AD_DISI = new Set(['anime', 'animesi', 'dizi', 'dizisi', 'film', 'filmi', 'adi']);
function adKatmani(L) {
  const kova = new Map(), soz = new Map(), ek = (m, k, i) => { const a = m.get(k); if (!a) m.set(k, [i]); else if (a[a.length - 1] !== i) a.push(i); };
  L.forEach((x, i) => { for (const n of [x[0], ...x[1]]) { const g = ses(n); if (g.length > 1) ek(kova, g.length + g[0], g + '|' + i); for (const w of words(n)) { const z = ses(w); if (z.length > 1) ek(soz, z, i); } } });
  const kayit = ([t, a, y, k, b, g, n]) => ({ n, t, a, y: y || null, k: TUR[k], p: 1, c: [], i: '', e: [], v: 2, o: 'Bu animenin konu metni yok, adından buldum.' + (a[0] ? ` Öteki adı: ${a[0]}.` : '') + (g ? ` Etiketleri: ${g.split(' ').join(', ')}.` : '') + (b > 1 ? ` ${b} bölüm.` : '') });
  function ara(raw) {   // [kayıt, puan 0-1]
    const w = raw.filter((x) => !DUR.has(stem(x)) || raw.length < 3); if (!w.length || w.length > 14) return [];
    const m = new Map(), koy = (i, p) => { if (p > (m.get(i) || 0)) m.set(i, p); };
    for (const parca of new Set([raw.join(' '), w.join(' ')])) {
      const g = ses(parca), max = g.length > 11 ? 2 : g.length > 6 ? 1 : 0; if (g.length < 3) continue;
      for (let n = g.length - max; n <= g.length + max; n++) for (const z of kova.get(n + g[0]) || []) { const c = z.indexOf('|'), a = z.slice(0, c), u = a === g ? 0 : max ? uzak(g, a, max) : 9; if (u <= max) koy(+z.slice(c + 1), 1 - u * .06); }
    }
    const k = [...new Set(w.map(ses))].filter((x) => x.length > 1);   // adın bir parçası: bütün sözler adda geçmeli
    if (k.length > 1 || (k[0] || '').length > 4) { const l = k.map((x) => soz.get(x)).sort((a, b) => (a ? a.length : 0) - (b ? b.length : 0)); if (l.every(Boolean)) { const o = l.slice(1).map((x) => new Set(x)); for (const i of l[0]) if (o.every((x) => x.has(i))) koy(i, (k.length > 1 ? .7 : .45) + .1 * Math.min(1, k.length / words(L[i][0]).length)); } }
    return [...m].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 8);
  }
  const no = new Map(L.map((x, i) => [x[0], i])), tam = new Map();
  for (const alan of [0, 1]) L.forEach((x, i) => { for (const n of alan ? x[1] : [x[0]]) { const k = words(n).join(''); if (k.length > 1 && !tam.has(k)) tam.set(k, i); } });
  return { ara, tam: (k) => tam.get(k), kayit: (i) => kayit(L[i]), al: (t) => (no.has(t) ? kayit(L[no.get(t)]) : null) };
}

function build(raw, adListe) {
  const katman = adListe && adKatmani(adListe);
  const A = { ...ayar }, es = new Map();
  for (const g of ES) { const k = [...new Set(words(g).map(stem))]; for (const x of k) es.set(x, [...new Set([...(es.get(x) || []), ...k.filter((y) => y !== x)])]); }
  const tamAd = new Map(); for (const d of raw) { const k = ses(d.t); tamAd.set(k, (tamAd.get(k) || 0) + 1); }
  const BK = Object.fromEntries(Object.entries(BELKI).map(([t, k]) => [t, words(k).map(stem)]));
  const AK = AYRINTI.map(([a, b]) => (b[0] === '=' ? [a, [], new RegExp(b.slice(1))] : [a, words(b).map(stem)]));   // "=" ile başlayan: söz öbeği
  const docs = raw.map((d) => {
    const tf = new Map(), put = (txt, w) => { for (const x of words(txt)) { const s = stem(x); if (!DUR.has(s)) tf.set(s, Math.max(tf.get(s) || 0, w)); } };
    put(d.e.map((x) => EV[x] || '').join(' '), A.etiket); if (!d.v || !d.o.startsWith('Konusunda')) put(d.o, A.ozet); put(d.i, A.ipucu); if (d.x) put(d.x, d.i ? A.ek : A.konu); put([d.t, ...d.a].join(' '), A.ad); put(d.c.join(' '), A.kisi);
    if (d.k === 'film') put('film sinema', A.etiket);
    const duzMetin = fold(d.o + ' ' + d.i), asil = new Set(words(d.o + ' ' + d.i).map(stem)), ayrinti = new Set(AK.filter(([, k, re]) => (re ? re.test(duzMetin) : k.some((z) => asil.has(z)))).map(([a]) => a));
    const metin = new Set(words([d.o, d.i, d.x || ''].join(' ')).map(stem)), belki = new Set(d.b || []); if (!d.q) for (const t in BELKI) if (!d.e.includes(t) && BK[t].some((k) => metin.has(k))) belki.add(t);
    return { d, tf, belki, ayrinti, tags: new Set([...(d.q || d.e), ...(d.k === 'film' ? ['film'] : []), ...(d.y && d.y < 2000 ? ['eski'] : [])]), adlar: [...new Set([d.t, ...(d.t.includes(':') && tamAd.has(ses(d.t.split(':')[0])) ? [] : [d.t.split(/[:(]/)[0]]), ...d.a].map(ses).filter((x) => x.length > 3))], kisiler: [...new Set(d.c.flatMap((n) => [n, ...n.split(' ')]).map(ses).filter((x) => x.length > 3))] };
  });
  const df = new Map(); for (const x of docs) for (const k of x.tf.keys()) df.set(k, (df.get(k) || 0) + 1);
  const idf = (k) => Math.log(1 + (docs.length - (df.get(k) || 0) + .5) / ((df.get(k) || 0) + .5));
  const gunluk = new Map(); for (const { d } of docs) for (const k of new Set(words([d.o, d.i, d.x || ''].join(' ')).map(stem))) gunluk.set(k, (gunluk.get(k) || 0) + 1);
  // yazılanın tamamı bir ada eşitse: önce asıl ad, sonra öteki adlar
  const tamBas = new Map(), tamYan = new Map(); docs.forEach(({ d }, i) => { [d.t, ...d.a].forEach((n, j) => { const k = words(n).join(''), m = j ? tamYan : tamBas; if (k.length > 1) (m.get(k) || m.set(k, []).get(k)).push(i); }); });
  const vocab = [...df.keys()];
  // ad dizini: uzunluğa göre kümeler; her söz öbeği ada bir kez bakar, kayıt sayısı kadar değil
  const dizin = (alan) => { const m = new Map(); docs.forEach((x, i) => { for (const a of x[alan]) { let o = m.get(a.length); if (!o) m.set(a.length, o = new Map()); (o.get(a) || o.set(a, []).get(a)).push(i); } }); return m; };
  const adDiz = dizin('adlar'), kisiDiz = dizin('kisiler');
  const benzer = (diz, g, max, ver) => { for (let n = g.length - max; n <= g.length + max; n++) { const o = diz.get(n); if (!o) continue; if (n === g.length && o.has(g)) ver(g, o.get(g)); if (max) for (const [a, ids] of o) if (a !== g && (a[0] === g[0] || a.slice(-2) === g.slice(-2)) && uzak(g, a, max) <= max) ver(a, ids); } };
  const near = new Map(), iskelet = (k) => k.replace(/w/g, 'v').replace(/q/g, 'k').replace(/[aeiouy]/g, '').replace(/(.)\1+/g, '$1');
  const isk = new Map(); for (const v of gunluk.keys()) if (df.has(v) && v.length > 3) { const z = iskelet(v); if (z.length > 2) (isk.get(z) || isk.set(z, []).get(z)).push(v); }
  const yakin = (k) => {
    if (near.has(k)) return near.get(k);
    let l = [];
    if (k.length > 3) {
      l = vocab.filter((v) => v !== k && v.length > 3 && gunluk.has(v) && ((v.startsWith(k) || k.startsWith(v)) && Math.abs(v.length - k.length) < 4 || (k.length > 5 && uzak(k, v, 1) === 1))).slice(0, 6);
      if (!df.has(k)) { const w = k.replace(/w/g, 'v').replace(/q/g, 'k'); if (gunluk.has(w)) l.unshift(w); else l.push(...vocab.filter((v) => v.length > 3 && gunluk.get(v) > 1 && !l.includes(v) && v[0] === w[0] && uzak(w, v, 1) <= 1).sort((a, b) => gunluk.get(b) - gunluk.get(a)).slice(0, 3)); }
    }
    if (!df.has(k)) l.push(...(/[aeiou]/.test(k) && isk.get(iskelet(k)) || []).filter((v) => !l.includes(v) && v[0] === k[0]).sort((a, b) => gunluk.get(b) - gunluk.get(a)).slice(0, 2));
    near.set(k, l); return l;
  };

  function search(text, { rejected = [], answers = [], son = [] } = {}) {
    const orig = String(text).toLocaleLowerCase('tr').replace(/\bele ge[cç]ir/g, 'işgal geçir').match(/[\p{L}\p{N}\p{M}]+/gu) || [], raw = [], q = new Map();
    for (const o of orig) for (const w0 of words(/^[ivx]+$/i.test(o) ? o : o.replace(/(.)\1{2,}/gu, '$1'))) {
      const duz = w0.replace(/w/g, 'v').replace(/q/g, 'k').replace(/([a-z])\1+$/, '$1'), w = duz !== w0 && !df.has(stem(w0)) && (gunluk.has(stem(duz)) || DUR.has(stem(duz))) ? duz : w0;   // "duwar", "warr"
      raw.push(w); const s = stem(w); if (!DUR.has(s) && s.length > 1 && !q.has(s)) q.set(s, o); }
    const terms = [...q].map(([k, w]) => { const alt = new Map(); if (df.has(k)) alt.set(k, 1); for (const y of yakin(k)) alt.set(y, Math.max(alt.get(y) || 0, A.yakin)); for (const y of es.get(k) || []) if (df.has(y)) alt.set(y, Math.max(alt.get(y) || 0, A.es)); return { w, alt: [...alt].map(([k, m]) => [k, m, idf(k)]), v: df.has(k) ? idf(k) : A.yok }; });
    const total = terms.reduce((n, t) => n + t.v, 0) || 1;
    const grams = []; for (let i = 0; i < raw.length; i++) for (let n = 1; n < 5 && i + n <= raw.length; n++) { if (n === 1 && DUR.has(stem(raw[i]))) continue; const g = ses(raw.slice(i, i + n).join(' ')); if (g.length > 3) grams.push([g, n, n === 1 && raw.length > 3 && (df.get(stem(raw[i])) || 0) > 2, n / raw.length < .5 && raw.slice(i, i + n).every((x) => DUR.has(stem(x)) || (gunluk.get(stem(x)) || 0) > 1)]); }
    const adlar = new Map(), kisiler = new Map();
    for (const [g, n, sade, soz] of grams) {   // soz: uzun tarifin içindeki günlük söz öbeği, ad sayılmaz
      if (sade) continue;
      benzer(adDiz, g, g.length > 9 ? 2 : g.length > 6 ? 1 : 0, (a, ids) => { if (Math.min(g.length, a.length) <= 9 && a !== g && uzak(g, a, 1) > 1) return; const v = soz ? .15 : a.length > 5 || raw.length < 4 ? 1 : .5; for (const k of ids) adlar.set(k, Math.max(adlar.get(k) || 0, v)); });
      if (n < 3) benzer(kisiDiz, g, g.length > 6 ? 1 : 0, (a, ids) => { for (const k of ids) kisiler.set(k, 1); });
    }
    const ham = words(orig.join(' ')), yalin = ham.join(''), kisa = ham.filter((x) => !AD_DISI.has(x)).join(''), tamlar = new Set(tamBas.get(yalin) || tamBas.get(kisa) || tamYan.get(yalin) || tamYan.get(kisa) || []);
    const list = [], belli = answers.filter((a) => a.yes !== null).length;
    for (let di = 0; di < docs.length; di++) {
      const x = docs[di]; if (rejected.includes(x.d.t)) continue;
      let s = 0, cov = 0; const hit = [];
      for (const t of terms) { let best = 0; for (const [k, m, v] of t.alt) { const f = x.tf.get(k); if (f && m * f * v > best) best = m * f * v; } if (best) { s += best; cov += Math.min(t.v, best); hit.push([best, t.w]); } }
      const ad = adlar.get(di) || 0, kisi = kisiler.get(di) || 0;
      const esit = tamlar.has(di); if (!s && !ad && !kisi && !esit && !(A.zemin && belli > 1 && (x.d.p || 2) > 2)) continue;   // iki cevaptan sonra, kelimesi tutmayan bilinen animeler de yarışa girer
      s = s * (A.taban + (1 - A.taban) * cov / total) + (belli > 1 ? A.zemin : 0) + ad * A.adPuan + kisi * A.kisiPuan;
      for (const { tag, yes, yil } of answers) if (yes !== null) s *= yil ? yilPuani(x.d.y, yil, yes) : AYR[tag] ? (x.ayrinti.has(tag) ? (yes ? A.ayrVar : A.yanlis) : yes ? A.ayrYok : 1) : x.belki.has(tag) ? (yes ? A.belkiEvet : A.belkiHayir) : x.tags.has(tag) === yes ? A.dogru : A.yanlis;
      s *= 1 + (terms.length < 3 ? A.kisaUnlu : A.unlu) * ((x.d.p || 2) - 3); if (esit) s += A.tamPuan;
      list.push({ d: x.d, tags: x.tags, belki: x.belki, ayrinti: x.ayrinti, score: s, cov: cov / total, name: ad > .5 || esit, n: hit.length, hit: hit.sort((a, b) => b[0] - a[0]).slice(0, 8).map((h) => h[1]) });
    }
    list.sort((a, b) => b.score - a.score);
    const ti = katman && !tamlar.size && !answers.length ? katman.tam(yalin) ?? katman.tam(kisa) : undefined, td = ti === undefined ? null : katman.kayit(ti);
    if (td && !rejected.includes(td.t) && !(terms.length < 2 && terms.every((t) => t.alt.some(([k, m]) => m === 1 && (gunluk.get(k) || 0) > 4)))) list.unshift({ d: td, tags: new Set([td.k]), score: Math.max(A.adPuan, (list[0]?.score || 0) * 1.25), cov: 1, name: true, hit: orig });
    else if (katman && !answers.length && !(list[0]?.name && list[0].score > A.adPuan * .9)) {
      const sade = terms.length < 3 && terms.every((t) => t.alt.some(([k, m]) => m === 1 && (gunluk.get(k) || 0) > 4));   // "kedi", "futbol" gibi günlük söz bir ad sayılmaz
      for (const [i, p] of katman.ara(raw)) { const d = katman.kayit(i); if (!rejected.includes(d.t)) list.push({ d, tags: new Set([d.k]), score: sade && (p < .94 || terms.length < 2) ? p : p * (p > .8 ? A.adPuan : p > .65 ? A.adPuan * .92 : A.adPuan * .6), cov: 1, name: p > .8 && !(sade && (p < .94 || terms.length < 2)), hit: orig }); }
      list.sort((a, b) => b.score - a.score);
    }
    // tek zayıf söz tutmuşsa tahmin yok: "biraz daha anlat"
    if (list[0] && !answers.length && !list[0].name && terms.length > 2 && list[0].n < 2 && list[0].cov < A.bos) list.length = 0;
    const [one, two] = list, ratio = one ? one.score / (two?.score || .01) : 0, kanit = one ? one.n ?? 9 : 0;
    const confidence = !one ? 'none' : one.name && ratio > 1.15 || ratio > Math.max(answers.length ? A.eminCevap : A.emin, terms.length < 5 ? A.eminKisa : 0) && kanit > 2 && one.cov > .45 ? 'high' : ratio > A.belki && kanit > 1 && terms.length > 2 && one.cov > .35 || one.d.v === 2 && one.name ? 'medium' : 'low';
    return { list: list.slice(0, 12), confidence, ratio, question: confidence === 'high' || !one ? null : ask(list, answers, son, terms) };
  }
  // yıl yanlış hatırlanabilir: sınıra yakın olan az, uzak olan çok düşer
  const yilPuani = (y, yil, eski) => { if (!y) return 1; const f = eski ? y - yil + 1 : yil - y; return f <= 0 ? A.dogru : f <= 1 ? .9 : f <= 3 ? .5 : A.yilUzak; };
  const yilSor = (list, answers) => {
    const v = answers.filter((a) => a.yil); if (v.length > 1 || v.some((a) => a.yes === null)) return null;
    const aday = list.filter((x) => x.d.y).slice(0, A.yilHavuz), max = list[0].score, w = aday.map((x) => (x.score / max) ** 2), sum = w.reduce((a, b) => a + b, 0); let best = null, gap = .3;
    for (const yil of YILLAR) { if (v.some((a) => a.yes ? yil >= a.yil : yil <= a.yil)) continue; const g = Math.abs(aday.reduce((n, x, i) => n + (x.d.y < yil ? w[i] : 0), 0) / sum - .5); if (g < gap) { gap = g; best = yil; } }
    return best && { gap, ilk: !v.length, soru: { tag: 'yil' + best, yil: best, text: `${best} yılından eski mi, yeni mi?`, evet: 'Eski', hayir: 'Yeni' } };
  };
  // adayları en iyi ikiye bölen soru
  // son: önceki aramalarda sorulanlar; aynı sorular tekrar tekrar gelmesin diye geri plana düşer
  function ask(list, answers, son, terms) {
    const yil = yilSor(list, answers); if (yil?.ilk) return yil.soru;   // tarih en başta: tek cevap çok aday eler
    const top = list.slice(0, A.havuz), used = new Set(answers.map((a) => a.tag)), max = top[0].score, w = top.map((x) => (x.score / max) ** A.us), sum = w.reduce((a, b) => a + b, 0), soylenen = terms.map((t) => fold(t.w)).join(' '), dedi = new Set(terms.flatMap((t) => t.alt.filter(([, m]) => m === 1).map(([k]) => k)));
    const oncesi = (t) => (son.includes(t) ? A.tekrar : 0), ardArda = answers.length && AYR[answers.at(-1).tag] ? 0 : A.ayrOnce;
    let best = null, gap = .36;
    const dene = (tag, p, ek) => { const h = Math.abs(p / sum - .5), g = h + ek; if (h < .36 + (AYR[tag] ? .06 : 0) && g < gap) { gap = g; best = tag; } };
    const belirsiz = new Set(['cocuk', 'olum'].map(stem)), soyledi = (tag) => BK[tag]?.some((z) => dedi.has(z) && !belirsiz.has(z));   // "liseli kız" diyene "başrolde kız mı vardı" sorulmaz
    for (const tag in SORU) if (!used.has(tag) && !soyledi(tag)) dene(tag, top.reduce((n, x, i) => n + (x.tags.has(tag) ? w[i] : x.belki?.has(tag) ? w[i] / 2 : 0), 0), oncesi(tag));
    for (const [tag, k, re] of AK) if (!used.has(tag) && !k.some((z) => dedi.has(z)) && !re?.test(soylenen)) dene(tag, top.reduce((n, x, i) => n + (x.ayrinti?.has(tag) ? w[i] : 0), 0), oncesi(tag) - ardArda);
    if (yil && answers.length > 2 && yil.gap + .08 < gap) return yil.soru;
    return best && { tag: best, text: SORU[best] || AYR[best] };
  }
  return { search, al: (t) => katman?.al(t) || null, size: docs.length + (adListe ? adListe.length : 0) };
}
const ayar = { ad: 1.3, kisi: 1.3, ipucu: 1, ozet: 1, ek: .35, konu: 1.5, etiket: .55, yakin: .6, es: .6, yok: 3, taban: .45, adPuan: 26, tamPuan: 60, kisiPuan: 9, unlu: .15, kisaUnlu: .35, dogru: 1.35, yanlis: .6, belkiEvet: 1.15, belkiHayir: .85, yilUzak: .2, yilHavuz: 60, havuz: 80, us: 3, ayrVar: 1.5, ayrYok: .75, ayrOnce: 0, tekrar: .12, eminCevap: 1.3, eminKisa: 1.7, zemin: 1, emin: 1.3, belki: 1.1, bos: .6 };
const api = { build, ayar, stem, words, ses };
if (typeof module !== 'undefined') module.exports = api; else root.Motor = api;
})(typeof self !== 'undefined' ? self : this);

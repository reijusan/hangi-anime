{
const $ = (id) => document.getElementById(id), root = document.documentElement;
let hazir; const motor = () => (hazir ||= window.Motor.build(window.ARSIV, window.ADLAR)), byTitle = new Map(window.ARSIV.map((d) => [d.t, d]));
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* depo kapalıysa yalnız bu açılışta durur */ } } };
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const btn = (textContent, onclick, className = 'btn') => el('button', { type: 'button', textContent, onclick, className });
const note = (t = '') => { $('note').textContent = t; };

// ── durum ──
// son: bu cihazda en son sorulan sorular; yeni aramada aynıları geri plana düşer
let sorulan = store.get('hangi-anime-sorulan') || [];
const blank = () => ({ clues: [], rejected: [], answers: [], pick: '', sure: false, son: [...sorulan] });
let S = blank(), R = null, byVoice = false, past = store.get('hangi-anime-gecmis') || [];

// ── tahmin ──
function find() {
  const r = motor().search(S.clues.join(' '), S); let list = r.list;
  if (S.pick) list = [list.find((x) => x.d.t === S.pick) || { d: byTitle.get(S.pick) || motor().al(S.pick), hit: [] }, ...list.filter((x) => x.d.t !== S.pick)].filter((x) => x.d);
  R = { list, confidence: S.sure ? 'high' : r.confidence, question: S.sure || S.pick ? null : r.question };
}
function guess() {
  const voice = byVoice; byVoice = false; hush(); note(''); find(); if (R.list.length) remember(); render(true); if (voice) say();
}
const open = () => R && !S.sure && (R.confidence !== 'high' || !R.list.length);   // yeni yazılan, aynı animeye ipucu mu?
function submit() {
  const text = $('clue').value.trim();
  if (!text) { note('Önce animeyi birkaç kelimeyle anlat.'); $('clue').focus(); return; }
  if (!open()) S = blank();
  S.pick = ''; S.clues.push(text); $('clue').value = ''; if (matchMedia('(pointer: coarse)').matches) $('clue').blur(); guess();
}
function reject() { S.rejected.push(R.list[0].d.t); S.pick = ''; S.sure = false; guess(); }
function reply(yes) {
  if (!R.question.yil) { sorulan = [R.question.tag, ...sorulan.filter((t) => t !== R.question.tag)].slice(0, 15); store.set('hangi-anime-sorulan', sorulan); }
  S.answers.push({ tag: R.question.tag, yes, ...(R.question.yil && { yil: R.question.yil }) }); guess(); }
function fresh() { hush(); S = blank(); R = null; note(''); $('clue').value = ''; render(); $('clue').focus(); }
function remember() {
  const row = { t: R.list[0].d.t, c: S.clues[0].slice(0, 160), s: JSON.parse(JSON.stringify(S)) };
  past = [row, ...past.filter((p) => p.c !== row.c)].slice(0, 20); store.set('hangi-anime-gecmis', past);
}

// ── sesli cevap: cihazın kendi sesi ──
const synth = window.speechSynthesis; let speaking = false;
function say() {
  const d = R?.list[0]?.d; if (!synth || !R) return;
  const u = new SpeechSynthesisUtterance((d ? `${R.confidence === 'high' ? 'Bu anime' : 'Bence bu'}: ${d.t}. ` : 'Bulamadım, biraz daha anlat. ') + (R.question?.text || ''));
  u.lang = 'tr-TR'; const v = synth.getVoices().find((x) => /^tr/i.test(x.lang)); if (v) u.voice = v;
  const ui = (on) => { speaking = on; const b = $('speak'); if (b) b.lastChild.textContent = on ? 'Sustur' : 'Sesli söyle'; };
  u.onstart = () => ui(true); u.onend = u.onerror = () => ui(false);
  synth.cancel(); synth.speak(u);
}
const hush = () => synth?.cancel();

// ── sesle anlatma: tarayıcının kendi konuşma tanıması ──
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let on = false, quiet = 0, rec = null;
$('mic').hidden = !SR;
const wait = () => { clearTimeout(quiet); quiet = setTimeout(() => rec?.stop(), 2200); };
function micUi(v) { on = v; $('mic').setAttribute('aria-pressed', String(v)); const t = v ? 'Dinlemeyi bitir' : 'Konuşarak anlat'; $('mic').title = t; $('mic').setAttribute('aria-label', t); face(); if (v) note('Dinliyorum. Susunca tahmin ederim.'); }
function startVoice() {
  hush(); const base = $('clue').value.trim(); let got = false, bad = '';
  rec = new SR(); rec.lang = 'tr-TR'; rec.interimResults = true; rec.continuous = !/Android/.test(navigator.userAgent);
  rec.onstart = () => micUi(true);
  rec.onresult = (e) => { got = true; $('clue').value = [base, ...[...e.results].map((r) => r[0].transcript.trim())].filter(Boolean).join(' '); grow(); wait(); };
  rec.onerror = (e) => {
    if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(e.error)) bad = 'Mikrofon açılmadı. Tarayıcıdan izin ver ya da klavyendeki mikrofon tuşuyla konuş.';
    else if (e.error === 'network') bad = 'Konuşmayı yazıya çevirmek için bu tarayıcı internet istiyor. Yazarak devam edebilirsin.';
    else if (e.error === 'language-not-supported') bad = 'Bu tarayıcı Türkçe konuşmayı tanımıyor. Yazarak devam edebilirsin.';
  };
  rec.onend = () => { clearTimeout(quiet); rec = null; micUi(false); if (got && !bad) { byVoice = true; submit(); } else note(bad || 'Ses duyamadım. Bir kez daha bas.'); };
  try { rec.start(); } catch { rec = null; note('Mikrofon başlamadı. Bir kez daha bas.'); }
}

// ── karakter: yüzü ve sözü duruma göre değişir ──
const mood = () => (on ? 'listen' : !R ? 'idle' : !R.list.length ? 'none' : R.confidence);
const SOZ = { listen: 'Dinliyorum…', idle: 'Hatırladığın kadarını anlat, adını söyleyeyim.', none: 'Biraz daha anlatır mısın?', high: 'Eminim.', medium: 'Büyük ihtimalle bu.', low: 'Emin değilim ama bu olabilir.' };
function face() { gok.listen(on); const d = R?.list[0]?.d; $('meta').replaceChildren(el(R ? 'b' : 'span', { textContent: S.sure && !on ? 'Bildim!' : SOZ[mood()] || SOZ.low }), d && !on ? `  ${[KIND[d.k], d.y].filter(Boolean).join(', ')}` : ''); }

// ── gökyüzü ve ufuk ──
const gok = Gok.start($('gok'), $('hava'));
function yer() {
  let ot = ''; const y = (x) => 92 - 34 * Math.exp(-(((x - 930) / 210) ** 2)) + 10 * Math.sin(x / 170);
  for (let x = 4; x < 1600; x += 5 + (x * 7919 % 7)) { const u = 5 + (x * 104729 % 9); ot += `M${x} ${(y(x) + 3).toFixed(1)}q-1 ${-u * .6} ${-3 - u * .3} ${-u}`; }
  let tepe = 'M0 151'; for (let x = 0; x <= 1600; x += 20) tepe += `L${x} ${y(x).toFixed(1)}`;
  const direk = (x, b, s) => `<g transform="translate(${x} ${b}) scale(${s})"><path class="dark" d="M-2 0L-1.4 -190h2.800L2 0zM-24 -178h48v3h-48zM-18 -160h36v3h-36zM-23 -184h3v6h-3zM-10 -184h3v6h-3zM7 -184h3v6h-3zM20 -184h3v6h-3z"/></g>`;
  const tel = (a, b, c, d) => `M${a} ${b}Q${(a + c) / 2} ${(b + d) / 2 + 22} ${c} ${d}`;
  $('yer').innerHTML = `<defs><linearGradient id="yg" x1="0" y1="0" x2="0" y2="1"><stop class="g0" offset="0"/><stop class="g1" offset=".72"/></linearGradient></defs>
<path class="tel" d="${tel(-20, -60, 206, -52)}${tel(206, -52, 716, -8)}${tel(206, -36, 716, 2)}${tel(716, -8, 1060, 22)}${tel(1060, 22, 1330, 8)}${tel(1330, 8, 1640, -40)}"/>
${direk(206, 104, .86)}${direk(716, 92, .54)}${direk(1060, 84, .34)}${direk(1330, 104, .54)}
<g transform="translate(930 63)"><g class="dark"><path d="M-6 1L-5 -26h4.200L-.6 1zM1 1L1.200 -26h4.200L6 1z"/><path d="M-10.500 -22Q-12 -44 -7.500 -54L7.500 -54Q12 -44 10.500 -22Q0 -18 -10.500 -22z"/><path d="M-8 -60Q-9 -72 0 -73Q9 -72 8 -61Q7 -55 0 -54Q-7 -55 -8 -60zM-8 -62l-4.500 1 3 -5zM-6 -70l-3 -4 6 1.500z"/><path class="atki" d="M7 -57L-6 -58Q-18 -66 -30 -60T-54 -62L-51 -54Q-40 -48 -29 -52T-6 -50L7 -51z"/></g><path class="isik" d="M7.600 -53.500Q11.900 -44 10.600 -23M4 -72Q9 -69 8.200 -61M5.500 -25L6.100 0"/></g>
<path fill="url(#yg)" d="${tepe}L1600 151z"/><path class="ot" d="${ot}"/>`;
}
yer();
function fit() {
  const t = $('title'), w = t.clientWidth, lim = w < 560 ? 150 : 180; let s = Math.min(80, w / (w < 560 ? 5.5 : 9));
  do { t.style.fontSize = s + 'px'; t.style.fontWeight = s < 38 ? 400 : ''; s -= 1; } while (s > 18 && (t.scrollWidth > t.clientWidth + 1 || t.offsetHeight > lim));
}

// ── çizim ──
const KIND = { dizi: 'Dizi', film: 'Film', ova: 'OVA' };
const I = { ses: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9q2 3 0 6M18.500 6.500q4 5.500 0 11', dis: 'M9 5H5v14h14v-4M13 5h6v6M19 5l-8 8', film: 'M5 5l14 7-14 7z', yeni: 'M12 5v14M5 12h14' };
const icon = (d) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<path d="${d}"/>`; return s; };
const mini = (d, label, onclick) => { const b = btn('', onclick, 'mini'); b.append(icon(d), label); return b; };
const out = (d, label, href) => { const a = el('a', { className: 'mini', href, target: '_blank', rel: 'noopener noreferrer' }); a.append(icon(d), label); return a; };
function clueBubble(text, hits) {
  const p = el('p', { className: 'clue' });
  for (const part of text.split(/([\p{L}\p{N}\p{M}]+)/u)) p.append(hits.has(part.toLocaleLowerCase('tr')) ? el('mark', { textContent: part }) : part);
  return p;
}
const bag = (textContent, href) => el('a', { textContent, href, target: '_blank', rel: 'noopener noreferrer' });
const kaynak = () => el('p', { className: 'kaynak' }, 'Konular ', bag('Vikipedi', 'https://en.wikipedia.org/wiki/Category:Anime_series'), ' (CC BY-SA 4.0), adlar ', bag('anime-offline-database', 'https://github.com/manami-project/anime-offline-database'), ' (ODbL 1.0). Kapak resimleri sonuç çıkınca ', bag('AniList', 'https://anilist.co'), '’ten gelir, hakları sahiplerinindir.');
// ── kapak: yalnız ekrandaki animelerin numarası AniList'e sorulur; yazılan tarif gitmez, resim saklanmaz ──
const kapaklar = new Map(); let kapakSira = 0, kapakBekle = 0;
const kapak = (d, className) => { const a = el('span', { className: 'kapak ' + className }); a.dataset.n = d.n; a.dataset.t = d.t; return a; };
// nerede izlenir: AniList'in listesi ülke ayırmaz (Türkiye'de çoğu tutmuyor), o yüzden "dünyada" diye yazılır; Türkiye'nin günceli JustWatch bağlantısında
const YER = { Crunchyroll: 'Crunchyroll', Netflix: 'Netflix', 'Amazon Prime Video': 'Prime Video', 'Disney Plus': 'Disney+', Max: 'HBO Max', 'HBO Max': 'HBO Max' }, yerler = new Map();
const nerede = (d) => el('p', { className: 'nerede' }, el('span', { id: 'dunyada' }), out(I.dis, "Türkiye'de nerede izlenir?", `https://www.justwatch.com/tr/arama?q=${encodeURIComponent(d.t)}`));
function yerKoy() { const y = yerler.get(R?.list[0]?.d.n), k = $('dunyada'); if (k) k.textContent = y?.length ? `Dünyada: ${y.join(', ')}` : ''; }
const sil = (k) => { k.remove(); if (k.classList.contains('ana')) fit(); };
function kapakKoy() {
  yerKoy();
  document.querySelectorAll('.kapak:not(.dolu)').forEach((k) => {
    const u = kapaklar.get(+k.dataset.n); if (u === undefined) return; if (!u) { sil(k); return; }
    const i = el('img', { alt: k.classList.contains('ana') ? `${k.dataset.t} kapağı` : '', referrerPolicy: 'no-referrer', decoding: 'async', onload: () => k.classList.add('geldi'), onerror: () => sil(k) }); i.src = u; k.classList.add('dolu'); k.replaceChildren(i);
  });
}
function kapakIste() {
  kapakKoy(); clearTimeout(kapakBekle); const sira = ++kapakSira;
  const eksik = [...new Set([...document.querySelectorAll('.kapak:not(.dolu)')].map((k) => +k.dataset.n))]; if (!eksik.length) return;
  kapakBekle = setTimeout(async () => {
    try {
      const iste = () => fetch('https://graphql.anilist.co', { method: 'POST', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: AbortSignal.timeout?.(4000), body: JSON.stringify({ query: 'query($i:[Int]){Page(perPage:8){media(id_in:$i,type:ANIME){id isAdult coverImage{large} externalLinks{site type isDisabled}}}}', variables: { i: eksik } }) });
      const r = await iste().catch(() => { if (sira !== kapakSira) throw 0; return iste(); });   // takılırsa bir kez daha dener
      if (!r.ok) throw 0; const m = (await r.json()).data.Page.media; for (const n of eksik) { const x = m.find((z) => z.id === n); yerler.set(n, [...new Set((x?.externalLinks || []).filter((l) => l.type === 'STREAMING' && !l.isDisabled).map((l) => YER[l.site]).filter(Boolean))]); kapaklar.set(n, x && !x.isAdult && x.coverImage.large?.startsWith('https://s4.anilist.co/') ? x.coverImage.large : null); }
      kapakKoy();
    } catch { if (sira === kapakSira) document.querySelectorAll('.kapak:not(.dolu)').forEach(sil); }   // internet yok ya da sınır doldu: kapaksız sürer
  }, 250);
}
// bulununca özetin tamamı; soru sürerken (telefonda onaydan önce de, düğmeler ekranda kalsın) kısa hâli, isteyene tamamı
const genis = matchMedia('(min-width:700px)');
function ozet(d, tam) {
  const uzun = window.OZETLER?.[d.t], kutu = el('div', { className: 'sum' }), kim = d.c?.length ? [el('p', { className: 'kim', textContent: `Karakterler: ${d.c.join(', ')}` })] : [];
  const ac = () => kutu.replaceChildren(el('p', { textContent: uzun || d.o }), ...kim);
  if (tam || (!uzun && !R.question)) ac(); else if (!uzun) kutu.append(el('p', { textContent: d.o })); else kutu.append(el('p', { textContent: d.o }), mini(I.yeni, 'Özetin tamamı', ac));
  return kutu;
}
function render(moved) {
  const top = R?.list[0], d = top?.d, more = open(), idle = !R;
  document.body.dataset.mode = idle ? 'idle' : 'done'; gok.yana(!!d); document.body.classList.toggle('has-past', past.length > 0); $('histBtn').hidden = !past.length;
  $('title').textContent = d ? d.t : R ? 'Bulamadım' : 'Aklındaki anime hangisi?';
  $('clues').hidden = !S.clues.length; $('talk').classList.toggle('sub', !!S.clues.length); const hits = new Set(top?.hit || []); $('clues').replaceChildren(clueBubble(S.clues.join(' + '), hits));
  const ph = more ? 'Bir ipucu daha ver' : R ? 'Sıradaki animeyi anlat' : 'Ne hatırlıyorsun?'; $('clue').placeholder = ph; $('askLabel').textContent = ph;

  const eski = $('logo').querySelector('.kapak'); if (!d?.n || +eski?.dataset.n !== d.n) { eski?.remove(); if (d?.n) $('logo').prepend(kapak(d, 'ana')); }
  $('ozet').replaceChildren(...(d ? [ozet(d, S.sure || !!S.pick || (!R.question && genis.matches))] : []));
  const body = $('body'); body.replaceChildren();
  if (d) {
    if (R.question) body.append(el('section', { className: 'q' }, el('p', { textContent: R.question.text }), el('div', { className: 'seg' }, btn(R.question.evet || 'Evet', () => reply(true)), btn(R.question.hayir || 'Hayır', () => reply(false)), btn('Hatırlamıyorum', () => reply(null)))));
    const q = encodeURIComponent(d.t), acts = el('div', { className: 'acts' }), links = el('div', { className: 'more' });
    if (S.sure) acts.append(btn('Yeni anime sor', fresh, 'btn yes')); else acts.append(btn('Evet, bu', () => { S.pick = d.t; S.sure = true; find(); remember(); render(true); }, 'btn yes'), btn('Bu değil', reject));
    if (synth) { const b = mini(I.ses, speaking ? 'Sustur' : 'Sesli söyle', () => (speaking ? hush() : say())); b.id = 'speak'; links.append(b); }
    links.append(out(I.film, 'Fragman', `https://www.youtube.com/results?search_query=${q}+anime+trailer`), out(I.dis, 'AniList', d.n ? `https://anilist.co/anime/${d.n}` : `https://anilist.co/search/anime?search=${q}`)); if (more) links.append(mini(I.yeni, 'Baştan başla', fresh));
    body.append(acts, nerede(d), links);
    const alts = S.sure ? [] : R.list.slice(1, 4);
    if (alts.length) body.append(el('section', {}, el('h2', { textContent: 'Şunlar da olabilir' }), el('div', { className: 'alts' }, ...alts.map((x) => { const b = btn('', () => { S.pick = x.d.t; find(); remember(); render(true); }, 'alt'); if (x.d.n) b.append(kapak(x.d, 'kucuk')); b.append(el('span', { className: 'yazi' }, el('b', {}, x.d.t, el('i', { textContent: x.d.y ? `  ${x.d.y}` : '' })), el('span', { textContent: x.d.o }))); return b; }))));
  } else if (R) body.append(el('p', { className: 'sum', textContent: S.rejected.length ? 'Bu ipuçlarıyla başka adayım kalmadı. Aşağıya farklı bir ayrıntı yaz.' : 'Bu kelimeler arşivdeki hiçbir animeye uymadı. Karakterin görünüşünü, bir eşyayı ya da bir sahneyi yaz.' }), el('div', { className: 'acts' }, btn('Baştan başla', fresh)));

  $('eg').replaceChildren(...(idle ? [...['Bir çocuk defter buluyor, adını yazdığı kişi ölüyor', 'Kızla oğlan uykuda beden değiştiriyor, kuyruklu yıldız var', 'Dağda dedesiyle yaşayan küçük kız ve keçiler'].map((t) => btn(t, () => { $('clue').value = t; submit(); }, '')), el('p', { textContent: `${(window.ARSIV.length + window.ADLAR.length).toLocaleString('tr')} anime içinde, yalnız bu cihazda arar.` }), kaynak()] : []));
  $('past').classList.remove('open'); $('histBtn').setAttribute('aria-expanded', 'false');
  $('past').replaceChildren(el('h2', { textContent: 'Önceki tahminler' }), el('ul', {}, ...past.map((p) => { const b = btn('', () => { S = JSON.parse(JSON.stringify(p.s)); S.pick = p.t; note(''); find(); render(true); }, ''); b.append(el('b', { textContent: p.t }), el('span', { textContent: p.c })); return el('li', {}, b); })));
  face(); fit(); grow(); kapakIste();
  if (moved) { $('talk').classList.remove('pop'); void $('talk').offsetWidth; $('talk').classList.add('pop'); if (d) gok.cut(); scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); }
}
function grow() { const t = $('clue'); t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }

// ── tema ──
const dark = matchMedia('(prefers-color-scheme: dark)');
let painted = false;
function paint() { const now = root.dataset.theme || (dark.matches ? 'dark' : 'light'); root.dataset.now = now; gok.day(now === 'light', !painted); painted = true; const t = now === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'; $('theme').title = t; $('theme').setAttribute('aria-label', t); }
$('theme').addEventListener('click', () => { root.dataset.theme = root.dataset.now === 'dark' ? 'light' : 'dark'; store.set('hangi-anime-tema', root.dataset.theme); paint(); });
dark.addEventListener('change', paint);

// ── bağlama ──
const go = () => (on ? rec?.stop() : submit());
$('ask').addEventListener('submit', (e) => { e.preventDefault(); go(); });
$('clue').addEventListener('input', () => { grow(); note(''); });
$('clue').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); go(); } });
$('mic').addEventListener('click', () => (on ? rec?.stop() : startVoice()));
$('home').addEventListener('click', fresh);
const hist = (o) => { $('past').classList.toggle('open', o); $('histBtn').setAttribute('aria-expanded', String(o)); };
$('histBtn').addEventListener('click', () => hist(!$('past').classList.contains('open')));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('past').classList.contains('open')) { hist(false); $('histBtn').focus(); } });
addEventListener('click', (e) => { if (!e.target.closest('#past,#histBtn')) hist(false); });
const watch = new ResizeObserver(fit); watch.observe($('talk'));
document.fonts?.ready.then(() => { fit(); grow(); });

paint(); render(); setTimeout(motor, 300);   // dizin ilk çizimden sonra kurulur
}

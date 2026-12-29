const F = [['il','İl'],['ilce','İlçe'],['mahalle','Mahalle'],['koy','Köy'],['ada','Ada'],['parsel','Parsel'],['ad','Mal sahibi adı soyadı'],['tel','Telefon'],['alan','Yüz ölçümü (m²)'],['fiyat','Fiyat (TL)'],['imar','İmar detayı'],['not','Not']];
const $ = id => document.getElementById(id);
let list = [], editing = null;
try { list = JSON.parse(localStorage.getItem('portfoy') || '[]'); } catch { alert('Kayıtlar okunamadı.'); }
const save = () => { try { localStorage.setItem('portfoy', JSON.stringify(list)); return true; } catch { alert('Kaydedilemedi, telefonda yer açın.'); return false; } };
const el = (tag, text, parent) => { const e = document.createElement(tag); e.textContent = text; parent.append(e); return e; };
function render() {
  const q = $('ara').value.toLocaleLowerCase('tr').split(/\s+/);
  const box = $('liste'); box.textContent = '';
  const found = list.filter(r => { const s = Object.values(r).join(' ').toLocaleLowerCase('tr'); return q.every(w => s.includes(w)); })
    .sort((a, b) => `${a.il} ${a.ilce} ${a.mahalle}`.localeCompare(`${b.il} ${b.ilce} ${b.mahalle}`, 'tr'));
  let group;
  for (const r of found) {
    const g = [r.il || 'İl yok', r.ilce || 'İlçe yok'].join(' / ');
    if (g !== group) el('h2', group = g, box);
    const c = el('article', '', box);
    el('b', [r.mahalle || r.koy, r.ada && `Ada ${r.ada}`, r.parsel && `Parsel ${r.parsel}`].filter(Boolean).join(' · ') || 'Kayıt', c);
    el('p', [r.alan && `${r.alan} m²`, r.fiyat && `${r.fiyat} TL`, r.imar].filter(Boolean).join(' · '), c);
    el('p', r.ad || '', c);
    if (r.tel) el('a', r.tel, c).href = 'tel:' + r.tel.replace(/[^\d+]/g, '');
    el('button', 'Düzenle', c).onclick = () => open_(r);
  }
  if (!found.length) el('p', 'Kayıt yok.', box);
}
function open_(r) {
  editing = r && r.id ? r : null;
  for (const [k] of F) $(k).value = editing?.[k] || '';
  $('ham').textContent = ''; $('durum').textContent = ''; $('foto').value = '';
  $('sil').hidden = !editing; $('form').showModal();
}
for (const [k, l] of F) { const w = el('label', l, $('alanlar')); el('input', '', w).id = k; }
$('yeni').onclick = () => open_();
$('ara').oninput = render;
$('vazgec').onclick = () => $('form').close();
$('kaydet').onclick = () => {
  const r = { id: editing?.id || Date.now() };
  for (const [k] of F) r[k] = $(k).value.trim();
  const old = list;
  list = [...list.filter(x => x.id !== r.id), r];
  if (save()) { $('form').close(); render(); } else list = old;
};
let armed = false;
$('sil').onclick = () => {
  if (!armed) { armed = true; $('sil').textContent = 'Emin misiniz? Tekrar basın'; setTimeout(() => { armed = false; $('sil').textContent = 'Sil'; }, 3000); return; }
  list = list.filter(x => x.id !== editing.id); save(); $('form').close(); render();
};
$('foto').onchange = async e => {
  const file = e.target.files[0]; if (!file) return;
  $('durum').textContent = 'Okunuyor, ilk seferde biraz sürer…';
  try {
    const { data } = await Tesseract.recognize(file, 'tur');
    for (const [k, v] of Object.entries(parse(data.text))) if (v && !$(k).value) $(k).value = v;
    $('ham').textContent = data.text;
    $('durum').textContent = 'Bitti. Kaydetmeden önce alanları kontrol edin.';
  } catch { $('durum').textContent = 'Okunamadı. İnterneti kontrol edin veya elle girin.'; }
};
$('yedek').onclick = async () => {
  const f = new File([JSON.stringify(list)], 'portfoy-yedek.json', { type: 'application/json' });
  if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {});
  Object.assign(document.createElement('a'), { href: URL.createObjectURL(f), download: f.name }).click();
};
$('yukle').onchange = async e => {
  try {
    const data = JSON.parse(await e.target.files[0].text());
    if (!Array.isArray(data)) throw 0;
    const ids = new Set(list.map(r => r.id));
    list.push(...data.filter(r => r && r.id && !ids.has(r.id))); save(); render();
  } catch { alert('Yedek dosyası okunamadı.'); }
  e.target.value = '';
};
render();

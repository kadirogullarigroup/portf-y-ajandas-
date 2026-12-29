const ILLER = 'Adana Adıyaman Afyonkarahisar Ağrı Amasya Ankara Antalya Artvin Aydın Balıkesir Bilecik Bingöl Bitlis Bolu Burdur Bursa Çanakkale Çankırı Çorum Denizli Diyarbakır Edirne Elazığ Erzincan Erzurum Eskişehir Gaziantep Giresun Gümüşhane Hakkari Hatay Isparta Mersin İstanbul İzmir Kars Kastamonu Kayseri Kırklareli Kırşehir Kocaeli Konya Kütahya Malatya Manisa Kahramanmaraş Mardin Muğla Muş Nevşehir Niğde Ordu Rize Sakarya Samsun Siirt Sinop Sivas Tekirdağ Tokat Trabzon Tunceli Şanlıurfa Uşak Van Yozgat Zonguldak Aksaray Bayburt Karaman Kırıkkale Batman Şırnak Bartın Ardahan Iğdır Yalova Karabük Kilis Osmaniye Düzce'.split(' ');
function parse(text) {
  const low = text.toLocaleLowerCase('tr'), out = {};
  const find = re => { const m = re.exec(low); if (!m) return ''; const [a, b] = m.indices[1]; return text.slice(a, b).trim(); };
  const label = l => find(new RegExp(`(?:^|\\n)[ \\t]*(?:${l})(?:[ \\t]*[:\\-|][ \\t]*|[ \\t]+)([^\\n]+)`, 'd'));
  out.il = ILLER.find(i => new RegExp(`(^|[^a-zçğıöşü])${i.toLocaleLowerCase('tr')}($|[^a-zçğıöşü])`).test(low)) || '';
  const yol = out.il && new RegExp(`${out.il.toLocaleLowerCase('tr')}[ \\t]*[\\/>,\\-][ \\t]*([^\\/>,\\-\\n]+)(?:[ \\t]*[\\/>,\\-][ \\t]*([^\\/>,\\-\\n]+))?`, 'd').exec(low);
  const part = n => yol && yol[n] ? text.slice(...yol.indices[n]).trim() : '';
  out.ilce = label('ilçe(?:si)?') || part(1);
  out.mahalle = label('mahalle(?:si)?') || part(2).replace(/\s*(mah\.?|mahallesi)$/i, '');
  out.koy = label('köy(?:ü)?');
  out.ada = find(/(?<![a-zçğıöşü])ada(?: no)?[ \t]*[:\-]?[ \t]*(\d+)/d) || find(/(\d+)[ \t]*ada(?![a-zçğıöşü])/d);
  out.parsel = find(/(?<![a-zçğıöşü])parsel(?: no)?[ \t]*[:\-]?[ \t]*(\d+)/d) || find(/(\d+)[ \t]*parsel(?![a-zçğıöşü])/d);
  const ikili = /(\d+)[ \t]*ada[ \t,\-]*(\d+)[ \t]*parsel/.exec(low);
  if (ikili) [, out.ada, out.parsel] = ikili;
  out.ad = label('mal sahibi|malik|ad[ıi] soyad[ıi]|sahibi');
  out.tel = find(/((?:\+?90[ \t]*)?\(?0?5\d\d\)?[ \t\-]*\d{3}[ \t\-]*\d\d[ \t\-]*\d\d)/d);
  out.alan = find(/(\d[\d.,]*)[ \t]*(?:m²|m2\b|metrekare)/d) || label('yüz ?ölçümü?|alan[ıi]?');
  out.fiyat = find(/(\d{1,3}(?:[.,]\d{3})+|\d{5,})[ \t]*(?:tl\b|₺)/d) || label('fiyat[ıi]?');
  out.imar = label('imar(?: durumu| detay[ıi])?');
  return out;
}

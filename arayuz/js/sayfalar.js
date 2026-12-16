// Ekranlar: giris, ana sayfa, kesfet, album/sarki, inceleme, sanatci, profil, istatistikler
const Sayfa = {};
const icerik = () => $('#icerik');

// ======================= GIRIS =======================
Sayfa.giris = async () => {
  const [kullanicilar, katalog] = await Promise.all([api.kullanicilar(), api.katalog({ tip: 'album' })]);
  const fon = [...katalog, ...katalog, ...katalog, ...katalog, ...katalog].slice(0, 40).map(o => kapakHTML(o, 'kucuk')).join('');
  document.body.innerHTML = `
    <div class="giris-sayfa">
      <div class="giris-fon">${fon}</div>
      <form class="giris-kart" id="giris-form">
        <div class="logo">${LOGO}<span>plaklık</span></div>
        <p class="slogan">Dinlediğini kaydet. Puanla. Paylaş.</p>
        <label class="etk">KULLANICI ADI</label>
        <input class="alan" id="g-ad" autocomplete="username" required>
        <label class="etk">ŞİFRE</label>
        <input class="alan" id="g-sifre" type="password" autocomplete="current-password">
        <button class="dugme" style="width:100%;margin-top:20px;padding:11px">Giriş yap</button>
        <div class="ayirici">örnek hesaplar</div>
        <div class="ornek-hesaplar">
          ${kullanicilar.map(k => `<button type="button" data-ad="${h(k.kullanici_adi)}">${avatarHTML(k.kullanici_adi, 22)}${h(k.kullanici_adi)}</button>`).join('')}
        </div>
        <p class="puan-sayi" style="margin:16px 0 0;text-align:center">${AYAR.ornekVeri ? 'Örnek veri modunda şifre denetlenmez.' : 'Örnek hesapların şifresi: 1234'}</p>
      </form>
    </div>`;
  const gir = async (ad, sifre) => {
    try { Oturum.ac(await api.giris(ad, sifre)); location.hash = '#/'; }
    catch (e) { bildir(e.message, true); }
  };
  $('#giris-form').onsubmit = e => { e.preventDefault(); gir($('#g-ad').value, $('#g-sifre').value); };
  $$('[data-ad]').forEach(b => b.onclick = () => gir(b.dataset.ad, '1234'));
};

// ======================= ANA SAYFA =======================
Sayfa.ana = async () => {
  const ben = Oturum.ben;
  const [akis, profil] = await Promise.all([api.akis(ben.kullanici_id), api.profil(ben.kullanici_adi, ben.kullanici_id)]);
  const yari = Math.ceil(akis.incelemeler.length / 2);
  icerik().innerHTML = `<div class="kap">
    <section class="hosgeldin">
      <h1>Tekrar hoş geldin, <b>${h(ben.kullanici_adi)}</b>.</h1>
      <p>Takip ettiklerin neler dinliyor, bak. ${profil.favori_tur ? `En çok <b style="color:var(--metin)">${h(profil.favori_tur.ad)}</b> dinliyorsun.` : ''}</p>
    </section>

    <section class="bolum">
      <div class="bolum-baslik"><h2>En yüksek puanlı albümler</h2><a href="#/kesfet">Tümü</a></div>
      <div class="izgara izgara-6">${akis.populer.map(o => posterHTML(o, posterPuan(o))).join('')}</div>
    </section>

    <section class="bolum">
      <div class="bolum-baslik"><h2>Takip ettiklerinden yeni incelemeler</h2><a href="#/profil/${encodeURIComponent(ben.kullanici_adi)}/takip">Takip ettiklerin</a></div>
      ${akis.incelemeler.length ? `<div class="akis-izgara">
        <div class="inceleme-listesi">${akis.incelemeler.slice(0, yari).map(i => incelemeKartHTML(i)).join('')}</div>
        <div class="inceleme-listesi">${akis.incelemeler.slice(yari).map(i => incelemeKartHTML(i)).join('')}</div>
      </div>` : `<div class="bos-durum">Henüz kimseyi takip etmiyorsun. Profillere göz at ve takip etmeye başla.</div>`}
    </section>

    ${profil.dinlenecekler.length ? `<section class="bolum">
      <div class="bolum-baslik"><h2>Dinleyeceklerin</h2><a href="#/profil/${encodeURIComponent(ben.kullanici_adi)}/dinlenecekler">Tümü</a></div>
      <div class="izgara izgara-6">${profil.dinlenecekler.slice(0, 6).map(o => posterHTML(o)).join('')}</div>
    </section>` : ''}
  </div>`;
};

// ======================= KESFET =======================
Sayfa.kesfet = async (q) => {
  const p = { tip: q.tip || 'album', q: q.q || '', tur: q.tur || '', sirala: q.sirala || 'puan' };
  const [turler, liste] = await Promise.all([api.turler(), api.katalog(p)]);
  const git = (degisen) => { const y = { ...p, ...degisen }; location.hash = '#/kesfet?' + new URLSearchParams(Object.entries(y).filter(([, d]) => d)).toString(); };
  icerik().innerHTML = `<div class="kap" style="padding-top:30px">
    <div class="sekmeler">
      <a href="#" data-tip="album" class="${p.tip === 'album' ? 'aktif' : ''}">Albümler</a>
      <a href="#" data-tip="sarki" class="${p.tip === 'sarki' ? 'aktif' : ''}">Şarkılar</a>
    </div>
    <div class="filtreler">
      <button class="cip ${!p.tur ? 'aktif' : ''}" data-tur="">Tüm türler</button>
      ${turler.map(t => `<button class="cip ${p.tur === t.ad ? 'aktif' : ''}" data-tur="${h(t.ad)}">${h(t.ad)}</button>`).join('')}
      <span style="flex:1"></span>
      <input id="k-ara" placeholder="Ara…" value="${h(p.q)}">
      <select id="k-sirala">
        ${[['puan', 'En yüksek puan'], ['populer', 'En çok puanlanan'], ['yeni', 'En yeni'], ['ad', 'Ada göre']]
          .map(([d, a]) => `<option value="${d}" ${p.sirala === d ? 'selected' : ''}>${a}</option>`).join('')}
      </select>
    </div>
    <p class="puan-sayi">${liste.length} ${p.tip === 'album' ? 'albüm' : 'şarkı'}${p.q ? ` · “${h(p.q)}” araması` : ''}${p.tur ? ` · ${h(p.tur)}` : ''}</p>
    ${liste.length ? `<div class="izgara">${liste.map(o => posterHTML(o, posterPuan(o))).join('')}</div>`
      : '<div class="bos-durum">Aramana uyan kayıt yok.</div>'}
  </div>`;
  $$('[data-tip]').forEach(a => a.onclick = e => { e.preventDefault(); git({ tip: a.dataset.tip }); });
  $$('[data-tur]').forEach(b => b.onclick = () => git({ tur: b.dataset.tur }));
  $('#k-sirala').onchange = e => git({ sirala: e.target.value });
  $('#k-ara').onkeydown = e => { if (e.key === 'Enter') git({ q: e.target.value.trim() }); };
};

// ======================= ALBUM / SARKI =======================
Sayfa.detay = async (tip, id) => {
  const ben = Oturum.ben;
  const v = await (tip === 'album' ? api.album(id, ben.kullanici_id) : api.sarki(id, ben.kullanici_id));
  const o = v[tip], b = v.ben;
  const hedef = tip === 'album' ? { album_id: id } : { sarki_id: id };
  const enCok = Math.max(1, ...v.dagilim.map(d => d.sayi));
  const sanatciLinkleri = v.sanatcilar.map(s => `<a href="#/sanatci/${s.sanatci_id}">${h(s.ad)}</a>${s.rol === 'Konuk' ? ' <span class="puan-sayi">(konuk)</span>' : ''}`).join(', ');

  const ust = tip === 'album'
    ? `<div class="yil-satir">${o.yil || 'Tarih bilinmiyor'} · ${sanatciLinkleri}</div>`
    : `<div class="yil-satir">${o.album_id ? `<a href="#/album/${o.album_id}">${h(o.album_adi)}</a> albümünden${o.sira_no ? ', ' + o.sira_no + '. parça' : ''}` : 'Single'}
         ${o.yil ? ' · ' + o.yil : ''} · ${sure(o.sure_sn)}</div>
       <div class="yil-satir">${sanatciLinkleri}</div>`;

  const parcalar = tip === 'album' ? `
    <div class="bolum-baslik" style="margin-top:28px"><h2>Parçalar (katalogdaki)</h2></div>
    <div class="parca-listesi" style="border-top:0">
      ${v.sarkilar.map(s => `<a class="parca" href="#/sarki/${s.sarki_id}">
        <span class="no">${s.sira_no}</span><span>${h(s.ad)}</span>
        <span class="yildizlar" style="font-size:12px">${yildizHTML(s.ortalama)}</span>
        <span class="sure">${sure(s.sure_sn)}</span></a>`).join('')}
    </div>` : '';

  icerik().innerHTML = `
    <div class="fon" style="background:${$('.kapak', Object.assign(document.createElement('div'), { innerHTML: kapakHTML(o) })).style.background}"></div>
    <div class="kap">
      <div class="detay">
        <div class="kapak-sutun">${kapakHTML(o, 'buyuk')}</div>
        <div>
          <div class="puan-sayi" style="letter-spacing:.12em;text-transform:uppercase;font-size:11px">${tip === 'album' ? 'Albüm' : 'Şarkı'}</div>
          <h1>${h(o.ad)}</h1>
          ${ust}
          <div class="etiketler">${o.turler.split(', ').filter(Boolean).map(t => `<a class="etiket" href="#/kesfet?tip=${tip}&tur=${encodeURIComponent(t)}">${h(t)}</a>`).join('')}</div>
          ${parcalar}
        </div>
        <div>
          <div class="eylem-paneli">
            <div class="eylem-ust">
              <button class="eylem ${b.dinleme_sayisi ? 'aktif-yesil' : ''}" id="e-dinle" title="Dinleme kaydı ekle">${ikon.kulaklik}<span>${b.dinleme_sayisi ? b.dinleme_sayisi + ' kez dinledin' : 'Dinledim'}</span></button>
              <button class="eylem ${b.dinlenecek ? 'aktif-mavi' : ''}" id="e-liste">${ikon.saat}<span>${b.dinlenecek ? 'Listende' : 'Dinleyeceğim'}</span></button>
              <button class="eylem ${b.favori ? 'aktif-turuncu' : ''}" id="e-favori">${ikon.yildiz}<span>${b.favori ? 'Favorin' : 'Favori'}</span></button>
            </div>
            <div class="eylem-puan">
              <div class="etk">${b.inceleme ? 'Puanın' : 'Puan ver'}</div>
              <div id="e-yildiz"></div>
            </div>
            <button class="eylem-satir" id="e-incele">${b.inceleme ? 'İncelemeni düzenle…' : 'İnceleme yaz…'}</button>
            ${b.inceleme ? `<a class="eylem-satir" href="#/inceleme/${b.inceleme.inceleme_id}">İncelemeni gör</a>` : ''}
          </div>
          <div class="ortalama-kutu">
            <div class="ust-yazi"><span>Puanlar</span><span>${o.puanlama_sayisi} inceleme</span></div>
            <div class="histogram">${v.dagilim.map(d => `<div title="${puanYazi(d.puan)}: ${d.sayi}" style="height:${d.sayi / enCok * 100}%"></div>`).join('')}</div>
            <div class="histogram-alt"><span>★</span><span class="buyuk-ortalama">${puanYazi(o.ortalama)}</span><span>★★★★★</span></div>
          </div>
        </div>
      </div>

      <section class="bolum">
        <div class="bolum-baslik"><h2>İncelemeler</h2><span class="puan-sayi">en çok beğenilenler önce</span></div>
        ${v.incelemeler.length ? `<div class="inceleme-listesi">${v.incelemeler.map(i => incelemeKartHTML(i, { hedefGoster: false })).join('')}</div>`
          : '<div class="bos-durum">Henüz inceleme yok. İlk yazan sen ol.</div>'}
      </section>
    </div>`;

  const yenile = () => Sayfa.detay(tip, id);
  const ac = () => incelemePenceresi(o, b.inceleme, yenile);
  yildizSecici($('#e-yildiz'), b.inceleme?.puan || 0, async (puan) => {
    try {
      await api.incelemeKaydet({ kullanici_id: ben.kullanici_id, ...hedef, puan, inceleme_metni: b.inceleme?.inceleme_metni || null });
      bildir(`${puanYazi(puan)} puan verdin.`);
      yenile();
    } catch (e) { bildir(e.message, true); }
  });
  $('#e-incele').onclick = ac;
  $('#e-dinle').onclick = async () => {
    try {
      await api.dinlemeEkle({ kullanici_id: ben.kullanici_id, ...hedef });
      bildir('Günlüğüne eklendi.');
      if (!b.inceleme) ac(); else yenile();
    } catch (e) { bildir(e.message, true); }
  };
  $('#e-liste').onclick = async () => {
    try {
      await (b.dinlenecek ? api.dinlenecekSil({ kullanici_id: ben.kullanici_id, ...hedef }) : api.dinlenecekEkle({ kullanici_id: ben.kullanici_id, ...hedef }));
      bildir(b.dinlenecek ? 'Dinleyeceklerinden çıkarıldı.' : 'Dinleyeceklerine eklendi.');
      yenile();
    } catch (e) { bildir(e.message, true); }
  };
  $('#e-favori').onclick = async () => {
    try {
      if (b.favori) { await api.favoriSil({ kullanici_id: ben.kullanici_id, ...hedef }); bildir('Favorilerinden çıkarıldı.'); }
      else { const r = await api.favoriEkle({ kullanici_id: ben.kullanici_id, ...hedef }); bildir(`Favorilerine eklendi (${r.sira}. sıra).`); }
      yenile();
    } catch (e) { bildir(e.message, true); }
  };
};

// ======================= INCELEME =======================
Sayfa.inceleme = async (id) => {
  const ben = Oturum.ben;
  const v = await api.inceleme(id, ben.kullanici_id);
  const i = v.inceleme, o = i.hedef;
  const cocuklar = (ust) => v.yorumlar.filter(y => y.ust_yorum_id === ust);
  const yorumHTML = (y) => `<div class="yorum" data-yorum="${y.yorum_id}">
      <div class="yorum-ic">
        <div class="bas">${kisiLink(y.kullanici_adi, 20)}<span>· ${tarih(y.tarih)}</span></div>
        <p>${h(y.metin)}</p>
        <button class="cevapla" data-cevapla="${y.yorum_id}">Cevapla</button>
        <div class="cevap-yeri"></div>
      </div>
      ${cocuklar(y.yorum_id).length ? `<div class="cevaplar">${cocuklar(y.yorum_id).map(yorumHTML).join('')}</div>` : ''}
    </div>`;
  const kendi = i.kullanici_id === ben.kullanici_id;

  icerik().innerHTML = `<div class="kap">
    <div class="inceleme-sayfa">
      <div><a href="${hedefLink(o)}">${kapakHTML(o)}</a></div>
      <div>
        <div class="yazar">${kisiLink(i.kullanici_adi, 26)}<span>tarafından incelendi</span></div>
        <h1><a href="${hedefLink(o)}">${h(o.ad)}</a> <span style="font-family:inherit;font-size:20px;color:var(--soluk);font-weight:400">${o.yil || ''}</span></h1>
        <div class="puan-sayi">${h(o.sanatcilar)}</div>
        <div style="margin-top:12px;display:flex;align-items:center;gap:12px">
          <span class="yildizlar yesil" style="font-size:22px">${yildizHTML(i.puan)}</span>
          <span class="puan-sayi">${tarih(i.olusturma_tarihi)} tarihinde${i.guncelleme_tarihi ? ` · ${tarih(i.guncelleme_tarihi)} tarihinde düzenlendi` : ''}</span>
        </div>
        ${i.inceleme_metni ? `<p class="metin-buyuk">${h(i.inceleme_metni)}</p>` : '<p class="metin-buyuk" style="color:var(--silik);font-style:italic">Yalnızca puan verdi.</p>'}
        <div class="alt-eylem">
          ${begenDugmesi(i)}
          ${kendi ? '<button class="dugme ikincil" id="duzenle">Düzenle</button>' : ''}
        </div>
        ${v.begenenler.length ? `<p class="puan-sayi" style="margin-top:10px">Beğenenler: ${v.begenenler.map(a => `<a href="#/profil/${encodeURIComponent(a)}" style="color:var(--metin)">${h(a)}</a>`).join(', ')}</p>` : ''}

        <section class="yorumlar">
          <div class="bolum-baslik"><h2>${v.yorumlar.length} yorum</h2></div>
          ${cocuklar(null).map(yorumHTML).join('') || '<p class="puan-sayi">Henüz yorum yok.</p>'}
          <div class="yorum-form" style="margin-top:20px">
            ${avatarHTML(ben.kullanici_adi, 32)}
            <textarea class="alan" id="yeni-yorum" placeholder="Bir yorum yaz…" maxlength="1000"></textarea>
            <button class="dugme" id="yorum-gonder">Gönder</button>
          </div>
        </section>
      </div>
    </div></div>`;

  const gonder = async (metin, hedef) => {
    try { await api.yorumEkle({ kullanici_id: ben.kullanici_id, metin, ...hedef }); bildir('Yorumun eklendi.'); Sayfa.inceleme(id); }
    catch (e) { bildir(e.message, true); }
  };
  $('#yorum-gonder').onclick = () => gonder($('#yeni-yorum').value, { inceleme_id: id });
  $$('[data-cevapla]').forEach(d => d.onclick = () => {
    const yer = d.nextElementSibling;
    if (yer.innerHTML) { yer.innerHTML = ''; return; }
    yer.innerHTML = `<div class="yorum-form"><textarea class="alan" placeholder="Cevabın…" maxlength="1000"></textarea><button class="dugme">Cevapla</button></div>`;
    $('textarea', yer).focus();
    $('button', yer).onclick = () => gonder($('textarea', yer).value, { ust_yorum_id: +d.dataset.cevapla });
  });
  if (kendi) $('#duzenle').onclick = () => incelemePenceresi(o, i, () => Sayfa.inceleme(id));
};

// ======================= SANATCI =======================
Sayfa.sanatci = async (id) => {
  const v = await api.sanatci(id);
  const s = v.sanatci;
  icerik().innerHTML = `<div class="kap">
    <div class="sanatci-ust">${avatarHTML(s.ad, 120)}
      <div><div class="puan-sayi" style="letter-spacing:.12em;text-transform:uppercase;font-size:11px">Sanatçı</div>
      <h1>${h(s.ad)}</h1><div class="ulke">${h(s.ulke || '')} · ${v.albumler.length} albüm · ${v.sarkilar.length} şarkı</div></div>
    </div>
    ${v.albumler.length ? `<section class="bolum"><div class="bolum-baslik"><h2>Albümler</h2></div>
      <div class="izgara izgara-6">${v.albumler.map(o => posterHTML(o, posterPuan(o))).join('')}</div></section>` : ''}
    <section class="bolum"><div class="bolum-baslik"><h2>Şarkılar</h2><span class="puan-sayi">ortalama puana göre</span></div>
      <div class="parca-listesi">${v.sarkilar.map((o, n) => `<a class="parca" href="#/sarki/${o.id}">
        <span class="no">${n + 1}</span>
        <span>${h(o.ad)} <span class="puan-sayi">· ${o.album_adi ? h(o.album_adi) : 'Single'}${o.rol === 'Konuk' ? ' · konuk' : ''}</span></span>
        <span class="yildizlar" style="font-size:12px">${yildizHTML(o.ortalama)}</span>
        <span class="sure">${puanYazi(o.ortalama)}</span></a>`).join('')}</div>
    </section></div>`;
};

// ======================= PROFIL =======================
Sayfa.profil = async (ad, sekme) => {
  const ben = Oturum.ben;
  const v = await api.profil(ad, ben.kullanici_id);
  const k = v.kullanici, kendi = k.kullanici_id === ben.kullanici_id;
  const kok = `#/profil/${encodeURIComponent(k.kullanici_adi)}`;

  const favoriSira = (liste, tip) => [1, 2, 3].map(n => {
    const f = liste.find(x => x.sira === n);
    if (!f) return `<div class="bos-slot">${kendi ? `Boş<br>${tip === 'album' ? 'Bir albüm' : 'Bir şarkı'} sayfasından ★ ile ekle` : ''}</div>`;
    return `<div class="favori-kutu">${posterHTML(f)}${kendi ? `<button class="cikar" title="Favorilerden çıkar" data-cikar-tip="${tip}" data-cikar-id="${f.id}">×</button>` : ''}</div>`;
  }).join('');

  const sekmeler = [
    ['incelemeler', 'İncelemeler', v.incelemeler.length], ['gunluk', 'Günlük', v.gunluk.length],
    ['dinlenecekler', 'Dinleyecekleri', v.dinlenecekler.length],
    ['takip', 'Takip ettikleri', v.takip_edilenler.length], ['takipci', 'Takipçiler', v.takipciler.length],
  ];

  let govde = '';
  if (sekme === 'incelemeler') {
    govde = v.incelemeler.length ? `<div class="inceleme-listesi">${v.incelemeler.map(i => incelemeKartHTML(i)).join('')}</div>` : '<div class="bos-durum">Henüz inceleme yok.</div>';
  } else if (sekme === 'gunluk') {
    let onceki = '';
    govde = v.gunluk.length ? `<table class="gunluk-tablo">${v.gunluk.map(g => {
      const ay = g.dinleme_tarihi.slice(0, 7), ayGoster = ay !== onceki; onceki = ay;
      const [y, a, gn] = g.dinleme_tarihi.slice(0, 10).split('-');
      return `<tr><td class="ay">${ayGoster ? `${AYLAR[+a - 1]}<br>${y}` : ''}</td><td class="gun">${+gn}</td>
        <td class="kapak-td"><a href="${hedefLink(g)}">${kapakHTML(g, 'kucuk')}</a></td>
        <td><a href="${hedefLink(g)}"><b>${h(g.ad)}</b></a> <span class="puan-sayi">${g.yil || ''}</span><div class="puan-sayi">${h(g.sanatcilar)} · ${g.tip === 'album' ? 'albüm' : 'şarkı'}</div></td>
        <td><span class="yildizlar yesil">${yildizHTML(g.puan)}</span></td></tr>`;
    }).join('')}</table>` : '<div class="bos-durum">Henüz dinleme kaydı yok.</div>';
  } else if (sekme === 'dinlenecekler') {
    govde = v.dinlenecekler.length ? `<div class="izgara">${v.dinlenecekler.map(o => posterHTML(o, `<div class="alt">${tarih(o.ekleme_tarihi)} eklendi</div>`)).join('')}</div>` : '<div class="bos-durum">Liste boş.</div>';
  } else {
    const l = sekme === 'takip' ? v.takip_edilenler : v.takipciler;
    govde = l.length ? `<div class="kisi-listesi" style="gap:14px">${l.map(x => `<div class="yan-kutu" style="margin:0;padding:12px 16px">${kisiLink(x.kullanici_adi, 34)}</div>`).join('')}</div>` : '<div class="bos-durum">Kimse yok.</div>';
  }

  icerik().innerHTML = `<div class="kap">
    <div class="profil-ust">
      ${avatarHTML(k.kullanici_adi, 92)}
      <div>
        <h1>${h(k.kullanici_adi)}</h1>
        <div class="uyelik">${tarih(k.kayit_tarihi)} tarihinden beri üye</div>
        <div style="margin-top:10px">${kendi ? '' : `<button class="dugme ${v.takip_ediyorum ? 'ikincil' : ''}" id="takip">${v.takip_ediyorum ? 'Takip ediliyor' : 'Takip et'}</button>`}</div>
      </div>
      <div class="sayilar">
        <a href="${kok}/gunluk"><b>${v.sayilar.dinleme}</b><span>Dinleme</span></a>
        <a href="${kok}/incelemeler"><b>${v.sayilar.inceleme}</b><span>İnceleme</span></a>
        <a href="${kok}/takip"><b>${v.sayilar.takip}</b><span>Takip</span></a>
        <a href="${kok}/takipci"><b>${v.sayilar.takipci}</b><span>Takipçi</span></a>
      </div>
    </div>
    <div class="profil-govde">
      <div>
        <section class="bolum" style="margin-top:28px">
          <div class="bolum-baslik"><h2>Favori albümler</h2></div>
          <div class="favori-sira">${favoriSira(v.favori_albumler, 'album')}</div>
        </section>
        <section class="bolum">
          <div class="bolum-baslik"><h2>Favori şarkılar</h2></div>
          <div class="favori-sira">${favoriSira(v.favori_sarkilar, 'sarki')}</div>
        </section>
        <div class="sekmeler">${sekmeler.map(([s, a, n]) => `<a href="${kok}/${s}" class="${s === sekme ? 'aktif' : ''}">${a}<span class="say">${n}</span></a>`).join('')}</div>
        ${govde}
      </div>
      <aside style="margin-top:28px">
        <div class="yan-kutu"><h3>Favori tür</h3>
          ${v.favori_tur ? `<div class="tur-rozet">${h(v.favori_tur.ad)}</div><div class="puan-sayi">${v.favori_tur.dinleme} dinleme · dinleme kayıtlarından hesaplanır</div>` : '<div class="puan-sayi">Henüz dinleme yok.</div>'}
        </div>
        <div class="yan-kutu"><h3>Takip ettikleri</h3>
          <div class="kisi-listesi">${v.takip_edilenler.map(x => `<a href="#/profil/${encodeURIComponent(x.kullanici_adi)}" title="${h(x.kullanici_adi)}">${avatarHTML(x.kullanici_adi, 34)}</a>`).join('') || '<span class="puan-sayi">Kimse yok.</span>'}</div>
        </div>
        <div class="yan-kutu"><h3>Takipçiler</h3>
          <div class="kisi-listesi">${v.takipciler.map(x => `<a href="#/profil/${encodeURIComponent(x.kullanici_adi)}" title="${h(x.kullanici_adi)}">${avatarHTML(x.kullanici_adi, 34)}</a>`).join('') || '<span class="puan-sayi">Kimse yok.</span>'}</div>
        </div>
      </aside>
    </div></div>`;

  const t = $('#takip');
  if (t) t.onclick = async () => {
    const g = { takip_eden_id: ben.kullanici_id, takip_edilen_id: k.kullanici_id };
    try { await (v.takip_ediyorum ? api.takipBirak(g) : api.takipEt(g)); Sayfa.profil(ad, sekme); }
    catch (e) { bildir(e.message, true); }
  };
  $$('[data-cikar-tip]').forEach(d => d.onclick = async (e) => {
    e.preventDefault();
    const g = { kullanici_id: ben.kullanici_id, [d.dataset.cikarTip + '_id']: +d.dataset.cikarId };
    try { await api.favoriSil(g); bildir('Favorilerinden çıkarıldı.'); Sayfa.profil(ad, sekme); }
    catch (err) { bildir(err.message, true); }
  });
};

// ======================= ISTATISTIKLER =======================
const ISTATISTIK = [
  { anahtar: 'sorgu1', baslik: 'Türlere göre dinlemeler', aciklama: 'Her türün kaç kez ve kaç farklı kişi tarafından dinlendiği. En az 2 kişinin dinlediği türler.',
    etiket: 'tur', deger: 'dinleme_sayisi', tablolar: 'dinleme_kaydi · sarki · tur' },
  { anahtar: 'sorgu2', baslik: 'Sanatçıların albüm puanları', aciklama: 'Sanatçıların albümlerine verilen ortalama ve en yüksek puan. En az 2 inceleme almış sanatçılar.',
    etiket: 'sanatci', deger: 'ortalama_puan', tablolar: 'sanatci · album_sanatci · album · inceleme' },
  { anahtar: 'sorgu3', baslik: 'En çok beğeni alan incelemeciler', aciklama: 'Kullanıcıların incelemelerine gelen toplam beğeni. En az 2 beğeni alanlar.',
    etiket: 'kullanici_adi', deger: 'toplam_begeni', tablolar: 'kullanici · inceleme · inceleme_begeni' },
  { anahtar: 'sorgu4', baslik: 'Albüm özetleri', aciklama: 'Albümlerin katalogdaki şarkı sayısı, toplam süresi ve kaç türe yayıldığı. Toplamı en az 10 dakika olanlar.',
    etiket: 'album', deger: 'toplam_dakika', tablolar: 'album · sarki · tur' },
  { anahtar: 'sorgu5', baslik: 'Kullanıcı akışları', aciklama: 'Her kullanıcının takip ettiklerinden akışına düşen inceleme sayısı ve bunların ortalama puanı. En az 3 inceleme.',
    etiket: 'kullanici_adi', deger: 'akistaki_inceleme', tablolar: 'kullanici · takip · inceleme' },
];
// 07_ileri_sorgular.sql'deki sorgu metinleri (SQL panelinde ve kartlarda gosterilir)
const ISTATISTIK_SQL = {
  sorgu1: `SELECT t.ad AS tur,
       COUNT(DISTINCT d.dinleme_id)   AS dinleme_sayisi,
       COUNT(DISTINCT d.kullanici_id) AS dinleyen_kisi
FROM dbo.dinleme_kaydi d
JOIN dbo.sarki s ON s.sarki_id = d.sarki_id OR s.album_id = d.album_id
JOIN dbo.tur   t ON t.tur_id   = s.tur_id
GROUP BY t.tur_id, t.ad
HAVING COUNT(DISTINCT d.kullanici_id) >= 2
ORDER BY dinleme_sayisi DESC;`,
  sorgu2: `SELECT sa.ad AS sanatci,
       COUNT(i.inceleme_id)              AS inceleme_sayisi,
       CAST(AVG(i.puan) AS DECIMAL(3,2)) AS ortalama_puan,
       MAX(i.puan)                       AS en_yuksek_puan
FROM dbo.sanatci sa
JOIN dbo.album_sanatci asa ON asa.sanatci_id = sa.sanatci_id
JOIN dbo.album         a   ON a.album_id     = asa.album_id
JOIN dbo.inceleme      i   ON i.album_id     = a.album_id
GROUP BY sa.sanatci_id, sa.ad
HAVING COUNT(i.inceleme_id) >= 2
ORDER BY ortalama_puan DESC, inceleme_sayisi DESC;`,
  sorgu3: `SELECT k.kullanici_adi,
       COUNT(DISTINCT i.inceleme_id) AS begenilen_inceleme,
       COUNT(*)                      AS toplam_begeni
FROM dbo.kullanici k
JOIN dbo.inceleme        i ON i.kullanici_id = k.kullanici_id
JOIN dbo.inceleme_begeni b ON b.inceleme_id  = i.inceleme_id
GROUP BY k.kullanici_id, k.kullanici_adi
HAVING COUNT(*) >= 2
ORDER BY toplam_begeni DESC, k.kullanici_adi;`,
  sorgu4: `SELECT a.ad AS album,
       COUNT(s.sarki_id)        AS sarki_sayisi,
       SUM(s.sure_sn) / 60      AS toplam_dakika,
       COUNT(DISTINCT t.tur_id) AS tur_sayisi
FROM dbo.album a
JOIN dbo.sarki s ON s.album_id = a.album_id
JOIN dbo.tur   t ON t.tur_id   = s.tur_id
GROUP BY a.album_id, a.ad
HAVING SUM(s.sure_sn) >= 600
ORDER BY sarki_sayisi DESC, toplam_dakika DESC;`,
  sorgu5: `SELECT k.kullanici_adi,
       COUNT(DISTINCT t.takip_edilen_id) AS takip_ettigi,
       COUNT(i.inceleme_id)              AS akistaki_inceleme,
       CAST(AVG(i.puan) AS DECIMAL(3,2)) AS akis_ortalamasi
FROM dbo.kullanici k
JOIN dbo.takip    t ON t.takip_eden_id = k.kullanici_id
JOIN dbo.inceleme i ON i.kullanici_id  = t.takip_edilen_id
GROUP BY k.kullanici_id, k.kullanici_adi
HAVING COUNT(i.inceleme_id) >= 3
ORDER BY akistaki_inceleme DESC, k.kullanici_adi;`,
};

Sayfa.istatistik = async () => {
  const v = await api.istatistik();
  ISTATISTIK.forEach((s, n) => SqlPanel.ekle(`Sorgu ${n + 1} — ${s.baslik}`, ISTATISTIK_SQL[s.anahtar]));
  const ETIKET = { tur: 'Tür', dinleme_sayisi: 'Dinleme', dinleyen_kisi: 'Dinleyen kişi', sanatci: 'Sanatçı', inceleme_sayisi: 'İnceleme',
    ortalama_puan: 'Ortalama', en_yuksek_puan: 'En yüksek', kullanici_adi: 'Kullanıcı', begenilen_inceleme: 'Beğenilen inceleme',
    toplam_begeni: 'Toplam beğeni', album: 'Albüm', sarki_sayisi: 'Şarkı', toplam_dakika: 'Dakika', tur_sayisi: 'Tür sayısı',
    takip_ettigi: 'Takip ettiği', akistaki_inceleme: 'Akıştaki inceleme', akis_ortalamasi: 'Akış ortalaması' };
  const sutunAdi = c => `${ETIKET[c] || c}<div style="text-transform:none;letter-spacing:0;color:var(--silik);font-weight:400;font-family:Consolas,monospace">${c}</div>`;
  icerik().innerHTML = `<div class="kap">
    <section class="hosgeldin" style="padding-bottom:20px">
      <h1>Platform <b>istatistikleri</b></h1>
      <p>Her kart veritabanında çalışan bir sorgudur: en az üç tablo JOIN, kümeleme fonksiyonları, GROUP BY ve HAVING.</p>
    </section>
    ${ISTATISTIK.map((s, n) => {
      const satirlar = v[s.anahtar] || [];
      const enBuyuk = Math.max(1, ...satirlar.map(r => +r[s.deger] || 0));
      const sutunlar = satirlar.length ? Object.keys(satirlar[0]) : [];
      return `<div class="ist-kart">
        <div class="no">SORGU ${n + 1}</div>
        <h3>${s.baslik}</h3>
        <p class="aciklama">${s.aciklama} <span style="color:var(--silik)">Tablolar: ${s.tablolar}</span></p>
        ${satirlar.length ? `<div class="ist-icerik">
          <div class="cubuklar">${satirlar.map(r => `<div class="cubuk-satir"><span class="ad">${h(r[s.etiket])}</span>
            <div><div class="cubuk" style="width:${(+r[s.deger] || 0) / enBuyuk * 100}%"></div></div>
            <span class="deger">${h(r[s.deger])}</span></div>`).join('')}</div>
          <table class="veri-tablo"><thead><tr>${sutunlar.map(c => `<th>${sutunAdi(c)}</th>`).join('')}</tr></thead>
            <tbody>${satirlar.map(r => `<tr>${sutunlar.map(c => `<td>${h(r[c])}</td>`).join('')}</tr>`).join('')}</tbody></table>
        </div>` : '<div class="bos-durum">Sonuç yok.</div>'}
        <details class="sql-goster"><summary>SQL'i göster</summary><pre class="sql">${h(ISTATISTIK_SQL[s.anahtar])}</pre></details>
      </div>`;
    }).join('')}
  </div>`;
};

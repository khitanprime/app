// VIDEO DOKUMENTASI: catat terkirim / belum ke orang tua pasien. Dilacak untuk pasien yang selesai mulai Desember 2026 (sebelumnya dianggap terkirim).
// Petugas & Owner menandai (bisa dibatalkan); Dokter hanya melihat. Semua teks dari server dirender dengan textContent/esc.
(function () {
  'use strict';
  const MULAI = '2026-12-01';
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const bisaTandai = () => isOwner() || S.role === 'Petugas';
  const tglWaktu = ms => ms ? new Date(Number(ms)).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) : '';
  // status: '' (bukan Selesai) | 'lama' | 'ya' | 'belum'
  window.vidState = b => b.Status !== 'Selesai' ? '' : String(b.TanggalProses || '').slice(0, 10) < MULAI ? 'lama' : Number(b.VideoWaktu) ? 'ya' : 'belum';
  window.vidOk = b => { const f = ($('fvP') || {}).value; if (!f) return true; const st = vidState(b); return f === 'belum' ? st === 'belum' : (st === 'ya' || st === 'lama'); };
  window.vidCell = b => { // tampil di bawah chip "Selesai"
    const st = vidState(b); if (!st) return '';
    const w = 'display:block;margin-top:4px;white-space:nowrap;';
    if (st === 'belum') return '<span class="badge b-wait" style="' + w + 'width:max-content"><i class="bi bi-camera-video"></i> Video belum dikirim</span>';
    if (st === 'lama') return '<span style="' + w + 'font-size:11px;color:var(--mute)"><i class="bi bi-camera-video"></i> Video terkirim (data lama)</span>';
    return '<span style="' + w + 'font-size:11px;color:#15803D;font-weight:700"><i class="bi bi-camera-video-fill"></i> Video terkirim</span><span style="display:block;font-size:11px;color:var(--mute);white-space:nowrap">' + esc(b.VideoOleh || '') + ' · ' + esc(tglWaktu(b.VideoWaktu)) + '</span>';
  };
  // ikon video di kolom Aksi (sejajar ikon lain)
  const _wa = waBtn;
  waBtn = function (b) {
    const st = vidState(b); let ik = '';
    if (st && st !== 'lama' && bisaTandai()) ik = '<button class="ic btn-ghost" style="color:' + (st === 'ya' ? '#15803D;background:#dcfce7' : 'var(--mute)') + '" onclick="vidToggle(\'' + esc(b.ID) + '\')" aria-label="' + (st === 'ya' ? 'Batalkan tanda video terkirim' : 'Tandai video terkirim') + '" title="' + (st === 'ya' ? 'Video terkirim — klik untuk membatalkan' : 'Tandai video terkirim') + '"><i class="bi bi-camera-video"></i></button>';
    return _wa(b) + ik;
  };
  let sedang = {};
  window.vidToggle = function (id) {
    const b = S.bk.filter(x => String(x.ID) === String(id))[0]; if (!b || sedang[id]) return;
    const kirim = vidState(b) === 'belum';
    if (!kirim && !confirm('Batalkan tanda video terkirim untuk ' + b.NamaAnak + '?')) return;
    sedang[id] = 1;
    call('tandaiVideo', [{ id: id, kirim: kirim }], d => { delete sedang[id]; b.VideoWaktu = kirim ? d.waktu : ''; b.VideoOleh = kirim ? d.oleh : ''; renderP(); snack(kirim ? 'Video ' + b.NamaAnak + ' ditandai terkirim.' : 'Tanda terkirim ' + b.NamaAnak + ' dibatalkan.', kirim ? () => vidToggleLangsung(id) : null); }, m => { delete sedang[id]; toast(m); });
  };
  function vidToggleLangsung(id) { const b = S.bk.filter(x => String(x.ID) === String(id))[0]; if (!b || vidState(b) !== 'ya') return; sedang[id] = 1; call('tandaiVideo', [{ id: id, kirim: false }], () => { delete sedang[id]; b.VideoWaktu = ''; b.VideoOleh = ''; renderP(); toast('Dibatalkan.'); }, m => { delete sedang[id]; toast(m); }); }
  function snack(teks, batal) {
    let s = $('vidSnack'); if (s) s.remove(); s = el('div'); s.id = 'vidSnack'; s.setAttribute('role', 'status');
    s.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#0f172a;color:#fff;padding:10px 14px;border-radius:12px;z-index:9999;display:flex;gap:12px;align-items:center;max-width:92vw;font-size:13px;box-shadow:0 6px 20px #0004';
    s.appendChild(el('span', null, '✓ ' + teks));
    if (batal) { const u = el('button', null, 'Batalkan'); u.type = 'button'; u.style.cssText = 'background:none;border:0;color:#7dd3fc;text-decoration:underline;font-weight:700;padding:0;cursor:pointer'; u.onclick = () => { s.remove(); batal(); }; s.appendChild(u); }
    document.body.appendChild(s); clearTimeout(snack.t); snack.t = setTimeout(() => { const x = $('vidSnack'); if (x) x.remove(); }, 7000);
  }

  // ---- Owner: laporan video belum dikirim + uji kirim + aktifkan pengiriman otomatis
  window.mVideoLap = function () {
    openM('<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px"><h3 style="margin:0"><i class="bi bi-camera-video"></i> Video Dokumentasi</h3><button type="button" class="btn-sm btn-ghost" style="color:var(--ink)" onclick="closeM()" aria-label="Tutup" title="Tutup"><i class="bi bi-x-lg"></i> Tutup</button></div><div id="vlBox"><p style="color:var(--mute)">Memuat…</p></div>');
    muatLap();
  };
  function muatLap() { call('getVideoBelum', [], gambarLap, m => { const b = $('vlBox'); if (b) b.textContent = m; }); }
  function gambarLap(d) {
    const box = $('vlBox'); if (!box) return; box.textContent = '';
    const info = el('p', null, 'Dilacak untuk pasien yang selesai mulai ' + d.mulai.split('-').reverse().join('/') + '. Bulan ini: ' + d.selesai + ' selesai, ' + d.terkirim + ' terkirim. Belum dikirim: ' + d.belum + ' (' + d.belumIni + ' bulan ini, ' + d.belumLalu + ' sisa bulan sebelumnya).');
    info.style.cssText = 'font-size:13px;margin:4px 0 8px'; box.appendChild(info);
    if (!d.daftar.length) { const k = el('p', null, 'Semua video sudah terkirim. Tidak ada tunggakan.'); k.style.color = '#15803D'; box.appendChild(k); }
    d.daftar.forEach(g => {
      const h = el('h4', null, g.cabang + ' — ' + g.daftar.length + ' pasien'); h.style.margin = '10px 0 2px'; box.appendChild(h);
      g.daftar.forEach(x => { const r = el('div', null, '• ' + x.nama + ' · ' + x.id + ' · selesai ' + x.tanggal.split('-').reverse().join('/') + (x.bulanIni ? '' : ' (bulan lalu)')); r.style.cssText = 'font-size:13px;margin:2px 0' + (x.bulanIni ? '' : ';font-style:italic;color:var(--mute)'); box.appendChild(r); });
    });
    const st = el('div'); st.style.cssText = 'border-top:1px solid #e2e8f0;margin-top:12px;padding-top:10px;font-size:13px'; box.appendChild(st);
    const baris = (ok, t) => { const r = el('div', null, (ok ? '✔ ' : '✖ ') + t); r.style.cssText = 'margin:2px 0;color:' + (ok ? '#15803D' : '#B91C1C'); st.appendChild(r); };
    baris(d.tgBot, d.tgBot ? 'Bot Telegram aktif' : 'Bot Telegram belum diatur (menu Pengaturan > Telegram)');
    baris(d.tgOwner > 0, d.tgOwner > 0 ? 'Akun Owner tertaut ke Telegram' : 'Akun Owner belum tertaut. Tautkan lewat menu Telegram');
    baris(d.pemicu, d.pemicu ? 'Laporan otomatis aktif: akhir bulan pukul ' + d.jam + '.00' : 'Laporan otomatis belum diaktifkan');
    const aks = el('div'); aks.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px'; box.appendChild(aks);
    const b1 = el('button', 'btn-sm'); b1.type = 'button'; b1.textContent = d.pemicu ? 'Pasang ulang pemicu' : 'Aktifkan laporan otomatis'; b1.onclick = () => { b1.disabled = true; call('pasangPemicuVideo', [], (x, r) => { toast((r && r.message) || 'Aktif.'); muatLap(); }, m => { b1.disabled = false; toast(m); }); };
    const b2 = el('button', 'btn-sm btn-ghost'); b2.type = 'button'; b2.style.color = 'var(--ink)'; b2.textContent = 'Kirim contoh ke Telegram saya'; b2.onclick = () => { b2.disabled = true; call('kirimLaporanVideo', [], (x, r) => { b2.disabled = false; toast((r && r.message) || 'Terkirim.'); }, m => { b2.disabled = false; toast(m); }); };
    aks.append(b1, b2);
  }
})();

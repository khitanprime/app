// SERTIFIKAT KHITAN (kenang-kenangan). Terbit otomatis di server saat pasien Selesai; petugas mencetaknya langsung ke kertas A4 dari menu Pasien Selesai.
// Tanpa PDF dan tanpa berkas di Drive: halaman cetak disusun di browser dari data pasien (latar = <img>, jadi "cetak grafik latar" tidak perlu diaktifkan).
// QR (pojok kanan bawah, tanpa keterangan) -> halaman pasien ?s=KODE. Nomor sertifikat hanya tampil di halaman hasil pindai itu.
(function () {
  'use strict';
  const MULAI = '2026-12-17'; // sama dengan SERT_MULAI_ di Kode.gs: tindakan sebelum tanggal ini tidak punya sertifikat
  const KURL = (typeof KONSUL_URL !== 'undefined' && KONSUL_URL) || 'https://khitanprime.github.io/pasien/';
  const qrUrl = kode => String(KURL).replace(/\/?$/, '/') + '?s=' + encodeURIComponent(kode);
  const esc_ = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const okTtd = u => /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(String(u || ''));
  const A = 'assets/sertifikat/';
  // Ukuran desain = slide asli 780x540 pt; dipasang menutupi A4 landscape (297x210 mm) dengan skala tinggi (210mm/540pt), sisi kiri-kanan terpotong ±3 mm.
  const SKALA = (210 / 540) / (25.4 / 72);

  // Satu halaman A4. d = {nama, dokter, ttd, kode}; qr = data URI gambar QR; n = nomor halaman (id panah SVG harus unik).
  function halaman(d, qr, n) {
    const nama = String(d.nama || '').trim().toUpperCase();
    return '<div class="pg"><div class="sl">' +
      '<img class="bg" src="' + A + 'latar.jpg" alt="">' +
      '<div class="t g" style="left:254.1pt;top:127.5pt;width:271.7pt;font-size:25.42pt;line-height:35.58pt">PENGHARGAAN</div>' +
      '<div class="t g" style="left:251.7pt;top:154.7pt;width:276.4pt;font-size:21.19pt;line-height:29.65pt">diberikan kepada:</div>' +
      // nama anak melengkung mengikuti pita (titik lengkung diukur dari desain asli: alas huruf 227,4 pt di tengah, 236 pt di ujung)
      '<svg class="sv" viewBox="0 0 780 540" xmlns="http://www.w3.org/2000/svg"><defs><path id="arc' + n + '" d="M 220,240.9 Q 386.5,213.9 553,240.9"/></defs>' +
      '<text class="nm" font-family="KPMary, Impact, sans-serif" font-size="28" fill="#A82136" text-anchor="middle"><textPath href="#arc' + n + '" startOffset="50%">' + esc_(nama) + '</textPath></text></svg>' +
      '<div class="t g" style="left:109pt;top:284.8pt;width:563.5pt;font-size:19.54pt;line-height:23.44pt;font-weight:700">atas dedikasinya dengan keberanian yang luar biasa, tekad yang<br>kuat serta kegigihan dan kesabaran yang tinggi pada hari ini telah<br>berhasil menjalani proses sirkumsisi di Khitan Prime dengan sukses</div>' +
      (okTtd(d.ttd) ? '<img class="tt" src="' + d.ttd + '" alt="" style="left:310pt;top:336pt;width:160pt;height:82pt">' : '') +
      '<div style="left:313.6pt;top:420.6pt;width:157.5pt;border-top:1pt solid #000"></div>' +
      '<div class="t g" style="left:254.1pt;top:420.1pt;width:274.8pt;font-size:21.19pt;line-height:29.65pt;font-weight:700;color:#00030A">' + esc_(d.dokter) + '</div>' +
      '</div><div class="qr"><img src="' + qr + '" alt=""></div></div>';
  }
  // Dokumen cetak berisi satu atau banyak halaman (satu lembar A4 per anak). items = [{nama, dokter, ttd, kode}]
  window.sertHtmlBanyak = function (items) {
    return '<!doctype html><html lang="id"><head><meta charset="utf-8"><title>' + (items.length === 1 ? 'Sertifikat ' + esc_(items[0].nama) : 'Sertifikat (' + items.length + ')') + '</title><style>' +
      '@font-face{font-family:KPGaegu;font-weight:400;src:url(' + A + 'gaegu.woff) format("woff")}' +
      '@font-face{font-family:KPGaegu;font-weight:700;src:url(' + A + 'gaegu-bold.woff) format("woff")}' +
      '@font-face{font-family:KPMary;src:url(' + A + 'marykate.woff) format("woff")}' +
      '@page{size:297mm 210mm;margin:0}html,body{margin:0;padding:0;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.pg{position:relative;width:297mm;height:210mm;overflow:hidden;page-break-after:always;break-after:page}.pg:last-child{page-break-after:auto;break-after:auto}' +
      '.sl{position:absolute;top:0;left:50%;width:780pt;height:540pt;margin-left:-390pt;transform:scale(' + SKALA.toFixed(5) + ');transform-origin:50% 0}' +
      '.sl>*{position:absolute;margin:0}' +
      '.t{text-align:center;color:#000;white-space:nowrap}' +
      '.g{font-family:KPGaegu,"Comic Sans MS",cursive}' +
      '.bg{left:0;top:0;width:780pt;height:540pt}' +
      '.sv{left:0;top:0;width:780pt;height:540pt;overflow:visible}' +
      '.tt{mix-blend-mode:multiply;object-fit:contain;object-position:center bottom}' +
      '.qr{position:absolute;right:9mm;bottom:9mm;width:24mm;height:24mm;padding:1mm;background:#fff;border-radius:1.5mm}.qr img{display:block;width:24mm;height:24mm}' +
      '</style></head><body>' + items.map((d, i) => halaman(d, KPQR.svg(qrUrl(d.kode)), i)).join('') + '</body></html>';
  };
  window.sertHtml = function (d, qr) { // satu halaman dengan gambar QR yang sudah jadi (dipakai pratinjau/uji)
    return sertHtmlBanyak([d]).replace(/<div class="qr"><img src="[^"]*"/, '<div class="qr"><img src="' + qr + '"');
  };

  // Tunggu huruf & gambar siap, perkecil nama panjang agar muat satu baris di pita (tiap halaman sendiri-sendiri).
  function siap(doc) {
    const fx = ['400 25pt KPGaegu', '700 20pt KPGaegu', '28px KPMary'].map(f => doc.fonts.load(f, 'AaBb')), im = Array.prototype.map.call(doc.images, i => i.decode ? i.decode().catch(() => {}) : Promise.resolve());
    return Promise.all(fx.concat(im)).then(() => doc.fonts.ready).then(() => {
      Array.prototype.forEach.call(doc.querySelectorAll('.nm'), nm => {
        let fs = 28; try { while (fs > 10 && nm.getComputedTextLength() > 272) { fs -= 1; nm.setAttribute('font-size', fs); } } catch (e) {}
      });
    });
  }
  let ifr = null;
  function cetak(items) {
    if (ifr) { ifr.remove(); ifr = null; }
    ifr = document.createElement('iframe'); ifr.setAttribute('aria-hidden', 'true'); ifr.style.cssText = 'position:fixed;left:-10000px;top:0;width:297mm;height:210mm;border:0;visibility:hidden';
    ifr.srcdoc = sertHtmlBanyak(items);
    ifr.onload = () => {
      const w = ifr.contentWindow;
      siap(w.document).then(() => { setTimeout(() => { w.focus(); w.print(); }, 150); }).catch(() => toast('Sertifikat gagal disiapkan. Coba lagi.'));
      w.onafterprint = () => { setTimeout(() => { if (ifr) { ifr.remove(); ifr = null; } }, 500); };
    };
    document.body.appendChild(ifr);
  }

  const sedang = {};
  window.sertCetak = function (id) {
    if (sedang[id]) return; sedang[id] = 1; toast('Menyiapkan sertifikat…');
    call('getSertifikat', [id], d => {
      delete sedang[id];
      if (!d.adaTtd) toast('Tanda tangan ' + d.dokter + ' belum diunggah (Profil & Tanda Tangan). Garis tanda tangan dicetak kosong.');
      cetak([d]);
    }, m => { delete sedang[id]; toast(m || 'Sertifikat tidak tersedia.'); });
  };

  const baru = b => (b.Status === 'Selesai' && String(b.TanggalProses || '').slice(0, 10) >= MULAI) || b.Status === 'Belum Diproses'; // booking boleh dicetak lebih dulu
  // Masa cetak mudah: ikon di tabel hanya untuk pasien Booking dan pasien Selesai dalam 7 hari sejak tindakan. Sesudahnya hanya Owner (lewat popup Dokumen).
  const MASA = 7, MAKS = 30; // MAKS sama dengan SERT_MASSAL_MAX_ di Kode.gs
  const hariMs = x => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(x || '')); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
  const dalamMasa = b => { if (b.Status === 'Belum Diproses') return true; const a = hariMs(b.TanggalProses), n = hariMs(today_()); return a === a && n === n && (n - a) / 864e5 <= MASA; };
  // baris di popup Dokumen (dibuka dari Booking maupun Pasien Selesai)
  window.sertRow = function (b) {
    if (!baru(b) || !(dalamMasa(b) || isOwner())) return ''; // selesai sebelum fitur sertifikat, atau lewat masa cetak (kecuali Owner)
    return '<button class="btn-sm" style="width:100%;margin-top:8px;justify-content:space-between" onclick="closeM();sertCetak(\'' + esc_(b.ID) + '\')"><span>Sertifikat Khitan (A4)</span><span><i class="bi bi-printer"></i> Cetak</span></button>';
  };

  // ikon di kolom Aksi (Booking dan Pasien Selesai)
  const _wa = waBtn;
  waBtn = function (b) {
    const ik = baru(b) && dalamMasa(b) ?
      '<button class="ic btn-ghost" style="color:#B45309;background:#FEF3C7" title="Cetak sertifikat" aria-label="Cetak sertifikat ' + esc_(b.NamaAnak) + '" onclick="sertCetak(\'' + esc_(b.ID) + '\')"><i class="bi bi-award"></i></button>' : '';
    return _wa(b) + ik;
  };

  // ---- Cetak massal: daftar centang, maksimal MAKS per cetak, satu lembar A4 per anak
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  let busy = false;
  window.sertMassal = function (tab) {
    const sel = tab === 'P';
    const kunci = b => (sel ? String(b.TanggalProses || '') : String(b.Tanggal || '') + ' ' + String(b.Jam || '')) + ' ' + String(b.ID);
    const cand = (sel ? S.bk.filter(b => b.Status === 'Selesai' && baru(b) && dalamMasa(b)) : visB()).slice().sort((a, b) => kunci(b) < kunci(a) ? -1 : 1); // terbaru di atas
    openM('<div id="smBox"></div>'); const box = $('smBox');
    const head = el('div'); head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px';
    const h = el('h3'); h.style.margin = '0'; h.textContent = 'Cetak sertifikat'; head.appendChild(h);
    const tutup = el('button', 'btn-sm btn-ghost'); tutup.type = 'button'; tutup.style.color = 'var(--ink)'; tutup.textContent = 'Tutup'; tutup.onclick = closeM; head.appendChild(tutup); box.appendChild(head);
    const info = el('p', null, sel ? 'Pasien selesai ' + MASA + ' hari terakhir. Cabut centang pasien yang sertifikatnya sudah dicetak.' : 'Pasien booking yang sedang tampil di daftar. Cabut centang yang tidak perlu.'); info.style.cssText = 'color:var(--mute);font-size:13px;margin:4px 0 8px'; box.appendChild(info);
    if (!cand.length) { box.appendChild(el('p', null, sel ? 'Belum ada pasien selesai dalam ' + MASA + ' hari terakhir.' : 'Tidak ada pasien booking di daftar ini.')); return; }
    const bar = el('div'); bar.style.cssText = 'display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:6px';
    const cnt = el('span'); cnt.style.cssText = 'font-size:13px;font-weight:700;margin-left:auto';
    const bAll = el('button', 'btn-sm btn-ghost', 'Pilih semua'), bNone = el('button', 'btn-sm btn-ghost', 'Kosongkan'); [bAll, bNone].forEach(x => { x.type = 'button'; x.style.color = 'var(--ink)'; });
    bar.appendChild(bAll); bar.appendChild(bNone); bar.appendChild(cnt); box.appendChild(bar);
    const list = el('div'); list.style.cssText = 'max-height:50vh;overflow:auto;border:1px solid var(--line);border-radius:10px'; box.appendChild(list);
    const cbs = cand.map((b, i) => {
      const lb = el('label'); lb.style.cssText = 'display:flex;gap:10px;align-items:center;margin:0;padding:8px 10px;cursor:pointer;font-size:14px;font-weight:400;color:var(--ink);' + (i ? 'border-top:1px solid var(--line)' : '');
      const cb = el('input'); cb.type = 'checkbox'; cb.value = String(b.ID); cb.checked = i < MAKS; cb.style.cssText = 'width:18px;height:18px;min-height:0;padding:0;margin:0;flex:none;accent-color:var(--teal-d)'; lb.appendChild(cb);
      const t1 = el('span'); t1.style.cssText = 'flex:1;min-width:0;overflow-wrap:anywhere'; const nm = el('b', null, b.NamaAnak || '-'); t1.appendChild(nm);
      const sub = el('span', null, ' ' + b.ID + ' · ' + tglS(sel ? b.TanggalProses : b.Tanggal)); sub.style.cssText = 'color:var(--mute);font-size:12px'; t1.appendChild(sub); lb.appendChild(t1);
      list.appendChild(lb); return cb;
    });
    const dipilih = () => cbs.filter(c => c.checked);
    const go = el('button', null, ''); go.type = 'button';
    const segar = () => { const n = dipilih().length; cnt.textContent = n + ' dipilih (maks ' + MAKS + ')'; go.textContent = 'Cetak ' + n + ' sertifikat'; go.disabled = n === 0 || busy; };
    cbs.forEach(c => { c.onchange = () => { if (c.checked && dipilih().length > MAKS) { c.checked = false; toast('Maksimal ' + MAKS + ' sertifikat per cetak. Cetak sisanya di gelombang berikutnya.'); } segar(); }; });
    bAll.onclick = () => { cbs.forEach((c, i) => { c.checked = i < MAKS; }); segar(); };
    bNone.onclick = () => { cbs.forEach(c => { c.checked = false; }); segar(); };
    const foot = el('div'); foot.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;margin-top:12px';
    const batal = el('button', 'btn-ghost', 'Batal'); batal.type = 'button'; batal.style.color = 'var(--ink)'; batal.onclick = closeM; foot.appendChild(batal); foot.appendChild(go); box.appendChild(foot);
    go.onclick = () => {
      const ids = dipilih().map(c => c.value); if (!ids.length || busy) return; busy = true; segar(); toast('Menyiapkan ' + ids.length + ' sertifikat…');
      call('getSertifikatMassal', [ids], d => {
        busy = false;
        const tanpaTtd = Object.keys(d.adaTtd || {}).filter(k => !d.adaTtd[k]);
        if (tanpaTtd.length && !confirm('Tanda tangan ' + tanpaTtd.join(', ') + ' belum diunggah (Profil & Tanda Tangan). Sertifikat akan tercetak dengan garis tanda tangan kosong. Tetap cetak?')) { segar(); return; }
        if (d.gagal) toast(d.gagal + ' pasien dilewati karena tidak punya sertifikat.');
        closeM(); cetak(d.daftar.map(x => ({ nama: x.nama, dokter: x.dokter, ttd: (d.ttd || {})[x.dokter] || '', kode: x.kode })));
      }, m => { busy = false; segar(); toast(m || 'Sertifikat gagal disiapkan.'); });
    };
    segar();
  };
})();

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

  // Susunan halaman cetak. d = {nama, dokter, ttd, kode}; qr = data URI gambar QR.
  window.sertHtml = function (d, qr) {
    const nama = String(d.nama || '').trim().toUpperCase();
    return '<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Sertifikat ' + esc_(d.nama) + '</title><style>' +
      '@font-face{font-family:KPGaegu;font-weight:400;src:url(' + A + 'gaegu.woff) format("woff")}' +
      '@font-face{font-family:KPGaegu;font-weight:700;src:url(' + A + 'gaegu-bold.woff) format("woff")}' +
      '@font-face{font-family:KPMary;src:url(' + A + 'marykate.woff) format("woff")}' +
      '@page{size:297mm 210mm;margin:0}html,body{margin:0;padding:0;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.pg{position:relative;width:297mm;height:210mm;overflow:hidden}' +
      '.sl{position:absolute;top:0;left:50%;width:780pt;height:540pt;margin-left:-390pt;transform:scale(' + SKALA.toFixed(5) + ');transform-origin:50% 0}' +
      '.sl>*{position:absolute;margin:0}' +
      '.t{text-align:center;color:#000;white-space:nowrap}' +
      '.g{font-family:KPGaegu,"Comic Sans MS",cursive}' +
      '#bg{left:0;top:0;width:780pt;height:540pt}' +
      '#sv{left:0;top:0;width:780pt;height:540pt;overflow:visible}' +
      '#tt{mix-blend-mode:multiply;object-fit:contain;object-position:center bottom}' +
      '.qr{position:absolute;right:9mm;bottom:9mm;width:24mm;height:24mm;padding:1mm;background:#fff;border-radius:1.5mm}.qr img{display:block;width:24mm;height:24mm}' +
      '</style></head><body><div class="pg"><div class="sl">' +
      '<img id="bg" src="' + A + 'latar.jpg" alt="">' +
      '<div class="t g" style="left:254.1pt;top:127.5pt;width:271.7pt;font-size:25.42pt;line-height:35.58pt">PENGHARGAAN</div>' +
      '<div class="t g" style="left:251.7pt;top:154.7pt;width:276.4pt;font-size:21.19pt;line-height:29.65pt">diberikan kepada:</div>' +
      // nama anak melengkung mengikuti pita (titik lengkung diukur dari desain asli: alas huruf 227,4 pt di tengah, 236 pt di ujung)
      '<svg id="sv" viewBox="0 0 780 540" xmlns="http://www.w3.org/2000/svg"><defs><path id="arc" d="M 220,240.9 Q 386.5,213.9 553,240.9"/></defs>' +
      '<text id="nm" font-family="KPMary, Impact, sans-serif" font-size="28" fill="#A82136" text-anchor="middle"><textPath href="#arc" startOffset="50%">' + esc_(nama) + '</textPath></text></svg>' +
      '<div class="t g" style="left:109pt;top:284.8pt;width:563.5pt;font-size:19.54pt;line-height:23.44pt;font-weight:700">atas dedikasinya dengan keberanian yang luar biasa, tekad yang<br>kuat serta kegigihan dan kesabaran yang tinggi pada hari ini telah<br>berhasil menjalani proses sirkumsisi di Khitan Prime dengan sukses</div>' +
      (okTtd(d.ttd) ? '<img id="tt" src="' + d.ttd + '" alt="" style="left:310pt;top:336pt;width:160pt;height:82pt">' : '') +
      '<div style="left:313.6pt;top:420.6pt;width:157.5pt;border-top:1pt solid #000"></div>' +
      '<div class="t g" style="left:254.1pt;top:420.1pt;width:274.8pt;font-size:21.19pt;line-height:29.65pt;font-weight:700;color:#00030A">' + esc_(d.dokter) + '</div>' +
      '</div><div class="qr"><img id="qr" src="' + qr + '" alt=""></div></div></body></html>';
  };

  // Tunggu huruf & gambar siap, perkecil nama panjang agar muat satu baris di pita.
  function siap(doc) {
    const fx = ['400 25pt KPGaegu', '700 20pt KPGaegu', '28px KPMary'].map(f => doc.fonts.load(f, 'AaBb')), im = Array.prototype.map.call(doc.images, i => i.decode ? i.decode().catch(() => {}) : Promise.resolve());
    return Promise.all(fx.concat(im)).then(() => doc.fonts.ready).then(() => {
      const nm = doc.getElementById('nm'); let fs = 28;
      try { while (fs > 10 && nm.getComputedTextLength() > 272) { fs -= 1; nm.setAttribute('font-size', fs); } } catch (e) {}
    });
  }
  let ifr = null;
  function cetak(d) {
    if (ifr) { ifr.remove(); ifr = null; }
    ifr = document.createElement('iframe'); ifr.setAttribute('aria-hidden', 'true'); ifr.style.cssText = 'position:fixed;left:-10000px;top:0;width:297mm;height:210mm;border:0;visibility:hidden';
    ifr.srcdoc = sertHtml(d, KPQR.svg(qrUrl(d.kode)));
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
      cetak(d);
    }, m => { delete sedang[id]; toast(m || 'Sertifikat tidak tersedia.'); });
  };

  const baru = b => (b.Status === 'Selesai' && String(b.TanggalProses || '').slice(0, 10) >= MULAI) || b.Status === 'Belum Diproses'; // booking boleh dicetak lebih dulu
  // baris di popup Dokumen (dibuka dari Booking maupun Pasien Selesai)
  window.sertRow = function (b) {
    if (!baru(b)) return ''; // selesai sebelum fitur sertifikat: tidak ada sertifikat
    return '<button class="btn-sm" style="width:100%;margin-top:8px;justify-content:space-between" onclick="closeM();sertCetak(\'' + esc_(b.ID) + '\')"><span>Sertifikat Khitan (A4)</span><span><i class="bi bi-printer"></i> Cetak</span></button>';
  };

  // ikon di kolom Aksi (Booking dan Pasien Selesai); Selesai hanya untuk tindakan sejak MULAI
  const _wa = waBtn;
  waBtn = function (b) {
    const ik = baru(b) ?
      '<button class="ic btn-ghost" style="color:#B45309;background:#FEF3C7" title="Cetak sertifikat" aria-label="Cetak sertifikat ' + esc_(b.NamaAnak) + '" onclick="sertCetak(\'' + esc_(b.ID) + '\')"><i class="bi bi-award"></i></button>' : '';
    return _wa(b) + ik;
  };
})();

// OBAT SAAT PASIEN KONTROL: pencatatan pemberian obat setelah tindakan (gratis, hanya mengurangi stok) + riwayat + batal + laporan obat keluar.
// Semua teks dari server dirender dengan textContent.
(function () {
  'use strict';
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const gagal = r => { if (r && (r.code === 'AUTH' || /Sesi berakhir/.test(r.message || ''))) authLost(r.message); else toast((r && r.message) || 'Gagal.'); };
  const tglWaktu = ms => ms ? new Date(ms).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) : '-';
  const TUTUP = '<button type="button" class="btn-sm btn-ghost" style="color:var(--ink)" onclick="closeM()" aria-label="Tutup" title="Tutup"><i class="bi bi-x-lg"></i> Tutup</button>';
  const kepala = judul => '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px"><h3 style="margin:0">' + judul + '</h3>' + TUTUP + '</div>';
  const OK = { id: '', data: null, baris: [], cat: '' };

  // ---- ikon kapsul di tiap pasien Selesai (sama seperti ikon konsultasi)
  const _wa = waBtn;
  waBtn = function (b) { return _wa(b) + (b.Status === 'Selesai' ? '<button class="ic btn-ghost" style="color:var(--ink)" onclick="mObatK(\'' + esc(b.ID) + '\')" aria-label="Obat kontrol" title="Obat kontrol"><i class="bi bi-capsule"></i></button>' : ''); };

  window.mObatK = function (id) {
    OK.id = String(id); OK.data = null; OK.baris = []; OK.cat = '';
    openM(kepala('<i class="bi bi-capsule"></i> Obat Kontrol') + '<div id="okBox"><p style="color:var(--mute)">Memuat…</p></div>');
    muat();
  };
  function muat() {
    call('getObatKontrol', [{ id: OK.id }], d => { OK.data = d; if (!OK.baris.length) OK.baris.push({ id: '', jumlah: 1 }); gambar(); }, m => { const b = $('okBox'); if (b) b.textContent = m; });
  }
  function gambar() {
    const box = $('okBox'); if (!box || !OK.data) return; box.textContent = '';
    const d = OK.data;
    box.appendChild(el('p', null, d.nama)).style.cssText = 'font-weight:700;margin:0 0 2px';
    const info = el('p', null, 'Gratis untuk pasien. Hanya mengurangi stok obat cabang ini.'); info.style.cssText = 'font-size:12px;color:var(--mute);margin:0 0 8px'; box.appendChild(info);
    if (!d.selesai) { box.appendChild(el('div', 'msg', 'Obat kontrol hanya untuk pasien yang sudah selesai tindakan.')); return; }
    if (!d.obat.length) { box.appendChild(el('div', 'msg', 'Belum ada obat di stok cabang ini. Tambahkan dulu di menu Stok Obat & BHP.')); }
    else {
      const f = el('div'); box.appendChild(f);
      OK.baris.forEach((r, i) => {
        const row = el('div'); row.style.cssText = 'display:flex;gap:6px;align-items:center;margin:6px 0';
        const sel = el('select'); sel.style.flex = '1'; const o0 = el('option', null, '— pilih obat —'); o0.value = ''; sel.appendChild(o0);
        d.obat.forEach(o => { const op = el('option', null, o.nama + ' (stok ' + o.stok + ')'); op.value = o.id; if (o.stok <= 0) op.disabled = true; if (o.id === r.id) op.selected = true; sel.appendChild(op); });
        sel.onchange = () => { r.id = sel.value; };
        const jml = el('input'); jml.type = 'number'; jml.min = '1'; jml.step = '1'; jml.value = r.jumlah; jml.style.width = '80px'; jml.setAttribute('inputmode', 'numeric'); jml.oninput = () => { r.jumlah = jml.value; };
        const hp = el('button', 'btn-sm btn-red'); hp.type = 'button'; hp.title = 'Hapus baris'; hp.setAttribute('aria-label', 'Hapus baris'); hp.innerHTML = '<i class="bi bi-x-lg"></i>'; hp.onclick = () => { OK.baris.splice(i, 1); if (!OK.baris.length) OK.baris.push({ id: '', jumlah: 1 }); gambar(); };
        row.append(sel, jml, hp); f.appendChild(row);
      });
      const tb = el('button', 'btn-sm btn-ghost'); tb.type = 'button'; tb.style.color = 'var(--ink)'; tb.innerHTML = '<i class="bi bi-plus-lg"></i> Tambah obat'; tb.onclick = () => { OK.baris.push({ id: '', jumlah: 1 }); gambar(); }; f.appendChild(tb);
      const cat = el('input'); cat.id = 'okCat'; cat.maxLength = 200; cat.placeholder = 'Catatan (opsional), mis. salep untuk luka'; cat.style.marginTop = '8px'; cat.value = OK.cat; cat.oninput = () => { OK.cat = cat.value; }; f.appendChild(cat);
      const sm = el('button', null); sm.id = 'okSimpan'; sm.type = 'button'; sm.style.marginTop = '8px'; sm.innerHTML = '<i class="bi bi-check2-circle"></i> Catat pemberian obat';
      sm.onclick = () => simpan(sm); f.appendChild(sm);
    }
    box.appendChild(el('div', 'msg')).id = 'okMsg';
    // riwayat
    const h = el('h4', null, 'Riwayat pemberian'); h.style.cssText = 'margin:12px 0 4px'; box.appendChild(h);
    if (!d.riwayat.length) { const k = el('p', null, 'Belum ada.'); k.style.cssText = 'color:var(--mute);font-size:13px'; box.appendChild(k); }
    d.riwayat.forEach(r => {
      const c = el('div'); c.style.cssText = 'border:1px solid var(--line,#e2e8f0);border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px' + (r.status === 'Aktif' ? '' : ';opacity:.65');
      const top = el('div'); top.style.cssText = 'display:flex;justify-content:space-between;gap:8px;align-items:center';
      top.appendChild(el('b', null, tglWaktu(r.waktu) + ' · ' + r.oleh));
      const bd = el('span', 'badge ' + (r.status === 'Aktif' ? 'b-ok' : 'b-wait'), r.status); top.appendChild(bd); c.appendChild(top);
      c.appendChild(el('div', null, r.items.map(x => x.nama + ' × ' + x.jumlah).join(', ')));
      if (r.catatan) { const n = el('div', null, r.catatan); n.style.color = 'var(--mute)'; c.appendChild(n); }
      if (r.status !== 'Aktif') { const n = el('div', null, 'Dibatalkan oleh ' + r.dibatalkanOleh + ' (' + tglWaktu(r.dibatalkanPada) + '): ' + r.alasan); n.style.color = 'var(--red)'; c.appendChild(n); }
      else if (r.milik) { const b = el('button', 'btn-sm btn-red'); b.type = 'button'; b.style.marginTop = '6px'; b.innerHTML = '<i class="bi bi-arrow-counterclockwise"></i> Batalkan (stok kembali)'; b.onclick = () => batal(r, b); c.appendChild(b); }
      box.appendChild(c);
    });
  }
  function simpan(btn) {
    const msg = $('okMsg'); msg.textContent = '';
    const items = OK.baris.filter(r => r.id).map(r => ({ id: r.id, jumlah: Number(r.jumlah) }));
    if (!items.length) { msg.textContent = 'Pilih minimal satu obat.'; return; }
    if (items.some(i => !(i.jumlah > 0) || Math.round(i.jumlah) !== i.jumlah)) { msg.textContent = 'Jumlah harus bilangan bulat lebih dari 0.'; return; }
    btn.disabled = true;
    call('obatKontrolCatat', [{ id: OK.id, items: items, catatan: ($('okCat') || {}).value || '' }], (d, r) => { toast((r && r.message) || 'Tercatat.'); OK.baris = []; OK.cat = ''; OK.data = null; muat(); }, m => { btn.disabled = false; if ($('okMsg')) $('okMsg').textContent = m; });
  }
  function batal(r, btn) {
    const a = prompt('Alasan membatalkan pemberian obat ini (wajib):'); if (a == null) return;
    if (a.trim().length < 5) { toast('Alasan wajib diisi (minimal 5 huruf).'); return; }
    btn.disabled = true;
    call('obatKontrolBatal', [{ kid: r.id, alasan: a.trim() }], (d, x) => { toast((x && x.message) || 'Dibatalkan.'); OK.data = null; muat(); }, m => { btn.disabled = false; toast(m); });
  }

  // ---- laporan obat keluar (menu Stok)
  window.mObatKeluar = function () {
    const n = new Date(), p2 = v => String(v).padStart(2, '0'), s = n.getFullYear() + '-' + p2(n.getMonth() + 1) + '-' + p2(n.getDate()), d1 = s.slice(0, 8) + '01';
    openM(kepala('<i class="bi bi-clipboard-data"></i> Laporan Obat Keluar') + '<p style="font-size:12px;color:var(--mute);margin:0 0 6px">Obat yang dipakai saat tindakan + obat yang diberikan saat kontrol (catatan yang dibatalkan tidak dihitung).</p>' +
      '<div class="grid g2"><div><label>Dari</label><input type="date" id="okD" value="' + d1 + '"></div><div><label>Sampai</label><input type="date" id="okS" value="' + s + '"></div></div><button style="margin-top:8px" id="okLap"><i class="bi bi-search"></i> Tampilkan</button><div class="msg" id="okLm"></div><div id="okHasil"></div>');
    $('okLap').onclick = () => {
      $('okLm').textContent = ''; const b = $('okLap'); b.disabled = true;
      call('getObatKeluar', [{ cab: S.cab, dari: $('okD').value, sampai: $('okS').value }], d => { b.disabled = false; tampilLap(d); }, m => { b.disabled = false; $('okLm').textContent = m; });
    };
    $('okLap').click();
  };
  function tampilLap(d) {
    const h = $('okHasil'); if (!h) return; h.textContent = '';
    if (!d.daftar.length) { h.appendChild(el('p', null, 'Tidak ada obat keluar pada rentang ini.')).style.color = 'var(--mute)'; return; }
    const semuaCab = new Set(d.daftar.map(x => x.cabang)).size > 1;
    const w = el('div', 'tw'), t = el('table'), th = el('thead'), tr = el('tr');
    (semuaCab ? ['Obat', 'Cabang', 'Tindakan', 'Kontrol', 'Total'] : ['Obat', 'Tindakan', 'Kontrol', 'Total']).forEach(x => tr.appendChild(el('th', null, x))); th.appendChild(tr); t.appendChild(th);
    const tb = el('tbody'); d.daftar.forEach(x => { const r = el('tr'); [x.nama].concat(semuaCab ? [x.cabang] : [], [x.tindakan, x.kontrol, x.total]).forEach((v, i) => { const c = el('td', null, String(v)); if (i === (semuaCab ? 4 : 3)) c.style.fontWeight = '700'; r.appendChild(c); }); tb.appendChild(r); });
    t.appendChild(tb); w.appendChild(t); h.appendChild(w);
    if (d.kontrol.length) {
      const hh = el('h4', null, 'Rincian obat kontrol'); hh.style.margin = '12px 0 4px'; h.appendChild(hh);
      const w2 = el('div', 'tw'), t2 = el('table'), th2 = el('thead'), tr2 = el('tr'); ['Tanggal', 'Pasien', 'Obat', 'Jumlah', 'Oleh'].forEach(x => tr2.appendChild(el('th', null, x))); th2.appendChild(tr2); t2.appendChild(th2);
      const tb2 = el('tbody'); d.kontrol.forEach(x => { const r = el('tr'); [x.tanggal, x.pasien, x.obat, x.jumlah, x.oleh].forEach(v => r.appendChild(el('td', null, String(v)))); tb2.appendChild(r); });
      t2.appendChild(tb2); w2.appendChild(t2); h.appendChild(w2);
    }
  }
})();

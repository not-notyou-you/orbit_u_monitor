const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");

const SIZES = JSON.parse(fs.readFileSync(path.join(__dirname, "sizes.json"), "utf8"));
const IMG = (f) => path.join(__dirname, "pilih", f);
const md = fs.readFileSync(path.join(__dirname, "..", "skrip_presentasi_skripsi.md"), "utf8");
const NOTES = {};
for (const m of md.matchAll(/<!--S(\d+)-->([\s\S]*?)<!--\/S\1-->/g)) NOTES[+m[1]] = m[2].replace(/\*\*/g, "").trim();

const BLACK = "000000", GREY = "555555", LINE = "BDBDBD", CARD = "F2F2F2", WHITE = "FFFFFF";
const F = "Arial", MONO = "Consolas";
const W = 13.333, H = 7.5, M = 0.5;
const NAME = "Muhammad Faiq Hakim Ulinnuha · 00000110782";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.author = "Muhammad Faiq Hakim Ulinnuha";
pres.title = "Sidang Skripsi";
pres.theme = { headFontFace: F, bodyFontFace: F };

let num = 0;
function base({ title, label, backup = false, footer = true }) {
  const s = pres.addSlide();
  s.background = { color: WHITE };
  num++;
  if (label || backup) {
    s.addText(backup ? "Cadangan" : label, { x: M, y: 0.28, w: 4, h: 0.3, fontFace: F, fontSize: 13, bold: true, color: GREY, margin: 0, isTextBox: true });
  }
  if (title) {
    s.addText(title, { x: M, y: 0.58, w: W - 2 * M, h: 0.72, fontFace: F, fontSize: 28, bold: true, color: BLACK, margin: 0, valign: "middle", isTextBox: true });
    s.addShape(pres.shapes.LINE, { x: M, y: 1.38, w: W - 2 * M, h: 0, line: { color: LINE, width: 0.75 } });
  }
  if (footer) {
    s.addText(NAME, { x: M, y: 7.0, w: 6, h: 0.28, fontFace: F, fontSize: 12, color: GREY, margin: 0, isTextBox: true });
    s.addText(String(num), { x: W - M - 1, y: 7.0, w: 1, h: 0.28, fontFace: F, fontSize: 12, color: GREY, align: "right", margin: 0, isTextBox: true });
  }
  return s;
}
// place image contained in box; returns actual rect
function img(s, file, x, y, w, h, align = "center") {
  const [pw, ph] = SIZES[file];
  const r = pw / ph;
  let iw = w, ih = w / r;
  if (ih > h) { ih = h; iw = h * r; }
  const ix = align === "left" ? x : align === "right" ? x + w - iw : x + (w - iw) / 2;
  s.addImage({ path: IMG(file), x: ix, y, w: iw, h: ih });
  return { x: ix, y, w: iw, h: ih };
}
function caption(s, text, x, y, w, align = "left") {
  s.addText(text, { x, y, w, h: 0.3, fontFace: F, fontSize: 12, color: GREY, margin: 0, align, isTextBox: true });
}
function card(s, x, y, w, h, fill = CARD) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: LINE, width: 0.75 } });
}
// runs helper: "text `mono` text" → runs
function R(str, opt = {}) {
  const parts = str.split(/(`[^`]+`)/).filter(Boolean);
  return parts.map((p) => p.startsWith("`")
    ? { text: p.slice(1, -1), options: { fontFace: MONO, fontSize: (opt.fontSize || 20) - 2, color: BLACK } }
    : { text: p, options: { fontFace: F, ...opt } });
}
function para(s, lines, x, y, w, h, opt = {}) {
  const fs_ = opt.fontSize || 20;
  const runs = [];
  lines.forEach((l, i) => {
    const rr = R(l, { fontSize: fs_, color: opt.color || BLACK, bold: opt.bold });
    rr.forEach((r, j) => {
      if (j === 0 && opt.bullet) r.options.bullet = { indent: 18 };
      if (j === 0) r.options.paraSpaceAfter = opt.space ?? 8;
      if (j === rr.length - 1 && i < lines.length - 1) r.options.breakLine = true;
    });
    runs.push(...rr);
  });
  s.addText(runs, { x, y, w, h, valign: opt.valign || "top", margin: opt.margin ?? 0, isTextBox: true });
}
function stat(s, x, y, w, h, big, small, bigSize = 44) {
  card(s, x, y, w, h);
  s.addText(big, { x: x + 0.2, y: y + 0.15, w: w - 0.4, h: 0.8, fontFace: F, fontSize: bigSize, bold: true, color: BLACK, margin: 0, valign: "middle", isTextBox: true });
  para(s, [small], x + 0.2, y + 1.0, w - 0.4, h - 1.1, { fontSize: 16, color: GREY });
}

// ---------- 1 Judul
{
  const s = base({ footer: false });
  s.addText("PERANCANGAN SISTEM BASIS DATA MONITORING HIDROMETEOROLOGI UNTUK DUKUNGAN MITIGASI BENCANA LEBAK SELATAN BERBASIS SATELIT SENTINEL-1, MODIS, DAN GPM",
    { x: M, y: 1.0, w: 11.5, h: 2.2, fontFace: F, fontSize: 30, bold: true, color: BLACK, margin: 0, valign: "top", isTextBox: true });
  s.addShape(pres.shapes.LINE, { x: M, y: 3.55, w: W - 2 * M, h: 0, line: { color: LINE, width: 0.75 } });
  para(s, ["Sidang Skripsi"], M, 3.8, 8, 0.4, { fontSize: 18, color: GREY });
  para(s, ["Muhammad Faiq Hakim Ulinnuha", "00000110782"], M, 4.3, 8, 1.0, { fontSize: 22, bold: true, space: 2 });
  para(s, ["Pembimbing: Monika Evelin Johan, S.Kom., M.M.S.I."], M, 5.35, 10, 0.4, { fontSize: 18 });
  para(s, ["Program Studi Sistem Informasi · Fakultas Teknik dan Informatika", "Universitas Multimedia Nusantara · Tangerang, 2026"], M, 5.95, 11, 0.8, { fontSize: 18, color: GREY, space: 2 });
  s.addNotes(NOTES[1]);
}
// ---------- 2 Latar belakang: dari umum ke spesifik
{
  const s = base({ title: "Banjir makin sering, data per kecamatan belum ada" });
  // [angka, keterangan angka, makna (tebal), rincian, sumber]
  const P = [
    ["13,18%", "per tahun sejak 2012", "Frekuensi banjir di Pulau Jawa terus naik", "Pulau Jawa dihuni ±152 juta jiwa; sebagian wilayah tidak punya data memadai untuk pemodelan", "[4]"],
    ["58% vs 28%", "kejadian banjir teramati", "Satu satelit tidak menangkap semua kejadian", "Radar Sentinel-1 vs optik Sentinel-2 (tutupan awan); GPM IMERG cenderung meremehkan hujan ekstrem", "[7], [10]"],
    ["199 km²", "genangan, >90.000 jiwa", "Gabungan beberapa satelit memberi gambaran lengkap", "Radar Sentinel-1 + optik + data kependudukan memetakan dampak banjir Valencia", "[12]"],
    ["1–6 sel", "GPM per kecamatan", "Data satelit harus diolah ulang per kecamatan", "Satu sel GPM ±11×11 km, lebih luas dari Kecamatan Cilograng (94,9 km²)", "3.1.4"],
    ["1.633 vs 0", "catatan kejadian di GMLS", "Gempa tercatat, hidrometeorologi belum", "1.633 kejadian gempa; data hujan, genangan, dan kejadian banjir/longsor per kecamatan belum ada", "3.3.1"],
  ];
  const step = 0.25, rh = 0.9, gap = 0.12;
  P.forEach((p, i) => {
    const x = M + i * step, w = W - 2 * M - 2 * i * step, y = 1.6 + i * (rh + gap);
    const last = i === P.length - 1;
    card(s, x, y, w, rh, last ? BLACK : CARD);
    const fg = last ? WHITE : BLACK, sub = last ? WHITE : GREY;
    s.addText([
      { text: p[0], options: { fontFace: F, fontSize: 24, bold: true, color: fg, breakLine: true } },
      { text: p[1], options: { fontFace: F, fontSize: 12, color: sub } },
    ], { x: x + 0.2, y, w: 2.6, h: rh, margin: 0, valign: "middle", isTextBox: true });
    s.addText([
      { text: p[2], options: { fontFace: F, fontSize: 17, bold: true, color: fg, breakLine: true } },
      { text: p[3], options: { fontFace: F, fontSize: 13, color: sub } },
    ], { x: x + 2.95, y, w: w - 4.35, h: rh, margin: 0, valign: "middle", isTextBox: true });
    s.addText(p[4], { x: x + w - 1.3, y, w: 1.1, h: rh, fontFace: F, fontSize: 12, color: sub, margin: 0, align: "right", valign: "middle", isTextBox: true });
  });
  s.addText("Umum  →  Spesifik", { x: M, y: 6.72, w: 4, h: 0.25, fontFace: F, fontSize: 12, color: GREY, margin: 0, isTextBox: true });
  s.addNotes("Saya mulai dari data. Pertama, frekuensi banjir di Pulau Jawa, yang dihuni sekitar 152 juta jiwa, naik rata-rata 13,18 persen per tahun sejak 2012, sementara sebagian wilayah tidak punya data memadai untuk pemodelan. Kedua, satu satelit tidak cukup: radar Sentinel-1 berpotensi mengamati 58 persen kejadian banjir di Eropa, optik Sentinel-2 hanya 28 persen karena awan, dan GPM IMERG cenderung meremehkan hujan ekstrem. Ketiga, bila beberapa sumber digabung, hasilnya lebih lengkap: di Valencia, gabungan radar, optik, dan data kependudukan memetakan genangan sekitar 199 kilometer persegi yang berdampak pada lebih dari 90.000 penduduk. Keempat, di wilayah GMLS yang terdiri atas sepuluh kecamatan, satu sel GPM berukuran sekitar 11 kali 11 kilometer, lebih luas dari Kecamatan Cilograng, sehingga data satelit harus diolah ulang per kecamatan. Kelima, dari observasi, GMLS memiliki katalog 1.633 kejadian gempa, tetapi belum memiliki satu pun data hujan, genangan, atau kejadian banjir dan longsor per kecamatan. Mari kita lihat masalahnya lebih rinci.");
  if (false) s.addNotes("Saya mulai dari gambaran besar. Pengelolaan bencana semakin bergantung pada data, dan pengelolaan data yang tidak memadai justru menjadi penghambat. Di Indonesia, frekuensi banjir di Pulau Jawa naik rata-rata 13,18 persen per tahun sejak 2012, sementara sebagian wilayah tidak punya data yang memadai. Data satelit Sentinel-1, MODIS, dan GPM tersedia terbuka, tetapi tiap sensor punya keterbatasan, sehingga perlu digabung. Penggabungan itu tidak sederhana: perlu basis data terintegrasi, pencatatan asal-usul data, dan kontrol akses. Di Lebak Selatan, GMLS menerima informasi BMKG yang masih berupa area dan tidak mencatat kejadian sendiri. Jadi GMLS belum memiliki data hidrometeorologi per kecamatan yang tersimpan dan dapat ditelusuri. Mari kita lihat masalahnya lebih rinci.");
}
// ---------- 3 Masalah GMLS
{
  const s = base({ title: "Data hidrometeorologi GMLS belum tersimpan per wilayah" });
  const r = img(s, "g4_02.png", M, 1.75, 8.4, 4.6, "left");
  caption(s, "Gambar 4.2 Diagram sebab-akibat masalah pemantauan hidrometeorologi GMLS", M, r.y + r.h + 0.1, 8.4);
  card(s, 9.2, 1.75, 3.63, 3.6);
  para(s, ["Data Sentinel-1, MODIS, dan GPM IMERG tersedia terbuka, tetapi berbeda format, resolusi, dan frekuensi",
    "Celah: belum ada basis data multi-satelit per kecamatan dengan lineage dan kontrol akses bagi komunitas mitigasi"],
    9.4, 1.95, 3.25, 4.2, { fontSize: 18, space: 18 });
  s.addNotes(NOTES[2]);
}
// ---------- 3 RM dan tujuan
{
  const s = base({ title: "Empat rumusan masalah, masing-masing dijawab satu tujuan" });
  const rows = [
    ["RM1", "Integrasi Sentinel-1, MODIS, GPM IMERG ke satu unit wilayah", "Rancangan basis data relasional spasial per kecamatan"],
    ["RM2", "Ketertelusuran asal-usul (lineage) dan kualitas data", "Pencatatan asal-usul dan kualitas tiap produk data"],
    ["RM3", "Penyajian informasi per kecamatan bagi GMLS", "Informasi untuk pemantauan dan pencatatan kejadian"],
    ["RM4", "Kontrol akses berbasis peran dan jejak audit", "Ditegakkan pada tingkat basis data"],
  ];
  para(s, ["Rumusan masalah"], 1.5, 1.55, 5.5, 0.35, { fontSize: 14, color: GREY, bold: true });
  para(s, ["Tujuan"], 7.3, 1.55, 5.5, 0.35, { fontSize: 14, color: GREY, bold: true });
  rows.forEach((r, i) => {
    const y = 1.95 + i * 0.82;
    card(s, M, y, W - 2 * M, 0.72);
    s.addText(r[0], { x: M + 0.15, y, w: 0.85, h: 0.72, fontFace: F, fontSize: 20, bold: true, color: BLACK, margin: 0, valign: "middle", isTextBox: true });
    para(s, [r[1]], 1.5, y, 5.6, 0.72, { fontSize: 18, valign: "middle", space: 0 });
    para(s, [r[2]], 7.3, y, 5.4, 0.72, { fontSize: 18, valign: "middle", space: 0, color: GREY });
  });
  para(s, ["Batasan utama"], M, 5.35, 6, 0.35, { fontSize: 14, color: GREY, bold: true });
  para(s, ["Sepuluh kecamatan cakupan GMLS di Kabupaten Lebak", "Hanya bencana hidrometeorologi: banjir, banjir bandang, longsor, kekeringan", "Keluaran berupa informasi pendukung, bukan peringatan dini resmi"],
    M, 5.7, W - 2 * M, 1.2, { fontSize: 18, bullet: true, space: 2 });
  s.addNotes(NOTES[3]);
}
// ---------- 4 Metode
{
  const s = base({ title: "Penelitian mengikuti sebelas tahap DBSDLC" });
  const r = img(s, "g3_04.png", M, 1.65, 8.9, 4.75, "left");
  caption(s, "Gambar 3.4 Alur penelitian", M, r.y + r.h + 0.1, 8.9);
  para(s, ["Metode"], 9.75, 1.65, 3.1, 0.35, { fontSize: 14, color: GREY, bold: true });
  para(s, ["DBSDLC dilengkapi UML"], 9.75, 2.0, 3.1, 0.7, { fontSize: 18 });
  para(s, ["Pengumpulan data"], 9.75, 2.9, 3.1, 0.35, { fontSize: 14, color: GREY, bold: true });
  para(s, ["Observasi, wawancara, pemeriksaan dokumen, studi pustaka, kuesioner, uji coba pengguna"], 9.75, 3.25, 3.1, 2.0, { fontSize: 18 });
  s.addNotes(NOTES[4]);
}
// ---------- 5 As-Is To-Be
{
  const s = base({ title: "Pengolahan data pindah dari baca manual ke scheduler" });
  card(s, M, 1.7, 6.3, 2.2);
  para(s, ["Sistem berjalan (As-Is)"], M + 0.25, 1.85, 5.8, 0.35, { fontSize: 14, color: GREY, bold: true });
  para(s, ["Informasi BMKG berupa area, dibaca manual", "Tidak ada langkah yang menghasilkan catatan tersimpan di GMLS"], M + 0.25, 2.25, 5.8, 1.6, { fontSize: 18, bullet: true, space: 6 });
  card(s, M, 4.1, 6.3, 2.5);
  para(s, ["Sistem usulan (To-Be)"], M + 0.25, 4.25, 5.8, 0.35, { fontSize: 14, color: GREY, bold: true });
  para(s, ["Scheduler mengunduh dan menghitung per kecamatan", "Peringatan dari ambang tersimpan, dikirim surel", "Tindak lanjut dan kejadian tercatat, dapat dievaluasi"], M + 0.25, 4.65, 5.8, 1.9, { fontSize: 18, bullet: true, space: 6 });
  const r = img(s, "g4_03.png", 7.2, 1.6, 5.63, 5.0, "right");
  caption(s, "Gambar 4.3 Activity diagram sistem usulan (To-Be)", 7.2, r.y + r.h + 0.08, 5.63, "right");
  s.addNotes(NOTES[5]);
}
// ---------- 6 K1-K6
{
  const s = base({ title: "Enam kebutuhan pengguna diturunkan dari wawancara" });
  const K = [["K1", "Keadaan di lokasi sendiri"], ["K2", "Pemberitahuan hujan lebat melalui surel"], ["K3", "Bahasa saran, mudah dipahami orang awam"],
    ["K4", "Pemantauan genangan dan perkiraan 15 hari"], ["K5", "Catatan kejadian dari sumber resmi"], ["K6", "Akses sesuai tugas"]];
  const cw = (W - 2 * M - 2 * 0.3) / 3, ch = 2.3;
  K.forEach((k, i) => {
    const x = M + (i % 3) * (cw + 0.3), y = 1.75 + Math.floor(i / 3) * (ch + 0.3);
    card(s, x, y, cw, ch);
    s.addText(k[0], { x: x + 0.25, y: y + 0.2, w: 2, h: 0.7, fontFace: F, fontSize: 40, bold: true, color: BLACK, margin: 0, isTextBox: true });
    para(s, [k[1]], x + 0.25, y + 1.05, cw - 0.5, 1.1, { fontSize: 20 });
  });
  s.addNotes(NOTES[6]);
}
// ---------- 7 DBMS
{
  const s = base({ title: "PostgreSQL + PostGIS terpilih: skor 4,90 dibanding 3,05" });
  stat(s, M, 1.75, 3.6, 2.15, "4,90", "PostgreSQL 18.6 + PostGIS 3.6.2 (skor terbobot, skala 1–5)", 54);
  stat(s, M, 4.15, 3.6, 2.15, "3,05", "MySQL 8.0.40 Community", 54);
  const r = img(s, "g4_20.png", 4.5, 1.75, 8.33, 3.95, "right");
  caption(s, "Gambar 4.20 Median waktu kueri inti (ms, skala log)", r.x, r.y + r.h + 0.08, r.w);
  para(s, ["Hanya PostgreSQL mendukung penuh SET LOCAL ROLE, row-level security, dan trigger audit"], r.x, 6.1, r.w, 0.7, { fontSize: 18 });
  s.addNotes(NOTES[7]);
}
// ---------- 8 RM1
{
  const s = base({ label: "RM1", title: "Tiga satelit disatukan dalam satu deret waktu per kecamatan" });
  const r = img(s, "g4_15.png", M, 1.6, 6.2, 5.0, "left");
  caption(s, "Gambar 4.15 ERD konseptual ringkas antararea", M, r.y + r.h + 0.08, 6.2);
  const x0 = 7.0, cw = (W - M - x0 - 0.25) / 2;
  card(s, x0, 1.6, W - M - x0, 1.35);
  para(s, ["Unit analisis: kecamatan", "`region_observations` (region_id, band_id, obs_date)"], x0 + 0.2, 1.72, W - M - x0 - 0.4, 1.15, { fontSize: 18, space: 6 });
  const st = [["43", "tabel dalam 6 modul"], ["22", "VIEW"], ["11", "variabel disimpan sebagai baris"], ["72.850", "nilai per kecamatan sejak 1 Jan 2024"]];
  st.forEach((t, i) => stat(s, x0 + (i % 2) * (cw + 0.25), 3.15 + Math.floor(i / 2) * 1.85, cw, 1.65, t[0], t[1], 40));
  s.addNotes(NOTES[8]);
}
// ---------- 9 RM2
{
  const s = base({ label: "RM2", title: "Setiap nilai dapat ditelusuri ke berkas asalnya" });
  const r = img(s, "g4_27.png", M, 1.6, W - 2 * M, 2.9);
  caption(s, "Gambar 4.27 Alur lineage data (contoh satu scene Sentinel-1)", M, r.y + r.h + 0.05, W - 2 * M);
  const cw = (W - 2 * M - 2 * 0.3) / 3, y = 5.0;
  const C = [["SHA-256", "Checksum setiap berkas di `data_products` dan setiap transformasi di `data_lineage`"],
    ["226", "constraint, ditambah trigger `trg_obs_range` yang menolak nilai di luar batas fisik"],
    ["Mutu", "`valid_fraction` dan `quality_metrics` per pengamatan"]];
  C.forEach((c, i) => {
    const x = M + i * (cw + 0.3);
    card(s, x, y, cw, 1.8);
    s.addText(c[0], { x: x + 0.2, y: y + 0.1, w: cw - 0.4, h: 0.65, fontFace: F, fontSize: 36, bold: true, color: BLACK, margin: 0, isTextBox: true });
    para(s, [c[1]], x + 0.2, y + 0.8, cw - 0.4, 1.1, { fontSize: 16, color: GREY });
  });
  s.addNotes(NOTES[9]);
}
// ---------- 10 RM4
{
  const s = base({ label: "RM4", title: "Kontrol akses ditegakkan di basis data, bukan hanya di API" });
  para(s, ["5 peran aplikasi → 5 role PostgreSQL", "SET LOCAL ROLE per transaksi", "GRANT tabel dan kolom, VIEW, row-level security", "Trigger audit ke `audit_log`"], M, 1.65, 6.6, 2.6, { fontSize: 20, bullet: true, space: 8 });
  stat(s, M, 4.35, 3.15, 2.2, "165", "kasus uji akses API per peran, lulus", 48);
  stat(s, M + 3.45, 4.35, 3.15, 2.2, "390", "sel matriks GRANT sesuai rancangan", 48);
  const r = img(s, "g4_23.png", 7.5, 1.6, 5.33, 4.95, "right");
  caption(s, "Gambar 4.23 Tiga lapis penegakan hak akses", 7.5, r.y + r.h + 0.06, 5.33, "right");
  s.addNotes(NOTES[10]);
}
// ---------- 11 Arsitektur
{
  const s = base({ title: "Arsitektur empat lapis, dari penyedia data sampai aplikasi" });
  const r = img(s, "g4_25.png", M, 1.6, W - 2 * M, 4.9);
  caption(s, "Gambar 4.25 Arsitektur sistem", r.x, r.y + r.h + 0.08, r.w);
  s.addNotes(NOTES[11]);
}
// ---------- 12 RM3
{
  const s = base({ label: "RM3", title: "Informasi per kecamatan lewat VIEW, API, dan aplikasi web" });
  const r = img(s, "g4_28.jpg", M, 1.65, 8.0, 4.6, "left");
  caption(s, "Gambar 4.28 Beranda Pantau Lokasi (akun Relawan, Kecamatan Bayah)", M, r.y + r.h + 0.08, 8.0);
  const x0 = 8.85, cw = W - M - x0;
  stat(s, x0, 1.65, cw, 1.5, "22 VIEW", "+ REST API dan aplikasi web", 32);
  stat(s, x0, 3.3, cw, 1.5, "50/100/150", "mm, ambang hujan BMKG", 32);
  stat(s, x0, 4.95, cw, 1.5, "62 dari 67", "percobaan berhasil, 13 responden", 32);
  s.addNotes(NOTES[12]);
}
// ---------- 13 Evaluasi
{
  const s = base({ title: "Keenam evaluasi minimum terpenuhi" });
  const E = [["Integritas dan fungsional", "1.183/1.185", "kasus uji otomatis lulus; 0 gagal, 2 dilewati"],
    ["Kueri", "< 2 ms", "median kelima kueri inti di PostgreSQL"],
    ["Keamanan", "165 + 390", "kasus API dan sel matriks GRANT lulus"],
    ["Pencadangan dan pemulihan", "Identik", "hasil restore; backfill yang dihentikan paksa tanpa duplikat"],
    ["Tinjauan kebutuhan", "3 / 3", "responden GMLS menyetujui, 2 dengan perbaikan"],
    ["Uji coba pengguna (pelengkap)", "62 / 67", "percobaan berhasil; kemudahan 4,36 / 5"]];
  const cw = (W - 2 * M - 2 * 0.3) / 3, ch = 2.45;
  E.forEach((e, i) => {
    const x = M + (i % 3) * (cw + 0.3), y = 1.65 + Math.floor(i / 3) * (ch + 0.25);
    card(s, x, y, cw, ch);
    para(s, [e[0]], x + 0.2, y + 0.15, cw - 0.4, 0.35, { fontSize: 14, color: GREY, bold: true });
    s.addText(e[1], { x: x + 0.2, y: y + 0.55, w: cw - 0.4, h: 0.85, fontFace: F, fontSize: 38, bold: true, color: BLACK, margin: 0, valign: "middle", isTextBox: true });
    para(s, [e[2]], x + 0.2, y + 1.5, cw - 0.4, 0.9, { fontSize: 16, color: GREY });
  });
  s.addNotes(NOTES[13]);
}
// ---------- 14 Simpulan
{
  const s = base({ title: "Rumusan terjawab, keterbatasan dinyatakan terbuka" });
  const S = [["RM1", "Satu deret waktu per kecamatan untuk tiga satelit"], ["RM2", "Checksum, lineage, dan catatan mutu"],
    ["RM3", "VIEW, REST API, dan aplikasi web diterima pengguna"], ["RM4", "Peran dan audit ditegakkan di basis data"]];
  para(s, ["Simpulan"], M, 1.6, 6, 0.35, { fontSize: 14, color: GREY, bold: true });
  S.forEach((t, i) => {
    const y = 2.0 + i * 1.18;
    card(s, M, y, 6.2, 1.02);
    s.addText(t[0], { x: M + 0.15, y, w: 0.9, h: 1.02, fontFace: F, fontSize: 20, bold: true, color: BLACK, margin: 0, valign: "middle", isTextBox: true });
    para(s, [t[1]], M + 1.1, y, 4.95, 1.02, { fontSize: 18, valign: "middle", space: 0 });
  });
  para(s, ["Keterbatasan"], 7.1, 1.6, 5, 0.35, { fontSize: 14, color: GREY, bold: true });
  s.addShape(pres.shapes.RECTANGLE, { x: 7.1, y: 2.0, w: W - M - 7.1, h: 4.56, fill: { color: WHITE }, line: { color: LINE, width: 0.75 } });
  para(s, ["Akurasi nilai belum divalidasi terhadap pengamatan pembanding", "Ketepatan peringatan belum dapat disimpulkan", "Aturan peringatan longsor belum aktif", "Pemberitahuan baru melalui surel"],
    7.3, 2.2, W - M - 7.5, 4.2, { fontSize: 18, bullet: true, space: 14 });
  s.addNotes(NOTES[14]);
}
// ---------- 15 Saran
{
  const s = base({ title: "Saran: lengkapi data kejadian, validasi nilai, perluas kanal" });
  const T = ["Catat dan verifikasi kejadian dari sumber pemerintah secara rutin", "Tetapkan ambang hujan pemicu longsor dari literatur atau instansi pemerintah",
    "Validasi nilai per kecamatan terhadap pos hujan BMKG dan catatan genangan", "Kembangkan pemberitahuan ke ponsel bila anggaran tersedia"];
  T.forEach((t, i) => {
    const y = 1.75 + i * 1.2;
    s.addText(String(i + 1), { x: M, y, w: 0.7, h: 1.0, fontFace: F, fontSize: 40, bold: true, color: BLACK, margin: 0, valign: "middle", isTextBox: true });
    para(s, [t], M + 0.9, y, 10.8, 1.0, { fontSize: 20, valign: "middle", space: 0 });
    if (i < T.length - 1) s.addShape(pres.shapes.LINE, { x: M, y: y + 1.1, w: W - 2 * M, h: 0, line: { color: LINE, width: 0.75 } });
  });
  s.addNotes(NOTES[15]);
}
// ---------- 16 Terima kasih
{
  const s = base({});
  s.addText("Terima kasih", { x: M, y: 2.6, w: 10, h: 1.2, fontFace: F, fontSize: 54, bold: true, color: BLACK, margin: 0, isTextBox: true });
  s.addShape(pres.shapes.LINE, { x: M, y: 3.95, w: 6, h: 0, line: { color: LINE, width: 0.75 } });
  para(s, ["Sesi tanya jawab"], M, 4.15, 8, 0.5, { fontSize: 20, color: GREY });
  s.addNotes(NOTES[16]);
}
// ---------- Pembatas cadangan
{
  const s = base({});
  s.addText("Slide cadangan", { x: M, y: 2.9, w: 10, h: 1.0, fontFace: F, fontSize: 40, bold: true, color: BLACK, margin: 0, isTextBox: true });
  para(s, ["Tidak dipresentasikan; dibuka bila ditanya"], M, 3.95, 10, 0.5, { fontSize: 18, color: GREY });
  s.addNotes("Pembatas. Slide berikut hanya dibuka untuk menjawab pertanyaan penguji.");
}
// ---------- C1 DBMS table
{
  const s = base({ backup: true, title: "Skor terbobot pemilihan DBMS dan uji kepekaan bobot" });
  const hdr = (t) => ({ text: t, options: { bold: true, fill: { color: CARD } } });
  const rows = [[hdr("Kriteria"), hdr("Bobot"), hdr("PostgreSQL"), hdr("MySQL"), hdr("Dasar")],
    ["Keamanan per peran dan audit", "25%", "5", "2", "F1–F3"], ["Kueri spasial", "20%", "5", "2", "Q3 16×, galat 3516"],
    ["Analitik dan skala", "15%", "5", "3", "Q4 14×, Q6 2,9×"], ["Penulisan data ETL", "10%", "5", "3", "Insert 4,4–6,2×"],
    ["Konkurensi baca", "10%", "5", "4", "Selisih 11–35%"], ["Integritas relasional dan rekursif", "10%", "5", "5", "Keduanya mendukung FK"],
    ["Biaya, ekosistem, keakraban", "10%", "4", "5", "MySQL dipakai SIGAP DESA"],
    [hdr("Total"), hdr("100%"), hdr("4,90"), hdr("3,05"), hdr("")]];
  s.addTable(rows, { x: M, y: 1.6, w: W - 2 * M, colW: [4.3, 1.2, 1.6, 1.4, 3.83], fontFace: F, fontSize: 16, color: BLACK, border: { type: "solid", color: LINE, pt: 0.75 }, rowH: 0.42, valign: "middle" });
  para(s, ["Uji kepekaan (Tabel 4.21): PostgreSQL tetap tertinggi pada keenam susunan bobot, termasuk tanpa bobot keamanan dan spasial (4,80 vs 4,00)"], M, 5.75, W - 2 * M, 0.9, { fontSize: 16, color: GREY });
  s.addNotes("Bobot diturunkan dari rumusan masalah; keamanan per peran 25% karena RM4 mensyaratkan kontrol akses di basis data. Risiko bobot menguntungkan PostgreSQL diperiksa dengan lima susunan bobot lain; PostgreSQL tetap tertinggi, dan MySQL baru unggul bila bobot biaya dan keakraban melebihi sekitar 65%. Sumber: Tabel 4.20 dan 4.21.");
}
// ---------- C2 normalisasi
{
  const s = base({ backup: true, title: "Normalisasi relasi observasi hingga 3NF" });
  const a = img(s, "g4_18.png", M, 1.6, W - 2 * M, 2.1);
  caption(s, "Gambar 4.18 Ketergantungan fungsional relasi Observasi 1NF", a.x, a.y + a.h + 0.05, a.w);
  const b = img(s, "g4_19.png", M, 4.15, W - 2 * M, 2.45);
  caption(s, "Gambar 4.19 Hasil dekomposisi Observasi hingga 3NF", b.x, b.y + b.h + 0.05, b.w);
  s.addNotes("Pada 1NF kunci adalah (tanggal, pcode, kode_band); atribut wilayah dan band bergantung parsial sehingga dipindah ke relasi Wilayah dan Band (2NF). Ketergantungan transitif kecamatan ke kabupaten dan sumber ke penyedia dihapus pada 3NF. Satu-satunya pengecualian adalah salinan historis nilai dan ambang di alert_events yang sengaja dipertahankan.");
}
// ---------- C3 use case
{
  const s = base({ backup: true, title: "Generalisasi aktor: pewarisan hak lima peran" });
  const r = img(s, "g4_05.png", M, 1.6, W - 2 * M, 5.0);
  caption(s, "Gambar 4.5 Generalisasi aktor", r.x, r.y + r.h + 0.05, r.w);
  s.addNotes("Relawan mewarisi Pengunjung; Analis dan Data Engineer mewarisi Relawan tetapi tidak saling mewarisi; Administrator mewarisi keduanya. Scheduler adalah aktor sistem yang terhubung sebagai role monitor_etl. Total ada 28 use case (Tabel 4.8).");
}
// ---------- C4 sequence
{
  const s = base({ backup: true, title: "Sequence diagram: membuka citra dengan SET LOCAL ROLE" });
  const r = img(s, "g4_11.jpg", M, 1.6, W - 2 * M, 5.0);
  caption(s, "Gambar 4.11 Sequence diagram membuka citra dengan SET LOCAL ROLE", r.x, r.y + r.h + 0.05, r.w);
  s.addNotes("Setiap request dijalankan dalam satu transaksi: BEGIN, SET LOCAL ROLE monitor_user, set_config app.user_id, lalu SELECT dari v_citra_scenes yang membatasi Relawan pada 365 hari. Setelah COMMIT role kembali otomatis ke monitor_app. Uji test_role_reset membuktikan peran tidak terbawa ke transaksi berikutnya, baik setelah COMMIT maupun ROLLBACK.");
}
// ---------- C5 state machine
{
  const s = base({ backup: true, title: "State machine status job dataset" });
  const r = img(s, "g4_09.png", M, 1.6, W - 2 * M, 4.9);
  caption(s, "Gambar 4.9 State machine diagram status job dataset", r.x, r.y + r.h + 0.08, r.w);
  s.addNotes("Job dibuat QUEUED, lalu berjalan melalui PREPARING, DOWNLOADING, PROCESSING, CLEANUP hingga COMPLETED; dapat PAUSED, FAILED, atau CANCELLED. Job HYDROMET_DAILY masuk WAITING_UPSTREAM bila granule GPM belum terbit, paling lama tiga hari. Nilai status ditegakkan CHECK chk_dataset_job_status, dan advisory lock mencegah job berjalan ganda (SKIPPED_LOCKED).");
}
// ---------- C6 pipeline
{
  const s = base({ backup: true, title: "Pipeline per satelit sampai nilai per kecamatan" });
  const r = img(s, "g4_26.png", M, 1.6, W - 2 * M, 4.9);
  caption(s, "Gambar 4.26 Pipeline per satelit", r.x, r.y + r.h + 0.08, r.w);
  s.addNotes("Sentinel-1 GRD IW dikalibrasi, diproyeksikan, dipotong ke AOI, lalu difilter Lee 7x7; MODIS diolah menjadi peta banjir, NDVI, dan NDWI; GPM IMERG diambil dengan prioritas Final, Late, Early dan diakumulasi 24 jam sampai 30 hari. Agregasi zonal memakai bobot luas irisan sel dan poligon; bila porsi teramati kurang dari 10%, nilai disimpan kosong.");
}
// ---------- C7 strategi pengujian
{
  const s = base({ backup: true, title: "Strategi pengujian: alat uji dan evaluasi yang dibuktikan" });
  const r = img(s, "g4_34.png", M, 1.6, W - 2 * M, 5.0);
  caption(s, "Gambar 4.34 Strategi pengujian", r.x, r.y + r.h + 0.05, r.w);
  s.addNotes("Wawancara dan kuesioner membuktikan tinjauan kebutuhan. 1.185 tes pytest membuktikan integritas, fungsional, dan keamanan; grant_matrix.sql menambah bukti keamanan. Benchmark Q1–Q6 membuktikan kueri, dan backup/restore serta kill and resume membuktikan pemulihan. Uji antarmuka di peramban dan point-in-time recovery tidak termasuk.");
}
// ---------- C8 batasan
{
  const s = base({ backup: true, title: "Batasan masalah lengkap" });
  const L = ["Sepuluh kecamatan GMLS; batas COD-AB; desa hanya keterangan kejadian", "Data hanya dari layanan resmi: CDSE, NASA LANCE/LAADS, GES DISC",
    "Nilai per kecamatan disimpan tanpa batas waktu; raster satu tahun bergulir", "Hidrometeorologi saja; gempa, tsunami, gelombang tinggi, rob tidak dicakup"];
  const L2 = ["Pemantauan harian dan arsip, bukan deteksi waktu nyata atau peringatan resmi", "Kejadian dicatat Analis; data penduduk tetap di SIGAP DESA",
    "Prototipe web dan REST API; pemberitahuan hanya surel", "Evaluasi: enam kriteria minimum; uji coba pengguna sebagai pelengkap"];
  para(s, L, M, 1.7, 5.95, 5.0, { fontSize: 18, bullet: true, space: 14 });
  para(s, L2, 6.85, 1.7, 5.98, 5.0, { fontSize: 18, bullet: true, space: 14 });
  s.addNotes("Delapan batasan di subbab 1.3. Notifikasi SMS atau WhatsApp tidak dicakup karena layanan pesan ponsel berbayar dan di luar anggaran penelitian. Himawari diusulkan GMLS dan dicatat sebagai saran sumber data tambahan.");
}

pres.writeFile({ fileName: path.join(__dirname, "..", "Slide_Sidang_Skripsi_00000110782_v2.pptx") }).then((f) => console.log("written", f));

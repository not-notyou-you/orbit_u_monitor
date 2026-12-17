# INTERFACE.md — Orbit-U: The Monitor

Susunan halaman, hak akses per peran, endpoint API, dan kode galat. Berlaku
sejak **M56** (README §7): susunan halaman mengikuti rancangan pemilik proyek
(`DOCS/sistem/desain/rancangan kasar.txt`, 7 Okt 2026). Dokumen ini mencatat kode yang
berjalan; bila berbeda, kode yang benar dan dokumen ini yang diperbaiki.

---

## 1. Peran

Hierarki (sama di API `api/deps.py` dan di PostgreSQL `monitor_security.sql`):

```
ADMIN ⊃ ANALYST       ⊃ USER ⊃ PUBLIC
ADMIN ⊃ DATA_ENGINEER ⊃ USER
```

| Peran | Label UI | Cara mendapat akun |
|---|---|---|
| `PUBLIC` | Pengunjung | Tanpa akun |
| `USER` | Relawan | **Registrasi mandiri** di `/daftar` (`POST /api/auth/register`) |
| `ANALYST` | Analis | Dibuat Administrator (`POST /api/admin/users`) |
| `DATA_ENGINEER` | Data Engineer | Dibuat Administrator |
| `ADMIN` | Administrator | Dibuat Administrator / `scripts/create_admin.py` |

Peran akun registrasi dikunci di fungsi DB `auth_register_user` (selalu `USER`);
endpoint tidak menerima pilihan peran.

---

## 2. Susunan Halaman

Aplikasi (`/` dan `/app`, satu berkas `web/app.html`) **terbuka untuk pengunjung**.
Menu disusun `web/js/app.js` dari kunci izin `GET /api/auth/session`; halaman
yang tidak diizinkan tidak tampil. Pengunjung yang membuka alamat halaman
ber-akun diantar ke `/masuk?next=…`.

| # | Halaman | Hash | Tab (berkas `pages/*.html` + `js/*.js`) |
|---|---|---|---|
| 0 | Masuk | `/masuk` | `login` — nama pengguna + kata sandi, panel manfaat akun Relawan ("Ingin daftar sebagai relawan?") |
| -0 | Registrasi | `/daftar` | `register` — nama pengguna, kata sandi, konfirmasi, email **opsional** (M64; dicek dan dikirimi email konfirmasi bila diisi) |
| 1 | Beranda (Pantau Lokasi, M63, M66) | `#beranda` | `home` — landing singkat tanpa tombol → Lokasi saya (USER+, izin lokasi, di dalam AOI) → Informasi lokasi (daftar kecamatan → KPI Pantau lokasi: status, update terakhir, luas daerah → peta berwarna status) → pilihan tema tampilan (Kertas Mint bawaan, Orbital 95, Mika Pasir, Piksel Marun — M57, M65) → Detail lokasi (satu satelit: pilihan satelit + channel, citra dipotong ke kecamatan dengan panah ‹ ›, angka terbaru + tren 30 hari satelit itu) |
| 1b | Tentang (M63, M66; dulu Sistem › Tentang dan isi Beranda lama) | `#tentang` | `about` — logo (⅓) + "Apa ini" (⅔), "Yang perlu diketahui" (lima kartu berjajar), info aplikasi (tautan `/docs` hanya untuk yang masuk), sumber data, tabel akses per peran (ADMIN) |
| 2 | 3D AOI (M69) | `#aoi-3d` | `terrain3d` — citra di atas relief DEM; panel kiri dua kelompok (citra yang ditempel, relief & kamera), peta direntang setinggi panel sehingga kedua kolom rata bawah; di ponsel peta tampil lebih dulu |
| 3 | Citra Satelit | `#citra/…` | `ringkasan` (`citra`; tiga kartu satelit berjajar, pilihan Live Area hanya ADMIN), `sentinel-1` / `modis` / `gpm` (`citra-sat`, satelit dari `tab.source`; ⅔ penjelasan · ⅓ tanggal (dropdown, lima baris terlihat), CH-01 gambar, CH-02 kondisi & band selebar jendela, CH-03 per kecamatan; angka per band di modal gambar: ⅔ gambar + penjelasan · ⅓ tabel tanggal × band, Sebelumnya/Berikutnya menelusuri band lalu tanggal), `laporan` (`citra-report`) |
| 4 | Forecast (dulu Diagram, M61, M67) | `#forecast/…` | `terbaru` + `analisa-daerah` (`diagram`, mode dari `tab.mode`; setiap grafik garis + forecast 15 hari dengan sakelar di bawahnya). Keadaan terbaru (M70): chip band di atas grafik; tabel forecast (kiri) dan rincian band (kanan) berdampingan, hanya band terpilih, model & penjelasan terlipat per baris. Analisa daerah (M70): kartu 2×2 Kecamatan · Band / Tanggal · Unduh di atas grafik (kecamatan lebih dari 8 lewat dialog "Semua kecamatan"); memuat bagian terlipat "Evaluasi alert & kejadian" (`analytics.js` sebagai pembantu: heatmap hujan, kejadian × hujan + forecast, POD/FAR, riwayat alert — dulu tab `evaluasi`) |
| 5 | Kejadian (M68) | `#kejadian` | satu halaman `disasters` untuk semua peran: saringan satu baris, lencana ringkasan (jumlah, terverifikasi, per jenis; juga saring cepat), peta dan daftar berdampingan yang saling menyorot; catat/ubah/hapus dan Excel hanya untuk `disasters.manage`. `#kejadian/lihat` dan `#kejadian/kelola` dialihkan. M73: lencana "Alert hujan aktif · n kecamatan" (`alerts.view`) membuka daftar alert per kecamatan dengan "Tandai dibaca…" per baris dan "Tandai semua" (`alerts.acknowledge`) |
| 6 | Data (M67, M74) | `#data/…` | `ringkasan` (`data-home` + `process.js`: satu baris status [berjalan / perlu tindakan], tabel dataset utama per satelit dengan Kelola →, kotak "sedang berjalan" hanya bila ada yang bergerak), `satelit` (`data-source`; Sentinel-1 / MODIS / GPM dipilih di dalam tab, segmen ketiga `#data/satelit/gpm`; backfill satu baris; tab Riwayat per tanggal · Data tersimpan; aksi item lewat klik baris), `dataset` (`catalog`; pemilih + aksi satu baris; `#data/dataset/baru` = wizard `create-dataset`; rincian 4 tab, Ringkasan dua kolom), `eda` (`eda`; pilihan data satu baris) |
| 7 | Laporan (M68) | `#laporan/…` | `kesehatan-data` + `keadaan-aoi` (`reports`, jenis dari `tab.kind`): kartu laporan mingguan dan bulanan terakhir, saringan satu baris (langsung berlaku), rentang bebas dan buat ulang periode lewat dialog, buat ulang per baris (ADMIN) |
| 8 | Sistem (M67) | `#sistem/…` | `log` (`logs`), `akun` (`account`), `pengguna` (`admin`, kelompok `akses`: akun + semua token terlipat), `pengaturan` (`admin`, kelompok `pengaturan`, M74: Live Area & penjadwal [temuan + jadwal + jalankan siklus Live] · Penyimpanan [per tier; produk per sumber | verifikasi + jumlah baris] · Wilayah & aturan [ROI gabungan terlipat; aturan alert / ambang QA / jenis bencana sebagai tab; satu Excel] · Aplikasi). Akun saya: kisi dua kolom + token selebar halaman |

Isi per halaman:

* **Peringatan email (M64)**. Email dan kecamatan sama-sama opsional. Tanpa salah satunya, pengguna
  tidak menerima peringatan, dan tidak ada yang rusak.
  * **Akun saya › Email & peringatan:** email disimpan hanya bila lolos pengecekan
    (`etl/mailer.py` `verify_and_confirm`):
    1. format valid;
    2. belum dipakai akun lain;
    3. domain punya server mail (MX, atau rekaman A);
    4. email konfirmasi berhasil dikirim.

    Gagal di salah satu langkah → email **tidak** disimpan dan alasannya tampil. Pengecekan yang sama
    berlaku di registrasi dan di form akun Admin.
    * Batas: kotak surat yang tidak ada di domain yang valid tidak bisa diketahui seketika; pantulannya
      masuk ke inbox pengirim.
    * Kecamatan: tidak ada, satu (mis. tempat tinggal), beberapa, atau "semua kecamatan" (termasuk yang
      nanti ditambahkan ke AOI). Di Beranda, pengguna yang masuk juga punya tombol "Terima peringatan
      email untuk kecamatan ini".
  * **Kapan dikirim** (`etl/notify.py`): setelah Job Hidromet harian dan siklus Live (scheduler), atau
    tombol Admin "Kirim peringatan sekarang".
    * Butir "tidak normal" dihitung dengan aturan yang sama dengan Beranda.
    * Butir dikirim bila tanggal datanya ≤ `notify.max_age_days` (7) hari dan belum pernah dikirim ke
      pengguna itu (`notify_sent`). Data yang sama tidak dikirim dua kali; data baru dengan kondisi yang
      sama tetap dikirim. Backfill tanggal lampau tidak memicu email.
    * Satu email per pengguna per putaran, semua kecamatannya digabung. Maks. `MAIL_MAX_PER_RUN` per putaran.
  * **Isi email** (satu email untuk awam dan analis, `etl/notify_email.py`): per kecamatan berlapis tiga.
    1. **Ringkasnya:** bahasa sehari-hari + saran + "bukan peringatan dini resmi".
    2. **Bukti:** citra scene Live terbaru dipotong ke kecamatan (inline, maks. 3) + tabel nilai · ambang ·
       sebelumnya · rentang biasa · tanggal data.
    3. **Detail teknis:** kalimat aturan, produk sumber dan run IMERG, bagian kecamatan yang teramati,
       metode, keterbatasan.

    Selalu HTML + teks polos. Kaki email menyebut alasan pengguna menerimanya dan tautan ke Akun saya
    (`APP_BASE_URL`).
* **1 Beranda (Pantau Lokasi, M63)**. "Wilayah terdaftar" = kecamatan
  `administrative_regions.in_aoi`.
  * Urutan bagian menurut keadaan:
    * **Lokasi saya** tampil hanya bila pengguna sudah masuk, izin lokasi
      diberikan, dan titik perangkat jatuh di dalam poligon kecamatan AOI. KPI
      dan Detail lokasi lalu menampilkan kecamatan itu.
    * Pengunjung, perangkat di luar wilayah, izin ditolak, peramban tanpa lokasi,
      atau koneksi tidak aman: KPI dan Detail lokasi menampilkan kecamatan yang
      dipilih (pilihan terakhir diingat di `localStorage` `orbit-u.lokasi`).
    * Urutan halaman selalu: Informasi lokasi → Tema tampilan → Detail lokasi.
  * **Pantau lokasi** (M66) bukan bagian sendiri: tiga KPI di dalam Informasi
    lokasi, di bawah daftar kecamatan dan di atas peta:
    * **Status** Normal/Waspada/Tinggi/Tidak tersedia + alasannya
      (`etl/lokasi_interpret.py`, ambang dari `etl/live_interpret.py`);
    * **Update terakhir**: tanggal + jam:menit WIB angka kecamatan terakhir
      dihitung (`updated_at` = max `region_observations.computed_at`);
    * **Luas daerah** (km²), sumber data BPS (COD-AB).
  * **Detail lokasi** (M66) menampilkan satu satelit sekaligus:
    * kiri: pilihan satelit (lencana Waspada/Tinggi bila ada butir tidak
      normal dari satelit itu) dan channel-nya;
    * kanan: citra channel terpilih dari scene Live terbaru dipotong ke
      kecamatan (`etl/region_crop.py`), panah ‹ › berganti satelit, legenda,
      dan kalimat kondisi channel itu;
    * di bawahnya: angka terbaru tiap band satelit itu + pengamatan sebelumnya
      + rentang biasa, lalu grafik 30 hari dengan pita rentang biasa.
  * Izin dan kompatibilitas perangkat (`web/js/geo.js`):
    * Koordinat tidak dikirim ke server; titik dicocokkan di browser dengan
      `GET /api/regions`.
    * Izin tidak pernah diminta saat halaman dibuka. Lokasi dibaca otomatis hanya
      bila izin sudah `granted` (Permissions API). Selain itu lewat tombol
      "Gunakan lokasi saya". Bila Permissions API tidak ada (Safari < 16,
      WebView), keadaannya dianggap `prompt`.
    * Geolocation hanya ada di konteks aman (HTTPS; `localhost` saat
      pengembangan). Lewat `http://IP-LAN` halaman langsung ke Informasi lokasi.
    * `enableHighAccuracy: false`, batas waktu 12 detik, cache 5 menit.
      Akurasi > 2 km (desktop Windows/macOS tanpa GPS, dari Wi-Fi/IP) disebut
      "perkiraan".
    * Galat 1/2/3 (ditolak / lokasi perangkat mati / waktu habis) masing-masing
      punya pesan.
    * Setelah izin ditolak, tampil petunjuk mengaktifkan izin sesuai platform:
      iOS/iPadOS, Android, Windows, macOS, dan browser dalam aplikasi
      (WhatsApp/Instagram/Facebook).
    * Izin yang dicabut selagi halaman terbuka ikut terbaca (event `change`).
    * Bila batas kecamatan (`GET /api/regions`) gagal dimuat, halaman tidak menyebut "di luar wilayah".
      Ia mengatakan lokasi belum bisa dicocokkan, lalu menawarkan "Coba lagi" dan pilihan manual.
* **3.2–3.4 per satelit** (M66): penjelasan satelit (lintasan, resolusi, informasi
  yang bisa diambil, keterbatasan), daftar tanggal dalam batas peran, gambar
  PNG (CH-01), kalimat kondisi + penjelasan + ambang tiap band (CH-02), angka
  per kecamatan (CH-03), dan **perbandingan 2 tanggal** ("Bandingkan": gambar
  berdampingan; kolom selisih dihapus M66). Tabel angka per band × metrik
  hanya ada di modal gambar (lightbox). Tab GPM untuk USER+ memuat
  "Hujan per kecamatan" untuk **tanggal yang dipilih** (M73): peta koroplet
  kategori BMKG dan tabel yang bisa diurutkan (24 jam, 72 jam, 7 hari, 30 hari,
  kategori), saling menyorot; Excel terlipat. Alert aktif tinggal satu baris
  pemberitahuan yang menaut ke Kejadian (daftar dan "tandai dibaca" ada di sana).
  Fragmen `statistics` dihapus.
* **3.5 Laporan PDF**: centang Ringkasan / Sentinel-1 / MODIS / GPM (satu,
  beberapa, atau semua), tanggal scene, pembanding opsional → satu PDF.
* **4.1 Keadaan terbaru**: semua band dalam satu grafik, satu warna per band,
  **satu titik per tanggal**. Titik per band = angka harian Job Hidromet (rerata
  kecamatan AOI); hari tanpa angka harian memakai rerata metrik scene Live
  (titik berbingkai, garis putus-putus); Sentinel-1 (VV, VH, WATER_PCT) juga
  rerata kecamatan, tetapi hanya pada tanggal lintasan (M58). Tiap garis
  diskalakan ke **rentang biasa** band itu (persentil 2–98 setahun, diperluas
  bila data keluar darinya), bukan ke min–maks jendela. Jendela bawaan 30 hari
  terakhir; bila tidak ada satu pun angka harian di dalamnya (backfill/Job
  Hidromet tertinggal) halaman otomatis menampilkan 30 hari s.d. angka harian
  terakhir dan mengatakannya. Diperiksa ulang tiap 5 menit (`updated_at`).
* **4.2 Analisa daerah**: pilih kecamatan + warna, rentang tanggal, band →
  satu grafik per band, termasuk band Sentinel-1 (M58). PDF memuat **semua**
  band per kecamatan.
* **6 Data › Satelit** (satu tab untuk Sentinel-1 / MODIS / GPM, M67/M74):
  daftar scene/granule (termasuk nonaktif); klik baris membuka dialog
  rincian dengan nonaktifkan (alasan wajib) / pulihkan / proses ulang;
  backfill satu baris dengan progres dan log yang terlihat langsung; tab
  Riwayat per tanggal dan Data tersimpan.
* **6 Data › Dataset**: daftar dataset tersimpan + unduh ZIP; `#data/dataset/baru`
  membuka wizard dataset (satelit, tanggal, tanpa fusion atau fusion
  `FULL_COVERAGE` / co-occurrence / hybrid).
* **6.6 EDA**: per satelit dan rentang tanggal — statistik deskriptif,
  kekosongan terhadap sel yang diharapkan, histogram, pencilan (1,5 × IQR),
  korelasi Pearson berpasangan, kelengkapan per hari, metadata.
* **7 Laporan**: daftar mingguan/bulanan otomatis + "buat sendiri" untuk
  rentang bebas (≤ 366 hari, PDF langsung diunduh).
* **8.2 Log**: bagian mengikuti peran (lihat §3).

Alamat lama tetap hidup lewat `ALIASES` (awalan terpanjang): `#kondisi/citra`
→ `#citra/sentinel-1`, `#kondisi/kecamatan` → `#citra/gpm`, `#kondisi/relief`
→ `#aoi-3d`, `#diagram/…` → `#forecast/…` (M61), `#sistem/tentang` → `#tentang` (M63), `#forecast/evaluasi` dan `#riwayat/grafik` → `#forecast/analisa-daerah` (M67), `#kejadian/lihat` dan `#kejadian/kelola` → `#kejadian` (M68), `#data/sentinel-1` → `#data/satelit/sentinel-1` (M67), `#riwayat/laporan` →
`#laporan`, `#pengaturan/…` → `#sistem/pengaturan`, `#pengaturan/akses` →
`#sistem/pengguna`, `#akun` → `#sistem/akun`, dst. Halaman publik lama
dialihkan 301: `/kondisi` → `/app#citra`, `/relief` → `/app#aoi-3d`.

---

## 3. Matriks Akses

### 3.1 Halaman

`●` penuh · `◐` terbatas · `—` tidak tampil

| Halaman / fitur | PUBLIC | USER | ANALYST | DATA_ENG | ADMIN |
|---|:-:|:-:|:-:|:-:|:-:|
| 0 Masuk, -0 Registrasi | ● | — | — | — | — |
| 1 Beranda: Informasi lokasi + panel pantau (angka per kecamatan) | ◐ 30 hari | ◐ 365 hari | ● | ● | ● |
| 1 Beranda: Lokasi saya (geolokasi) | — | ● | ● | ● | ● |
| 1b Tentang | ● | ● | ● | ● | ● |
| 2 3D AOI | — | ● | ● | ● | ● |
| 3 Citra Satelit (termasuk PDF) | ◐ 30 hari | ◐ 365 hari | ● | ● | ● |
| 4 Forecast | — | — | ● | — | ● |
| 5 Kejadian: lihat (satu halaman sejak M68) | ◐ 365 hari | ● | ● | ● | ● |
| 5 Kejadian: catat / ubah / hapus, Excel, tandai alert dibaca | — | — | ● | — | ● |
| 6 Data | — | — | — | ● | ● |
| 7.1 Laporan Kesehatan data | — | — | — | ● | ● |
| 7.2 Laporan Keadaan AOI | — | — | ● | — | ● |
| 8.2 Log | — | — | ◐ halaman Kejadian | ◐ halaman Data | ● + masuk/registrasi, unduhan, audit |
| 8.3 Akun saya / Manajemen akun | — | ◐ milik sendiri | ◐ milik sendiri | ◐ milik sendiri | ● semua akun |
| Peringatan email (M64): email + kecamatan langganan | — | ◐ milik sendiri | ◐ milik sendiri | ◐ milik sendiri | ● + status, email uji, kirim sekarang |
| 8.4 Pengaturan aplikasi | — | — | — | — | ● |

Batas waktu dihitung dari **hari ini**; scene Sentinel-1 terbaru tiap area
selalu terlihat walau lebih tua dari 30 hari. Scene yang berkasnya sudah
dihapus retensi (lebih tua dari 1 tahun, M58) tetap muncul di daftar tanggal
dengan angkanya, tanpa gambar.

### 3.2 Tiga lapis penegakan

1. UI menyembunyikan menu (kunci izin `GET /api/auth/session`).
2. `require_role(...)` di setiap route → 401 / 403 `ROLE_FORBIDDEN`.
3. Setiap request berjalan dalam satu transaksi `SET LOCAL ROLE monitor_<peran>`;
   GRANT, RLS, dan VIEW PostgreSQL menolak kueri yang lolos lapis 2 karena bug.

Batas waktu per peran ada di lapis 3:

| VIEW | Isi | Batas |
|---|---|---|
| `v_citra_scenes`, `v_citra_metrics` | scene Live + metrik per band | `pg_has_role(current_user, …)`: PUBLIC 30 hari, USER 365 hari, ANALYST/DATA_ENGINEER/ADMIN semua; scene terbaru selalu |
| `v_public_kejadian` | kejadian tanpa `source_reference`/`recorded_by`/`verified_by` | 365 hari, hanya untuk PUBLIC; USER+ membaca `disaster_events` |
| `v_log_data` | aktivitas unduhan/backfill/ubah scene + audit tabel katalog & scene | GRANT DATA_ENGINEER |
| `v_log_kejadian` | audit `disaster_events`/`disaster_types` + ekspor Excel kejadian | GRANT ANALYST |

Matriks GRANT lengkap diuji `tests/security/grant_matrix.sql`.

### 3.3 Kunci izin UI (`api/routes/auth.py` `PERMISSIONS`)

| Peran minimum | Kunci |
|---|---|
| PUBLIC | `home.view`, `citra.view`, `disasters.view`, `about.view`, `live.latest` |
| USER | `aoi3d.view`, `live.recent`, `hydromet.today`, `alerts.view`, `account.manage` |
| ANALYST | `alerts.acknowledge`, `analytics.view`, `diagram.view`, `disasters.manage`, `reports.hydromet`, `logs.disasters` |
| DATA_ENGINEER | `datasets.manage`, `eda.view`, `reports.datahealth`, `logs.data` |
| ADMIN | `admin.system`, `admin.accounts`, `logs.all` |

---

## 4. Endpoint API

Semua di bawah `/api`. Peran minimum tiap operasi juga tercantum di OpenAPI
(`x-min-role`, `/docs`) dan diuji per endpoint × peran di
`tests/test_rbac_api.py`. Bagian ini mendaftar endpoint yang ditambah atau
diubah M56; endpoint lain tidak berubah.

Kompresi (M81, `api/compression.py`): respons teks, JSON, JS, CSS, dan SVG berukuran ≥ 1 KB dikirim gzip
level 6 bila peramban mengirim `Accept-Encoding: gzip`. PNG, TIFF, unduhan biner, dan respons 206 (Range)
tidak dikompres. Log akses (`METHOD path -> status (ms)`, logger `api.main`) dan pencatatan
`user_activity_logs` dikerjakan `ActivityLogMiddleware` (`api/activity.py`).

### 4.1 Autentikasi

| Metode | Path | Peran | Keterangan |
|---|---|---|---|
| GET | `/auth/session` | PUBLIC | `{authenticated, role_code, permissions, user}`; tidak pernah 401 |
| POST | `/auth/register` | PUBLIC | `{username, password, password_confirm, email?}` → 201 + cookie sesi. Email opsional (M64): bila diisi, dicek + email konfirmasi dikirim **setelah** username terbukti belum dipakai. 5 per IP per jam. Dicatat `REGISTER` |
| GET | `/auth/notify` | USER | `{email, email_verified_at, all_regions, region_ids, mail_configured}` (M64) |
| PUT | `/auth/email` | USER | `{email}` → disimpan hanya bila lolos pengecekan; `null` = hapus. 5 percobaan per pengguna per jam. Dicatat `EMAIL_SET` / `EMAIL_REJECTED` / `EMAIL_REMOVED` |
| PUT | `/auth/notify` | USER | `{all_regions, region_ids}` → kecamatan langganan (yang bukan kecamatan AOI diabaikan) |
| GET | `/auth/me` | USER | tidak berubah |

### 4.2 Citra Satelit (`api/routes/citra.py`)

| Metode | Path | Peran | Keterangan |
|---|---|---|---|
| GET | `/citra/summary?area_id=` | PUBLIC | rekap per satelit, batas peran (`window`) |
| GET | `/citra/sources/{s1\|modis\|gpm}` | PUBLIC | penjelasan satelit + band (warna, ambang) |
| GET | `/citra/areas/{id}/scenes?source=` | PUBLIC | tanggal dalam batas peran |
| GET | `/citra/areas/{id}/scenes/{tanggal}?source=` | PUBLIC | gambar, kalimat, metrik (`metric_label`, `metric_unit`) |
| GET | `/citra/areas/{id}/preview/{tanggal}/{key}.png` | PUBLIC | PNG; path dicari koneksi ETL setelah VIEW membuktikan scene terlihat |
| GET | `/citra/report.pdf?area_id&pages&date&compare` | PUBLIC, unduhan | PDF halaman pilihan; dicatat `DOWNLOAD_REPORT` |

### 4.3 Forecast, dulu Diagram (`api/routes/diagram.py`, ANALYST)

| Metode | Path | Keterangan |
|---|---|---|
| GET | `/diagram/bands` | band + penjelasan + warna + ambang, `last_obs_date` |
| GET | `/diagram/latest?days=30&end=` | satu titik per hari per band (`y` null bila kosong, `source` daily/scene), `range` rentang biasa 365 hari, `n_daily`, `last_obs_date`, `updated_at` |
| GET | `/diagram/regions?region_ids&bands&date_from&date_to` | ≤ 12 kecamatan, band per kecamatan saja, satu titik per hari |
| GET | `/diagram/report.pdf?region_ids&date_from&date_to&colors` | unduhan; semua band per kecamatan |
| GET | `/diagram/forecast?band&region_id&region_ids&end&horizon=15` | forecast satu band dari seluruh riwayatnya s.d. `end`: rerata AOI (tanpa `region_id`/`region_ids`, sumber sama dengan `/latest`), satu kecamatan, atau rerata harian ≤ 12 kecamatan (`region_ids`). `points[{x, mean, lo, hi}]` (pita 80%), `model`, `model_label`, `confidence` (rendah/sedang/tinggi), `backtest` (MAE per model, skill vs naive), `notes`. `stored` = true bila dari `band_forecasts` (+ `computed_at`), false bila dihitung di tempat (disimpan di memori sampai cap data band berubah) |

Forecast (`etl/band_forecast.py`, M61): lima model bersaing per deret (naive, SES, Holt teredam,
klimatologi, klimatologi + anomali AR(1)), dipilih lewat backtest setahun. Sejak M62 forecast rerata AOI
dan per kecamatan dihitung saat data baru masuk (`etl/forecast_store.py`) dan disimpan di
`band_forecasts`; endpoint membacanya bila masih berlaku dan hanya menghitung di tempat untuk rentang di
masa lalu atau rerata beberapa kecamatan. Rumus lengkap, jadwal, dan ukuran waktu: PIPELINE.md §14. UI meminta satu deret per request (3 paralel, antrean
`UI.forecastQueue` dipakai bersama tab Forecast dan bagian Evaluasi alert & kejadian) dan menampilkan palang
progres + perkiraan sisa waktu; grafik data tampil lebih dulu.

Ambang dan teks band: `etl/band_catalog.py`, angka ambangnya dari
`etl.live_interpret.THRESHOLDS` (yang juga dipakai kalimat kondisi dan alert).

### 4.4 Kejadian (`api/routes/disasters.py`)

| Metode | Path | Peran | Keterangan |
|---|---|---|---|
| GET | `/disasters` | PUBLIC | pengunjung: `v_public_kejadian`, `window_days = 365`; USER+: semua, `window_days = null` |
| GET | `/disasters/{id}` | PUBLIC | `rain` (H-0..H-2) hanya untuk ANALYST+, selain itu `null` |
| POST, PUT, DELETE | `/disasters…` | ANALYST | tidak berubah (hapus = soft delete) |
| GET | `/disaster-types` | PUBLIC | sebelumnya USER |
| GET | `/regions` | PUBLIC | poligon kecamatan AOI untuk peta Beranda dan pencocok Lokasi saya (M63); `?all=true` dipakai Sistem › Pengaturan › Wilayah; sebelumnya USER |

### 4.5 Data (`api/routes/data.py`, DATA_ENGINEER)

| Metode | Path | Keterangan |
|---|---|---|
| GET | `/data/summary` | jumlah per satelit, rentang, hari angka per kecamatan, backfill terakhir |
| GET | `/data/activity` | pekerjaan dataset utama yang sedang jalan (M58): Job Hidromet (backfill/harian) dan siklus Live Sentinel-1 per area, dibaca dari basis data sehingga terlihat dari proses mana pun; dipakai banner Data › Ringkasan, Proses berjalan, dan Sistem › Pengaturan |
| GET | `/data/{s1\|modis\|gpm}/items` | daftar scene/granule termasuk nonaktif |
| PATCH | `/data/{src}/items/{id}` | `{is_valid, reason}`; alasan wajib saat menonaktifkan; dicatat `SCENE_UPDATE` |
| POST | `/data/{src}/items/{id}/reprocess` | proses ulang (sama dengan `/admin/scenes/…/reprocess`) |
| POST | `/data/{src}/backfill` | `{date_from, date_to}` ≤ 366 hari (lebih dari itu atau terbalik: 422 `VALIDATION_ERROR` dari validator body). S1 → siklus Live dibatasi rentang, mengisi dataset utama (M58); rentang yang seluruhnya > 1 tahun ditolak 400 `OUTSIDE_RASTER_WINDOW`; GPM → Job Hidromet tanpa MODIS; MODIS → tanggal tanpa angka MODIS (`hydromet_job.modis_missing_dates`). Satu backfill hidromet sekaligus (409 `BACKFILL_RUNNING`) |
| GET | `/data/{src}/backfill` | proses terakhir + riwayat per tanggal (`dataset_jobs`; S1: `live_scenes` + jumlah angka per kecamatan) |
| GET | `/data/backfill/runs/{id}?since=` | progres + baris log baru (dipoll UI tiap 2 detik) |
| GET | `/data/eda?source&date_from&date_to` | EDA (`etl/eda.py`) |

Log backfill (ketiga satelit) disimpan di memori (500 baris terakhir per jalan) dan
di `logs/backfill/backfill_<id>.log`; hasil per tanggal tetap di `dataset_jobs`.

### 4.6 Laporan & log

| Metode | Path | Peran | Keterangan |
|---|---|---|---|
| GET | `/reports/custom.pdf?kind&date_from&date_to` | USER + audiens | HYDROMET → ANALYST, DATAHEALTH → DATA_ENGINEER; ≤ 366 hari; dibangun koneksi ETL setelah cek audiens; tidak disimpan di `generated_reports` |
| GET | `/logs/data` | DATA_ENGINEER | `v_log_data` |
| GET | `/logs/kejadian` | ANALYST | `v_log_kejadian` |
| GET | `/admin/logs/login` | ADMIN | kini termasuk `REGISTER` |

### 4.7 Pantau Lokasi (`api/routes/lokasi.py`, M63)

| Metode | Path | Peran | Keterangan |
|---|---|---|---|
| GET | `/public/lokasi` | PUBLIC | kecamatan AOI + status singkat, jumlah indikator tidak normal, alert 7 hari tertinggi, tanggal data per satelit |
| GET | `/public/lokasi/{region_id}` | PUBLIC | status + `abnormal` + semua kalimat, `stats` per band (nilai, sebelumnya, rentang biasa, ambang), `alerts`, `imagery` (scene Live terbaru; `cropped` = ada georeferensi), `updated_at` (waktu angka kecamatan terakhir dihitung, M66) |
| GET | `/public/lokasi/{region_id}/trend?days=30` | PUBLIC | deret harian 3 kelompok × 3 band (7–90 hari), batas waktu dari VIEW |
| GET | `/public/lokasi/{region_id}/preview/{key}.png` | PUBLIC | PNG scene terbaru dipotong ke kecamatan (di luar poligon transparan); 404 `GRID_MISSING` untuk scene tanpa georeferensi |

Angka dibaca lewat `v_public_lokasi_obs`, `v_public_lokasi_range`, dan
`v_public_lokasi_alert` di bawah role pemanggil. Koneksi ETL hanya mencari
Live Area yang menutupi kecamatan (bbox), path PNG, ambang BMKG, dan
stempel waktu `updated_at`; selain stempel waktu itu, tidak satu pun dikirim
ke klien.

### 4.8 Peringatan email (`api/routes/admin_monitor.py`, ADMIN, M64)

| Metode | Path | Peran | Keterangan |
|---|---|---|---|
| GET | `/admin/notify/status` | ADMIN | konfigurasi (tanpa sandi), jumlah pelanggan, terkirim/gagal 7 hari |
| POST | `/admin/notify/test` | ADMIN | `{to?}` → email uji ke email admin sendiri (atau `to`) |
| POST | `/admin/notify/run` | ADMIN | 202; satu putaran peringatan di latar (kunci advisory `notify`) |

Admin juga bisa mengisi email saat membuat atau mengubah akun (`POST/PATCH /admin/users`, field `email`),
dengan pengecekan yang sama. Daftar akun menampilkan `email_verified_at` dan `notify_regions`
(-1 = semua kecamatan). Log: `user_activity_logs` aksi `EMAIL_ALERT_SENT` / `EMAIL_ALERT_FAILED`
(detail: kecamatan, butir, tanggal data, subjek).

### 4.9 Batas waktu endpoint lama

`/live/areas/{id}/card|preview` dan `/hydromet/*`: USER 365 hari (sebelumnya
30); ANALYST dan DATA_ENGINEER tanpa batas (sebelumnya ADMIN saja untuk
Live, ANALYST saja untuk hidromet).

---

## 5. Kode Galat

Format galat API: `{"detail": "…", "code": "…"}` (detail Bahasa Inggris, M21).
UI menerjemahkan setiap kode di `web/js/ui.js` `ERROR_TEXT`.

Kode spesifik: `NOT_AUTHENTICATED`, `SESSION_EXPIRED`, `ACCOUNT_INACTIVE`, `INVALID_CREDENTIALS`,
`ACCOUNT_LOCKED`, `ROLE_FORBIDDEN`, `DB_PERMISSION_DENIED`, `CSRF_HEADER_REQUIRED`, `TOKEN_INVALID`,
`TOKEN_REVOKED`, `TOKEN_EXPIRED`, `TOKEN_WRITE_FORBIDDEN`, `TOKEN_SCOPE_FORBIDDEN`, `RATE_LIMITED`,
`NOT_DATASET_OWNER`, `SCENE_OUT_OF_RANGE`, `DATE_OUT_OF_RANGE`, `SCENE_NOT_PUBLIC`, `PASSWORD_POLICY`,
`PASSWORD_MISMATCH`, `INVALID_OLD_PASSWORD`, `USERNAME_TAKEN`, `EMAIL_TAKEN`, `CANNOT_MODIFY_SELF`,
`TOKEN_ALREADY_REVOKED`, `INVALID_DATE_RANGE`, `ALERT_ALREADY_ACKED`, `THRESHOLD_REQUIRED`,
`RULE_CODE_TAKEN`, `TYPE_CODE_TAKEN`, `UNKNOWN_REFERENCE`, `INVALID_DISASTER`, `NOT_KECAMATAN`,
`AOI_EMPTY`, `INVALID_ROI`, `HYDROMET_NOT_READY`, `REPORT_AUDIENCE`, `INVALID_PERIOD`, `FILE_MISSING`,
`INVALID_SOURCE`, `INVALID_PAGES`, `INVALID_BAND`, `BACKFILL_RUNNING`, `OUTSIDE_RASTER_WINDOW`, `REASON_REQUIRED`,
`NOT_REPROCESSABLE`, `INVALID_THRESHOLD`, `INVALID_SETTING`, `ENTITY_FORBIDDEN`, `IMPORT_NOT_SUPPORTED`,
`INVALID_IMPORT_FILE`, `IMPORT_ROWS_INVALID`, `EMPTY_UPLOAD`, `UPLOAD_TOO_LARGE`, `GRID_MISSING`,
`EMAIL_INVALID`, `EMAIL_UNREACHABLE`, `MAIL_NOT_CONFIGURED`, `MAIL_SEND_FAILED`.

| HTTP | Kode umum (bila route tidak memberi kode spesifik) |
|---|---|
| 400 | `BAD_REQUEST` |
| 401 | `NOT_AUTHENTICATED` |
| 403 | `ROLE_FORBIDDEN` |
| 404 | `NOT_FOUND` |
| 409 | `CONFLICT` |
| 422 | `VALIDATION_ERROR` |
| 429 | `RATE_LIMITED` |
| 500 | `INTERNAL_ERROR` |
| 503 | `SERVICE_UNAVAILABLE` |

---

## 6. Basis Data

Perubahan M56 ada di `monitor_schema.sql` / `monitor_security.sql` (database
baru) dan di `database/migrations/m56_susunan_halaman_v2.sql` (database yang
sudah berjalan; idempoten, tidak mengubah baris data):

* `users.email` (unik tanpa membedakan huruf besar) + fungsi `auth_register_user`;
* VIEW `v_public_kejadian`, `v_citra_scenes`, `v_citra_metrics`, `v_log_data`,
  `v_log_kejadian`; `v_log_login` ikut `REGISTER`;
* GRANT: PUBLIC baca VIEW di atas + `administrative_regions`, `disaster_types`,
  `satellite_sources`, `spectral_bands`; USER baca `disaster_events`;
  DATA_ENGINEER `UPDATE` `satellite_scenes`/`nasa_scenes` (soft delete), ADMIN
  mewarisinya.

```
python database/apply_schema.py --migrate m56_susunan_halaman_v2.sql
```

Perubahan M63 (Pantau Lokasi) ada di `database/migrations/m63_pantau_lokasi.sql`.
Isinya hanya VIEW + GRANT, idempoten:

* `v_public_lokasi_obs`: angka per kecamatan AOI. Batas waktu sama dengan
  `v_citra_obs_aoi` (PUBLIC 30 hari, USER 365 hari), tetapi dua observasi
  terakhir per kecamatan × band selalu terlihat;
* `v_public_lokasi_range`: persentil 2–98 per kecamatan × band, 365 hari;
* `v_public_lokasi_alert`: alert hujan 7 hari tanpa kolom penanganan;
* GRANT SELECT ketiganya ke `monitor_public`.

```
python database/apply_schema.py --migrate m63_pantau_lokasi.sql
```

Perubahan M64 (peringatan email) ada di `database/migrations/m64_peringatan_email.sql`. Idempoten, dan
tidak mengubah baris yang ada. Email lama tetap tersimpan, tetapi `email_verified_at` NULL, jadi tidak
dikirimi peringatan sampai pemiliknya menyimpannya ulang. Isinya:

* `users.email_verified_at`, `users.notify_all_regions`;
* tabel `user_notify_regions` dan `notify_sent` (kunci anti-duplikat);
* fungsi `auth_get_own_notify`, `auth_email_available`, `auth_set_own_email`, `auth_set_own_notify`
  (USER/PUBLIC) dan `notify_recipients` (hanya ETL);
* `auth_register_user` menerima email NULL;
* `monitor_etl` boleh SELECT `v_public_lokasi_*` dan SELECT/INSERT `notify_sent`;
* pengaturan `notify.enabled` dan `notify.max_age_days`.

```
python database/apply_schema.py --migrate m64_peringatan_email.sql
```

---

## 7. Pengujian

| Berkas | Isi |
|---|---|
| `tests/test_rbac_api.py` | setiap endpoint × peran (lapis 2), lapis 3 dengan pemeriksaan API dimatikan, token READ |
| `tests/security/grant_matrix.sql` | matriks GRANT + perilaku: batas waktu VIEW per peran, registrasi hanya lewat fungsi, log per halaman |
| `tests/test_auth.py` | registrasi (peran terkunci, duplikat, batas laju), `/auth/session` |
| `tests/test_citra_api.py` | batas waktu Citra per peran, isi per satelit, PDF |
| `tests/test_diagram_api.py` | semua band, analisa daerah, PDF, peran, forecast (endpoint AOI/kecamatan/rerata beberapa kecamatan, validasi, pemilihan model musiman, batas fisik, deret pendek) |
| `tests/test_data_api.py` | Data per satelit, backfill + log, EDA, log per halaman, laporan rentang bebas |
| `tests/test_web_ui.py` | susunan halaman, alias hash lama, fragmen + skrip, kode galat, aturan desain |
| `tests/test_notify.py` | Peringatan email (M64): jalur SMTP (STARTTLS → login → kirim; sandi aplikasi salah, penerima ditolak) dengan smtplib tiruan; email gagal cek tidak disimpan (tidak valid, tidak bisa menerima, SMTP belum diatur, dipakai akun lain → konfirmasi tidak dikirim), cek MX dengan resolver tiruan, langganan none/beberapa/semua, satu email untuk dua kecamatan dengan tiga lapis isi, data sama tidak dikirim ulang, data baru dikirim lagi, data > 7 hari tidak dikirim, `notify.enabled`, gambar inline CID. `conftest.py` memaksa `MAIL_BACKEND=file`: uji tidak pernah mengirim email sungguhan |
| `tests/test_lokasi_api.py` | Pantau Lokasi (M63): batas waktu `v_public_lokasi_obs` per peran (dua observasi terakhir selalu terlihat), kalimat "yang tidak normal" + alert (tanggal = alert terbaru), tren, potongan PNG per kecamatan (transparan di luar poligon, lubang ikut transparan, grid ber-CRS UTM) |

### 7.1 Hasil uji terakhir

Dijalankan 24 Oktober 2026 (setelah M75 dan M79) pada database uji `themonitor_test` (PostgreSQL 18), di luar `tests/ui/` yang butuh browser:

```
venv\Scripts\python -m pytest --ignore=tests/ui --ignore=tests/recovery --junitxml=DOCS/sistem/hasil_uji/pytest.xml
```

| Lulus | Gagal | Dilewati | Waktu |
|---|---|---|---|
| 1.183 | 0 | 2 | 2 menit 30 detik |

- Dua tes yang dilewati butuh shapefile COD-AB di `data/external/cod-ab-idn/` (`test_hydromet_aggregate::TestRegionsFromShapefile`).
- Matriks GRANT (`tests/security/grant_matrix.sql`) ikut dijalankan lewat `tests/security/test_grant_matrix.py`.
- Belum dijalankan: `tests/ui/` (browser headless). `tests/recovery/*.sh` dijalankan terpisah (§7.2).
- Artefak: `DOCS/sistem/hasil_uji/pytest.xml` (JUnit) dan `pytest_output.txt`.

### 7.2 Hasil uji backup dan recovery

Dijalankan 23 Oktober 2026, PostgreSQL 18.6. Sumbernya `themonitor_dev`, salinan database produksi
(`createdb -T themonitor`) dengan 44 tabel dan 146.541 baris. Artefak: `DOCS/sistem/hasil_uji/backup_restore.txt`
dan `kill_and_resume.txt`. Angka di uji ini dihitung dari seluruh schema `public`, jadi ikut memuat tabel
`spatial_ref_sys` milik PostGIS (1 PK, 1 CHECK, 1 indeks): 44 tabel = 43 tabel sistem + `spatial_ref_sys`,
sehingga PK 44, CHECK 68, dan 163 indeks setara dengan 43, 67, dan 162 pada skema sistem.

| Uji | Hasil |
|---|---|
| `backup_restore.sh`: `pg_dump -Fc` → DB kosong → `pg_restore` → bandingkan jumlah | **Lulus.** Dump 5,1 MB (DB 67 MB) dalam 2 s, restore 4 s. Jumlah tabel, VIEW, fungsi, trigger, policy, GRANT, dan baris per tabel identik |
| Isi hasil restore (kueri manual, tercantum di berkas hasil) | **Identik.** MD5 seluruh baris di 44 tabel, `last_value` 39 sequence, versi ekstensi, constraint (PK 44, FK 80, UNIQUE 36, CHECK 68), dan 163 index sama |
| `grant_matrix.sql` pada DB hasil restore | **Lulus** (Part 1–3), setelah 3 laporan asli dikosongkan. Dengan laporan asli, Part 2 gagal karena uji menghitung semua baris `generated_reports`. Hasil di DB sumber sama persis, jadi ini bukan cacat restore |
| `kill_and_resume.sh`: backfill dibunuh `kill -9`, lalu dijalankan ulang | **Lulus 3/3 run.** Saat dibunuh, 8/10 tanggal selesai. Run ulang hanya mengerjakan 2 tanggal sisa, tanpa job ganda dan tanpa nilai salah, dan 40 GeoTIFF bisa dibuka utuh. Run ketiga: 0 dikerjakan. Jeda sebelum kill dinaikkan dari 4 s ke 10 s. Dengan 4 s, proses dibunuh sebelum ada tanggal yang selesai, sehingga syarat "sebagian selesai" tidak bisa diuji |
| Backup terjadwal (PIPELINE.md §13): perintah tugas dijalankan sekali secara manual | **Berhasil.** 5,0 MB dalam 1,3 s, terbaca `pg_restore -l` (1.330 entri) |

Batas yang diuji: pemulihan logis penuh (RPO ≤ 24 jam dengan backup harian) dan pemulihan proses ETL. Yang
tidak diuji: point-in-time recovery (`archive_mode = off`) dan backup berkas raster. Raster bisa dibangkitkan ulang
dari sumber NASA/ESA lewat backfill, dan angkanya tetap tersimpan di database (PIPELINE.md §9).

Pemeriksaan M63/M64 di peramban dilakukan dengan Playwright (Chrome headless, sesi dan
izin lokasi ditiru), bukan lewat `tests/ui/`. Yang diperiksa:
* Beranda: pengunjung, pilih kecamatan, layar 375 px, pengguna di dalam/di luar wilayah, izin ditolak,
  batas kecamatan gagal dimuat;
* `Geo.regionAt` untuk poligon berlubang dan MultiPolygon;
* alias `#sistem/tentang`;
* Akun saya (email ditolak/tersimpan, pilihan kecamatan), registrasi, dan Admin (kolom email, panel email
  peringatan, email uji);
* tampilan email peringatan di lebar desktop dan HP.

Semuanya tanpa galat JavaScript dan tanpa scroll horizontal. Pengiriman lewat SMTP Gmail sungguhan belum
diuji (kredensial belum ada di `.env`); jalurnya diuji dengan smtplib tiruan (`tests/test_notify.py::TestSmtpBackend`).

Pemeriksaan ulang M63/M64 menemukan dan memperbaiki:
* alert hujan baru yang lebih ringan tidak diemailkan bila alert lama yang lebih parah masih dalam jendela
  (kunci anti-duplikat kini tanggal alert terbaru);
* "di luar wilayah" ditampilkan saat batas kecamatan gagal dimuat;
* pembulatan NDVI/NDWI yang membuat nilai tampak sama dengan batas rentang biasanya;
* pesan galat email yang tidak tampil di Akun saya;
* tes `test_citra_api` yang memakai tanggal lokal dan bentrok dengan `test_diagram_api` antara
  00.00–07.00 WIB.

Run 8 Oktober 2026 (1.140 lulus) menemukan dua kegagalan yang langsung diperbaiki. Pertama, kode galat `OUTSIDE_RASTER_WINDOW` belum punya terjemahan di `web/js/ui.js`. Kedua, pemeriksa cakupan CSS tema di `tests/test_web_ui.py` memecah selektor pada koma di dalam `:is()`.

---

## 8. Keputusan yang diambil saat implementasi

Jawaban bawaan atas pertanyaan draf (§7 versi draf), dipakai karena eksekusi
diminta tanpa jawaban terpisah. Ubah di sini dan di kode bila berbeda dari
keinginan pemilik proyek.

| # | Pertanyaan | Keputusan |
|---|---|---|
| Q1 | Fitur yang tidak disebut rancangan | Hujan per kecamatan masuk Citra › GPM; alert aktif di Kejadian (M73); Tren & evaluasi alert menjadi bagian terlipat "Evaluasi alert & kejadian" di Forecast › Analisa daerah (M67) |
| Q2 | Dasar "30 hari / 1 tahun" | Dihitung dari hari ini; scene terbaru selalu tampil |
| Q3 | PDF Citra untuk pengunjung | Boleh, dengan batas 30 hari yang sama |
| Q4 | Manajemen akun | Semua peran login: akun sendiri; ADMIN: semua akun |
| Q5 | Verifikasi email | Tidak; akun langsung aktif, dibatasi 5 registrasi per IP per jam |
| Q6 | "Hapus data" di halaman Data | Soft delete (nonaktifkan + alasan, bisa dipulihkan), sesuai M23/M24 |
| Q7 | Data Engineer melihat Diagram | Tidak, sesuai rancangan |
| Q8 | Tabel panjang dan tabel di ponsel (M72) | Paling banyak 8 baris terlihat, sisanya digulir dengan header menempel; di layar ≤ 600 px setiap baris jadi kartu. Berlaku untuk semua tabel lewat `js/ui.js`, kecuali matriks `.heat` |

---

## 9. Pemodelan Sistem (UML)

Tahap "Pemodelan Sistem" SKRIPSI.txt. Diagram ditulis dalam Mermaid (render di VS Code atau
mermaid.live). Class diagram tidak dibuat terpisah: struktur data sudah digambarkan ERD fisik
`DOCS/sistem/generated/erd_physical.mmd` (DATABASE.md §2.6). Diagram mengikuti kode; bila berbeda, kode yang benar.
Versi gambar untuk naskah (use case per aktor, activity ber-swimlane, dan sequence diagram) ada di
`DOCS/skripsi/draft_artikel/` halaman 10–12.

### 9.1 Use case

Mermaid tidak punya notasi use case, jadi aktor digambar sebagai node kotak-bulat dan use case sebagai
elips. Garis putus-putus = pewarisan peran (hierarki §1): peran di atas mewarisi semua use case peran di
bawahnya.

```mermaid
flowchart LR
    P([Pengunjung<br/>PUBLIC])
    U([Relawan<br/>USER])
    A([Analis<br/>ANALYST])
    D([Data Engineer<br/>DATA_ENGINEER])
    M([Administrator<br/>ADMIN])
    S([Scheduler<br/>monitor_etl])

    U -.mewarisi.-> P
    A -.mewarisi.-> U
    D -.mewarisi.-> U
    M -.mewarisi.-> A
    M -.mewarisi.-> D

    subgraph Orbit-U: The Monitor
        uc1((Pantau lokasi di Beranda))
        uc2((Lihat citra satelit<br/>dalam batas waktu peran))
        uc3((Unduh PDF citra))
        uc4((Lihat kejadian))
        uc5((Registrasi / masuk))
        uc6((Lihat 3D AOI))
        uc7((Lihat hujan per kecamatan<br/>& alert aktif))
        uc8((Kelola akun & token API sendiri))
        uc9((Lihat Forecast & analisa daerah))
        uc10((Acknowledge alert))
        uc11((Kelola kejadian))
        uc12((Evaluasi alert))
        uc13((Unduh Laporan Keadaan AOI))
        uc14((Kelola data per satelit<br/>nonaktifkan / pulihkan / proses ulang))
        uc15((Jalankan backfill))
        uc16((Buat & unduh dataset / fusion))
        uc17((EDA))
        uc18((Unduh Laporan Kesehatan Data))
        uc19((Kelola pengguna))
        uc20((Ubah pengaturan, aturan alert,<br/>ambang, wilayah AOI))
        uc21((Lihat semua log & audit))
        uc22((Job Hidromet harian))
        uc23((Siklus Live))
        uc24((Buat laporan periodik))
        uc25((Lokasi saya:<br/>kecamatan dari lokasi perangkat))
        uc26((Atur email & kecamatan<br/>peringatan))
        uc27((Kirim peringatan email<br/>kondisi tidak normal))
        uc28((Pantau & uji email peringatan))
    end

    P --- uc1 & uc2 & uc3 & uc4 & uc5
    U --- uc6 & uc7 & uc8 & uc25 & uc26
    A --- uc9 & uc10 & uc11 & uc12 & uc13
    D --- uc14 & uc15 & uc16 & uc17 & uc18
    M --- uc19 & uc20 & uc21 & uc28
    S --- uc22 & uc23 & uc24 & uc27
```

Batas akses tiap use case: §3.1. Penegakannya di basis data: DATABASE.md §8.

### 9.2 Activity: Job Hidromet harian → alert

`etl/hydromet_job.py`, PIPELINE.md §3.

```mermaid
flowchart TD
    start([02:00 WIB]) --> lock{Advisory lock<br/>hydromet didapat?}
    lock -- tidak --> skip[Catat SKIPPED_LOCKED] --> stop([selesai])
    lock -- ya --> pend[Ambil tanggal yang belum COMPLETED]
    pend --> gpm[Unduh GPM: coba Final, lalu Late, lalu Early]
    gpm --> ada{Granule ada?}
    ada -- tidak --> lama{Menunggu lebih dari<br/>hydromet.waiting_max_days?}
    lama -- tidak --> wait[Status WAITING_UPSTREAM] --> next
    lama -- ya --> fail[Status FAILED] --> next
    ada -- ya --> acc[Akumulasi 24h / 72h / 7d / 30d → COG]
    acc --> agg[Agregasi zonal per kecamatan<br/>→ region_observations]
    agg --> alert[Bandingkan alert_rules aktif<br/>→ alert_events]
    alert --> modis[Unduh MODIS + agregasi<br/>FLOOD / NDVI / NDWI]
    modis --> mok{Berhasil?}
    mok -- ya --> done[Status COMPLETED]
    mok -- tidak --> done2[Status COMPLETED tanpa MODIS]
    done --> next{Masih ada tanggal?}
    done2 --> next
    next -- ya --> gpm
    next -- tidak --> rel[Lepas lock] --> stop
```

### 9.3 Activity: backfill oleh Data Engineer

`api/routes/data.py`, `etl/backfill_runs.py`.

```mermaid
flowchart TD
    a([Data Engineer membuka Data › satelit]) --> b[Isi rentang tanggal, klik Backfill]
    b --> c{Rentang ≤ 366 hari?}
    c -- tidak --> e1[Tolak 422 VALIDATION_ERROR] --> z([selesai])
    c -- ya --> d{Satelit?}
    d -- Sentinel-1 --> s1{Seluruh rentang di luar<br/>jendela raster 1 tahun?}
    s1 -- ya --> e2[Tolak 400 OUTSIDE_RASTER_WINDOW] --> z
    s1 -- tidak --> live[Siklus Live dibatasi rentang<br/>→ live_scenes + region_observations]
    d -- GPM / MODIS --> run{Backfill hidromet<br/>sedang berjalan?}
    run -- ya --> e3[Tolak 409 BACKFILL_RUNNING] --> z
    run -- tidak --> job[Job Hidromet per tanggal<br/>di thread monitor_etl]
    live --> poll
    job --> poll[UI memoll progres + log tiap 2 detik]
    poll --> fin{Selesai?}
    fin -- belum --> poll
    fin -- ya --> hist[Riwayat per tanggal tampil<br/>dari dataset_jobs / live_scenes] --> z
```

### 9.4 Activity: kelola kejadian oleh Analis

`api/routes/disasters.py`, `etl/disasters.py`.

```mermaid
flowchart TD
    a([Analis membuka Kejadian]) --> b{Aksi?}
    b -- Tambah / ubah --> f[Isi jenis, kecamatan, tanggal,<br/>keterangan ≥ 10 karakter, sumber]
    f --> v{Valid?}
    v -- tidak --> err[Dialog galat berbahasa Indonesia] --> f
    v -- ya --> tx[Transaksi: SET LOCAL ROLE monitor_analyst<br/>INSERT / UPDATE disaster_events]
    b -- Hapus --> sd[Isi deleted_at — soft delete]
    sd --> tx2[Transaksi: UPDATE disaster_events]
    tx --> aud[Trigger audit_row → audit_log]
    tx2 --> aud
    aud --> ver{Kejadian diverifikasi?}
    ver -- ya --> ev[Ikut dihitung v_evaluasi_alert<br/>HIT / MISS / FALSE_ALARM]
    ver -- tidak --> list
    ev --> list[Daftar kejadian diperbarui] --> z([selesai])
```

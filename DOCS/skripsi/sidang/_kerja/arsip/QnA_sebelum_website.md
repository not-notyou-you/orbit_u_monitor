# QnA Persiapan Sidang Skripsi

**Judul:** Perancangan Sistem Basis Data Monitoring Hidrometeorologi untuk Dukungan Mitigasi Bencana Lebak Selatan Berbasis Satelit Sentinel-1, MODIS, dan GPM
**Sumber jawaban:** naskah skripsi (PDF).

## Cara membaca rujukan halaman

- **"Hal. X"** = nomor halaman yang **tercetak di kaki halaman skripsi** (Bab I mulai hal. 1).
- Untuk membuka di penampil PDF: **halaman PDF = Hal. X + 17** (contoh: Hal. 74 = halaman PDF 91). Halaman awal memakai angka romawi (Abstrak = hal. vii).
- Tanda **⚠️ Pengetahuan umum** berarti bagian itu **tidak tertulis di skripsi**. Isinya penjelasan umum untuk membantu menjawab. Sampaikan sebagai penjelasan umum, jangan sebagai klaim dari skripsi.
- Tanda **🔎 Inferensi** berarti hasil hitungan atau penalaran dari angka yang ada di skripsi, tetapi tidak ditulis eksplisit. Periksa ulang di kode atau basis data sebelum sidang.

---

## BAGIAN A: Pertanyaan Umum dan Slide 7

### A1. Apa kepanjangan DBSLDC?

**Jawaban:** Yang benar **DBSDLC** (bukan DBSLDC), yaitu **Database System Development Life Cycle**. Metode ini dilengkapi **UML** untuk pemodelan fungsional.

**Penjelasan:** DBSDLC adalah metode pengembangan basis data yang mencakup fase perancangan basis data, sehingga struktur basis data yang dihasilkan sesuai dengan kebutuhan pengguna [23]. Penelitian ini memakai **11 tahap lengkap**:

1. Database Planning
2. System Definition
3. Requirement Collection and Analysis
4. Database Design (konseptual, logikal, fisik)
5. DBMS Selection
6. Pemodelan Sistem
7. Desain Antarmuka
8. Prototyping
9. Implementation
10. Data Conversion and Loading
11. Testing

Setiap tahap punya keluaran yang dapat ditunjuk di subbab tertentu (Tabel 4.1).

**Sumber:** Abstrak hal. vii; hal. 5 (1.1 paragraf akhir); hal. 21–23 (2.3.1, daftar 11 tahap); hal. 30–31 (3.2.2, Tabel 3.2); hal. 41 (Tabel 4.1).

---

### A2. Kenapa normalisasi hanya sampai 3NF? Kenapa tidak sampai 4NF?

**Jawaban singkat:** Normalisasi **dilakukan** sampai 3NF, tetapi tabel inti **juga sudah diperiksa terhadap BCNF dan 4NF** (Tabel 4.16). Jadi 4NF tidak dilewati. Hasil pemeriksaannya: tabel inti sudah memenuhi, dan satu-satunya pengecualian adalah salinan nilai historis di `alert_events` yang disengaja.

**Penjelasan:**
1. **Dasar teori:** perancangan skema relasional menghasilkan dekomposisi ke **3NF yang lossless dan mempertahankan ketergantungan**, serta **BCNF bila memungkinkan**, sehingga integritas tiap relasi terjaga tanpa harus melakukan join [40]. Bentuk normal 3NF, BCNF, 4NF, dan 5NF lahir dari kelas ketergantungan yang berbeda [39].
2. **Langkah normalisasi** (contoh data nyata 7 Oktober 2026):
   - **UNF:** satu baris per kecamatan per tanggal berisi banyak variabel dalam satu sel (grup berulang).
   - **1NF:** grup berulang dipecah menjadi baris, dengan kunci (tanggal, pcode, kode_band).
   - **2NF:** ketergantungan parsial dihapus. Atribut wilayah pindah ke relasi Wilayah, atribut band pindah ke relasi Band.
   - **3NF:** ketergantungan transitif dihapus. Kabupaten menjadi rujukan rekursif (`parent_region_id`), atribut sumber satelit pindah ke relasi Sumber.
3. **Pemeriksaan 4NF:** 4NF menyangkut ketergantungan bernilai banyak (*multivalued dependency*). Di skripsi, `band_forecast_points` dan `band_forecast_scores` **sengaja dipisah agar bebas dari multivalued dependency**. Itu persis langkah 4NF.
4. **Pengecualian yang disengaja:** `alert_events` menyimpan `observed_value`, `threshold_value`, dan `severity` sebagai **salinan historis**. Ambang aturan bisa diubah Administrator dan nilai observasi bisa ditimpa run GPM Final, sedangkan peringatan lama harus tetap menunjukkan angka yang memicunya. Ini dicatat sebagai **redundansi terkendali** (Tabel 4.28).

**Kalimat untuk sidang:** "Target normalisasinya 3NF karena 3NF menjamin dekomposisi lossless dan mempertahankan ketergantungan. Tabel intinya sudah saya periksa sampai BCNF dan 4NF di Tabel 4.16, dan tabel prakiraan saya pecah supaya bebas dari multivalued dependency. Jadi secara praktis 4NF sudah terpenuhi. Pengecualiannya cuma salinan historis di alert_events, dan itu saya sengaja."

**Sumber:** hal. 18 (2.2.7); hal. 31 (Tabel 3.2); hal. 70–72 (Tabel 4.15, Gambar 4.18–4.19, Tabel 4.16); hal. 84 (Tabel 4.28).

---

## BAGIAN B: Slide 8

### B1. Apa yang dimaksud dengan scheduler pada slide 8?

**Jawaban:** **Scheduler adalah aktor sistem (bukan manusia)**, yaitu proses terjadwal yang dijalankan dengan **APScheduler** (Python). Scheduler terhubung ke basis data sebagai role **`monitor_etl`**. Scheduler mengambil alih pekerjaan yang di sistem lama dilakukan manual: mengunduh data satelit, mengolah raster, menghitung nilai per kecamatan, membangkitkan peringatan, dan mengirim surel.

**Alur kerja (Activity Diagram To-Be, Gambar 4.3):**
1. Mengunduh Sentinel-1, MODIS, dan GPM IMERG dari API resmi.
2. Mengolah raster dan menghitung nilai per kecamatan, lalu menyimpan ke `region_observations`. Berkas dan transformasinya disimpan ke `data_products` dan `data_lineage`.
3. Membandingkan hujan dengan `alert_rules` yang aktif. Bila melewati ambang, peringatan disimpan ke `alert_events`.
4. Mengirim surel ke pengguna yang berlangganan kecamatan tersebut. Secara paralel, Analis menindaklanjuti peringatan dan mencatat kejadian.

**Perbedaan dengan sistem lama (As-Is):** dulu GMLS membaca informasi BMKG yang berupa area secara manual, dan **tidak ada satu langkah pun yang menghasilkan catatan tersimpan**. Sekarang peringatan dibangkitkan dari angka per kecamatan dan ambang tersimpan, dan semua tindak lanjut tercatat sehingga dapat dievaluasi lewat `v_evaluasi_alert`.

**Jadwal scheduler (Tabel 4.30):**

| Pekerjaan | Jadwal (WIB) | Kunci |
|---|---|---|
| Job Hidromet harian (GPM + MODIS) | 02.00 setiap hari | hydromet |
| Pembaruan GPM Late ke Final | Minggu 04.00 | hydromet |
| Siklus Live Sentinel-1 | 01.00, 07.00, 13.00, 19.00 | live |
| Laporan mingguan | Senin 03.00 dan 03.15 | report |
| Laporan bulanan | Tanggal 1, 03.30 dan 03.45 | report |
| Prakiraan tersimpan | 00.30, 06.30, 12.30, 18.30 | forecast |

**Pengaman:** setiap pekerjaan memakai **advisory lock PostgreSQL**. Bila kunci sedang dipegang proses lain, pekerjaan tidak dijalankan ganda dan dicatat `SKIPPED_LOCKED`. Bila data GPM hari itu belum terbit, statusnya `WAITING_UPSTREAM` dan dicoba ulang paling lama 3 hari, lalu menjadi `FAILED`.

**Sumber:** hal. 42–43 (As-Is, Gambar 4.1); hal. 45–46 (To-Be, Gambar 4.3); hal. 50–51 (Scheduler sebagai aktor non-manusia); hal. 56–58 (Job Hidromet, state machine); hal. 86 (APScheduler); hal. 90 (Tabel 4.30).

---

## BAGIAN C: Slide 10

### C1. Nilai 4,90 untuk PostgreSQL dan 3,05 untuk MySQL itu dari mana?

**Jawaban:** Itu **skor terbobot** hasil tahap **DBMS Selection**, dengan rumus

> **S = Σ (wᵢ × sᵢ)**, dengan w = bobot kriteria dan s = skor DBMS pada skala 1–5.

**Tabel perhitungan (Tabel 4.20):**

| Kriteria | Bobot | PostgreSQL | MySQL | Dasar skor |
|---|---|---|---|---|
| Keamanan per peran dan audit | 25% | 5 | 2 | Uji fitur F1–F3 |
| Kueri spasial | 20% | 5 | 2 | Q3 16× lebih cepat; MySQL galat 3516 |
| Analitik dan skala | 15% | 5 | 3 | Q4 14×, Q6 2,9× |
| Penulisan data ETL | 10% | 5 | 3 | Insert 4,4–6,2×, upsert 1,3–2,2× |
| Konkurensi baca | 10% | 5 | 4 | Selisih 11–35% |
| Integritas relasional dan rekursif | 10% | 5 | 5 | Keduanya mendukung FK |
| Biaya, ekosistem, keakraban | 10% | 4 | 5 | MySQL dipakai SIGAP DESA |
| **Total** | **100%** | **4,90** | **3,05** | |

🔎 **Cek hitungan:**
- PostgreSQL = 0,25×5 + 0,20×5 + 0,15×5 + 0,10×5 + 0,10×5 + 0,10×5 + 0,10×4 = **4,90**
- MySQL = 0,25×2 + 0,20×2 + 0,15×3 + 0,10×3 + 0,10×4 + 0,10×5 + 0,10×5 = **3,05**

**Alasan bobot:** keamanan diberi bobot terbesar (25%) karena RM4 mensyaratkan kontrol akses di dalam basis data, dan kekurangan di kriteria ini tidak bisa ditutup dengan menambah perangkat keras. Kueri spasial (20%) di urutan kedua karena semua nilai RM1 dihitung per poligon kecamatan.

**Antisipasi pertanyaan "bobotnya kan Anda sendiri yang menentukan?":** risiko ini diakui di skripsi dan diuji dengan **uji kepekaan 6 susunan bobot** (Tabel 4.21). PostgreSQL **tetap tertinggi di semua susunan**, termasuk ketika bobot keamanan dan spasial = 0 (4,80 vs 4,00). MySQL baru unggul bila bobot "biaya dan keakraban" melebihi sekitar 65%.

**Penentu utama:** hanya PostgreSQL yang mendukung penuh **SET LOCAL ROLE, row-level security, dan trigger audit** (Tabel 4.19). Di MySQL, SET ROLE berlaku per sesi dan hak akun tetap berlaku (DELETE tetap diizinkan), RLS tidak ada, dan trigger audit harus menyebut setiap kolom per tabel.

**Catatan kejujuran:** skor awal MySQL 2,90. Setelah kedua DBMS ditempatkan di disk yang sama (HDD 7.200 rpm), skornya naik menjadi 3,05. Rekomendasinya tidak berubah.

**Sumber:** hal. 36–38 (3.4.2, rumus, Tabel 3.5, alasan bobot); hal. 73–77 (4.2.2.3, Tabel 4.18–4.21).

---

### C2. Jelaskan 5 poin yang dibandingkan: pivot hujan, tren 30 hari, irisan spasial, evaluasi peringatan, lineage rekursif. Bagaimana cara kerja dan cara mengujinya?

Kelima poin itu adalah **lima kueri inti (Q1–Q5)**. Kueri-kueri ini mewakili pola akses nyata sistem.

| Kode | Nama | Apa yang dilakukan (cara kerja) | Mewakili fitur | PG (ms) | MySQL (ms) | Selisih |
|---|---|---|---|---|---|---|
| **Q1** | Pivot hujan per kecamatan, satu tanggal | Mengubah banyak baris (satu baris per variabel) menjadi satu baris per kecamatan dengan kolom RAIN_24H, RAIN_72H, RAIN_7D, RAIN_30D, NDVI, memakai `max(...) FILTER (WHERE band_code = ...)` dan `GROUP BY` | "Statistik hari ini" di Beranda | 0,45 | 0,87 | MySQL 1,9× lebih lambat |
| **Q2** | Tren 30 hari | Mengambil nilai satu kecamatan dan satu variabel selama 30 hari, diurutkan menurut tanggal | Grafik 30 hari terakhir | 0,31 | 0,68 | 2,2× |
| **Q3** | Irisan poligon dan luas geodesik | `ST_Intersects` mencari kecamatan yang beririsan dengan suatu poligon, lalu `ST_Area(ST_Intersection(...)::geography)` menghitung luas irisan dalam km² di permukaan bumi | Kueri spasial (dasar agregasi per kecamatan) | 1,15 | 18,63 | 16× |
| **Q4** | Evaluasi peringatan: hit, miss, false alarm | Memasangkan peringatan WARNING/CRITICAL dengan kejadian banjir terverifikasi di kecamatan yang sama dalam jendela **0–3 hari**. HIT = berpasangan, MISS = kejadian tanpa peringatan, FALSE_ALARM = peringatan tanpa kejadian | `v_evaluasi_alert` | 1,06 | 15,13 | 14× |
| **Q5** | Lineage rekursif 6 tingkat | `WITH RECURSIVE` menelusuri leluhur satu produk (DERIVED → FUSED → COG → DESPECKLED → ALIGNED → RAW) | Penelusuran asal-usul (RM2) | 0,65 | 0,45 | MySQL lebih cepat (0,7×) |

**Cara menguji (benchmark):**
1. **Skema setara** di kedua DBMS: 6 tabel yang sama (`regions`, `observations`, `alert_events`, `disaster_events`, `data_products`, `data_lineage`), dengan tipe, PK, FK, UNIQUE, CHECK, dan indeks yang sama, termasuk indeks spasial.
2. **Data sintetis deterministik:** dibangkitkan `benchmark/generate.py` dengan **seed 20260929**, sehingga setiap pembangkitan menghasilkan data identik. Isinya 28 poligon kecamatan dan **76.720 observasi** (10 kecamatan × 7 band × 1.096 hari), 1.076 peringatan, 150 kejadian, 5.182 produk, dan 3.982 sisi lineage.
3. **Lingkungan:** konfigurasi bawaan, buffer 128 MB, log ditulis ke disk tiap COMMIT, satu mesin (Intel i7-7700, RAM 32 GB), data directory keduanya di HDD yang sama.
4. **Pengukuran:** tiap kueri dijalankan **30 kali setelah 5 kali pemanasan, dalam 3 run terpisah**. Yang dilaporkan adalah **median** dan **persentil ke-95**. Hasilnya stabil (Q3: 1,14–1,15 ms di PG, 18,3–18,6 ms di MySQL).
5. **Validasi kebenaran hasil:** hasil tiap kueri di kedua DBMS dicocokkan dengan "hasil yang seharusnya" yang dihitung langsung dari CSV tanpa DBMS. Contoh: Q4 harus menghasilkan HIT 68, MISS 14, FALSE_ALARM 147. Luas irisan Q3 cocok per kecamatan dengan selisih maksimum 0,1%.

**Temuan penting:**
- Q3 yang ditulis setara **gagal di MySQL (galat 3516)** karena irisan geografis menghasilkan GeometryCollection, sehingga kueri harus ditulis ulang khusus MySQL.
- Pada Q1 dan Q2, sebagian selisih berasal dari driver `pymysql`. Dengan driver C, selisihnya hanya sekitar 1,35×.
- MySQL lebih cepat di Q5, tetapi keduanya di bawah 1 ms.
- Uji tambahan: **Q6** (rekap bulanan seluruh tabel, 2,3 juta baris): PG 579 ms vs MySQL 1.666 ms. Konkurensi: PG unggul 11–35%. Insert: PG 4,4–6,2× lebih cepat.

**Kesimpulan:** keputusan ditentukan terutama oleh **pemenuhan fitur**, bukan selisih milidetik, karena di beban GMLS kedua DBMS sama-sama di bawah 2 ms untuk kueri ber-indeks.

**Keterbatasan yang diakui:** benchmark memakai data sintetis. Pola kueri pengguna sebenarnya belum bisa diuji karena log aktivitas tidak merekam kueri. Saran: aktifkan `pg_stat_statements`.

**Sumber:** hal. 36–37 (prosedur); hal. 73–76 (Tabel 4.18, Gambar 4.20, Tabel 4.19); hal. 105 (4.3.4.5); hal. 108 (keterbatasan); hal. 112 (saran 9); Lampiran J hal. 183–186 (DDL benchmark, pembangkitan data, teks SQL Q1–Q6, hasil yang seharusnya).

---

## BAGIAN D: Slide 13

### D1. Kenapa `region_observations (region_id, band_id, obs_date)` ada di slide?

**Jawaban:** Karena tabel dan kunci inilah **inti jawaban RM1**: cara tiga satelit yang berbeda format, resolusi, dan frekuensi disatukan ke **satu deret waktu per kecamatan**.

**Penjelasan:**
- `region_observations` menyimpan **nilai harian per kecamatan per variabel**. Kombinasi **(region_id, band_id, obs_date)** adalah **alternate key (UNIQUE)**, artinya **satu nilai untuk satu kecamatan, satu variabel, dan satu tanggal**. Primary key-nya adalah surrogate `obs_id`.
- Identitas sebuah observasi memang ditentukan oleh relasinya ("satu observasi per wilayah, variabel, dan tanggal"), bukan oleh satu atribut tunggal.
- Kunci ini hasil langsung normalisasi: di 1NF kuncinya (tanggal, pcode, kode_band).
- Kolom pentingnya:
  - `value`: nilai agregat, **NULL bila valid_fraction di bawah ambang**
  - `valid_fraction`: porsi poligon yang teramati, 0–1
  - `run_type`: F/L/E untuk GPM
  - `source_product_id`: FK ke berkas asal, kunci RM2
- 🔎 Kunci unik ini juga yang memungkinkan nilai GPM Late/Early **diganti nilai Final melalui upsert**, dan backfill yang diulang **tidak menghasilkan duplikat**.

**Sumber:** hal. 66 (Tabel 4.11 dan Tabel 4.12); hal. 67 (identitas lewat relasi); hal. 69 (Gambar 4.17); hal. 70 (kunci 1NF); hal. 90 (upsert GPM Final); hal. 105 (kill -9 tanpa duplikat); hal. 106 (4.4); hal. 109 (Simpulan 1).

---

### D2. 43 tabel dalam 6 modul: apa saja modulnya? Kenapa dipisah? Apa keunikan tiap modul?

| Modul | Nama | Jumlah tabel | Isi dan keunikan | Menjawab |
|---|---|---|---|---|
| **M1** | Pengguna, Laporan, dan Audit | 8 | Hak masuk, token API, pengaturan aplikasi, laporan periodik, dan jejak (log aktivitas dan audit). Satu-satunya modul yang mengurus **siapa boleh apa dan siapa melakukan apa** | RM4 |
| **M2** | Rujukan Wilayah dan Sensor | 4 | **Tabel master** yang dirujuk hampir semua modul (wilayah, sumber satelit, variabel/band). Berubah jarang tetapi menjadi "kamus" bagi semua modul | Pendukung semua RM |
| **M3** | Akuisisi, Pemrosesan, dan Mutu | 10 | Scene/granule, job proses, produk data, **lineage**, dan kontrol mutu. Modul yang mencatat **asal-usul dan mutu** (mis. `satellite_scenes`, `nasa_scenes`, `processing_jobs`, `data_products`, `data_lineage`, `quality_metrics`) | RM2 |
| **M4** | Dataset dan Fusion | 7 | Dataset historis, eksekusi job, resume per scene, stack HDF5 multi-sensor. Melayani **Data Engineer** yang membuat dataset sesuai permintaan (mis. `dataset_source_config`, `dataset_jobs`, `scene_job_state`) | Pendukung pemrosesan |
| **M5** | Live Monitoring | 4 | Area pantauan Sentinel-1 per lintasan (siklus Live 4× sehari), mis. `live_scenes`, `live_scene_metrics` | Pendukung pemantauan |
| **M6** | Observasi, Peringatan, dan Kejadian | 10 | **Tabel inti**: `region_observations`, `alert_rules`, `alert_events`, `disaster_types`, `disaster_events`, dan prakiraan | RM1 dan RM3 |

8 + 4 + 10 + 7 + 4 + 10 = **43**.

**Kenapa dipisah per modul?** Alasan yang ditulis di skripsi:
1. **Agar ERD logikal dan fisik terbaca di halaman A4.** 43 tabel tidak mungkin terbaca dalam satu diagram, sehingga ERD dipecah per modul (Lampiran G).
2. Pengelompokan mengikuti **area subjek dan fungsi**, dan tiap modul dapat ditelusuri ke rumusan masalah yang dijawabnya (M1 → RM4, M3 → RM2, M6 → RM1 dan RM3). Dengan begitu, tiap bagian rancangan bisa dipertanggungjawabkan terhadap tujuan penelitian.
3. Modul Dataset dan Fusion (M4) serta Live Monitoring (M5) berperan sebagai **pendukung pemrosesan**, sehingga tidak dimodelkan rinci di tahap konseptual tetapi tetap ada di ERD logikal.

Catatan: pembagian modul adalah **pengelompokan logis untuk perancangan dan dokumentasi**. Secara fisik semua tabel tetap dalam satu basis data dan saling terhubung lewat foreign key.

**Sumber:** hal. 61–62 (area subjek, Tabel 4.10); hal. 68 (Gambar 4.16 dan penjelasan keenam modul); hal. 70 (Tabel 4.14); Lampiran G hal. 148–153 (ERD fisik per modul).

---

### D3. "11 variabel disimpan sebagai baris": maksudnya apa?

**Jawaban:** Setiap variabel hidrometeorologi (misalnya hujan 24 jam, NDVI, backscatter VV) **tidak dijadikan kolom**, melainkan **satu baris tersendiri** di `region_observations`, dengan `band_id` menunjuk ke tabel master `spectral_bands`.

**Ilustrasi:**

❌ *Kalau variabel jadi kolom (bentuk tidak normal):*
```
tanggal    | kecamatan | rain_24h | rain_72h | ndvi   | ...
2026-10-07 | Bayah     | 0,7465   | 4,4018   | 0,6985 | ...
```
✅ *Rancangan skripsi (variabel sebagai baris):*
```
region | band     | obs_date   | value
Bayah  | RAIN_24H | 2026-10-07 | 0,7465
Bayah  | RAIN_72H | 2026-10-07 | 4,4018
Bayah  | NDVI     | 2026-10-07 | 0,6985
```

**Keuntungannya:**
1. **Variabel baru tidak mengubah skema.** Cukup menambah satu baris di `spectral_bands`, tanpa `ALTER TABLE`.
2. Ketiga satelit punya frekuensi berbeda (GPM harian, MODIS harian dengan banyak awan, Sentinel-1 6–12 hari). Kalau dijadikan kolom, banyak sel kosong. Sebagai baris, hanya data yang ada yang disimpan.
3. Setiap baris bisa punya `valid_fraction`, `run_type`, dan `source_product_id` sendiri, sehingga mutu dan asal-usul tercatat per variabel.

**"11" berasal dari** jumlah record tabel master `spectral_bands` = **11** (Tabel 4.23). Variabel yang disebut di skripsi:
- **Sentinel-1:** VV, VH (dB)
- **MODIS:** FLOOD (genangan), NDVI, NDWI
- **GPM IMERG:** RAIN_24H, RAIN_72H, RAIN_7D, RAIN_30D
- **Turunan:** WATER_CHANGE

🔎 Yang disebut eksplisit di naskah baru 10 kode. **Cek isi `spectral_bands` di basis data** untuk nama variabel ke-11 sebelum sidang, supaya bisa menyebut kesebelasnya.

**Sumber:** hal. 70 (Tabel 4.15 UNF dan kalimat "Variabel disimpan sebagai baris, bukan kolom"); hal. 78 (Tabel 4.23: spectral_bands 11); hal. 87 (pipeline per satelit); hal. 98–99 (RAIN_24H hingga RAIN_30D); hal. 106 dan 109; Lampiran H hal. 167 (daftar band di kamus data).

---

### D4. 22 VIEW: apa itu VIEW?

**Jawaban:** **VIEW adalah "tabel virtual"**, yaitu kueri SELECT yang disimpan di basis data dan dibaca seperti tabel. VIEW tidak menyimpan data sendiri. Di skripsi ini VIEW yang dipakai adalah **VIEW biasa (tidak di-materialize)**, sehingga **selalu membaca data terbaru** dari tabel sumbernya dan **tidak termasuk redundansi**.

**Fungsi VIEW di skripsi ini:**
1. **Mewujudkan user views (pandangan pengguna) per peran:** setiap peran hanya melihat kolom dan rentang waktu yang dibutuhkannya.
2. **Bagian dari keamanan (lapis basis data):** **batas waktu per peran ditegakkan di dalam VIEW** berdasarkan role basis data yang aktif, bukan hanya di menu aplikasi. Contoh: `v_citra_scenes` membatasi Pengunjung 30 hari, Relawan 365 hari, peran lain semua. Pengunjung tidak bisa membaca `region_observations` langsung, hanya lewat `v_public_lokasi_obs`.
3. **Menyederhanakan kueri analitik**, misalnya `v_evaluasi_alert` yang menghitung HIT/MISS/FALSE_ALARM.

**Contoh VIEW utama (Tabel 4.25):** `v_citra_scenes`, `v_public_lokasi_obs`, `v_public_kejadian` (tanpa kolom pencatat), `v_hujan_harian_kecamatan` (hujan dan kategori BMKG), `v_alert_aktif`, `v_evaluasi_alert`, `v_ringkasan_kualitas`, `v_kelengkapan_data`, `v_log_login`, `v_log_unduhan`.

**Sumber:** hal. 59–61 (sequence diagram, v_citra_scenes); hal. 77 (jumlah 22 VIEW); hal. 80 (Tabel 4.25); hal. 84 (VIEW tidak di-materialize); hal. 103–104 (Tabel 4.35 kasus 5 dan 8).

---

### D5. Dapat angka dari mana 72.850?

**Jawaban:** **72.850 = jumlah record tabel `region_observations` per 24 Oktober 2026**, mencakup data **1 Januari 2024 sampai 22 Oktober 2026**. Angka ini dihitung langsung dari basis data yang berjalan, dengan skrip `database/db_manifest.sql` yang mencetak jumlah record per tabel.

**Asal-usul angkanya:**
- Data dimuat lewat **backfill** GPM dan MODIS (ke `region_observations` dan `alert_events`), lalu backfill Sentinel-1 per lintasan. Sesudah itu data bertambah dari Job Hidromet harian.
- Rata-rata bertambah **sekitar 70 record per hari** sejak 1 Januari 2024.
- 🔎 Cek kasar: 1 Jan 2024 – 22 Okt 2026 ≈ 1.026 hari × ±71 record/hari ≈ 72.850. Sekitar 70 record/hari itu kira-kira 10 kecamatan × beberapa variabel per hari.

**Antisipasi pertanyaan "kok di halaman lain 73.530?"** Skripsi memakai **dua titik pengambilan data**: angka per **24 Oktober 2026** (naskah awal) dan per **25 November 2026** (diambil dari server produksi saat revisi, 73.530 nilai). Keduanya memang bisa berbeda, dan hal ini dijelaskan di subbab 4.3.2.

**Sumber:** hal. 6 (batasan 3: data 1 Jan 2024 – 22 Okt 2026); hal. 78 (Tabel 4.23 dan "sekitar 70 record per hari"); hal. 84 (db_manifest.sql); hal. 89 (73.530 per 25 Nov 2026); hal. 91 (4.3.2, dua titik pengambilan data); hal. 109 (Simpulan 1).

---

## BAGIAN E: Slide 15

### E1. Apa itu SHA-256?

**Jawaban:** SHA-256 adalah **fungsi hash** yang menghasilkan "sidik jari" berkas sepanjang **64 karakter heksadesimal** (di skema disimpan sebagai `char(64)`). Kalau isi berkas berubah sedikit saja, nilai checksum-nya berubah. Di skripsi ini SHA-256 dipakai sebagai **checksum pemeriksa keutuhan berkas**.

**Penerapannya:**
1. **Setiap berkas keluaran** (COG, HDF5, dll.) dicatat di `data_products` beserta **checksum SHA-256**-nya.
2. **Setiap transformasi** di `data_lineage` mencatat **checksum masukan dan keluaran**.
3. **Manfaat:** perubahan berkas setelah diproses dapat dideteksi dengan **menghitung ulang checksum** lalu membandingkannya.
4. Token API juga disimpan sebagai **prefiks + hash SHA-256**, sehingga isi basis data yang tercuri tidak bisa langsung dipakai.

**Dasar teori:** checksum terbukti efektif mendeteksi kesalahan data [43], dan tingkat ketidakcocokan checksum dipakai sebagai indikator integritas data yang dapat diaudit [44].

**Kejujuran (Simpulan 2):** pengujian membuktikan **kewajiban pencatatan** checksum. **Pemeriksaan ulang otomatis terhadap berkas di disk belum dijalankan.** Checksum membuktikan **keutuhan**, bukan **akurasi** nilai.

⚠️ Pengetahuan umum: SHA-256 termasuk keluarga SHA-2, bersifat satu arah (tidak bisa dibalik ke isi berkas), dan peluang dua berkas berbeda menghasilkan hash yang sama sangat kecil.

**Sumber:** hal. 4 (rantai lineage dan checksum); hal. 18–19 (2.2.8 teori checksum); hal. 84 (Tabel 4.27 token SHA-256); hal. 88–89 (4.3.1, Gambar 4.27); hal. 109 (Simpulan 2); Lampiran J hal. 183 (`sha256 char(64)`).

---

### E2. 226 constraint itu maksudnya apa? Kenapa 226?

**Jawaban:** Constraint adalah **aturan yang ditegakkan langsung oleh DBMS** untuk menolak data yang salah. **226 adalah total seluruh constraint di skema akhir:**

| Jenis | Jumlah | Fungsi |
|---|---|---|
| PRIMARY KEY | 43 | Satu per tabel (43 tabel), menjamin entity integrity |
| FOREIGN KEY | 80 | Menjaga hubungan antartabel (referential integrity) |
| UNIQUE | 36 | Mencegah duplikat, mis. (region_id, band_id, obs_date) |
| CHECK | 67 | Membatasi nilai, mis. valid_fraction 0–1, quality_score 0–100 |
| **Total** | **226** | |

**Kenapa 226?** Angka ini **bukan target**. Ia **hasil hitung dari katalog skema** setelah semua aturan bisnis diterjemahkan ke basis data. Jumlah PK = 43 karena ada 43 tabel; FK, UNIQUE, dan CHECK mengikuti relasi dan aturan yang dibutuhkan.

**Contoh constraint penting:**
- `chk_alert_ack_pair`: `acknowledged_by` dan `acknowledged_at` harus terisi atau kosong **bersamaan**, sehingga tidak ada peringatan yang "sudah ditindaklanjuti" tanpa diketahui pelakunya.
- `chk_scene_invalidation`: menonaktifkan scene **wajib** disertai alasan.
- `chk_dataset_job_status`: status job di luar state machine ditolak.
- Uraian kejadian wajib 10–4000 karakter.

**Ditambah trigger:** `trg_obs_range` **menolak nilai observasi di luar batas fisik** variabelnya (`spectral_bands.valid_min/valid_max`), misalnya curah hujan negatif akibat kesalahan pengolahan. Skema juga memuat 29 trigger, 162 indeks, dan 3 policy RLS.

**Prinsipnya:** aturan bisnis ditegakkan **di basis data, bukan hanya di aplikasi**. Pembuktiannya: uji integritas (`test_database`, `test_schema_comments`, `test_audit`) seluruhnya lulus.

**Sumber:** hal. 18–19 (teori integrity constraint); hal. 66 (trg_obs_range); hal. 73 (43 PK, 80 FK, 36 UNIQUE, 67 CHECK; Tabel 4.17); hal. 77–78 (226 constraint, 162 indeks, 29 trigger, 3 policy); hal. 99 (uji integritas); hal. 109 (Simpulan 2).

---

### E3. COG VV/VH itu apa?

**Jawaban:**
- **COG** di skripsi adalah **tier atau format berkas raster akhir** per band yang siap dipakai (urutan tier: RAW → ALIGNED → DESPECKLED → INDICES/ACCUMULATED → **COG** → FUSED). COG inilah yang dinilai mutunya dan menjadi dasar **agregasi zonal** ke `region_observations`. Nilai per kecamatan menyimpan `source_product_id` yang menunjuk ke COG asalnya.
  ⚠️ Pengetahuan umum (kepanjangan tidak tertulis di skripsi): COG = **Cloud Optimized GeoTIFF**, yaitu GeoTIFF yang tersusun dalam tile dan memiliki overview, sehingga bagian tertentu bisa dibaca tanpa membuka seluruh berkas.
- **VV dan VH** adalah **polarisasi radar Sentinel-1** (produk GRD IW, resolusi sekitar 10 m), satuan dB.
  ⚠️ Pengetahuan umum: **VV** = dipancarkan vertikal, diterima vertikal (ko-polarisasi). **VH** = dipancarkan vertikal, diterima horizontal (polarisasi silang). Air tenang memantulkan sinyal menjauhi satelit, sehingga tampak gelap (backscatter rendah). Karena itu kedua polarisasi dipakai untuk mendeteksi genangan.
  Di skripsi: Tran dkk. memilih **polarisasi silang VH** untuk pemetaan air permukaan [29], sedangkan Global Flood Monitoring memproses citra Sentinel-1 **VV** [31].

**Alur Gambar 4.27 (contoh satu scene Sentinel-1):**
RAW → (CROP: kalibrasi dan potong AOI) → ALIGNED → (LEE_FILTER 7×7) → DESPECKLED → (GOLD_EXPORT) → **COG VV/VH** → QUALITY_ANALYTICS → `quality_metrics`.
Setiap kotak adalah satu baris `data_products` (lokasi berkas + SHA-256), dan setiap panah adalah satu baris `data_lineage`.

**Sumber:** hal. 10 (Tabel 2.1: Tran VH, GFM VV); hal. 13–14 (2.2.2 Sentinel-1, distorsi, VH); hal. 36 (Tabel 3.4: GRD IW VV dan VH, ±10 m); hal. 79 (tier raster); hal. 87–89 (Gambar 4.26 pipeline, Gambar 4.27 lineage).

---

## BAGIAN F: Slide 16

### F1. 165 uji akses? Kok bisa sebanyak itu?

**Jawaban:** 165 adalah jumlah kasus di berkas uji otomatis **`test_rbac_api`**, yang **mencoba setiap endpoint API dengan setiap peran**. Kasusnya banyak karena yang diuji adalah **kombinasi endpoint × peran**, bukan satu per fitur. Untuk setiap pasangan dipastikan bahwa peran yang berhak diizinkan dan peran yang tidak berhak ditolak (401/403).

**Yang istimewa:** pengujian ini juga mencakup **lapis basis data dengan pemeriksaan peran di API dimatikan**. Hasilnya, akses yang tidak berhak **tetap ditolak oleh basis data** (`DB_PERMISSION_DENIED`). Ini membuktikan RM4: kontrol akses ditegakkan di basis data, bukan hanya di API. Karena otomatis (pytest), seluruh 165 kasus dapat diulang setiap kali kode berubah.

🔎 Skripsi tidak merinci 165 menjadi jumlah endpoint × jumlah peran. Kalau ditanya rinciannya, buka `tests/test_rbac_api.py`.

Ditambah **`test_role_reset` (2 kasus, 25 Nov 2026)**: memastikan koneksi yang dipakai ulang **tidak membawa peran transaksi sebelumnya**, baik setelah COMMIT maupun setelah ROLLBACK.

**Sumber:** hal. 103 (4.3.4.4); hal. 103–104 (Tabel 4.35); hal. 106 (Tabel 4.37); hal. 111 (Simpulan 4); Lampiran K hal. 188 (`tests/test_rbac_api.py` 165 kasus, 165 lulus).

---

### F2. 390 sel matriks? Apa itu sel matriks, kok bisa mencapai 390?

**Jawaban:** **Matriks GRANT** adalah tabel rancangan hak akses: **baris = objek basis data (tabel/VIEW), kolom = role**. Isi tiap sel = hak **SELECT (S), INSERT (I), UPDATE (U), DELETE (D)** yang seharusnya dimiliki role itu pada objek itu (Tabel 4.26).

**Satu sel = satu pasangan (objek, role).** Skrip `tests/security/grant_matrix.sql` mencocokkan **390 sel objek × role** di basis data yang berjalan dengan matriks rancangan. Yang dicocokkan adalah **hak efektif**, termasuk hak yang diwarisi, pada setiap tabel dan VIEW.

🔎 **Kenapa 390?** Hitungan yang konsisten dengan skripsi: **(43 tabel + 22 VIEW) × 6 role = 65 × 6 = 390**. Enam role sesuai kolom Tabel 4.26: PUBLIC, USER, ANALYST, DATA_ENGINEER, ADMIN, ETL. Verifikasi di skrip `grant_matrix.sql` sebelum sidang.

**Selain mencocokkan sel**, skrip yang sama menjalankan **operasi sungguhan dengan SET ROLE** untuk menguji GRANT tingkat kolom, RLS, tabel append-only, fungsi autentikasi, batas waktu VIEW per peran, dan memastikan `monitor_app` **tidak punya hak apa pun tanpa SET ROLE**.

**Contoh hasil (Tabel 4.35):**
- Relawan mengubah peringatan → ditolak.
- Analis mengubah severity → ditolak (GRANT kolom hanya untuk kolom tindak lanjut).
- Admin menghapus `users` → ditolak.
- 4 scene berumur 10/100/400/500 hari → Pengunjung melihat 1, Relawan 2, Analis 4.

**Sumber:** hal. 83 (Tabel 4.26 matriks GRANT dan keterangan S/I/U/D); hal. 103–104 (4.3.4.4, Tabel 4.35); hal. 105 (grant_matrix setelah restore); hal. 111 (Simpulan 4).

---

## BAGIAN G: Slide 17

### G1. Apa itu raster?

**Jawaban:** Di skripsi, **raster = berkas citra satelit** (COG, HDF5, PNG). Berkas ini **disimpan di filesystem di luar basis data selama satu tahun bergulir (365 hari)**. Basis data **hanya menyimpan metadata, lokasi berkas, dan checksum**-nya.

⚠️ Pengetahuan umum: raster adalah data spasial berbentuk **grid piksel**. Setiap piksel menyimpan satu nilai (mis. curah hujan, backscatter) untuk satu sel di permukaan bumi. Lawannya data **vektor** (titik, garis, poligon), misalnya batas kecamatan.

**Kenapa raster tidak disimpan di DB:** volumenya besar. Yang disimpan permanen hanya **nilai ringkasan per kecamatan** (sekitar 70 baris per hari). Setelah 365 hari raster dihapus tanpa diarsipkan, tetapi baris `data_products` hanya ditandai `is_valid = false`, sehingga lineage tetap utuh.

**Sumber:** hal. 6 (batasan 3); hal. 11–12 (Tabel 2.2 pertambahan volume); hal. 48 (filesystem di luar batas sistem); hal. 79; hal. 89–90 (masa simpan 365 hari).

---

### G2. Apa itu FastAPI dan REST API?

**Jawaban:**
- **REST API** (*Representational State Transfer Application Programming Interface*) adalah gaya arsitektur antarmuka yang memungkinkan **interoperabilitas, rancangan modular, dan integrasi lintas platform**. Di sistem ini, REST API adalah **pintu akses ke basis data**: aplikasi web dan skrip lain (dengan **token API**) mengambil dan mengirim data lewat endpoint HTTP seperti `GET /api/citra/areas/{id}/scenes`.
- **FastAPI** (versi 0.115.5, dengan peladen **Uvicorn** 0.32.1) adalah **kerangka (framework) Python untuk membangun REST API**. Dokumentasi API otomatis tersedia dalam format **OpenAPI di `/docs`**.

**Peran dalam keamanan:** API terhubung ke PostgreSQL sebagai `monitor_app` (NOINHERIT, tanpa hak sendiri). Setiap request dijalankan dalam satu transaksi yang diawali **`SET LOCAL ROLE monitor_<peran>`**, sehingga basis data menegakkan hak sesuai pengguna yang masuk.

⚠️ Pengetahuan umum: REST memakai metode HTTP (GET membaca, POST membuat, PUT/PATCH mengubah, DELETE menghapus) dan umumnya mengirim data dalam format JSON.

**Sumber:** hal. 20 (2.2.13 REST API); hal. 24 (Tabel 2.4: FastAPI dan Uvicorn); hal. 47–48 (batas sistem, token API); hal. 59–61 (sequence diagram); hal. 80–82; hal. 86–87 (arsitektur, OpenAPI /docs).

---

### G3. Apa bedanya Leaflet dan MapLibre?

**Yang tertulis di skripsi:** keduanya pustaka JavaScript untuk **antarmuka web dan peta**. **Leaflet 1.9.4** dan **MapLibre GL 4.7.1** dipakai bersama, dengan aplikasi web disebut memakai **"Leaflet dan MapLibre 3D"**. Ada halaman **3D AOI** khusus untuk Relawan ke atas. Keduanya sumber terbuka dan gratis, sesuai kriteria biaya karena GMLS organisasi relawan.

⚠️ Pengetahuan umum (perbedaan teknis tidak dibahas di skripsi):

| Aspek | Leaflet | MapLibre GL |
|---|---|---|
| Teknologi gambar | DOM/Canvas, ringan | **WebGL** (memakai GPU) |
| Jenis peta | Peta **2D**, cocok untuk tile raster dan overlay GeoJSON sederhana | **Vector tile**, mendukung kemiringan, rotasi, **3D/terrain** |
| Kelebihan | Sederhana, ringan, banyak plugin | Visual 3D, halus untuk data besar |
| Di sistem ini | Peta 2D Beranda, citra, kejadian | Tampilan **3D AOI** |

**Kalimat untuk sidang:** "Leaflet saya pakai untuk peta 2D yang ringan seperti Beranda dan citra. MapLibre saya pakai untuk tampilan 3D AOI karena berbasis WebGL. Keduanya open source."
🔎 Pastikan pembagian halaman ini sesuai kode aplikasi.

**Sumber:** hal. 23–24 (Tabel 2.4 dan paragraf sesudahnya); hal. 84–85 (Tabel 4.29: halaman 3D AOI); hal. 87 (Leaflet dan MapLibre 3D).

---

### G4. (Konteks slide 17) Arsitektur empat lapis

1. **Penyedia data resmi:** ESA CDSE (Sentinel-1), NASA LANCE/LAADS (MODIS), NASA GES DISC (GPM IMERG).
2. **Lapisan ETL Python:** dikendalikan APScheduler dengan advisory lock. Menjalankan Job Hidromet harian, siklus Live Sentinel-1, laporan periodik, prakiraan, dan Job Dataset (sesuai permintaan).
3. **Penyimpanan:** PostgreSQL 18 + PostGIS (43 tabel, 22 VIEW, GRANT, RLS, audit), ditulis ETL sebagai `monitor_etl`; filesystem untuk COG, HDF5, PNG, PDF.
4. **Aplikasi:** REST API FastAPI (sebagai `monitor_app` + SET LOCAL ROLE) dan aplikasi web HTML/CSS/JS (Leaflet dan MapLibre). Surel dikirim melalui SMTP eksternal.

**Sumber:** hal. 86–87 (Gambar 4.25).

---

## BAGIAN H: Slide 18

### H1. Apa itu 50/100/150? Dapat dari mana? Cara ukurnya gimana?

**Jawaban:** 50, 100, dan 150 mm adalah **ambang curah hujan harian menurut kriteria intensitas hujan BMKG**, dipakai sebagai **aturan peringatan** di tabel `alert_rules`.

**Kriteria BMKG (hujan harian):**

| Kategori BMKG | Rentang | Kelas peringatan BMKG | Severity di sistem |
|---|---|---|---|
| Ringan | 0,5 – < 20 mm | – | – |
| Sedang | 20 – < 50 mm | – | – |
| **Lebat** | **50** – < 100 mm | Waspada | INFO |
| **Sangat lebat** | **100** – 150 mm | Siaga | WARNING |
| **Ekstrem** | > **150** mm | Awas | CRITICAL |

**Dari mana:** pemeriksaan dokumen kriteria intensitas hujan harian BMKG [60], [61]. Kelas Waspada, Siaga, dan Awas pada peta peringatan BMKG sejalan dengan ambang lebat, sangat lebat, dan ekstrem, sehingga ketiganya dijadikan tingkat severity. Bedanya, peringatan BMKG disajikan **per kabupaten per dasarian**, sedangkan sistem ini menghitung **harian per kecamatan**.

**Cara ukur:**
1. Hujan harian diambil dari **GPM IMERG** (prioritas run Final, lalu Late, lalu Early; resolusi 0,1° ≈ 11 × 11 km).
2. Nilai per kecamatan dihitung dengan **agregasi zonal**: rata-rata berbobot **luas irisan sel grid dengan poligon kecamatan**, dikalikan **kosinus lintang** (pendekatan luas di permukaan bumi). Tidak memakai satu sel terdekat, karena satu kecamatan hanya tercakup 1–6 sel grid.
3. Setiap hari pukul **02.00 WIB**, Job Hidromet membandingkan RAIN_24H dengan `alert_rules` yang aktif. Bila melewati ambang, baris `alert_events` dibuat (**satu kali per aturan, kecamatan, dan hari**, dijaga UNIQUE).
4. **Uji batas (Tabel 4.32 no. 9):** 49,99 mm → tanpa peringatan. 100 mm → INFO dan WARNING. 151 mm → INFO, WARNING, dan CRITICAL. Lulus.

**Posisi keluaran:** penyediaan peringatan dini cuaca ekstrem adalah **kewenangan BMKG** [62], jadi keluaran sistem ini **informasi pendukung, bukan peringatan dini resmi**. GPM juga cenderung **meremehkan hujan ekstrem** [10], sehingga peringatan diposisikan sebagai indikasi.

**Sumber:** hal. 6 (batasan 4–5); hal. 15–17 (keterbatasan GPM); hal. 29 (1–6 sel grid per kecamatan); hal. 33–34 (3.3.3 kriteria BMKG dan Gambar 3.5); hal. 49 (Tabel 4.6–4.7: alert_rules 50, 100, 150 mm); hal. 56–57 (Job Hidromet); hal. 87–88 (agregasi zonal); hal. 100 (Tabel 4.32 no. 9).

---

### H2. 62 dari 67 yang berhasil? Yang gagal apa saja? Kenapa 67?

**Jawaban:** Ini hasil **uji coba aplikasi oleh 13 responden** (27 Okt – 5 Nov 2026), sebagai **pelengkap evaluasi fungsional**. Responden terdiri dari 3 peserta program pengabdian masyarakat di GMLS dan 10 mahasiswa non-teknik yang mewakili masyarakat awam. Perangkat: 7 ponsel, 5 laptop, 1 keduanya.

**Kenapa 67?** Ada 6 skenario × 13 responden = 78 kesempatan. Sebanyak **11 tidak dicoba**: S2 = 1, S5 = 5, S6 = 5 (S5 dan S6 tugas Analis dan bersifat pilihan). **78 − 11 = 67 percobaan.**

| Skenario | Berhasil | Dengan kesulitan | Belum berhasil | Tidak dicoba | Kemudahan |
|---|---|---|---|---|---|
| S1 Melihat keadaan di lokasi | 13 | 0 | 0 | 0 | 4,31 |
| S2 Mengatur pemberitahuan surel | 7 | 1 | **4** | 1 | 3,75 |
| S3 Melihat citra satelit | 13 | 0 | 0 | 0 | 4,54 |
| S4 Melihat riwayat kejadian | 12 | 0 | **1** | 0 | 4,54 |
| S5 Mencatat kejadian (Analis) | 8 | 0 | 0 | 5 | 4,50 |
| S6 Menindaklanjuti peringatan (Analis) | 8 | 0 | 0 | 5 | 4,62 |

Berhasil = 13 + 8 + 13 + 12 + 8 + 8 = **62** (92,5%, termasuk 1 yang berhasil dengan kesulitan). Rata-rata kemudahan **4,36/5**. Sebanyak **9 responden menilai layak dipakai, 4 layak dengan perbaikan, 0 tidak layak.**

**Yang gagal (5 percobaan, Tabel 4.34):**
1. **4 percobaan di S2 (surel):** server uji coba **belum diberi pengaturan SMTP**, sehingga penyimpanan alamat surel ditolak dengan kode `MAIL_NOT_CONFIGURED`. Log mencatat 14 percobaan menyimpan surel dan seluruhnya ditolak. Satu responden juga tidak tahu harus login dulu. Kegagalan dialami responden dari kedua kelompok.
2. **1 percobaan di S4 (riwayat kejadian):** daftar kejadian **kosong**. Satu-satunya catatan dibuat pukul 19.00 dan dihapus pukul 19.01 WIB.

**Intinya:** kelima kegagalan **disebabkan sisi sistem (konfigurasi server dan data uji)**, bukan kesalahan rancangan basis data. Perbaikan berurutan: (1) atur SMTP di server produksi dan uji ke kotak masuk sungguhan, (2) muat kejadian dari sumber resmi, (3) tambah petunjuk login dan perbaiki keterbacaan.

**Sumber:** hal. 35 (3.3.6); hal. 39–40 (Tabel 3.7 skenario); hal. 100–102 (4.3.4.3, Tabel 4.33, Tabel 4.34); hal. 107 dan 110 (Simpulan 3); Lampiran F hal. 146–147.

---

## BAGIAN I: Slide 21

### I1. Integritas dan fungsional itu apa, dan bagaimana angka 1.183 didapatkan?

**Jawaban:**
- **Integritas (integrity):** menguji bahwa **aturan basis data benar-benar ditegakkan**, yaitu PRIMARY KEY, FOREIGN KEY, CHECK, UNIQUE, trigger, dan COMMENT pada setiap objek. Berkas ujinya: `test_database` (25 kasus), `test_schema_comments` (5), `test_audit` (12).
- **Fungsional (functional):** menguji bahwa **keluaran setiap fitur sesuai kebutuhan**, dengan skenario **black-box melalui REST API**. Penguji membandingkan hasil aktual dengan hasil yang diharapkan tanpa melihat kode. Contohnya login salah 5× → akun terkunci 15 menit; peringatan ditindaklanjuti dua kali → 409 `ALERT_ALREADY_ACKED`; backfill lebih dari 366 hari → 422.

**Asal angka 1.183/1.185:** angka ini **jumlah otomatis dari pytest** yang dijalankan 24 Oktober 2026 terhadap **basis data uji terpisah** (tidak mengubah data produksi). Lama eksekusi 150 detik.
- Total **1.185 kasus** = jumlah kasus dari 60 berkas uji (rinciannya di Lampiran K): unit, API, RBAC, dan ETL.
- **1.183 lulus, 0 gagal, 2 dilewati.** Yang dilewati ada di `test_hydromet_aggregate` karena **membutuhkan berkas shapefile COD-AB** yang tidak disertakan di lingkungan uji. Dilewati bukan berarti gagal.
- Siklus perbaikan: run 8 Oktober 2026 (1.140 lulus) menemukan **2 kegagalan** (kode galat `OUTSIDE_RASTER_WINDOW` belum diterjemahkan dan pemeriksa CSS salah memecah selektor). Keduanya diperbaiki sebelum run akhir, sesuai umpan balik Testing → Implementation pada Gambar 3.4.
- Catatan: 1.185 juga memuat 165 kasus RBAC (keamanan). `test_role_reset` (2 kasus) dijalankan terpisah dan **tidak termasuk** dalam 1.185.

**Sumber:** hal. 21 (2.2.14 black-box); hal. 30 (umpan balik Gambar 3.4); hal. 38–39 (Tabel 3.6); hal. 96–97 (Gambar 4.34); hal. 99–100 (4.3.4.2, Tabel 4.32); hal. 111 (Simpulan 5); Lampiran K hal. 187–188.

---

### I2. Kueri < 2 ms itu apa?

**Jawaban:** Artinya **median waktu eksekusi kelima kueri inti (Q1–Q5) di PostgreSQL semuanya di bawah 2 milidetik**, tepatnya **0,31–1,15 ms**. Ini hasil evaluasi **query**.

Rinciannya: Q1 0,45; Q2 0,31; Q3 1,15; Q4 1,06; Q5 0,65 ms.

**Pelengkap:**
- **Q6** (rekap bulanan seluruh tabel, 2,3 juta baris) = 579 ms. Ini **bukan** bagian dari "< 2 ms", karena memang kueri rekap besar.
- **Throughput** 8.204 kueri per detik pada 8 klien.
- Untuk kueri ber-indeks, kedua DBMS sama-sama di bawah 2 ms hingga 2,3 juta baris.
- Hasil divalidasi: jumlah baris sama di kedua DBMS dan luas Q3 selisih maksimal 0,1%.

**Kenapa cepat:** indeks dirancang dari pola akses (Tabel 4.24): GiST untuk spasial, B-tree DESC untuk deret waktu terbaru, indeks parsial untuk peringatan aktif. Rencana eksekusinya diperiksa dengan `EXPLAIN`.

**Sumber:** hal. 74 (Tabel 4.18); hal. 76; hal. 79–80 (Tabel 4.24); hal. 105 (4.3.4.5); hal. 111 (Simpulan 5).

---

### I3. Keamanan 165 + 390 itu apa?

**Jawaban:** Keamanan diuji di **dua tingkat**:
- **165** = kasus uji **tingkat API** (`test_rbac_api`): setiap endpoint dicoba dengan setiap peran, termasuk dengan pemeriksaan peran di API dimatikan. Hasilnya, basis data tetap menolak akses yang tidak berhak. **Semua lulus.**
- **390** = sel **matriks GRANT tingkat basis data** (`grant_matrix.sql`): hak efektif S/I/U/D setiap role pada setiap tabel dan VIEW cocok dengan rancangan. **Semua cocok.**

Ditambah 2 kasus `test_role_reset`. Lihat detail di **F1** dan **F2**.

**Sumber:** hal. 103–104; hal. 106 (Tabel 4.37); hal. 111 (Simpulan 4).

---

### I4. Bagaimana pencadangan dan pemulihan bisa identik?

**Jawaban:** "Identik" artinya **isi basis data hasil pemulihan sama persis dengan aslinya**. Pengujian dilakukan 23 Oktober 2026 dengan PostgreSQL 18.6 terhadap **salinan basis data produksi** (44 tabel, 146.541 baris):

| Skenario | Langkah | Hasil |
|---|---|---|
| **Backup dan restore** | `pg_dump -Fc` → buat basis data kosong → `pg_restore` → bandingkan isi | **Lulus:** jumlah objek dan baris identik; **MD5 seluruh baris** 44 tabel, sequence, constraint, dan 163 indeks sama; restore 4 detik |
| Hak akses setelah restore | `grant_matrix.sql` dijalankan di basis data hasil restore | Lulus |
| **Proses mati saat backfill** | Backfill 10 tanggal **dihentikan paksa dengan `kill -9`**, lalu dijalankan ulang | **Lulus 3 dari 3:** hanya 2 tanggal sisa yang dikerjakan, **tanpa duplikat dan tanpa nilai salah** |
| Kunci dipegang proses lain | Advisory lock dipegang dulu, lalu job dijalankan | Lulus: job dicatat `SKIPPED_LOCKED`; backfill ditolak 409 `BACKFILL_RUNNING` |
| Backup terjadwal | Tugas `pg_dump` harian dijalankan manual | Berhasil: 5,0 MB dalam 1,3 detik, dapat dibaca `pg_restore` |

**Cara membuktikan "identik":** jumlah objek dan baris dibandingkan, lalu **hash MD5 seluruh baris** tiap tabel dihitung dan dicocokkan. Kalau satu baris saja berbeda, hash-nya berbeda.

**Kenapa backfill tanpa duplikat:** pekerjaan **dapat diulang dengan aman**. Tanggal yang sudah `COMPLETED` dilewati, dan kunci unik mencegah baris ganda. Jadi pemulihan tidak hanya bergantung pada cadangan.

**Di luar cakupan (diakui):** *point-in-time recovery* tidak diuji karena pengarsipan WAL tidak diaktifkan. Berkas raster tidak dicadangkan karena dapat dibangkitkan ulang dari sumber resmi, sedangkan angka per kecamatan tetap tersimpan di basis data.

🔎 **Antisipasi:** bila ditanya "kenapa 44 tabel dan 163 indeks, bukan 43 dan 162?", skripsi tidak menjelaskan selisih ini. Uji backup memakai salinan produksi 23 Oktober, sedangkan hitungan 43 tabel dan 162 indeks berasal dari skema 24 Oktober. Cek di basis data tabel atau indeks tambahan apa yang ada di salinan produksi.

**Sumber:** hal. 20 (2.2.12); hal. 39 (Tabel 3.6 kriteria); hal. 105–106 (4.3.4.6, Tabel 4.36, Tabel 4.37); hal. 111 (Simpulan 5).

---

## BAGIAN J: BONUS

### J1. Kenapa memilih topik ini? (masalah, urgensi, dan penelitian terdahulu)

**Masalah nyata di GMLS** (wawancara Ketua GMLS, 16 Oktober 2026, dan observasi):
1. Perhatian GMLS mencakup **semua jenis bencana**, termasuk banjir di dekat sungai serta **banjir bandang dan longsor akibat hujan lebat**. Penelitian sebelumnya di GMLS baru membahas **gempa** [21] dan **tsunami** [22].
2. Informasi BMKG lewat Are You In Sys **hanya menunjukkan area berpotensi hujan**, belum spesifik ke lokasi warga.
3. GMLS **tidak mencatat kejadian sendiri**, dan data BNPB menurut narasumber "tidak rapi dan tidak konsisten".
4. Observasi data GMLS (data_humanity, SIGAP DESA): data yang ada hanya kependudukan, kawasan rawan, dan gempa-tsunami. **Data hidrometeorologi per kecamatan belum dimiliki sama sekali.**
5. Akibatnya (diagram sebab-akibat): kondisi hidrometeorologi **tidak terpantau terstruktur dan peringatan tidak dapat dievaluasi**.

**Urgensi dari penelitian terdahulu:**
- Pengelolaan bencana makin bergantung pada data. Infrastruktur penyimpanan data, penginderaan jauh, dan SIG mendukung keputusan [1]. Sistem pengelolaan data yang tidak memadai menghambat manajemen bencana digital [3].
- **Pulau Jawa:** frekuensi banjir naik rata-rata **13,18% per tahun sejak 2012**, dan sebagian wilayah tidak punya data memadai karena keterbatasan penyimpanan data [4]. Kondisi hidrometeorologi perlu dipantau **berkala**, bukan hanya saat kejadian [4].
- Data satelit **terbuka** (CDSE [6]), tetapi tiap sensor punya keterbatasan: Sentinel-1 menangkap rata-rata 58% kejadian banjir di Eropa vs Sentinel-2 28% [7], dan GPM meremehkan hujan ekstrem [10]. Karena itu **perlu banyak sumber**, dan gabungan multi-sensor terbukti memberi gambaran lebih lengkap [11], [12].
- Penggabungan data tidak sederhana (distorsi Sentinel-1 [13], ARD butuh infrastruktur besar [14]). **Basis data geospasial terintegrasi** direkomendasikan karena mengurangi duplikasi dan mempercepat keputusan [15].
- Integrasi perlu **tata kelola (lineage)** [16]–[18] dan **RBAC** [19], [20].

**Celah penelitian:** belum ditemukan penelitian yang merancang basis data hidrometeorologi **multi-satelit berkelanjutan per wilayah administrasi**, lengkap dengan **lineage dan RBAC**, bagi komunitas mitigasi di Lebak Selatan.

**Sumber:** hal. 1–5 (1.1 Latar Belakang); hal. 25 (profil multi-bahaya); hal. 27–28 (3.1.3); hal. 32–33 (observasi data_humanity); hal. 42–44 (As-Is, 5W1H, Gambar 4.2); Lampiran D hal. 141–143 (notulen).

---

### J2. Apa manfaat praktisnya? (siapa yang terbantu dan bagaimana)

| Pihak | Bagaimana terbantu |
|---|---|
| **GMLS (organisasi)** | Mendapat **satu sumber data hidrometeorologi per kecamatan yang terpusat dan dapat ditelusuri asal-usulnya**, melengkapi visualisasi gempa dan dasbor tsunami yang sudah ada |
| **Relawan dan pengurus GMLS** | Kondisi hujan per kecamatan dan peringatan didapat **lewat web dan surel tanpa harus mengolah data satelit sendiri**. Bisa berlangganan kecamatan tertentu |
| **Masyarakat / Pengunjung** | **Pantau Lokasi**: kondisi kecamatan tempat ia berada (Normal/Waspada/Tinggi), citra, dan grafik 30 hari, dengan bahasa saran yang mudah dipahami |
| **Analis GMLS** | Menindaklanjuti peringatan, mencatat kejadian beserta sumber dan status verifikasi, dan **menilai ketepatan peringatan** (hit/miss/false alarm) lewat `v_evaluasi_alert`. Hal ini tidak mungkin di sistem lama |
| **Data Engineer** | Memantau kesehatan data: mutu, kelengkapan, backfill, dataset historis |
| **Administrator** | Mengatur akun, aturan ambang, dan wilayah, serta melihat jejak audit |
| **Wilayah lain** | Cakupan wilayah disimpan sebagai **data, bukan kode**, sehingga rancangan dapat diadaptasi |
| **Akademis** | Contoh penerapan DBSDLC pada data geospasial multi-satelit, termasuk lineage dan RBAC di tingkat basis data |

Sistem ini **melengkapi** aplikasi GMLS yang lain dan tidak menggantikannya. Laporan warga tetap lewat Are You In Sys, data penduduk tetap di SIGAP DESA.

**Sumber:** hal. 7–8 (1.4.2 Manfaat); hal. 26–27 (Tabel 3.1, batas sistem); hal. 45–46 (To-Be); hal. 48 (Tabel 4.5 user views); hal. 49–50 (Tabel 4.7 K1–K6).

---

### J3. Apa bukti datamu valid? (asal, cara uji, kelemahan)

**1. Asal data:**
- Satelit **hanya dari layanan resmi penyedia**: Sentinel-1 dari **ESA CDSE**, MODIS Terra/Aqua dari **NASA LANCE dan LAADS DAAC**, GPM IMERG dari **NASA GES DISC**.
- Batas wilayah dari **COD-AB (BPS melalui OCHA/HDX)**. Ambang dari **kriteria resmi BMKG**.
- Kebutuhan pengguna dari **Ketua GMLS** dan dikonfirmasi lewat kuesioner.

**2. Cara uji keutuhan dan ketertelusuran:**
- **226 constraint + trigger `trg_obs_range`** menolak data yang melanggar aturan atau di luar batas fisik. Uji integritas seluruhnya lulus.
- **Checksum SHA-256** setiap berkas dan setiap transformasi.
- **Lineage:** setiap nilai dapat ditelusuri lewat `source_product_id` → `data_lineage` → `processing_jobs` → scene/granule asal.
- **Penanda mutu:** `valid_fraction` disimpan. Bila porsi teramati kurang dari 10%, nilai **disimpan kosong (NULL)** agar data hilang tidak terbaca sebagai nol. Ada juga `quality_metrics` per scene.
- GPM **Late/Early diganti Final** (lebih akurat) lewat pembaruan mingguan.
- Benchmark: hasil kueri dicocokkan dengan hasil seharusnya (Q3 selisih ≤ 0,1%). Backup identik dengan MD5.

**3. Kelemahan (wajib disampaikan jujur):**
- Ketertelusuran membuktikan **asal-usul dan keutuhan, bukan akurasi**. **Nilai hidrometeorologi belum divalidasi** terhadap pos hujan BMKG atau pengamatan genangan di lapangan. Akurasi GPM di Indonesia masih merujuk penelitian terdahulu [5], [10].
- GPM: 1 sel ≈ 11 × 11 km, lebih luas dari Kecamatan Cilograng (±94,9 km²), dan cenderung meremehkan hujan ekstrem.
- MODIS: per 25 Nov 2026, **79,2% nilai genangan kosong** (8.131 dari 10.260) karena awan. Median porsi teramati nilai yang mencapai ambang waspada hanya 27–30%.
- **Ketepatan peringatan belum bisa dinilai**: 210 peringatan (203 INFO, 7 WARNING), tetapi belum ada kejadian nyata terverifikasi. Hasil `v_evaluasi_alert` (0 hit, 7 false alarm, 2 miss) **berasal dari entri uji** sehingga belum bermakna.
- Raster dihapus setelah 365 hari: **48.150 dari 73.530 nilai** sudah menunjuk ke berkas yang dihapus, sehingga perhitungan zonal tidak bisa diulang tanpa mengunduh ulang. Versi produk (mis. IMERG V07) belum disimpan sebagai kolom.
- Benchmark DBMS memakai **data sintetis**.

**Sumber:** hal. 6 (batasan 2); hal. 17 (keterbatasan GPM, valid_fraction); hal. 36 (Tabel 3.4); hal. 66 dan 73 (constraint, trigger); hal. 88–90 (valid_fraction, lineage, retensi, versi); hal. 92–93 (evaluasi peringatan); hal. 107–108 (4.4, keterbatasan); hal. 109–110 (Simpulan 2).

---

### J4. Kenapa metodenya seperti ini? Bukankah ada metode lain?

**Kesesuaian dengan rumusan masalah:**
- Penelitian mengikuti **jalur Design and Implementation pada peminatan Database**, yang berfokus pada kebutuhan, perancangan konseptual, logikal, fisik, integritas, keamanan, dan implementasi basis data. **DBSDLC** paling cocok karena dibuat khusus untuk **pengembangan basis data**, mencakup fase perancangan basis data [23], dan memiliki tahap **DBMS Selection** sendiri.
- Keempat RM bertanya "**bagaimana merancang**...". Setiap RM dijawab oleh tahap DBSDLC tertentu, dan hasilnya dapat ditunjuk per subbab (Tabel 4.1). Contoh: user views (System Definition) → VIEW dan matriks GRANT (desain fisik) → RM4.
- **UML** melengkapi pemodelan fungsional (use case, activity, sequence). Class diagram tidak dipakai karena struktur data sudah digambarkan dengan ERD.
- **5W1H** untuk analisis masalah, karena lazim dipakai mengidentifikasi hambatan proses kerja [63].
- **Black-box** untuk evaluasi fungsional, karena menilai fungsi dari sudut pandang pengguna [55].

**Batasan metodologi:** evaluasi dibatasi pada **enam evaluasi minimum** jalur Design and Implementation. Uji coba pengguna hanya pelengkap.

**Metode lain yang mungkin dipakai tetapi tidak dipakai:**

| Alternatif | Alasan tidak dipakai |
|---|---|
| DBSDLC hanya sampai konseptual dan logikal (seperti [23]) | Tidak cukup menjawab RM4 dan RM2, yang butuh desain fisik dan implementasi (role, trigger, checksum). Penelitian ini sampai implementasi |
| **MongoDB (NoSQL)** | Hanya dinilai dari fitur karena **tidak mendukung foreign key**, sehingga skemanya tidak bisa dibuat setara dan lineage tidak bisa ditegakkan |
| **MySQL** | Dibandingkan langsung, skor 3,05 vs 4,90 (lihat C1) |
| **Platform awan** seperti Google Earth Engine (DETER-R), datacube GFM, openEO | Dibangun di atas platform awan berskala besar, sedangkan GMLS komunitas relawan. Penelitian ini memakai **satu basis data relasional berskala komunitas** dengan perangkat lunak sumber terbuka dan gratis |
| Metode prototype + SUS (seperti Wong dkk. [22]) | Fokus penelitian ini basis data, bukan dasbor. Prototyping tetap dipakai sebagai tahap ke-8 DBSDLC, dan penilaian pengguna memakai skenario tugas dan kuesioner |
| ⚠️ Waterfall, Agile, dll. | Tidak dibahas di skripsi. Jawaban umum: metode tersebut untuk perangkat lunak secara umum, sedangkan DBSDLC punya tahap khusus basis data (desain konseptual-logikal-fisik dan DBMS Selection) |

**Sumber:** hal. 5–7 (RM dan batasan 8); hal. 10–12 (Tabel 2.1–2.2); hal. 21–23 (2.3); hal. 24 (perangkat lunak gratis); hal. 29–31 (3.2); hal. 36 (3.4.1, MongoDB); hal. 38 (black-box); hal. 41 (Tabel 4.1); hal. 74 (MongoDB 7); hal. 107.

---

### J5. Kenapa kami harus meluluskan Anda?

**1. Masalahnya nyata.**
Masalah ditemukan langsung dari wawancara Ketua GMLS dan pemeriksaan data GMLS: **tidak ada satu pun data hidrometeorologi per kecamatan**, tidak ada catatan kejadian, dan peringatan **tidak pernah bisa dievaluasi**. Masalah dianalisis dengan 5W1H dan diagram sebab-akibat, lalu diperkuat literatur (banjir Jawa naik 13,18% per tahun [4]).
*(hal. 3–4, 27–28, 32–33, 42–44)*

**2. Metodenya sesuai.**
Penelitian memakai **11 tahap DBSDLC lengkap** sesuai jalur Design and Implementation. Setiap tahap punya keluaran yang dapat ditunjuk (Tabel 4.1), dan setiap RM terjawab (Tabel 4.3, Simpulan 1–4). Pemilihan DBMS **diuji objektif** dengan benchmark dan **uji kepekaan bobot**, bukan hanya dipilih karena familier.
*(hal. 29–31, 41, 44–45, 73–77, 109–111)*

**3. Datanya benar dan hasilnya terbukti.**
- Data dari layanan resmi, dapat ditelusuri dengan SHA-256 dan lineage.
- **1.183/1.185 tes lulus (0 gagal)**, **165 kasus API + 390 sel GRANT lulus**, kueri inti < 2 ms, backup-restore **identik**.
- **GMLS menyetujui rancangan** (3/3, 2 dengan perbaikan).
- **62/67** percobaan pengguna berhasil, kemudahan 4,36/5.
- **Semua bukti dapat diulang**: kode, DDL, skrip uji, dan README tersedia di repositori, dan aplikasi dapat diakses daring.
*(hal. 86, 97–106, Tabel 4.37, Lampiran K dan L)*

**4. Jujur terhadap keterbatasan.**
Akurasi nilai dan ketepatan peringatan **tidak diklaim**. Keterbatasan dinyatakan terbuka dan disertai saran konkret.
*(hal. 108, 111–112)*

---

### J6. Apa bedanya dengan yang sudah ada? (minimal 3 penelitian terdekat)

| No | Penelitian | Yang mereka lakukan | Bedanya dengan penelitian ini |
|---|---|---|---|
| 1 | **Pradipta dkk. (2022) [23]** | DBSDLC untuk sistem informasi web, **hanya sampai model konseptual dan logikal** | Penelitian ini sampai **desain fisik dan implementasi**, dan diterapkan pada **data geospasial multi-satelit** yang terus bertambah, bukan data transaksional bisnis |
| 2 | **Dev dkk. (2023) [15]** | Basis data geospasial terintegrasi untuk **tata guna lahan** di Manesar, India | Penelitian ini untuk **hidrometeorologi kebencanaan**, diperbarui **setiap hari** secara otomatis, plus lineage dan RBAC |
| 3 | **Purwitasari dkk. (2025) [20]** | RBAC di PostgreSQL dengan GRANT/REVOKE, 4 role, **sistem penjualan perhiasan** | Penelitian ini menambah **SET LOCAL ROLE per transaksi, row-level security, VIEW dengan batas waktu per peran, dan trigger audit**, diterapkan pada data kebencanaan |
| 4 | **Tilung dkk. (2025) [21], Wong dkk. (2024) [22]** | Mitra yang sama (GMLS), tetapi fokus **gempa** dan **dasbor tsunami** (data relatif tetap) | Penelitian ini mengisi **bahaya hidrometeorologi** dengan **deret waktu harian** |
| 5 | **Castro-Melgar dkk. [12], Liu dkk. [11], Tran dkk. [29]** | Multi-sensor untuk **analisis satu kejadian** (banjir Valencia, kekeringan Poyang, Mekong) | Penelitian ini **pemantauan berkelanjutan**, bukan satu kejadian |
| 6 | **DETER-R [30], GFM [31], openEO/yProv4WFs [32]** | Pemantauan berkala dan provenance di **platform awan berskala besar**; provenance dibahas terpisah | Penelitian ini menyatukan **penerimaan data berkala dan lineage dalam satu basis data relasional berskala komunitas**: lineage sebagai baris yang terhubung FK, volume dikendalikan dengan ringkasan per kecamatan + raster 365 hari |

**Kebaruan:** DBSDLC diterapkan lengkap pada data hidrometeorologi multi-satelit harian per kecamatan, dengan lineage (SHA-256) dan RBAC yang ditegakkan di tingkat basis data, untuk komunitas mitigasi. Skripsi juga **menjelaskan bagian rancangan yang dapat dipakai ulang di wilayah lain**.

**Sumber:** hal. 4 (celah penelitian); hal. 9–12 (Tabel 2.1, Tabel 2.2 dan pembahasannya); hal. 107 (4.4).

---

### J7. Apa kelemahan metode kamu? (dan cara mengatasinya)

| Kelemahan | Cara mengatasi / mitigasi |
|---|---|
| **1. Bobot DBMS ditetapkan peneliti setelah PostgreSQL sudah dipakai sejak awal**, sehingga berisiko bias | Sudah diuji dengan **6 susunan bobot** (sama rata, tanpa keamanan/spasial, mengutamakan biaya, dll.), dan PostgreSQL tetap tertinggi. Pemenuhan fitur dan waktu respons dilaporkan terpisah dari skor. **Saran:** ulangi dengan bobot yang ditetapkan bersama GMLS |
| **2. Benchmark memakai data sintetis**, belum pola kueri pengguna sebenarnya | Data deterministik (seed tetap), skema setara, disk sama, hasil divalidasi. **Saran:** ulangi dengan data produksi dan `pg_stat_statements` |
| **3. Wawancara hanya satu sesi dan tidak direkam** | Didampingi dosen yang memahami GMLS. Notulen disusun dari dua catatan dan dikonfirmasi. Hasilnya **dikonfirmasi ulang lewat kuesioner tinjauan kebutuhan** oleh 3 orang GMLS |
| **4. Evaluasi ketepatan peringatan belum bisa disimpulkan** karena GMLS tidak mencatat kejadian | Mekanisme `v_evaluasi_alert` sudah siap. **Saran:** GMLS mencatat dan memverifikasi kejadian dari sumber pemerintah secara rutin, dan entri uji dihapus atau ditandai |
| **5. Nilai belum divalidasi** terhadap data lapangan | Mutu ditandai (`valid_fraction`, NULL bila < 10%), dan peringatan diposisikan sebagai informasi pendukung. **Saran:** validasi terhadap pos hujan BMKG dan catatan genangan |

Kelemahan teknis lain: aturan longsor belum aktif (ambang belum ditetapkan), pemberitahuan baru lewat surel (SMS/WhatsApp berbayar), dan raster lama tidak diarsipkan.

**Sumber:** hal. 33 (3.3.2 wawancara); hal. 37 (risiko bobot); hal. 76–77 (Tabel 4.21); hal. 108 (keterbatasan); hal. 111–112 (saran 1–9).

---

### J8. Kenapa hasilmu ada yang berbeda dengan tabel penelitian terdahulu? (tempat, waktu, sampel)

| Aspek | Penelitian terdahulu | Penelitian ini | Penjelasan perbedaan |
|---|---|---|---|
| **Kinerja PostGIS vs MySQL** | Kaptosv [27]: logistik routing, **10.000 titik**, PostgreSQL 15/PostGIS 3.3 + pgRouting; PostGIS 6,5 detik vs MySQL 58,9 detik | Pemantauan per kecamatan, **76.720 observasi, 28 poligon**, PostgreSQL 18.6/PostGIS 3.6.2; selisih dalam **milidetik**, dan **MySQL lebih cepat di Q5** | Beda **jenis kueri** (routing vs agregasi/rekursif), **ukuran sampel**, dan **versi perangkat lunak (waktu)**. Arah hasil spasial sama: PostGIS unggul (Q3 16×) |
| **Efek indeks** | Papasani [28]: **108 toko di Texas** hingga 1 juta lokasi, indeks mempercepat 19–24× | Kueri ber-indeks < 2 ms hingga 2,3 juta baris | Beda pola kueri (kedekatan titik vs deret waktu per poligon). Sama-sama menunjukkan indeks menentukan kinerja |
| **RBAC** | Purwitasari [20]: **4 role**, sistem penjualan, validasi 100% | **5 role** + monitor_app/monitor_etl, 165 + 390 uji lulus | Domain dan cakupan berbeda. Penelitian ini menambah SET LOCAL ROLE dan RLS, sehingga ruang ujinya lebih besar |
| **Ketepatan hasil** | DETER-R [30]: positif palsu < 0,2% (Amazon); Tran [29]: R² = 0,97 (Delta Mekong); GFM [31] memvalidasi terhadap kejadian | Ketepatan **belum dapat dinilai** (0 hit dari entri uji) | Mereka punya **data kejadian/rujukan**. Di Lebak Selatan **belum ada catatan kejadian terverifikasi**, dan periode data (2024–2026) masih pendek |
| **Ketersediaan data optik** | Tarpanelli [7]: di **Eropa**, Sentinel-1 menangkap 58% banjir, Sentinel-2 28% | MODIS di Lebak Selatan: **79,2% nilai genangan kosong** | **Tempat tropis yang sering berawan.** Karena itu data radar Sentinel-1 dan penanda valid_fraction diperlukan |
| **Lingkup** | Castro-Melgar [12]: satu kejadian banjir Valencia 2024 (~199 km², > 90.000 jiwa) | Pemantauan harian berkelanjutan 10 kecamatan (±1.575,8 km²) | Tujuan berbeda: analisis kejadian vs basis data pemantauan |

**Kalimat kunci:** "Perbedaan terutama berasal dari **tempat** (tropis berawan vs Eropa/Amerika), **waktu** (versi perangkat lunak dan periode data yang masih pendek), dan **sampel** (ukuran data, jenis kueri, ada atau tidaknya data kejadian rujukan). Untuk aspek yang setara, yaitu keunggulan PostGIS pada kueri spasial dan efektivitas RBAC di PostgreSQL, arah hasilnya sejalan."

**Sumber:** hal. 2 dan 10–12 (Tabel 2.1–2.2); hal. 19 (2.2.9); hal. 28–29 (luas wilayah); hal. 73–76 (benchmark); hal. 88 (MODIS 79,2%); hal. 92–93 (evaluasi peringatan); hal. 106–107 (4.4 "sejalan dengan [15], [27], [20]").

---

### J9. Kalau dilakukan di daerah lain, apakah hasilnya sama?

**Bisa sama**, kalau yang dibandingkan adalah **rancangan basis datanya**. Bagian yang **dapat dipakai tanpa perubahan**:
- Skema basis data beserta **constraint, VIEW, role, dan trigger audit**
- Tabel rujukan sumber satelit dan variabel
- Alur ETL dan agregasi zonal
- Mekanisme lineage

Cakupan wilayah disimpan sebagai **data, bukan di dalam kode**.

**Yang perlu disesuaikan** (sebagian besar cukup mengubah data dan pengaturan, bukan struktur tabel):
- Batas wilayah dan penanda kecamatan kajian (`administrative_regions.in_aoi`) dari COD-AB setempat
- Ambang peringatan di `alert_rules` (saat ini kriteria BMKG)
- Zona waktu laporan di `app_settings`
- Akun pengguna dan perannya
- **Pengecualian:** ambang tampilan genangan MODIS 1% dan 5% **masih ditulis sebagai konstanta di kode**, jadi perlu mengubah kode

**Bisa berbeda** pada **nilai dan kualitas datanya**, kalau:
1. **Ukuran wilayah lebih kecil**: sel GPM 0,1° (±11 × 11 km) bisa lebih luas dari kecamatan, sehingga nilai hanya mencerminkan hujan wilayah sekitar. Di Lebak Selatan saja satu kecamatan hanya tercakup 1–6 sel.
2. **Tutupan awan berbeda**: daerah yang lebih sering berawan membuat lebih banyak nilai MODIS kosong.
3. **Topografi atau tutupan lahan berbeda**: deteksi radar Sentinel-1 kurang andal di **kawasan perkotaan dan lereng curam**.
4. **Di luar Indonesia**: kriteria BMKG tidak berlaku, sehingga ambang harus diganti dengan kriteria lembaga setempat.
5. **Ketersediaan data kejadian**: daerah dengan catatan kejadian lebih rapi bisa langsung menilai ketepatan peringatan.

**Sumber:** hal. 4–5 (bagian yang dapat dipakai ulang dan yang perlu disesuaikan); hal. 8 (manfaat 3); hal. 13–14 (keandalan radar di perkotaan dan lereng curam); hal. 17 (sel GPM vs Cilograng); hal. 29 (1–6 sel per kecamatan); hal. 33–34 (kriteria BMKG); hal. 88 (MODIS tertutup awan).

---

### J10. Pendekatanmu kualitatif atau kuantitatif?

⚠️ **Catatan penting:** skripsi **tidak menyebut secara eksplisit** "kualitatif", "kuantitatif", atau "hipotesis". Jawaban berikut disusun dari isi metodologi skripsi.

**Jawaban yang disarankan:** "Penelitian saya adalah **penelitian terapan (rekayasa) jalur Design and Implementation**, bukan penelitian pengujian hipotesis. Pengumpulan kebutuhan bersifat **kualitatif**, sedangkan evaluasi hasil bersifat **kuantitatif**. Jadi secara praktis pendekatannya **gabungan**."

**Penjelasan:**
- **Kualitatif** di tahap analisis kebutuhan: observasi, wawancara terbuka, pemeriksaan dokumen, studi pustaka, dan 5W1H. Alasannya, kebutuhan GMLS harus digali dari konteks kerja nyata ("bukan dari asumsi peneliti"), sehingga cocok dengan pendekatan kualitatif.
- **Kuantitatif** di tahap evaluasi: jumlah tes lulus (1.183/1.185), waktu kueri (median dan p95 dalam ms), skor terbobot (4,90 vs 3,05), 165 + 390 kasus keamanan, persentase keberhasilan (62/67 = 92,5%), dan rata-rata kemudahan (4,36/5). Alasannya, keberhasilan rancangan basis data harus dapat **diukur dan diulang** (skrip otomatis, data deterministik).
- **Kenapa tidak ada hipotesis dan variabel statistik?** Rumusan masalahnya berbentuk "**Bagaimana merancang...**", yang dijawab dengan **artefak rancangan dan bukti evaluasi**, bukan dengan menguji hubungan antar-variabel. Kriteria keberhasilannya adalah **"kriteria terpenuhi"** pada enam evaluasi minimum (Tabel 3.6), bukan penerimaan atau penolakan H₀. Istilah **"variabel" di skripsi berarti variabel hidrometeorologi** (RAIN_24H, NDVI, VV, dll.), bukan variabel penelitian.
- **Kalau hanya kualitatif:** keamanan, integritas, dan kinerja tidak bisa dibuktikan secara objektif. **Kalau hanya kuantitatif** (mis. survei statistik): kebutuhan spesifik GMLS (Pantau Lokasi, bahasa saran, peringatan bukan penetapan) tidak akan tergali, apalagi narasumber kuncinya sedikit.

**Sumber (dasar penalaran):** hal. 5 (RM berbentuk "Bagaimana"); hal. 7 (batasan 8: enam evaluasi minimum); hal. 29–30 (3.2 jalur Design and Implementation); hal. 31–36 (3.3 teknik pengumpulan data); hal. 36–39 (3.4 teknik analisis, rumus skor, Tabel 3.6); hal. 96–106 (hasil kuantitatif).

---

## BAGIAN K: Diagram Basis Data (Slide Cadangan 26–40)

### K1. Apa beda diagram konseptual, logikal, normalisasi, fisik, dan fisik lengkap? Kenapa harus dibedakan?

**Jawaban singkat:** Kelimanya adalah **tahap berurutan dalam fase Database Design pada DBSDLC**. Setiap tahap menjawab pertanyaan yang berbeda, dan tingkat detailnya bertambah dari satu tahap ke tahap berikutnya:
- **Konseptual:** *data apa* yang dicatat dan bagaimana hubungannya, dalam bahasa bisnis.
- **Logikal:** *bagaimana data disusun menjadi relasi (tabel)*, tetapi belum terikat pada DBMS tertentu.
- **Normalisasi:** bagian dari desain logikal untuk memastikan *tidak ada redundansi*.
- **Fisik:** *bagaimana relasi diwujudkan di DBMS terpilih* (PostgreSQL + PostGIS), lengkap dengan tipe data, indeks, VIEW, dan keamanan.
- **Fisik lengkap:** desain fisik yang sama, tetapi untuk *seluruh 43 tabel*.

**Perbandingan:**

| Aspek | Konseptual (Gbr 4.12–4.15) | Logikal (Gbr 4.16–4.17) | Normalisasi (Gbr 4.18–4.19) | Fisik (Gbr 4.21–4.22) | Fisik lengkap (Lampiran G) |
|---|---|---|---|---|---|
| **Pertanyaan yang dijawab** | Informasi apa yang dicatat, entitas apa saja, dan bagaimana hubungannya | Relasi (tabel) apa saja, kunci apa, dan batasan integritas apa | Apakah setiap relasi bebas redundansi (1NF → 2NF → 3NF, diperiksa BCNF dan 4NF) | Bagaimana relasi dibuat di PostgreSQL 18 + PostGIS | Sama dengan fisik, untuk semua modul |
| **Nama** | Nama bisnis (OBSERVASI, WILAYAH, PERINGATAN) | Nama relasi (`region_observations`, `alert_events`) | Relasi Observasi, Wilayah, Band, Sumber | Nama tabel di basis data | Nama tabel di basis data |
| **Tipe data** | **Domain umum**: teks, bilangan, desimal, tanggal, waktu, logika, geometri | Domain umum yang **bebas dari DBMS**: integer, string, decimal, date, datetime, boolean, point | Tidak dibahas, fokus pada ketergantungan fungsional | **Tipe PostgreSQL**: int2/int4/int8, `numeric(p,s)`, `timestamptz`, `geometry(Point, 4326)`, `varchar(500)` | Tipe PostgreSQL |
| **Kunci** | **Kunci alami** (pcode, kode_band, username). **Tanpa kunci surrogate** | PK (39 surrogate, 1 alami, 3 komposit), FK, alternate key (UK) | Kunci komposit (tanggal, pcode, kode_band) | PK surrogate, FK, UNIQUE NOT NULL, ditegakkan DBMS | Sama |
| **Cakupan** | Dipecah per **area subjek**: Pemantauan (RM1, RM3), Akuisisi dan Lineage (RM2), Akses dan Jejak (RM4), plus ringkas antararea | **43 relasi dalam 6 modul**; ERD rinci untuk relasi inti M6 | Contoh relasi Observasi (data nyata 7 Okt 2026) | Relasi inti M6 dan hierarki role | **Seluruh 43 tabel**, satu diagram per modul (G.1–G.6) |
| **Isi tambahan** | Kardinalitas dan nama relasi (Crow's Foot) | Entitas lemah, multiplicity, batasan integritas (Tabel 4.17) | Ketergantungan parsial dan transitif | Indeks (GiST, B-tree, parsial), 22 VIEW, 5 role, GRANT, RLS, trigger audit | FK ke modul lain ditandai pada kolom tanpa garis |
| **Ditinjau oleh** | **GMLS**, sebagai daftar informasi yang dicatat dalam bahasa awam (kuesioner bagian 2) | **GMLS**, sebagai aturan pencatatan dalam bahasa sehari-hari | Peneliti | Pengujian otomatis | Pengujian otomatis |
| **Hal.** | 61–67 | 68–73 | 70–72 | 77–84 | 148–153 |

**Contoh satu entitas di setiap tahap (Observasi):**
- **Konseptual:** entitas **OBSERVASI** dengan atribut tanggal (tanggal), nilai (desimal), fraksi_valid (desimal), dan run_GPM (teks). Tidak punya kunci tunggal karena identitasnya ditentukan relasinya ("diamati di" WILAYAH, "nilai dari" VARIABEL).
- **Normalisasi:** dari UNF (banyak variabel dalam satu sel) ke 1NF dengan kunci (tanggal, pcode, kode_band). Atribut wilayah dan band dipindah keluar (2NF), lalu kabupaten dan sumber dipindah keluar (3NF).
- **Logikal:** relasi `region_observations` dengan FK `region_id` dan `band_id`, alternate key **(region_id, band_id, obs_date)**, dan domain umum decimal/date.
- **Fisik:** `obs_id bigint` (PK surrogate), `value numeric(10,4)`, `valid_fraction numeric(5,4)`, `obs_date date`, `computed_at timestamptz`, indeks `idx_obs_date_band`, dan trigger `trg_obs_range` untuk batas fisik nilai.

**Kenapa harus dibedakan:**
1. **Mengikuti metode.** DBSDLC membagi Database Design menjadi desain konseptual, logikal, dan fisik [25], [26]. Tiap tahap punya kegiatan sendiri (hal. 22–23).
2. **Memisahkan "apa" dari "bagaimana".** Model konseptual dan logikal sengaja **bebas dari DBMS**. Karena itu, perbandingan PostgreSQL dan MySQL bisa dilakukan dengan adil di antara desain logikal dan fisik. Tahap **DBMS Selection berada di antara desain logikal dan fisik** karena DBMS yang dipilih menentukan dialek SQL, tipe data, dan fitur keamanan yang tersedia (hal. 41). Kalau DBMS-nya diganti, cukup desain fisik yang diubah.
3. **Pembacanya berbeda.** Konseptual dan logikal **ditinjau bersama GMLS**, yang bukan orang teknis, dengan diterjemahkan ke bahasa sehari-hari. Contohnya, aturan "peringatan dicatat sekali per kecamatan per hari" mewakili UNIQUE pada `alert_events`. Desain fisik ditujukan untuk implementasi dan diuji dengan skrip.
4. **Kesalahan ketahuan lebih awal.** Model konseptual divalidasi terhadap 8 transaksi pengguna (Tabel 4.13), dan hasilnya tidak perlu ada entitas tambahan. Normalisasi menghilangkan redundansi sebelum tabel dibuat.
5. **Agar terbaca.** 43 tabel tidak mungkin terbaca dalam satu diagram A4. Karena itu konseptual dipecah per area subjek, logikal dan fisik dipecah per modul, dan diagram fisik lengkapnya ditaruh di Lampiran G.
6. **Ketertelusuran.** Entitas konseptual dipetakan ke tabel fisik (Tabel 4.10), dan kunci alami konseptual tetap ada di desain fisik sebagai alternate key (Tabel 4.11). Jadi hasil akhir bisa ditelusuri kembali ke kebutuhannya.

**Kalimat untuk sidang:** "Konseptual menjawab data apa yang dicatat dan saya tinjau bersama GMLS. Logikal menyusunnya menjadi relasi yang dinormalisasi sampai 3NF, masih bebas dari DBMS. Setelah DBMS Selection memilih PostgreSQL, baru desain fisik menerjemahkannya ke tipe data, indeks, VIEW, dan role PostgreSQL. Diagram fisik di Bab IV hanya modul inti M6, sedangkan versi lengkap 43 tabelnya ada di Lampiran G."

**Sumber:** hal. 18 (2.2.7); hal. 22–23 (tahap Database Design); hal. 41 (Tabel 4.1, DBMS Selection di antara logikal dan fisik); hal. 61–67 (desain konseptual, Tabel 4.10–4.13); hal. 68–73 (desain logikal, normalisasi, Tabel 4.14–4.17); hal. 77–84 (desain fisik, Gambar 4.21–4.22); Lampiran G hal. 148–153.

---

## BAGIAN L: Pendalaman (Pertanyaan Lanjutan)

Bagian ini menjawab pertanyaan lanjutan setelah membaca bagian A–K. Penandanya sama: ⚠️ = pengetahuan umum (tidak tertulis di skripsi), 🔎 = inferensi atau hitungan sendiri.

---

### L0. Kenapa penelusuran lineage penting sampai dijadikan rumusan masalah (RM2)? Bukankah ada rumusan masalah lain yang lebih penting?

**Jawaban singkat:** RM2 bukan pilihan bebas. RM2 lahir dari **masalah nyata GMLS** dan dari **sifat datanya sendiri**. Tanpa lineage, angka hasil RM1 tidak bisa dipercaya atau diperiksa ulang. Jadi RM2 bukan "lebih penting" dari RM lain, melainkan **prasyarat agar hasil RM1 dan RM3 layak dipakai**.

**Alasan dari skripsi:**
1. **Masalah kepercayaan data adalah keluhan utama mitra.** Ketua GMLS menilai data bencana BNPB "tidak rapi dan tidak konsisten". GMLS butuh data yang **dapat ditelusuri asal-usulnya**. Kalimat masalah di skripsi: "GMLS belum memiliki data hidrometeorologi per wilayah yang **tersimpan dan dapat ditelusuri asal-usulnya**". Di diagram sebab-akibat, masalah "asal-usul dan mutu data tidak dapat ditelusuri" dipetakan langsung ke RM2 (Tabel 4.3). *(hal. 3–4, 28, 44)*
2. **Data satelit melewati banyak tahap pengolahan.** Sentinel-1 harus melalui kalibrasi, penapisan speckle, koreksi medan, dan pemotongan wilayah, dan setiap tahap menghasilkan citra antara yang berbeda. **Hasil akhirnya hanya dapat dipercaya bila urutan tahap dan parameternya tercatat.** Skripsi menyebut ini sebagai alasan langsung mencatat lineage. *(hal. 13)*
3. **Tiga sumber dengan versi dan run berbeda.** GPM punya run Early, Late, dan Final yang nilainya bisa ditimpa. MODIS bisa memakai produk NRT atau standar. Tanpa pencatatan, tidak bisa diketahui angka di layar berasal dari versi yang mana. *(hal. 89–90)*
4. **Raster dihapus setelah 365 hari.** Setelah berkasnya hilang, **lineage adalah satu-satunya bukti** dari mana angka berasal. Per 25 Nov 2026, 48.150 dari 73.530 nilai sudah menunjuk ke berkas yang dihapus. *(hal. 89)*
5. **Peringatan harus bisa dipertanggungjawabkan.** Karena peringatan GMLS hanya berupa saran (pengumuman resmi adalah ranah pemerintah), GMLS harus bisa menunjukkan **angka apa, dari satelit mana, dan diolah bagaimana** yang memicu sebuah peringatan. *(hal. 28, 33–34)*
6. **Didukung literatur.** Lineage sebagai metadata terstruktur adalah bagian tata kelola ETL [16]–[18], dan provenance diperlukan untuk reprodusibilitas [32]. *(hal. 3, 19, 11–12)*

**Kenapa bukan RM lain seperti akurasi atau model prediksi?** Penelitian ini mengikuti **jalur Design and Implementation peminatan Database**. RM harus menyangkut perancangan basis data: integrasi (RM1), integritas dan ketertelusuran (RM2), penyajian (RM3), dan keamanan (RM4). Keempatnya sesuai dengan enam evaluasi minimum jalur ini. Validasi akurasi dan model prediksi adalah topik penginderaan jauh atau machine learning. Topik itu **sengaja dibatasi** (batasan 5) dan dijadikan saran (saran 4). *(hal. 6–7, 29, 111–112)*

**Kalimat untuk sidang:** "Lineage saya angkat karena masalah utama GMLS adalah data yang tidak bisa dipercaya. Data satelit melewati banyak tahap, ada versi Early, Late, dan Final, dan berkasnya dihapus setelah setahun. Tanpa lineage, angka per kecamatan tidak bisa dipertanggungjawabkan, termasuk angka yang memicu peringatan."

---

### L1. 3NF, BCNF, dan 4NF: apa bedanya, dan kenapa akhirnya 3NF? Apa beda konseptual, logikal, dan fisik?

**a. Bentuk normal secara umum** ⚠️ (definisi umum; skripsi hanya menyebut namanya di hal. 18)

| Bentuk normal | Syarat | Masalah yang dihilangkan | Contoh sederhana |
|---|---|---|---|
| **1NF** | Setiap sel bernilai tunggal, tidak ada grup berulang | Banyak nilai dalam satu sel | Beberapa variabel dalam satu sel dipecah per baris |
| **2NF** | 1NF + setiap atribut non-kunci bergantung pada **seluruh** kunci, bukan sebagian | Ketergantungan parsial | Nama kecamatan hanya bergantung pada pcode, bukan pada (tanggal, pcode, band), jadi dipindah |
| **3NF** | 2NF + tidak ada atribut non-kunci yang bergantung pada atribut non-kunci lain | Ketergantungan transitif | kecamatan → kabupaten, jadi kabupaten dipindah |
| **BCNF** (Boyce–Codd Normal Form) | Lebih ketat dari 3NF: **setiap determinan harus kunci kandidat** | Determinan yang bukan kunci, termasuk yang menentukan bagian dari kunci | Jarang terjadi; muncul bila ada lebih dari satu kunci kandidat yang saling tumpang tindih |
| **4NF** | BCNF + tidak ada **multivalued dependency** (ketergantungan bernilai banyak) yang tidak berasal dari kunci | Dua daftar independen dalam satu tabel yang menghasilkan kombinasi berulang | Satu prakiraan punya banyak titik (langkah 1–30) **dan** banyak skor model. Kalau disimpan dalam satu tabel, setiap titik dipasangkan dengan setiap skor |

Intinya: **3NF dan BCNF** mengatasi ketergantungan fungsional (A menentukan **satu** nilai B). **4NF** mengatasi ketergantungan bernilai banyak (A menentukan **sekumpulan** nilai B, yang tidak terkait dengan kumpulan C).

**b. Kenapa "akhirnya 3NF"?** Lebih tepat dikatakan: **target dekomposisinya 3NF, dan hasilnya diperiksa sampai BCNF dan 4NF.**
- 3NF dipilih sebagai target karena dekomposisi ke 3NF **selalu bisa dibuat lossless dan tetap mempertahankan ketergantungan**. BCNF tidak selalu bisa mempertahankan ketergantungan [40]. Karena itu skripsi menulis "3NF, serta BCNF **bila memungkinkan**". *(hal. 18)*
- Hasil pemeriksaan (Tabel 4.16): tabel inti memenuhi 3NF, BCNF, dan 4NF. Untuk 4NF, `band_forecast_points` dan `band_forecast_scores` **sengaja dipisah** agar bebas dari multivalued dependency. Itulah contoh (d) pada tabel di atas. *(hal. 70, 72)*
- **Satu pengecualian yang disengaja:** salinan historis di `alert_events` (redundansi terkendali). *(hal. 72, 84)*
- Jadi, kalau ditanya "kenapa tidak 4NF?", jawab: "Sudah diperiksa sampai 4NF dan terpenuhi. Yang saya tulis sebagai target memang 3NF, karena 3NF menjamin dekomposisi lossless dan mempertahankan ketergantungan."

**c. Konseptual, logikal, dan fisik secara umum** ⚠️

| | Konseptual | Logikal | Fisik |
|---|---|---|---|
| Pertanyaan | Data **apa** yang dicatat? | Disusun menjadi **relasi (tabel)** seperti apa? | Dibuat **di DBMS tertentu** dengan cara apa? |
| Bergantung pada model data (relasional, dokumen) | Tidak | **Ya** (relasional) | Ya |
| Bergantung pada DBMS (PostgreSQL, MySQL) | Tidak | **Tidak** | **Ya** |
| Isi | Entitas, atribut, relasi, kardinalitas | Tabel, PK/FK, normalisasi, constraint | Tipe data DBMS, indeks, VIEW, role, penyimpanan |
| Pembaca | Pengguna atau pemilik bisnis | Perancang basis data | Pengembang dan DBA |

**d. Pada project ini:** penjelasan lengkapnya ada di **BAGIAN K (K1)**. Ringkasnya:
- **Konseptual:** entitas OBSERVASI, WILAYAH, PERINGATAN dengan domain "teks, desimal" dan kunci alami. Ditinjau GMLS dalam bahasa awam.
- **Logikal:** 43 relasi dalam 6 modul dengan FK dan alternate key, dinormalisasi. Masih bebas DBMS.
- **Fisik:** `numeric(10,4)`, `timestamptz`, `geometry(Point, 4326)`, indeks GiST, 22 VIEW, 5 role, dan GRANT di PostgreSQL 18 + PostGIS.

---

### L2. Bagaimana menjawab penentuan "bibit" (seed 20260929) pada slide 10? Dosen butuh dasar yang lebih jelas, kalau bisa dengan referensi.

**Konteks:** benchmark PostgreSQL vs MySQL memakai **data sintetis** yang dibangkitkan `benchmark/generate.py` dengan pembangkit acak Python (`random.Random`) ber-**seed 20260929**. *(hal. 37; Lampiran J hal. 183–184)*

**Pisahkan dua pertanyaan, karena jawabannya berbeda:**

**1. Kenapa memakai seed (bibit acak) yang tetap?** → Ini yang **punya dasar kuat**.
- Dengan seed tetap, **setiap pembangkitan menghasilkan data yang identik** (skripsi hal. 37, 183–184). Akibatnya:
  - kedua DBMS diuji dengan data yang **persis sama**, sehingga perbandingannya adil;
  - "hasil yang seharusnya" bisa dihitung lebih dulu dari CSV dan dicocokkan dengan keluaran kedua DBMS (mis. Q4 harus HIT 68, MISS 14, FALSE_ALARM 147; hal. 186);
  - orang lain (termasuk penguji) dapat **mengulang** benchmark dan mendapat data yang sama.
- **Referensi pendukung** ⚠️ (belum ada di daftar pustaka skripsi, perlu ditambahkan bila dipakai):
  - G. K. Sandve, A. Nekrutenko, J. Taylor, and E. Hovig, "Ten simple rules for reproducible computational research," *PLoS Computational Biology*, vol. 9, no. 10, e1003285, 2013, doi: 10.1371/journal.pcbi.1003285. **Aturan 6: "For analyses that include randomness, note underlying random seeds."** *(Catatan: terbit 2013, di luar batas 5 tahun; pakai sebagai rujukan prinsip saat menjawab lisan.)*
  - Dokumentasi resmi Python, modul `random`: seed yang sama menghasilkan urutan bilangan acak yang sama (https://docs.python.org/3/library/random.html).

**2. Kenapa angkanya 20260929?** → **Nilainya sendiri tidak punya makna statistik**, dan memang tidak perlu punya.
- Seed hanyalah label titik awal pembangkit acak. Angka apa pun valid, asalkan **tetap dan dicatat**. Yang penting adalah **ditetapkan sebelum pengujian dan tidak diganti-ganti** untuk mencari hasil yang menguntungkan.
- 🔎 20260929 berbentuk tanggal (29 September 2026), kemungkinan tanggal pembuatan skrip. **Pastikan alasan sebenarnya** dan sampaikan apa adanya, misalnya "seed saya ambil dari tanggal pembuatan skrip agar mudah diingat; nilainya tidak memengaruhi kesimpulan".
- **Cara memperkuat jawaban:** tunjukkan bahwa kesimpulan tidak bergantung pada seed. Data dibuat dengan aturan yang mengikuti kondisi nyata: hujan dari distribusi **gamma** dengan musim basah Desember–Februari, peluang 1% hujan ekstrem 80–180 mm, dan 80% kejadian terverifikasi *(Lampiran J hal. 184)*. Perbedaan terbesar juga **tidak berasal dari data acak**, melainkan dari **fitur**: MySQL tidak punya SET LOCAL ROLE penuh dan RLS, dan Q3 gagal dengan galat 3516. Hal itu terjadi berapa pun seed-nya. ⚠️ Distribusi gamma memang lazim dipakai untuk memodelkan curah hujan harian (pengetahuan umum klimatologi; belum dirujuk di skripsi).
- 🔎 **Saran tambahan bila sempat:** jalankan ulang benchmark dengan 2–3 seed lain dan tunjukkan bahwa urutan hasilnya sama. Ini bukti terkuat bahwa seed tidak menentukan hasil.

**Angka lain di benchmark yang mungkin ikut ditanya:**
- **28 kecamatan:** 🔎 grid 7 × 4 = 28 poligon; Kabupaten Lebak memang terdiri atas 28 kecamatan. Cek apakah itu alasan rancangannya. 10 di antaranya ditandai AOI, sama dengan wilayah kajian. *(Lampiran J hal. 184)*
- **76.720 observasi** = 10 kecamatan × 7 band × 1.096 hari (1 Jan 2023 – 31 Des 2025).
- **30 kali, 5 pemanasan, 3 run, median dan p95:** pemanasan agar cache terisi sehingga yang diukur adalah kondisi stabil; median dipakai karena tahan terhadap nilai pencilan. ⚠️ Prosedur ini praktik umum benchmark dan belum dirujuk di skripsi (lihat Daftar_Angka_dan_Sumbernya.md bagian C9).

---

### L3. Lima poin perbandingan (Q1–Q5) itu dapat dari mana? Kenapa itu yang dibandingkan? Bagaimana cara kerja dan pengujiannya secara rinci?

**a. Asal kelima kueri:** skripsi menyatakan **kerangka acuan disusun dari kebutuhan nyata sistem dan rumusan masalah** *(hal. 36)*. Setiap kueri mewakili **satu pola akses yang benar-benar dijalankan aplikasi**:

| Kueri | Fitur nyata yang diwakili | RM | Kriteria bobot yang diukur |
|---|---|---|---|
| Q1 Pivot hujan | Beranda, "statistik hari ini" untuk semua kecamatan | RM3 | Analitik |
| Q2 Tren 30 hari | Grafik 30 hari di detail lokasi | RM1, RM3 | Analitik (deret waktu) |
| Q3 Irisan spasial | Agregasi per poligon kecamatan dan luas geodesik | RM1 | **Kueri spasial (20%)** |
| Q4 Evaluasi peringatan | `v_evaluasi_alert` (hit, miss, false alarm) | RM3 | Analitik dan skala (15%) |
| Q5 Lineage rekursif | Penelusuran asal-usul sampai berkas mentah | RM2 | Integritas relasional dan rekursif (10%) |

Ditambah uji pelengkap: **Q6** (rekap seluruh tabel untuk skalabilitas), **konkurensi** (banyak pengguna), **penulisan** (insert dan upsert ETL), dan **F1–F3** (fitur keamanan untuk RM4).

**b. Kenapa kelima itu?** Bersama-sama, kelimanya **mencakup keempat RM** dan **semua jenis operasi berat** di sistem: agregasi, deret waktu, spasial, join antartabel dengan jendela waktu, dan rekursi. Kueri sederhana seperti "SELECT satu baris" tidak dipilih karena tidak membedakan DBMS.

**c. Cara kerja tiap kueri:**
- **Q1 (pivot):** basis data menyimpan satu baris per variabel. Q1 "memutar" baris menjadi kolom: untuk setiap kecamatan dan tanggal tertentu, `max(value) FILTER (WHERE band_code = 'RAIN_24H')` mengambil nilai hujan 24 jam, dan seterusnya untuk RAIN_72H, RAIN_7D, RAIN_30D, NDVI. `GROUP BY` menyatukannya menjadi satu baris per kecamatan. Hasil: 10 baris × 5 kolom nilai.
- **Q2 (tren):** `WHERE region_id = ? AND band_code = ? AND obs_date BETWEEN ? AND ?` lalu `ORDER BY obs_date`. Memakai indeks (obs_date, band_code). Hasil: 30 baris.
- **Q3 (spasial):** `ST_Intersects` mencari kecamatan yang beririsan dengan poligon uji (memakai indeks spasial). `ST_Intersection` memotong poligonnya, lalu `ST_Area(...::geography)` menghitung **luas di permukaan bumi dalam km²**, bukan dalam derajat. Hasil: 12 kecamatan dengan luas irisan.
- **Q4 (evaluasi):** (1) ambil peringatan WARNING/CRITICAL, (2) ambil kejadian banjir terverifikasi, (3) pasangkan bila kecamatannya sama dan kejadian terjadi 0–3 hari setelah peringatan. HIT = kejadian yang berpasangan, MISS = kejadian tanpa pasangan, FALSE_ALARM = peringatan tanpa pasangan.
- **Q5 (rekursif):** `WITH RECURSIVE` mulai dari satu produk, lalu berulang kali mencari induknya di `data_lineage` sampai 6 tingkat (DERIVED → FUSED → COG → DESPECKLED → ALIGNED → RAW).
*(Teks SQL lengkap: Lampiran J hal. 184–185)*

**d. Langkah pengujian secara rinci:**
1. **Siapkan dua DBMS di satu mesin:** PostgreSQL 18.6 + PostGIS 3.6.2 (port 5433) dan MySQL 8.0.40 (port 3307), dengan konfigurasi bawaan, buffer 128 MB, dan data directory di **HDD yang sama**. *(hal. 74; Lampiran J hal. 184)*
2. **Buat skema setara:** 6 tabel dengan kolom, PK, FK, UNIQUE, CHECK, dan indeks yang sama. Perbedaannya hanya sintaks. *(Lampiran J hal. 183)*
3. **Bangkitkan data** dengan seed tetap menjadi CSV, lalu muat CSV **yang sama** ke kedua DBMS. Basis data dibuat ulang pada **setiap run**.
4. **Hitung "hasil yang seharusnya"** langsung dari CSV tanpa DBMS.
5. **Jalankan setiap kueri:** 5 kali pemanasan (tidak dicatat), lalu 30 kali diukur. Ulangi dalam **3 run terpisah**.
6. **Catat median dan persentil ke-95** waktu eksekusi.
7. **Validasi:** jumlah baris hasil di kedua DBMS harus sama dengan hasil seharusnya (Q1 10/10, Q2 30/30, Q3 12/12, Q4 3/3, Q5 6/6), dan luas Q3 cocok per kecamatan dengan selisih ≤ 0,1%. Kueri yang cepat tetapi hasilnya salah tidak dianggap menang.
8. **Konversi ke skor 1–5** per kriteria (Tabel 4.20), lalu hitung skor terbobot dan uji kepekaan bobot.
*(hal. 36–37, 73–77; Lampiran J hal. 183–186)*

---

### L4. 72.850 itu jumlah sel, kolom, hari, atau data per hari? Berapa per hari?

**Jawaban:** 72.850 adalah **jumlah baris (record)** di tabel `region_observations`. **Satu baris = satu nilai untuk satu kecamatan, satu variabel, dan satu tanggal.** Jadi bukan jumlah hari, bukan jumlah kolom, dan bukan jumlah sel.

**Rinciannya:**
- Periode: 1 Januari 2024 – 22 Oktober 2026 = **±1.026 hari**.
- Rata-rata **±70 baris per hari** (skripsi hal. 78), atau ±7 nilai per kecamatan per hari untuk 10 kecamatan.
- 🔎 **Perkiraan komposisi** (hitungan sendiri, tidak tertulis di skripsi; cek dengan kueri `GROUP BY band_id`):

| Sumber | Variabel | Perkiraan | Baris (kira-kira) |
|---|---|---|---|
| GPM IMERG (harian) | RAIN_24H, RAIN_72H, RAIN_7D, RAIN_30D | 4 × 10 kec × ±1.026 hari | ±41.000 |
| MODIS (harian, sebagian NULL karena awan) | FLOOD, NDVI, NDWI | 3 × 10 kec × ±1.026 hari | ±30.800 |
| Sentinel-1 (per lintasan, 6–12 hari) | VV, VH, dll. | Sedikit | ±1.000 |
| **Total** | | | **±72.800** |

  Komposisi ini cocok dengan total 72.850. Data MODIS per 25 Nov 2026 tercatat 10.260 nilai genangan (hal. 88), sejalan dengan 1 variabel × 10 kecamatan × ±1.026 hari.
- **Baris dengan nilai kosong (NULL) tetap dihitung.** Kalau porsi teramati < 10%, barisnya tetap dibuat dengan `value` NULL, supaya tercatat bahwa hari itu sudah diolah tetapi tidak teramati. *(hal. 88)*

*(Sumber: hal. 6, 66, 78, 88, 91, 109)*

---

### L5. Kenapa SHA-256, bukan yang lain? Apakah setiap data satelit punya SHA-256, dan kalau datanya dicuri, SHA-256 tidak sesuai sehingga data tidak bisa dipakai?

**a. Siapa yang punya SHA-256?** Bukan "setiap data satelit" dari penyedia, melainkan **setiap berkas yang diproses dan dicatat sistem ini**. Setiap baris `data_products` (RAW, ALIGNED, DESPECKLED, COG, FUSED, dll.) menyimpan checksum SHA-256 berkasnya. Setiap baris `data_lineage` menyimpan checksum masukan dan keluaran. *(hal. 4, 88–89)*

**b. Koreksi pemahaman tentang pencurian:**
- **Checksum tidak mencegah pencurian dan tidak mengunci data.** Kalau berkas disalin (dicuri) **tanpa diubah**, checksumnya **tetap sama**, dan berkas itu tetap bisa dibuka siapa saja.
- **Yang dideteksi checksum adalah perubahan isi berkas**, baik karena rusak (korup saat disimpan atau dipindahkan), diganti, maupun dimanipulasi. Caranya: hitung ulang SHA-256 berkas di disk, lalu bandingkan dengan yang tersimpan di `data_products`. Kalau berbeda, berkas sudah berubah sejak diproses. *(hal. 89, 109)*
- **Perlindungan dari akses tidak sah dilakukan oleh RBAC** (role, GRANT, RLS), bukan oleh checksum. *(RM4)*
- **Satu-satunya kaitan SHA-256 dengan "pencurian" di skripsi** adalah token API. Token disimpan sebagai **hash SHA-256**, sehingga kalau isi basis data dicuri, token tidak bisa langsung dipakai karena hash tidak bisa dibalik menjadi token aslinya. *(hal. 84)*
- **Kejujuran:** pencatatan checksum sudah diuji, tetapi **pemeriksaan ulang otomatis berkas di disk belum dijalankan** (Simpulan 2, hal. 109).

**c. Kenapa SHA-256, bukan MD5 atau SHA-1?** ⚠️ Pengetahuan umum (skripsi tidak membahas alasan pemilihannya):

| Algoritma | Panjang | Status |
|---|---|---|
| MD5 | 128 bit | **Sudah dapat dibuat tabrakan** (dua isi berbeda dengan hash sama) sejak 2004 → tidak layak untuk bukti keutuhan |
| SHA-1 | 160 bit | Tabrakan praktis ditunjukkan pada 2017 ("SHAttered") → sudah ditinggalkan |
| **SHA-256** (keluarga SHA-2) | 256 bit (64 karakter heksa) | Standar NIST **FIPS 180-4**; belum ada tabrakan yang diketahui; didukung bawaan Python (`hashlib`) dan PostgreSQL (`pgcrypto`) |
| SHA-3, BLAKE2/3 | – | Juga aman; BLAKE lebih cepat, tetapi SHA-256 lebih umum dan sudah jadi standar |

Rujukan yang bisa ditambahkan: NIST, *FIPS PUB 180-4: Secure Hash Standard*, 2015, doi: 10.6028/NIST.FIPS.180-4.

Catatan: uji backup memakai **MD5** untuk membandingkan isi baris *(hal. 105)*. Itu wajar karena tujuannya hanya mendeteksi perbedaan dalam pengujian, bukan melawan manipulasi yang disengaja.

**Kalimat untuk sidang:** "SHA-256 bukan pengaman dari pencurian; itu tugas RBAC. SHA-256 adalah sidik jari berkas untuk mendeteksi apakah berkas berubah sejak diproses. Saya pilih SHA-256 karena MD5 dan SHA-1 sudah bisa dipalsukan tabrakannya, sedangkan SHA-256 adalah standar NIST dan didukung bawaan Python maupun PostgreSQL."

---

### L6. Apakah tabel rincian 226 constraint sebaiknya dimasukkan ke pptx?

**Saran: ya, tetapi ringkas.** Alasannya:
- Angka **226** tertulis di **slide 15 (RM2)**. Penguji hampir pasti bertanya "226 itu apa saja?". Rinciannya **43 PK + 80 FK + 36 UNIQUE + 67 CHECK** menjawabnya dalam satu kalimat dan sekaligus menunjukkan bahwa angkanya hasil hitung katalog, bukan angka bulat buatan.
- **Pilihan terbaik:** tambahkan satu baris kecil di bawah angka 226 pada slide 15: "43 PK · 80 FK · 36 UNIQUE · 67 CHECK". Tidak perlu tabel penuh, supaya slide tetap bersih.
- **Tabel lengkap** (jenis, jumlah, fungsi, contoh) cukup dijadikan **slide cadangan** bersama Tabel 4.17 (jenis batasan integritas, hal. 73).

*(Sumber angka: hal. 73, 77)*

---

### L7. COG itu singkatan apa? Apakah aplikasi tetap jalan kalau hanya memakai VV saja atau HV saja? Apa akibatnya?

**a. COG** ⚠️ = **Cloud Optimized GeoTIFF**. Kepanjangannya tidak tertulis di skripsi. COG adalah berkas GeoTIFF biasa yang isinya **disusun dalam tile (petak) dan dilengkapi overview (versi resolusi rendah)**, sehingga aplikasi bisa membaca **sebagian wilayah atau resolusi tertentu saja** tanpa membuka seluruh berkas. Ini cocok untuk menampilkan citra di peta web dan untuk agregasi per kecamatan. Spesifikasinya distandarkan oleh OGC (Open Geospatial Consortium).

**b. Koreksi istilah:** Sentinel-1 mode IW di daratan merekam **VV dan VH**, bukan HV. ⚠️ Pasangan HH + HV dipakai terutama di wilayah kutub dan es. Skripsi memakai **VV dan VH** (Tabel 3.4, hal. 36).

**c. Apakah aplikasi tetap jalan dengan satu polarisasi saja?** **Ya, secara rancangan basis data tetap jalan.**
- VV dan VH disimpan sebagai **variabel (band) terpisah, masing-masing sebagai baris** (lihat D3). Kalau hanya VV yang tersedia, cukup tidak ada baris VH. Skema tidak berubah dan tidak ada constraint yang dilanggar.
- Ketiga satelit juga **tidak digabung menjadi satu angka**, sehingga hilangnya satu band tidak merusak band lain. *(hal. 88)*
- Yang terpengaruh adalah **informasi yang ditampilkan**, bukan berjalannya sistem.

**d. Akibat memakai satu polarisasi saja** ⚠️ (pengetahuan umum penginderaan jauh radar):

| Hanya VV | Hanya VH |
|---|---|
| Kontras air terbuka dan daratan biasanya **lebih tinggi**, baik untuk genangan di lahan terbuka | **Kurang terpengaruh angin** di permukaan air, dan lebih peka terhadap vegetasi (hamburan volume) |
| **Peka terhadap angin dan riak air**: air yang beriak tampak lebih terang, sehingga genangan bisa **terlewat** | Sinyalnya lebih lemah dan lebih dekat dengan noise, sehingga lebih banyak piksel meragukan |
| Global Flood Monitoring memakai VV [31] | Tran dkk. memilih VH setelah membandingkan polarisasi [29] |

Kesimpulan: memakai keduanya memberi **dua sudut pandang yang saling melengkapi**. Memakai satu saja tetap bisa berjalan, tetapi risiko salah membaca genangan lebih besar. *(Rujukan [29] hal. 14, [31] hal. 10)*

---

### L8. Kenapa REST API paling cocok dibanding jenis API lain? Apakah FastAPI wajib Python? Apa framework REST selain FastAPI?

**a. Alasan dari skripsi:** REST API memungkinkan **interoperabilitas, rancangan modular, dan integrasi lintas platform**, dan sudah dipadukan dengan basis data spasial pada platform geospasial [50] *(hal. 20)*. Sistem ini dipakai oleh **dua jenis klien**: aplikasi web dan **skrip atau sistem lain** yang memakai token API *(hal. 48, 87)*. Keduanya cukup memakai HTTP biasa.

**b. Perbandingan** ⚠️ (pengetahuan umum; perbandingan ini tidak ada di skripsi):

| Gaya API | Cara kerja | Kelebihan | Kekurangan untuk project ini |
|---|---|---|---|
| **REST** (dipakai) | Sumber daya per URL, metode HTTP (GET/POST/…), data JSON | Sederhana, didukung semua bahasa dan peramban, mudah diuji per endpoint (165 uji RBAC per endpoint), mudah dibatasi per peran, dokumentasi OpenAPI otomatis | Kadang perlu beberapa request untuk data gabungan |
| GraphQL | Satu endpoint; klien menentukan field yang diminta | Fleksibel, hemat request | **Pembatasan akses per peran lebih rumit** karena satu kueri bisa menyentuh banyak tabel; tidak perlu karena tampilan sudah tetap per halaman |
| gRPC | Biner (Protocol Buffers) di atas HTTP/2 | Sangat cepat, cocok antarlayanan internal | **Tidak bisa dipanggil langsung dari peramban** tanpa perantara; berlebihan untuk beban GMLS |
| SOAP | Pesan XML dengan kontrak WSDL | Formal, banyak dipakai sistem lama (perbankan) | Berat dan bertele-tele untuk aplikasi web modern |
| WebSocket | Koneksi dua arah yang tetap terbuka | Cocok untuk data waktu nyata | Sistem ini **bukan waktu nyata** (data harian, batasan 5), jadi tidak diperlukan |

**c. Apakah FastAPI wajib Python?** **Ya.** FastAPI adalah framework **khusus Python**. Itu justru alasan pemilihannya: seluruh ETL (rasterio, shapely, pyproj, h5py), akses basis data (SQLAlchemy, psycopg2), dan pengujian (pytest) sudah memakai **Python 3.10**, sehingga satu bahasa dipakai di semua lapisan *(Tabel 2.4, hal. 23–24)*. ⚠️ FastAPI juga otomatis membuat dokumentasi OpenAPI di `/docs` *(hal. 87)* dan memvalidasi input.

**d. Framework REST lain** ⚠️:
- **Python:** Flask, Django REST Framework, Falcon
- **JavaScript/Node.js:** Express, NestJS, Fastify
- **PHP:** Laravel, Slim (🔎 SIGAP DESA milik GMLS memakai PHP)
- **Java:** Spring Boot
- **C#:** ASP.NET Core Web API
- **Go:** Gin, Echo

Ingat bedanya: **REST adalah gaya arsitektur**, sedangkan **FastAPI adalah salah satu alat** untuk membuat API bergaya REST.

---

### L9. Apakah MapLibre itu sumber data? Apakah memakai data Sentinel? Apakah keduanya berhubungan?

**Jawaban:** **MapLibre bukan sumber data.** MapLibre (dan Leaflet) adalah **pustaka JavaScript untuk menggambar peta di peramban**, atau "kanvas" untuk peta. Sumber datanya adalah **ESA (Sentinel-1) dan NASA (MODIS, GPM)** *(hal. 87)*.

**Hubungannya** (urutan alur data):
1. ETL mengunduh data Sentinel-1, MODIS, dan GPM dari penyedia resmi, mengolahnya, lalu menyimpan nilai ke PostgreSQL dan berkas citra (COG/PNG) ke filesystem.
2. REST API (FastAPI) menyediakan data dan citra itu lewat endpoint.
3. **Aplikasi web memakai Leaflet atau MapLibre untuk menampilkan** batas kecamatan, warna status, citra Sentinel-1 sebagai lapisan (overlay), dan titik kejadian di atas peta.

Jadi **MapLibre menampilkan data Sentinel, tetapi tidak menyediakannya**. ⚠️ Peta dasar (jalan, sungai, relief) biasanya diambil dari penyedia tile peta terpisah. Skripsi tidak menyebut penyedia peta dasar yang dipakai, jadi cek di kode bila ditanya.
*(Sumber: hal. 23–24, 48, 86–87)*

---

### L10. Ambang 50/100/150 dari BMKG: apakah BMKG memakai GPM juga sehingga bisa jadi dasar? GPM mana yang dipakai? Apakah hanya 24 jam?

**a. Dasar ambangnya:** kriteria BMKG adalah **kategori intensitas hujan harian dalam milimeter**: lebat 50–100, sangat lebat 100–150, ekstrem > 150 mm *(hal. 33)*. Kriteria ini **berlaku untuk jumlah hujan per hari**, **tidak terikat pada alat ukur tertentu**. ⚠️ Kriteria seperti ini pada dasarnya disusun dari pengamatan pos hujan. Skripsi **tidak menyatakan bahwa BMKG memakai GPM**, jadi jangan mengklaim itu.

**b. Kenapa tetap sah dipakai untuk GPM?** Sistem menghitung **hujan harian dalam mm** dari GPM, lalu membandingkannya dengan **kategori mm yang sama**. Yang dipinjam adalah **kategori intensitasnya**, bukan metode pengukurannya. Konsekuensi dan pembatasnya sudah dinyatakan di skripsi:
- GPM **cenderung meremehkan hujan ekstrem** dan kurang presisi harian [10], sehingga peringatan bisa **terlewat**. Karena itu peringatan diposisikan sebagai **indikasi, bukan pengganti pengamatan lapangan**. *(hal. 15–16)*
- Sel GPM ±11 × 11 km lebih luas dari sebagian kecamatan, sehingga nilainya dibaca sebagai **hujan di wilayah sekitar**. *(hal. 17)*
- Validasi terhadap pos hujan BMKG menjadi **saran 4**. *(hal. 111)*

**c. GPM yang dipakai:** **GPM IMERG Daily** dari NASA GES DISC, **versi V07**, dengan prioritas run **Final → Late → Early**. Jenis run tersimpan di kolom `run_type` (F/L/E). Nilai Late/Early diganti Final lewat pembaruan mingguan untuk 153 hari terakhir. *(hal. 36, 56–57, 66, 87, 90)* ⚠️ Early dan Late adalah produk cepat (terbit beberapa jam setelah pengamatan). Final adalah produk riset yang dikoreksi dengan data pos hujan, sehingga terbit beberapa bulan kemudian.

**d. Apakah hanya 24 jam?** **Ya, aturan peringatan BMKG memakai RAIN_24H.** Buktinya:
- Uji batas ambang memakai **RAIN_24H** = 49,99 / 100 / 151 mm *(Tabel 4.32 no. 9, hal. 100)*.
- Peringatan pada data benchmark juga diturunkan dari RAIN_24H *(Lampiran J hal. 184)*.
- Ini konsisten karena kriteria BMKG adalah **hujan harian (24 jam)**.

RAIN_72H, RAIN_7D, dan RAIN_30D **disimpan dan ditampilkan** sebagai informasi akumulasi (`v_hujan_harian_kecamatan`, hal. 80), tetapi **tidak dipakai untuk aturan BMKG**. Aturan peringatan **longsor** (yang lazimnya memakai hujan akumulasi) **sudah ada di basis data tetapi belum aktif**, karena ambangnya belum ditetapkan dari literatur atau pemerintah *(hal. 108; saran 3, hal. 111)*.

---

### L11. Dari mana angka 1.183 dan kenapa bisa sebanyak itu? Kasusnya apa saja dan berapa per kasus?

**a. Apa itu "kasus uji":** satu **fungsi tes otomatis pytest** yang menjalankan satu skenario dan memeriksa hasilnya (lulus/gagal). Satu fungsi tes bisa dijalankan dengan banyak kombinasi input (parametrize), dan **setiap kombinasi dihitung satu kasus**. Itulah sebabnya `test_rbac_api` bisa berisi 165 kasus: satu pola uji dijalankan untuk banyak pasangan endpoint × peran. ⚠️ Mekanisme parametrize adalah fitur umum pytest dan tidak dijelaskan di skripsi.

**b. Asal angka:** pytest menjalankan **60 berkas uji**, menghasilkan **1.185 kasus**: **1.183 lulus, 0 gagal, 2 dilewati** (24 Okt 2026, 150 detik). Angkanya dihitung otomatis oleh pytest dan tercatat di `DOCS/sistem/hasil_uji/pytest.xml`. *(hal. 99; Lampiran K hal. 187–188)*

**c. Kenapa banyak:** sistemnya bukan hanya basis data, tetapi juga **ETL tiga satelit, unduhan, job, fusion, live monitoring, API, antarmuka, laporan, dan keamanan**. Setiap bagian diuji. Bagian terbesar justru pipeline ETL (±428 kasus) dan keamanan (±210).

**d. Rincian per kelompok** 🔎 (pengelompokan saya berdasarkan nama berkas di Lampiran K; jumlah per berkas sesuai Lampiran K):

| Kelompok | Kasus | Berkas (jumlah kasus) |
|---|---|---|
| **Keamanan dan autentikasi** | **210** | test_rbac_api (165), test_auth (38), test_admin_api (6), grant_matrix (1) |
| **Integritas skema dan audit** | **42** | test_database (25), test_audit (12), test_schema_comments (5) |
| **API dan antarmuka (black-box)** | **205** | test_api_endpoints (53), test_web_ui (28), test_excel_io (27), test_monitor_api (23), test_data_api (19), test_dataset_sources_api (16), test_diagram_api (13), test_lokasi_api (13), test_citra_api (9), test_openapi_docs (4) |
| **Peringatan, surel, laporan** | **58** | test_report_generation (19), test_notify (14), test_alert_engine (13), test_reports (12) |
| **Agregasi hidromet dan mutu** | **94** | test_quality_metrics (27), test_water_change (22), test_hydromet_aggregate (18, 2 dilewati), test_aoi_coverage_gate (10), test_modis_quality_bands (9), test_gpm_native_resolution (6), test_modis_dependency (2) |
| **Live monitoring Sentinel-1** | **75** | test_live_monitor (21), test_live_interpret_forecast (15), test_scene_reconcile (10), test_s1_mosaic (9), test_live_preview_geo (7), test_live_scene_metrics (5), test_s1_observations_retention (4), test_scenes_source (4) |
| **Pipeline ETL, unduhan, job, konfigurasi** | **428** | test_per_satellite_config (78), test_source_config (56), test_folder_manager (47), test_processing_plan (43), test_download_concurrency (26), test_module10_preview (24), test_geo_utils (23), test_etl_pipeline (19), test_tier_names (19), test_download_resilience (18), test_pipeline_logger (18), test_pipeline_branching (17), test_job_run_state (14), test_orchestrator_preview_stage (13), test_backfill_circuit_breaker (5), test_preview_gallery (5), test_deletion_manager (3) |
| **Dataset dan fusion** | **46** | test_fusion_strategies (16), test_fusion_grid (14), test_fusion_grid_pinned (13), test_fusion_product_identity (3) |
| **Uji regresi (mencegah bug lama muncul lagi)** | **27** | test_try8_regressions (18), test_multicore_regressions (5), test_jan_mar_2025_hybrid_regressions (4) |
| **Total** | **1.185** | 60 berkas |

**e. Hubungan dengan evaluasi minimum:** integritas dibuktikan oleh test_database, test_schema_comments, test_audit; fungsional oleh skenario black-box via REST API; keamanan oleh test_rbac_api dan grant_matrix *(hal. 97, 99, 106)*. Kasus lain (ETL, fusion, live) memastikan **pengisi basis data** bekerja benar.

**f. Yang dilewati (2):** ada di test_hydromet_aggregate, karena butuh berkas shapefile COD-AB yang tidak disertakan di lingkungan uji. **Dilewati bukan berarti gagal.** *(hal. 99)*

---

### L12. Apa maksud "GiST untuk spasial, B-tree DESC"? Kenapa itu, bukan yang lain? Apa saja jenis lainnya?

**a. Apa itu indeks:** struktur tambahan yang membuat basis data bisa **langsung menemukan baris** tanpa membaca seluruh tabel, seperti indeks di belakang buku. Indeks mempercepat baca tetapi menambah beban tulis, sehingga skripsi hanya membuat indeks untuk **kueri yang benar-benar dijalankan aplikasi** dan memeriksanya dengan `EXPLAIN` *(hal. 80)*. Pada kueri spasial PostGIS, indeks spasial terbukti mempercepat 19–24× [28] *(hal. 19)*.

**b. Indeks yang dipakai (Tabel 4.24, hal. 79–80):**

| Jenis | Dipakai untuk | Contoh di sistem | Kenapa cocok |
|---|---|---|---|
| **GiST** (Generalized Search Tree) | Kueri spasial: scene di dalam AOI, kecamatan yang berisi titik | Kolom `geom`, `bbox`, `location` | ⚠️ Geometri tidak bisa diurutkan seperti angka. GiST menyimpan **kotak pembatas (bounding box)** dalam pohon, sehingga pencarian "beririsan dengan" cukup memeriksa kotak yang relevan. Ini indeks spasial standar PostGIS |
| **B-tree** dengan urutan **DESC** | Deret waktu terbaru | `idx_obs_date_band`, `idx_scenes_acq_dt` | B-tree cocok untuk `=`, `<`, `>`, `BETWEEN`, dan pengurutan. **DESC** (menurun) karena aplikasi hampir selalu meminta **data terbaru dulu** (30 hari terakhir, scene terbaru) |
| **Indeks parsial** | Hanya baris aktif | `idx_alerts_active` (WHERE `acknowledged_at IS NULL`) | Hanya mengindeks peringatan yang belum ditindaklanjuti, sehingga kecil dan cepat |
| **Indeks ekspresi** | Pencarian tanpa membedakan huruf besar/kecil | `lower(name)`, `lower(email)` | Mengindeks hasil fungsi, bukan kolom mentah |
| **B-tree komposit** | Prakiraan terbaru per deret | `idx_band_forecasts_latest` | Mencari berdasarkan beberapa kolom sekaligus |
| B-tree dua arah | Lineage | `idx_lineage_parent_id`, `idx_lineage_child_id` | Penelusuran bisa ke induk (mundur) maupun ke anak (maju) |

**c. Jenis indeks lain di PostgreSQL** ⚠️ (dokumentasi resmi: https://www.postgresql.org/docs/current/indexes-types.html):

| Jenis | Cocok untuk | Kenapa tidak dipakai di sini |
|---|---|---|
| **Hash** | Hanya perbandingan `=` | B-tree sudah menangani `=` sekaligus rentang dan urutan |
| **GIN** | Kolom berisi banyak nilai: JSONB, array, teks lengkap | Kolom JSONB (parameter, audit) tidak dicari isinya oleh aplikasi |
| **BRIN** | Tabel sangat besar yang datanya tersusun berurutan (mis. waktu) | Bisa jadi pilihan untuk `region_observations` kelak. Saat ini jumlah baris masih puluhan ribu dan B-tree sudah < 2 ms |
| **SP-GiST** | Data spasial atau teks yang terbagi tidak seimbang (quadtree, trie) | GiST adalah standar PostGIS dan sudah cukup |

**Kalimat untuk sidang:** "Indeks saya pilih dari pola akses. Untuk geometri saya pakai GiST karena itu indeks spasial standar PostGIS yang bekerja dengan bounding box. Untuk deret waktu saya pakai B-tree menurun karena aplikasi selalu meminta data terbaru dulu. Hasilnya, kelima kueri inti di bawah 2 milidetik."

---

### L13. (Bonus) Apa latar belakang yang membuat penelitian ini penting? Dari umum ke spesifik, kenapa mendesak, dan kenapa solusinya tepat?

Gunakan alur **corong**: dari masalah global → Indonesia/Jawa → teknologi yang tersedia → hambatannya → mitra spesifik → celah → solusi.

**1. Umum: pengelolaan bencana makin bergantung pada data.**
Sistem manajemen bencana didukung penyimpanan dan pengolahan data, penginderaan jauh, dan SIG [1]. Basis data menjamin ketepatan waktu, akurasi, dan keandalan informasi dalam tanggap darurat [2]. Sebaliknya, **pengelolaan data yang tidak memadai menghambat** pemanfaatan teknologi digital untuk bencana [3]. *(hal. 1)*
→ *Pesan: masalahnya bukan kurang teknologi, tetapi kurang pengelolaan data.*

**2. Indonesia/Jawa: ancamannya nyata dan meningkat.**
Pulau Jawa (±152 juta jiwa) mengalami **kenaikan frekuensi banjir rata-rata 13,18% per tahun sejak 2012**, dan sebagian wilayah **tidak punya data memadai** karena keterbatasan penyimpanan dan pengelolaan data [4]. Kondisi hidrometeorologi berubah sepanjang tahun, sehingga perlu **dipantau dan disimpan berkala, bukan hanya saat kejadian** [4]. *(hal. 1–2)*
→ *Pesan: urgensi waktu, karena bencana hidrometeorologi terus bertambah.*

**3. Teknologinya sudah tersedia dan terbuka.**
Data satelit tersedia gratis lewat CDSE [6] dan NASA. GPM IMERG menjadi solusi di daerah yang **jarang punya pos hujan**, dan akurasinya di Indonesia melampaui TRMM [5]. *(hal. 1–2)*
→ *Pesan: tidak perlu biaya data, sehingga cocok untuk komunitas relawan.*

**4. Tetapi satu sumber saja tidak cukup.**
Sentinel-1 rata-rata hanya menangkap 58% kejadian banjir, Sentinel-2 hanya 28% karena awan, dan banjir sering terlewat [7]. GPM meremehkan hujan ekstrem [10]. Penggabungan beberapa satelit terbukti memberi gambaran lebih lengkap [11], [12]. *(hal. 2)*
→ *Pesan: perlu multi-satelit, dan itu langsung menjadi RM1.*

**5. Menggabungkan data itu sulit dan harus dikelola.**
Data Sentinel-1 harus dikoreksi lebih dulu [13], dan data siap analisis butuh infrastruktur besar [14]. **Basis data geospasial terintegrasi direkomendasikan** karena mengurangi duplikasi dan mempercepat keputusan [15]. Integrasi harus disertai **lineage** [16]–[18] dan **kontrol akses berbasis peran** [19], [20]. *(hal. 3)*
→ *Pesan: solusinya harus berupa basis data yang terintegrasi, dapat ditelusuri, dan aman. Inilah RM1, RM2, dan RM4.*

**6. Spesifik: GMLS di Lebak Selatan.**
- Lebak Selatan **wilayah multi-bahaya**: banjir, pergerakan tanah, longsor, gempa, tsunami. *(hal. 25)*
- Ketua GMLS: perhatian mencakup **banjir dekat sungai, banjir bandang, dan longsor akibat hujan lebat**. *(hal. 3, 25)*
- Informasi BMKG **hanya berupa area**, belum spesifik ke lokasi warga. Padahal yang dibutuhkan warga adalah informasi **di lokasinya sendiri**. *(hal. 27–28)*
- GMLS **tidak mencatat kejadian sendiri**, dan data pemerintah dinilai **tidak rapi**. *(hal. 28)*
- Observasi: data GMLS hanya kependudukan, kawasan rawan, dan gempa-tsunami. **Data hidrometeorologi per kecamatan tidak ada sama sekali.** *(hal. 32–33)*
- Penelitian sebelumnya di GMLS hanya membahas **gempa [21] dan tsunami [22]**. *(hal. 3)*
→ *Pesan: kebutuhan datang dari mitra nyata, bukan asumsi peneliti.*

**7. Akibatnya (diagram sebab-akibat):** kondisi hidrometeorologi **tidak terpantau secara terstruktur**, dan **peringatan tidak pernah bisa dievaluasi**, karena tidak ada satu langkah pun yang menghasilkan catatan tersimpan. *(hal. 42–44)*

**8. Celah penelitian:** belum ada penelitian yang merancang basis data hidrometeorologi **multi-satelit, berkelanjutan, per wilayah administrasi**, lengkap dengan **lineage dan RBAC**, untuk komunitas mitigasi di Lebak Selatan. *(hal. 4)*

**Kenapa mendesak:**
- Bencana hidrometeorologi **terus meningkat** [4], dan setiap hari tanpa pencatatan berarti **data yang hilang permanen**. Kondisi hari ini tidak bisa direkam ulang di kemudian hari tanpa mengunduh dan mengolah ulang.
- Empat aplikasi kerja sama GMLS dijadwalkan diluncurkan **Desember 2026**, tetapi tidak satu pun mengelola data hidrometeorologi. *(hal. 26)*
- Tanpa catatan peringatan dan kejadian, GMLS **tidak akan pernah tahu apakah peringatannya tepat**.

**Kenapa solusinya tepat (kecocokan masalah → solusi, Tabel 4.3 hal. 44–45):**

| Masalah | Solusi di skripsi | Bukti |
|---|---|---|
| Data tiga satelit tidak terintegrasi | Satu deret waktu per kecamatan (`region_observations`) | 72.850 nilai sejak 2024 |
| Asal-usul dan mutu tidak dapat ditelusuri | SHA-256, `data_lineage`, `valid_fraction` | 226 constraint; uji integritas lulus |
| Informasi tidak spesifik lokasi dan tidak diarsipkan | Pantau Lokasi, peringatan surel, arsip kejadian, `v_evaluasi_alert` | GMLS menyetujui; 62/67 berhasil |
| Tidak ada wadah bersama dengan kontrol akses | 5 role PostgreSQL, GRANT, RLS, audit | 165 + 390 uji lulus |

Solusinya juga **sesuai kapasitas mitra**:
- **Gratis dan sumber terbuka**, karena GMLS organisasi relawan. *(hal. 24)*
- **Melengkapi, bukan menggantikan**, aplikasi yang sudah ada: laporan warga tetap di Are You In Sys, data penduduk tetap di SIGAP DESA. *(hal. 26–27)*
- **Tidak melampaui kewenangan**: keluarannya informasi pendukung, bukan peringatan dini resmi, karena itu ranah BMKG. *(hal. 33–34)*
- **Bisa dipakai di wilayah lain** dengan mengubah data dan pengaturan, bukan struktur tabel. *(hal. 4–5)*

**Kalimat penutup untuk sidang:** "Bencana hidrometeorologi di Jawa terus meningkat dan data satelitnya tersedia gratis, tetapi komunitas seperti GMLS belum punya satu pun data hidrometeorologi per kecamatan yang tersimpan dan dapat dipercaya. Skripsi saya mengisi celah itu dengan basis data yang menyatukan tiga satelit, mencatat asal-usulnya, dan membatasi akses sesuai peran, dengan biaya nol dan tanpa mengambil alih kewenangan BMKG."

---

## Ringkasan Angka Penting (hafalkan)

| Angka | Arti | Hal. |
|---|---|---|
| 11 tahap | DBSDLC | 22–23 |
| 10 kecamatan, ±1.575,8 km² | Wilayah kajian | 5, 28–29 |
| 4,90 vs 3,05 | Skor terbobot PostgreSQL vs MySQL | 75–76 |
| 43 tabel / 6 modul / 22 VIEW | Hasil skema | 68, 77 |
| 528 kolom, 162 indeks, 29 trigger, 3 policy RLS | Hasil skema | 77–78 |
| 226 constraint = 43 PK + 80 FK + 36 UNIQUE + 67 CHECK | Batasan integritas | 73, 77 |
| 11 variabel | Record `spectral_bands` | 78, 106 |
| 72.850 | Record `region_observations` per 24 Okt 2026 (1 Jan 2024 – 22 Okt 2026) | 91 |
| ±70 record/hari | Pertambahan `region_observations` | 78 |
| 210 peringatan | `alert_events` (203 INFO, 7 WARNING) | 91–92 |
| 50/100/150 mm | Ambang BMKG lebat/sangat lebat/ekstrem | 33, 49 |
| 5 peran → 5 role PostgreSQL | RBAC | 80–81 |
| 165 + 390 | Uji akses API + sel matriks GRANT | 103 |
| 1.183/1.185 (0 gagal, 2 dilewati) | Pytest | 99 |
| < 2 ms (0,31–1,15 ms) | Median kueri inti | 105 |
| 146.541 baris, restore 4 detik | Uji backup | 105 |
| 3/3 (2 dengan perbaikan) | Persetujuan GMLS | 97–98 |
| 62/67, 13 responden, 4,36/5 | Uji coba pengguna | 101 |
| 365 hari | Masa simpan raster | 89 |
| 10% | Ambang minimum `valid_fraction` | 88 |

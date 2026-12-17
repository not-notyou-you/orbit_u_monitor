# Daftar Angka dalam Skripsi dan Sumbernya

Gabungan dari `Daftar_Angka_dan_Dasarnya.md` dan `Referensi_Angka_C_D.md`, lalu diperiksa ulang pada 15 Des 2026. Tujuannya menjawab pertanyaan penguji "angka ini dari mana?" untuk setiap angka di skripsi.

**Cara membaca**
- **Hal.** = nomor halaman tercetak di naskah final (halaman PDF naskah = Hal. + 17). Sudah dicocokkan dengan PDF final.
- **hal. PDF** = halaman file PDF sumber (bukan nomor tercetak di jurnal).
- PDF pustaka ada di `DOCS/skripsi/referensi/paper/`. Nomor [n] mengikuti Daftar Pustaka final (63 entri, `referensi/paper/referensi_skripsi.csv`). Awalan nama file PDF bukan nomor [n]; misalnya [60]–[62] tersimpan sebagai `DP57_`–`DP59_`.
- **✔ terverifikasi** = kutipan sudah dicocokkan langsung dengan teks PDF/halaman sumber, bukan dari ringkasan.
- Sumber bertanda **(di luar DP)** belum tercantum di Daftar Pustaka. Jika dipakai di naskah, tambahkan ke Daftar Pustaka. Jika hanya untuk menjawab lisan di sidang, cukup sebut judul dan tautannya.

| Status | Arti | Cara menjawab di sidang |
|---|---|---|
| ✅ **Ada referensi** | Dasarnya pustaka, regulasi, atau spesifikasi resmi | Sebut sumbernya |
| 📏 **Hasil ukur** | Hasil pengukuran atau perhitungan; buktinya log, kueri, atau pytest | Sebut cara mengukur dan buktinya |
| 🟢 **Angka didukung sumber** | Angkanya sama atau berada dalam rentang yang dianjurkan sumber | Sebut sumbernya |
| 🟡 **Praktik didukung, angka dipilih** | Sumber memakai praktik serupa dengan nilai lain, atau hanya memberi prinsip | Sebut pembandingnya, akui angka sebagai pilihan rancangan |
| ❌ **Tidak ditemukan sumber** | Sudah dicari di PDF dan internet, tidak ada yang sesuai | Jawab sebagai keputusan rancangan, akui terus terang |

---

## ⚠️ Temuan masalah yang perlu Anda ketahui sebelum sidang

| # | Masalah | Dampak | Saran |
|---|---|---|---|
| 1 | **File `paper/20_Kaptosv_2025_Applying_PostGIS…pdf` salah isi.** Isinya paper lain tentang platform kebun buah di Tiongkok (Advances in Computer, Signals and Systems 2022, DOI 10.23977/acss.2022.060304) | Kalau penguji meminta bukti [27], file di folder tidak memuat 6,5 dtk vs 58,9 dtk | Ganti dengan PDF yang benar: https://www.theamericanjournals.com/index.php/tajet/article/download/6630/6083/10467 . ✔ Angka 6,5 vs 58,9 ada di abstraknya (hal. PDF 1). Di jurnal, nama penulis ditulis **Kaptsov**, bukan Kaptosv |
| 2 | **Hal. 34: "Klasifikasi Waspada, Siaga, dan Awas … sejalan dengan ambang hujan lebat, sangat lebat, dan ekstrem."** Di [61] (`DP58_…`, hal. PDF 2), Waspada/Siaga/Awas adalah kelas hujan **per dasarian**: 150–200 / 200–300 / >300 mm. Ambang harian 50–100 / 100–150 / >150 mm adalah tabel lain di dokumen yang sama | Penguji yang membaca [61] bisa menganggap pemetaan ini keliru | Jawab: "Yang saya ambil dari [61] adalah *struktur tiga tingkat*; nilai ambangnya dari kriteria intensitas hujan **harian** di dokumen yang sama, bukan dari ambang dasarian" |
| 3 | **Panjang sandi minimal 10 karakter** di bawah NIST SP 800-63B-4 (minimal 15 untuk sandi tanpa MFA) | Kelemahan keamanan nyata | Akui lebih dulu sebagai kekurangan (lihat C7) |
| 4 | **Klaim lama "0–3 hari didukung Alonso-Sarria [34]: citra acuan 3 hari sebelum S1"** keliru arah. Di [34] (hal. PDF 1, 15, 22) selisih 3 hari itu disebut sebagai **kelemahan validasi** ("A large number of false negatives is then expected") | Bisa berbalik jika penguji membaca [34] | Jangan pakai [34] sebagai pendukung 0–3 hari. Pakai Farhadi dkk. 2024 (C3) |
| 5 | **Token API 180 hari** tidak punya sumber. NIST hanya mengatur sesi (maks. 30 hari di AAL1, 24 jam di AAL2) | Penguji keamanan bisa menanyakan | Jawab sebagai keputusan rancangan dan sebut mekanisme pencabutan token (D) |

---

## A. ✅ Angka yang sudah ada referensinya

| Angka | Arti | Dasar | PDF di `paper/` | Hal. | Verifikasi |
|---|---|---|---|---|---|
| **50 / 100 / 150 mm** | Ambang hujan harian lebat, sangat lebat, ekstrem | BMKG [61] | `DP58_…Kalsel…` | 33–34 | ✔ hal. PDF 2: 50–100 lebat, 100–150 sangat lebat, >150 ekstrem. Lihat masalah #2 untuk Waspada/Siaga/Awas |
| 0,5 / 20 / 50 / 100 / 150 mm | Kategori ringan sampai ekstrem | BMKG [61] | sama | 33 | ✔ hal. PDF 2: 0,5–20 ringan, 20–50 sedang |
| Peringatan = informasi pendukung, bukan peringatan dini resmi | Posisi keluaran sistem | Peraturan BMKG No. 9/2022 [62] | `DP59_…dokumen_resmi` | 33–34 | – |
| **Kunjung ulang Sentinel-1 6 hari**; pita C 5,405 GHz | Karakter Sentinel-1 | [13] | `55_Weiß_2022…` | 13, 16 | – |
| Sentinel-1 58% vs Sentinel-2 28% kejadian banjir | Alasan memakai radar | [7] | `49_Tarpanelli_2022…` | 2 | ✔ hal. PDF 1: "58 % of flood events are potentially observable by Sentinel-1 and only 28 % by Sentinel-2". Catatan: angka 58% berlaku untuk **dua satelit** (S1A+S1B) dan berstatus "potentially observable" |
| Banjir berlangsung beberapa jam sampai beberapa hari | Dasar jendela waktu | [7] | sama | 2 | ✔ hal. PDF 1: "durations ranging from some hours to a few days" |
| **GPM IMERG 0,1°**; tidak andal 10,2% vs 21,2% | Resolusi dan kinerja GPM | [9] | `57_Zhu_2025…` | 2, 15 | ✔ hal. PDF 2: "(10.2% vs. 21.2%)" |
| GPM meremehkan hujan ekstrem, kurang presisi harian | Alasan peringatan hanya indikasi | [10], [5] | `04_Ansori_2026…`, `19_Hidayah_2024…` | 15–16 | – |
| **MODIS 250 m**, arsip >20 tahun | Karakter MODIS | [36], [8] | `23_Klein_2024…`, `41_Román_2024…` | 14, 16 | – |
| Piksel MODIS tidak valid karena awan | Alasan menyimpan `valid_fraction` | [37] | `48_Tang_2024…` | 14 | – |
| Frekuensi banjir Jawa naik 13,18% per tahun | Urgensi | [4] | `45_Shafiya_2025…` | 1 | ✔ abstrak: "average annual rise of 13.18%". Catatan: Shafiya mengutipnya dari sumber lain ([1] di paper itu), "since 2012" |
| Indeks spasial mempercepat kueri 19–24× | Dasar rancangan indeks | [28] | `35_Papasani_2025…` | 19 | ✔ "Spatial indexing provides 19-24x performance improvement" |
| PostGIS 6,5 dtk vs MySQL 58,9 dtk | Alasan MySQL masuk daftar pendek | [27] | **file di folder salah** (masalah #1) | 9, 36 | ✔ dari PDF yang benar (tautan di masalah #1), hal. PDF 1, pada 10.000 titik |
| Normalisasi sampai 3NF (BCNF bila memungkinkan) | Target normalisasi | [39], [40] | `58_Skavantzos…`, `59_Zhang…` | 18 | – |
| 10 kecamatan, ±1.575,8 km² | Poligon wilayah | COD-AB [24]; luas dihitung dari poligon | `DP24_OCHA…` (teks tidak terbaca, kemungkinan berupa gambar) | 5, 28–29 | – |
| Polarisasi VH untuk pemetaan air | Dasar band VV/VH | [29] | `51_Tran_2022…` | 14 | – |

---

## A2. Angka baru di slide 2 (Latar Belakang), revisi 16 Des 2026

| Angka | Sumber | Status | Catatan |
|---|---|---|---|
| 560 banjir di Jawa (2021), 48,25% banjir nasional | [4] Shafiya, hal. 2 | ✔ ada di PDF | Shafiya mengutip Farid dkk. (2023), *Progress in Disaster Science* 20, dari data BNPB. Jumlah banjir 2012 **tidak disebut** di sumber mana pun yang tersedia |
| Naik rata-rata 13,18%/tahun sejak 2012 | [4] Shafiya, hal. 1–2 | ✔ | Berlaku untuk periode 2012–2021 |
| ±152 juta jiwa penduduk Jawa | [4] Shafiya, abstrak | ✔, **tanpa tahun** | Shafiya tidak menyebut tahun data; jangan sebut "tahun 2021" |
| ±158,41 juta jiwa (55,65%) penduduk Jawa | BPS, SUPAS 2025 (via GoodStats) | 🌐 internet, di luar naskah | https://data.goodstats.id/statistic/55-penduduk-indonesia-tinggal-di-jawa-pada-2025-GBagI. Angka resmi BPS untuk 2026 belum ditemukan |
| Sentinel-1 melintas 6–12 hari | [7] Tarpanelli; [11] Liu, hal. 5 | ✔ | Liu: "every 6 days on both satellite constellations and every 12 days on a single satellite" |
| MODIS 250 m–1 km, harian | [36] Klein, hal. 2 | ✔ | Resolusi dirujuk [36] Klein; awan dan NDVI dirujuk [11] Liu |
| Poyang: luas danau minimum ±814 km² | [11] Liu, abstrak | ✔ | Dari Sentinel-1 SAR |
| Valencia ±199 km², >90.000 warga | [12] Castro-Melgar, abstrak dan hal. 10–12 | ✔ | 199,03 km² berasal dari **Landsat 8 (30 Okt 2024)**; 90.000 warga diperoleh dengan menumpangkan peta genangan Landsat 8 pada WorldPop 2020 |
| 145 kejadian hidrometeorologi di Kab. Lebak, 2016–4 Okt 2026 (banjir 58, longsor 45, cuaca ekstrem 38, kekeringan 4); 25 meninggal; 19.218 rumah terendam | DIBI BNPB, `referensi/data_bipi.xlsx` | 🌐 data unduhan, di luar naskah | Tingkat **kabupaten** (DIBI tidak punya kolom kecamatan, jadi Lebak Selatan tidak bisa dipisah). Semua baris dihitung, termasuk `is_bencana = False`; jika hanya `True`: 95 kejadian. 66 dari 145 kejadian tercatat pada 2025 |
| GMLS berdiri 2020; MoU dengan UMN; Panggarangan dicanangkan menuju Tsunami Ready | Naskah BAB III (profil GMLS) | ✔ naskah | Panggarangan **diusulkan/dicanangkan**, bukan sudah diakui |

## B. 📏 Angka hasil pengukuran atau perhitungan

Tidak perlu referensi. Yang biasanya ditanyakan adalah *cara mengukurnya*.

| Angka | Arti | Cara mendapatkan / bukti | Hal. |
|---|---|---|---|
| **4,90 vs 3,05** | Skor terbobot DBMS | S = Σ(w × s); Tabel 4.20; uji kepekaan 6 susunan bobot | 37, 75–77 |
| 0,45 / 0,31 / 1,15 / 1,06 / 0,65 ms | Median Q1–Q5 PostgreSQL | Benchmark: 30× setelah 5× pemanasan, 3 run | 74 |
| 579 ms; 2,3 juta baris; 8.204 kueri/dtk | Q6 dan throughput | Benchmark skalabilitas dan konkurensi | 75, 105 |
| 11–35%; 4,4–6,2×; 1,3–2,2× | Konkurensi, insert, upsert | Benchmark | 75 |
| 28 kecamatan, 76.720 observasi | Data benchmark | `benchmark/generate.py` seed 20260929. **28** = seluruh kecamatan Kab. Lebak; observasi hanya untuk **10** kecamatan `in_aoi` × 7 band × 1.096 hari = 76.720 (Lamp. J) | 74, 184 |
| **43 tabel, 22 VIEW, 528 kolom, 162 indeks, 29 trigger, 3 policy** | Isi skema | `db_manifest.sql` per 24 Okt 2026 | 77–78 |
| **226 constraint** | 43 PK + 80 FK + 36 UNIQUE + 67 CHECK | Katalog skema | 73, 77 |
| **11 variabel** | Record `spectral_bands` | Tabel 4.23 | 78 |
| **72.850** | Record `region_observations` (1 Jan 2024 – 22 Okt 2026) | Hitungan basis data per 24 Okt 2026 | 78, 91 |
| 71.820 + 1.030 | Rincian 72.850 (📐 dihitung, **belum ada di naskah**) | 7 variabel harian (GPM: RAIN_24H/72H/7D/30D; MODIS: FLOOD/NDVI/NDWI) × 10 kecamatan × 1.026 hari (366 + 365 + 295) = 71.820; sisa 1.030 = nilai Sentinel-1 per lintasan. Asumsi: variabel harian lengkap (didukung genangan MODIS 10.260 = 10 × 1.026, hal. 88). Belum dicocokkan dengan kueri per band di server produksi; sebaiknya ditambahkan ke subbab 4.3.2 | – |
| ±70 record/hari | Pertambahan observasi | Rata-rata dari data | 78 |
| 210 peringatan (203 INFO, 7 WARNING) | `alert_events` | Hitungan basis data per 25 Nov 2026 | 91–92 |
| 79,2% (8.131 dari 10.260) | Nilai MODIS kosong karena awan | Kueri per 25 Nov 2026. Pembanding: tutupan awan global rata-rata 68% ([14] `52_Upadhyay…`, hal. PDF 10 ✔) | 88 |
| 169 / 54 nilai | Nilai MODIS di atas ambang 1% / 5% | Kueri per 25 Nov 2026 | 88, 93 |
| 48.150 dari 73.530 | Nilai yang berkasnya sudah dihapus | Kueri per 25 Nov 2026 | 89 |
| 0 hit, 7 false alarm, 2 miss | Keluaran `v_evaluasi_alert` | Kueri; belum bermakna karena berasal dari entri uji | 92–93 |
| **1.183 / 1.185** (2 dilewati) | Pytest | `DOCS/sistem/hasil_uji/pytest.xml`, Lampiran K | 99, 187–188 |
| **165** | Kasus `test_rbac_api` | Lampiran K | 103, 188 |
| **390** | Sel matriks GRANT | `tests/security/grant_matrix.sql` (pastikan rinciannya, kemungkinan 65 objek × 6 role) | 103, 106 |
| **62 / 67**, 92,5%, kemudahan **4,36** | Uji coba pengguna | Formulir 13 responden; 78 kesempatan − 11 tidak dicoba = 67 | 101 |
| 9 layak, 4 layak dengan perbaikan | Kelayakan | Formulir uji coba | 101 |
| 3/3 disetujui (2 dengan perbaikan) | Tinjauan kebutuhan | Kuesioner GMLS | 97–98 |
| 146.541 baris, 44 tabel, 163 indeks, restore 4 dtk, backup 5,0 MB / 1,3 dtk | Uji backup | `backup_restore.sh`, `hasil_uji/backup_restore.txt` | 105 |
| 1–6 sel GPM per kecamatan | Cakupan grid | Irisan grid 0,1° dengan poligon | 29 |
| Q3 selisih maksimum 0,1% | Validasi hasil benchmark | Pencocokan luas per kecamatan | 105, 186 |

---

## C. Parameter rancangan: hasil penelusuran

Urutan pencarian untuk setiap angka: (1) 73 PDF di `referensi/paper/`, (2) internet, dengan kutipan yang diperiksa langsung dari dokumen sumbernya.

### C1. valid_fraction 10% (Hal. 88) — 🟢 angka didukung
- **Di PDF referensi:** tidak ada. Pembanding terdekat [29] Tran (hal. PDF 7, 14 ✔) memakai citra Sentinel-2 dengan tutupan awan < 50%. Ini menunjukkan bahwa ambang semacam ini memang parameter.
- **Internet, angka sama:** Cluzet dkk., *Towards the assimilation of satellite reflectance into semi-distributed ensemble snowpack simulations* (arXiv:1910.10966, 2019), hal. PDF 12 ✔: "classes where the number of valid pixels is below ten and having less than **10% of pixels** with reflectance observations are filtered out … to ensure the spatial representativeness of the aggregated observations." https://arxiv.org/abs/1910.10966 **(di luar DP)**
- **Pembanding lain:** Prithvi-EO-2.0 (Szwarcman dkk., arXiv:2412.02732), hal. PDF 3 ✔: sampel dibuang bila "more than 1% of missing value pixels … or more than 20% of cloudy pixels"; juga "25% maximum cloud threshold and 75% minimum spatial coverage threshold". https://arxiv.org/abs/2412.02732 **(di luar DP)**
- **Jawaban sidang:** "Batas 10% mengikuti praktik agregasi citra per wilayah: Cluzet dkk. membuang unit wilayah yang kurang dari 10% pikselnya teramati, supaya nilai agregat tetap mewakili wilayahnya. Prinsip yang sama saya pakai per kecamatan. Nilainya disimpan di pengaturan dan dapat diubah."

### C2. Ambang genangan MODIS 1% dan 5% (Hal. 4, 88, 92–93) — 1%: 🟡 / 5%: ❌
- **Di PDF referensi:** tidak ada.
- **1%, internet:** STURM-Flood (Notarangelo, Wirion & van Winsen, *Big Earth Data*, 2025, DOI 10.1080/20964471.2025.2458714) memakai ambang kehadiran air minimum 1% per tile. https://doi.org/10.1080/20964471.2025.2458714 , dataset: https://zenodo.org/records/12748983 **(di luar DP)**. ⚠️ Teks lengkapnya diblokir penerbit saat saya unduh (HTTP 403), sehingga kutipan "water coverage above a threshold of 1%" (hal. PDF 9) berasal dari catatan lama dan ringkasan proyek, belum saya baca ulang langsung. Di sana 1% berfungsi sebagai filter data latih, bukan ambang peringatan.
- **5%:** ❌ **tidak ditemukan** di PDF maupun internet.
- ⚠️ Kedua ambang ditulis sebagai **konstanta di kode**, bukan di `app_settings` (naskah hal. 4 mengakuinya).
- **Jawaban sidang:** "Ambang 1% sejalan dengan dataset banjir STURM-Flood, yang menganggap tile dengan air di bawah 1% sebagai tidak relevan. Ambang 5% saya tetapkan dari sebaran nilai historis (rentang biasa 0–5,1% di Bayah, hal. 92) dan tidak memiliki rujukan pustaka. Keduanya belum dikalibrasi dengan kejadian."

### C3. Jendela evaluasi 0–3 hari (Hal. 67, 179, 184–185) — 🟡 praktik didukung
- **Di PDF referensi:** [7] Tarpanelli ✔ (hal. PDF 1): banjir berlangsung "from some hours to a few days". Jangan memakai [34] (lihat masalah #4).
- **Internet:** Farhadi dkk., *Near Real-Time Flood Monitoring Using Multi-Sensor Optical Imagery and Machine Learning by GEE*, Remote Sensing 16(23):4454, 2024, hal. PDF 16–17 ✔: "utilizing multi-sensor images with a 3-day temporal gap, successfully identified water bodies". https://www.mdpi.com/2072-4292/16/23/4454 **(di luar DP)**
- **Jawaban sidang:** "Banjir berlangsung beberapa jam sampai beberapa hari [7], dan pemantauan banjir multi-sensor dapat bekerja dengan selisih tiga hari antarcitra (Farhadi dkk., 2024). Karena itu, peringatan dipasangkan dengan kejadian yang terjadi paling lambat tiga hari sesudahnya. Jendela ini belum dikalibrasi."

### C4. Filter Lee 7×7 (Hal. 87) — 🟢 angka didukung (tutorial resmi)
- **Di PDF referensi:** [34] Alonso-Sarria ✔ (hal. PDF 7): "5 × 5 window Lee sigma filter". 7×7 tidak ada.
- **Internet, angka sama:** Alaska Satellite Facility (NASA DAAC), *How to Map Regional Inundation with Sentinel-1 using the Sentinel-1 Toolbox*, v1.1, 2018, hal. 8 ✔: "choose 'Lee' for the filter. Change the Filter Size X and Filter Size Y to '7'". https://asf.alaska.edu/wp-content/uploads/2019/02/s1tbx_inundation_v1.1-1.pdf **(di luar DP)**. Halaman resep NASA Earthdata untuk tutorial yang sama: https://www.earthdata.nasa.gov/learn/data-recipes/map-regional-inundation-sentinel-1-using-sentinel-1-toolbox
- **Pembanding:** Lang dkk., *Flood Mapping of SAR Imagery Based on Semi-Automatic Thresholding and Change Detection*, Remote Sensing 16(15):2763, 2024, hal. PDF 10 ✔: "refined Lee filter with a 3 × 3 window". https://www.mdpi.com/2072-4292/16/15/2763 **(di luar DP)**
- **Jawaban sidang:** "Lee 7×7 adalah pengaturan pada tutorial pemetaan genangan Sentinel-1 dari Alaska Satellite Facility (DAAC NASA). Pustaka lain memakai 3×3 dan 5×5 [34], jadi ukuran jendela adalah parameter. Perbandingan ketiganya pada data Lebak Selatan belum saya lakukan."

### C5. WAITING_UPSTREAM maksimal 3 hari (Hal. 57–58) — 🟡
- **Internet:** NASA GPM FAQ, *What Determines the Latency of IMERG?* ✔: Late Run "nominal latency … 14 hours, but it's more like 12 in recent data". https://gpm.nasa.gov/resources/faq/what-determines-latency-imerg . NASA tidak menyebut angka 3 hari.
- **Jawaban sidang:** "Latensi Late Run sekitar 12–14 jam. Batas tiga hari memberi ruang sekitar enam kali latensi itu, supaya gangguan unduhan sesaat tidak langsung dicatat FAILED."

### C6. 153 hari Late → Final (Hal. 90) — 🟡
- NASA GPM FAQ (URL di C5) ✔: Final "usually giving a latency of about 3.5 months". 3,5 bulan ≈ 106 hari. 153 hari memberi margin ±47 hari, dan margin itu pilihan rancangan.

### C7. Prioritas run Final > Late > Early (Hal. 56–57, 87) — 🟢 didukung
- **Di PDF referensi:** [10] Ansori ✔ (hal. PDF 4): "IMERG's final run significantly enhanced the accuracy and reliability … compared with both early and late runs". [9] Zhu ✔ (hal. PDF 2) membedakan produk "near-real-time and research-grade".
- **Internet:** NASA GPM FAQ ✔, pertanyaan "What are the differences between IMERG Early, Late, and Final Runs, and which should be used for research?": "We always advise people to use the Final Run for research." https://gpm.nasa.gov/resources/faq

### C8. bcrypt cost 12; sandi minimal 10 karakter (Hal. 84, 178)
- **bcrypt 12: 🟢.** OWASP Password Storage Cheat Sheet: bcrypt "work factor of 10 or more". https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- **Sandi 10 karakter: ❌ bertentangan dengan standar.** NIST SP 800-63B-4 (2025), §3.1.1.2, hal. PDF 25 ✔: "SHALL require passwords that are used as a single-factor authentication mechanism to be a minimum of 15 characters". https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-63B-4.pdf
- **Jawaban sidang:** "Cost bcrypt 12 di atas minimum OWASP. Panjang sandi 10 karakter saya akui di bawah NIST SP 800-63B-4, yang mensyaratkan 15 karakter tanpa MFA. Ini kekurangan yang perlu diperbaiki."

### C9. Penguncian 5× gagal login → 15 menit (Hal. 84, 99) — 🟢 didukung
- **Internet:** OWASP Web Security Testing Guide v4.2, *Testing for Weak Lock Out Mechanism* ✔: "a range of **5 to 10** unsuccessful attempts is typical lockout threshold" dan "a **5 to 30 minute** lockout duration may be a good compromise between mitigating brute force attacks and inconveniencing valid users". https://owasp.org/www-project-web-security-testing-guide/v42/4-Web_Application_Security_Testing/04-Authentication_Testing/03-Testing_for_Weak_Lock_Out_Mechanism
- **Pendukung:** NIST SP 800-63B-4, hal. PDF 41 ✔: verifier "SHALL limit consecutive failed authentication attempts … to no more than 100". Lima kali jauh lebih ketat dari batas atas ini. OWASP Authentication Cheat Sheet ✔ hanya memberi prinsip (lockout threshold, observation window, lockout duration) tanpa angka.

### C10. JWT 8 jam (Hal. 84) — 🟢 dalam batas standar
- NIST SP 800-63B-4, §2.2.3, hal. PDF 18 ✔: overall timeout "SHOULD be no more than 24 hours at AAL2. The inactivity timeout SHOULD be no more than 1 hour."
- **Jawaban sidang:** "Masa berlaku sesi 8 jam di bawah batas 24 jam NIST untuk AAL2." ⚠️ Periksa di kode apakah ada inactivity timeout. Jika tidak ada, itu selisih kecil dengan NIST yang sebaiknya diakui.

### C11. Akumulasi hujan 24 jam / 72 jam / 7 hari / 30 hari (Hal. 57, 87) — 🟢 / 🟡
- **24 jam:** kriteria harian BMKG [61] ✔.
- **72 jam (3 hari): 🟢.** *Revised Rainfall Threshold in the Indonesian Landslide Early Warning System*, Geosciences 12(3):129, 2022, hal. PDF 1 dan 5 ✔: menganalisis 420 longsor di Jawa "with the 1-day and 3-day effective antecedent rainfall", memakai **GPM 0,1°**; ambangnya dipakai pada sistem peringatan longsor Balai Sabo. https://www.mdpi.com/2076-3263/12/3/129 (DOI 10.3390/geosciences12030129) **(di luar DP; dulu ada di RIS lama tetapi tidak dipakai)**
- **7 hari: 🟢.** Bischiniotis dkk., *The influence of antecedent conditions on flood risk in sub-Saharan Africa*, NHESS 18:271–285, 2018, hal. PDF 1 ✔: "The 7-day precipitation preceding a flood event (PRE7)". https://nhess.copernicus.org/articles/18/271/2018/ **(di luar DP)**
- **30 hari: 🟡.** Di referensi sendiri: [60] Buletin BMKG menganalisis curah hujan **bulanan** dengan kategori Rendah/Menengah/Tinggi (`DP57_…`, hal. PDF 6 ✔, mis. "Menengah (101–300 mm)"), dan [61] memakai jumlah hujan per dasarian. [36] Klein (hal. PDF 4 ✔) juga memakai jendela 30 hari. Belum ada sumber yang memakai tepat "30 hari bergulir" untuk peringatan.

### C12. Jumlah responden: 3 tinjauan, 13 uji coba (Hal. 97, 100) — 🟢
- **Di PDF referensi (di luar DP):** Lorincz dkk. 2026, *Usability testing and the System Usability Scale effectiveness assessment…* (`paper/27_Lorincz_2026…`, DOI 10.3390/s26020679) ✔:
  - hal. PDF 6: "the optimal cost–benefit ratio in usability testing is achieved with **three to five participants**, as testing with this sample size uncovers approximately 85% of usability issues"
  - hal. PDF 7: SUS "reaches 75% agreement at a sample size … equal to eight, and 100% agreement with a sample size of **twelve** test participants"
- **Jawaban sidang:** "Tiga peninjau dari GMLS berada di rentang 3–5 peserta yang menurut literatur kegunaan sudah menemukan sekitar 85% masalah. Tiga belas responden uji coba di atas 12, jumlah yang menurut Lorincz dkk. memberi hasil kuesioner yang stabil. Jumlah ini tetap kecil, sehingga hasilnya tidak saya simpulkan secara statistik."
- ⚠️ PDF ini sudah ada di folder, tetapi belum dikutip di Daftar Pustaka.

### C13. Benchmark 30× ulang, 5× pemanasan, 3 run, median dan p95 (Hal. 37) — 🟢 / 🟡
- **30 ulangan: 🟢.** [40] Zhang ✔ (sudah di DP), hal. PDF 3 dan 16: "Times reported are averaged over **30 runs**."
- **Pemanasan: 🟡.** Hunold & Carpen-Amarie, *MPI Benchmarking Revisited: Experimental Design and Reproducibility* (arXiv:1505.07734), hal. PDF 5 ✔: "many benchmarks perform a number of **warm-up rounds** to fill caches". https://arxiv.org/abs/1505.07734 **(di luar DP)**. Angka 5 dan 3 run tidak ditemukan di pustaka.

### C14. Prakiraan 15 hari (Hal. 6, 50, 53, 98) — 🟡
- **Di PDF referensi:** tidak ada.
- **Internet:** Palmer, *The ECMWF Ensemble Prediction System: Looking Back (more than) 25 Years and Projecting Forward 25 Years* (arXiv:1803.06940, 2018), hal. PDF 1 ✔: atmosfer memiliki "limit of deterministic predictability" sekitar **dua minggu**. https://arxiv.org/abs/1803.06940 **(di luar DP)**. Menurut ringkasan pencarian, ensemble ECMWF beroperasi dengan horizon 0–15 hari, tetapi kalimat itu belum saya temukan langsung di PDF.
- **Jawaban sidang:** "Horizon 15 hari kira-kira sama dengan batas prediktabilitas atmosfer sekitar dua minggu (Palmer, 2018). Prakiraan ini proyeksi statistik di luar fokus penelitian, belum dievaluasi akurasinya, dan tidak dipakai untuk peringatan."

### C15. Retensi raster 365 hari (Hal. 6, 12, 89) — 🟡
- [14] Upadhyay ✔ (sudah di DP), hal. PDF 5: Copernicus memindahkan Sentinel-2 L2A ke Long-Term Archive setelah **18 bulan**. Penyedia data pun membatasi masa simpan daring.
- **Jawaban sidang:** "Penyedia data seperti Copernicus juga membatasi masa simpan daring (18 bulan untuk Sentinel-2 L2A [14]). Saya memilih satu tahun agar satu siklus musim hujan dan kemarau tetap tersedia, sementara angka per kecamatan disimpan selamanya." Angka 365 itu sendiri pilihan rancangan.

---

## D. ❌ Angka yang tidak ditemukan sumbernya (sudah dicari)

Semua angka ini sudah dicari di 73 PDF referensi dan di internet. Tidak ada sumber yang memuat angkanya. Jawablah sebagai keputusan rancangan dengan alasan berikut.

| Angka | Hal. | Yang ditemukan | Saran jawaban |
|---|---|---|---|
| **Ambang MODIS 5%** | 4, 88, 92–93 | Tidak ada | Lihat C2 |
| **Token API maks. 180 hari** | 84 | Tidak ada angka. Sumber umum menganjurkan token berumur pendek | "Token API untuk akses mesin, bukan sesi login; bisa dicabut pengguna kapan saja. 180 hari dipilih agar integrasi tidak sering terputus." Siap diakui sebagai pilihan rancangan |
| **120 request/menit** | 84 | Prinsip saja. OWASP API Security Top 10 2023, API4 ✔: "Implement a limit on how often a client can interact with the API within a defined timeframe (rate limiting). Rate limiting should be fine tuned based on the business needs." https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/ | "Rate limiting dianjurkan OWASP, dengan nilai disesuaikan kebutuhan; 120 per menit (2 per detik) cukup untuk pemakaian dasbor" |
| **Uraian kejadian 10–4000 karakter; catatan 500 karakter** | 55, 79, 95 | Prinsip saja. OWASP API4 (URL di atas) ✔: "Define and enforce a maximum size of data on all incoming parameters … such as maximum length for strings" | "Batas panjang mengikuti anjuran OWASP untuk membatasi ukuran input; nilainya aturan bisnis" |
| **Cache unduhan 45 hari** | 89 | Tidak ada | Pertimbangan kapasitas disk; granule mentah bisa diunduh ulang dari NASA |
| **Backfill maks. 366 hari** | 100, 162 | Tidak ada | Satu tahun termasuk tahun kabisat; membatasi beban satu job |
| **Horizon 1–30 langkah; skor 0–5** | 70 | Tidak ada | Batas teknis tabel; ikut C14 |
| **Jadwal 02.00 WIB; Live 01.00/07.00/13.00/19.00; laporan Senin 03.00 dll.** | 90 | Tidak ada | Dijalankan sesudah data Late Run tersedia (latensi 12–14 jam, C5) dan di luar jam akses pengguna |

**Belum ditelusuri pada putaran ini** (tidak termasuk daftar D/E sebelumnya): bobot DBMS 25/20/15/10% dan konversi skor 1–5, alasan 5 peran, 10 kecamatan, batas citra per peran 30/365 hari.

---

## E. Yang perlu Anda lakukan

1. **Ganti PDF [27]** di `referensi/paper/` dengan file yang benar (masalah #1).
2. **Simpan PDF sumber baru** bila ingin menunjukkannya saat sidang:
   - Cluzet 2019
   - Farhadi 2024
   - Lang 2024
   - ASF tutorial
   - Geosciences 2022
   - Bischiniotis 2018
   - Palmer 2018
   - NIST SP 800-63B-4
   - Prithvi-EO-2.0

   Tautan di file ini sudah dicek pada 15 Des 2026 dan bisa dibuka. Tiga tautan menolak akses otomatis (HTTP 403), yaitu DOI STURM-Flood, Zenodo STURM-Flood, dan halaman resep NASA Earthdata. Ketiganya belum dipastikan bisa dibuka; coba buka sendiri di browser. Untuk Lee 7×7, PDF ASF bisa dibuka langsung dan sudah cukup.
3. **Siapkan jawaban untuk masalah #2–#5.** Ini titik yang paling mungkin diserang penguji.
4. Jika salah satu sumber "(di luar DP)" dikutip di revisi naskah, tambahkan ke Daftar Pustaka.

---

## Kalimat payung untuk angka parameter

"Angka-angka ini adalah **parameter rancangan** yang disimpan di pengaturan (`app_settings`, `alert_rules`) sehingga dapat diubah tanpa mengubah struktur tabel. Sebagian mengikuti praktik di pustaka atau standar (OWASP, NIST, NASA), sebagian lagi saya tetapkan sendiri. Kecuali ambang BMKG, nilainya belum dikalibrasi terhadap kejadian nyata, karena data kejadian terverifikasi belum tersedia. Ini sejalan dengan keterbatasan dan saran nomor 1, 3, dan 4 di skripsi." *(Dasar: hal. 4–5, 108, 111–112.)*

⚠️ **Pengecualian:** ambang MODIS 1% / 5% ditulis sebagai konstanta pada kode (hal. 4), bukan di pengaturan.

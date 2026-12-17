# Skrip Presentasi Sidang Skripsi

Perancangan Sistem Basis Data Monitoring Hidrometeorologi untuk Dukungan Mitigasi Bencana Lebak Selatan Berbasis Satelit Sentinel-1, MODIS, dan GPM

Tempo acuan: 120 kata/menit. Durasi tiap slide = jumlah kata ÷ 2 detik. Nomor slide mengikuti berkas Slide_Sidang_Skripsi_00000110782.pptx (46 slide; slide 1–22 utama, slide 23–46 cadangan). Batas presentasi 15 menit.

Alur utama: latar belakang (1–2) → rumusan, batasan, dan pustaka (3–5) → GMLS dan metode (6–9) → DBMS dan desain basis data (10–14) → hasil RM2–RM3 (15–20) → kesimpulan dan penutup (21–22).

---

## Slide 1 — Judul
Durasi: 14 dtk · Kumulatif 0:00 → 0:14 · Kata: 29

<!--S1-->
Selamat pagi, Bapak dan Ibu penguji. Saya Muhammad Faiq Hakim Ulinnuha. Hari ini saya mempresentasikan skripsi tentang perancangan sistem basis data monitoring hidrometeorologi untuk mitigasi bencana di Lebak Selatan.
<!--/S1-->

## Slide 2 — Latar Belakang
Durasi: 66 dtk · Kumulatif 0:14 → 1:20 · Kata: 131

<!--S2-->
Saya mulai dari data. Pada 2021 terjadi 560 banjir di Pulau Jawa, hampir separuh banjir nasional, dan frekuensinya naik rata-rata 13,18 persen per tahun sejak 2012. Pulau ini dihuni sekitar 152 juta jiwa, dan menurut SUPAS 2025 kini sekitar 158 juta. Satelit dapat membantu, tetapi setiap satelit punya kelemahan. Sentinel-1 menembus awan, tetapi hanya melintas enam sampai dua belas hari sekali. MODIS melintas setiap hari dan cocok untuk vegetasi dan kekeringan, tetapi sering tertutup awan. GPM IMERG memberi hujan harian, tetapi kurang presisi untuk hujan ekstrem. Penelitian di Poyang dan Valencia membuktikan bahwa gabungan satelit memberi gambaran yang lebih lengkap, sampai ke jumlah warga terdampak. Di Kabupaten Lebak, DIBI mencatat 145 kejadian hidrometeorologi sejak 2016. GMLS, mitra UMN di sepuluh kecamatan Lebak Selatan, belum punya sumber dan penyimpanan data hidrometeorologi sendiri.
<!--/S2-->

## Slide 3 — Rumusan masalah dan tujuan penelitian
Durasi: 40 dtk · Kumulatif 1:20 → 2:00 · Kata: 79

<!--S3-->
Dari kondisi itu, saya merumuskan empat masalah, dan setiap masalah dijawab oleh satu tujuan. Pertama, bagaimana menyatukan data tiga satelit yang berbeda format, resolusi, dan frekuensi ke dalam satuan kecamatan. Kedua, bagaimana agar setiap angka dapat ditelusuri asal-usul dan kualitasnya. Ketiga, bagaimana menyajikan informasi per kecamatan yang dapat dipakai GMLS untuk memantau wilayah dan mencatat kejadian. Keempat, bagaimana membatasi akses sesuai peran dan merekam setiap perubahan langsung di basis data. Dengan pasangan ini, simpulan nanti dapat diperiksa per rumusan.
<!--/S3-->

## Slide 4 — Batasan masalah
Durasi: 32 dtk · Kumulatif 2:00 → 2:32 · Kata: 65

<!--S4-->
Agar penelitian tetap fokus, ada delapan batasan. Yang terpenting, wilayahnya sepuluh kecamatan GMLS, bencana yang dicakup hanya hidrometeorologi, dan data yang tersimpan mencakup Januari 2024 sampai Oktober 2026. Sistem ini adalah sarana pemantauan harian dan arsip, bukan peringatan dini resmi, karena kewenangan itu ada pada BMKG. Data penduduk tetap di SIGAP DESA, pemberitahuan hanya melalui surel, dan evaluasi mengikuti enam kriteria jalur Design and Implementation.
<!--/S4-->

## Slide 5 — Penelitian terdahulu
Durasi: 45 dtk · Kumulatif 2:32 → 3:17 · Kata: 90

<!--S5-->
Penelitian terdahulu saya kelompokkan menjadi lima. Penelitian DBSDLC merancang basis data bisnis, sedangkan saya membawanya sampai implementasi pada data satelit. PostGIS, indeks spasial, dan RBAC sudah terbukti di logistik, penjualan, dan tata guna lahan, lalu saya terapkan pada data kebencanaan. Penelitian multi-sensor memetakan satu kejadian, sedangkan sistem ini menyimpan data setiap hari. Sistem pemantauan berkala seperti Global Flood Monitoring berjalan di platform awan berskala global, sedangkan sistem ini berskala komunitas. Penelitian GMLS sebelumnya membahas gempa dan tsunami. [jeda] Jadi, setiap komponen sudah terbukti secara terpisah, dan penelitian ini menyatukannya untuk GMLS.
<!--/S5-->

## Slide 6 — GMLS
Durasi: 37 dtk · Kumulatif 3:17 → 3:54 · Kata: 74

<!--S6-->
Mitra penelitian ini adalah Gugus Mitigasi Lebak Selatan, atau GMLS, yang bekerja di sepuluh kecamatan seluas sekitar 1.575,8 kilometer persegi. Dari wawancara, masalahnya dapat diringkas menjadi tiga. Pertama, data: informasi BMKG masih berupa area, citra satelit belum diolah per kecamatan, dan kejadian tidak dicatat. Kedua, proses: peringatan disusun tanpa ambang dan tidak pernah dinilai terhadap kejadian. Ketiga, akses: belum ada wadah data bersama dengan hak akses dan jejak. [jeda] Untuk menjawabnya, saya memakai metode berikut.
<!--/S6-->

## Slide 7 — Metodologi penelitian
Durasi: 31 dtk · Kumulatif 3:54 → 4:25 · Kata: 62

<!--S7-->
Metodenya adalah DBSDLC, yaitu siklus hidup pengembangan sistem basis data, dilengkapi UML untuk pemodelan. Penelitian diawali analisis sistem berjalan dengan 5W1H. Setelah itu sebelas tahap DBSDLC dijalankan, dari perencanaan, desain konseptual, logikal, dan fisik, sampai pengujian, dengan dua umpan balik: dari prototipe ke desain antarmuka, dan dari pengujian ke implementasi. Data dikumpulkan melalui observasi, wawancara, studi pustaka, kuesioner, dan uji coba pengguna.
<!--/S7-->

## Slide 8 — Sistem saat ini dan sistem usulan
Durasi: 38 dtk · Kumulatif 4:25 → 5:04 · Kata: 77

<!--S8-->
Pada sistem berjalan, informasi BMKG diteruskan melalui aplikasi Are You In Sys, lalu GMLS memutuskan sendiri apakah perlu memberi peringatan. Tidak ada satu langkah pun yang menghasilkan catatan tersimpan. Pada sistem usulan, scheduler, yaitu proses terjadwal, mengunduh data tiga satelit, menghitung nilai per kecamatan, lalu menyimpannya. Bila hujan melewati ambang, peringatan disimpan dan dikirim melalui surel. Analis menindaklanjuti peringatan dan mencatat kejadian, dan setiap perubahan direkam ke jejak audit. Karena keduanya tercatat, peringatan dapat dibandingkan dengan kejadian.
<!--/S8-->

## Slide 9 — Kebutuhan pengguna
Durasi: 27 dtk · Kumulatif 5:04 → 5:30 · Kata: 54

<!--S9-->
Dari wawancara dengan GMLS, saya menurunkan enam kebutuhan pengguna. Pengguna ingin melihat keadaan di kecamatannya, menerima surel saat hujan lebat, membaca bahasa saran yang mudah dipahami, memantau genangan dan perkiraan 15 hari, memiliki catatan kejadian dari sumber resmi, dan mendapat akses sesuai tugas. Keenam kebutuhan ini ditinjau GMLS melalui kuesioner, lalu menentukan pilihan DBMS.
<!--/S9-->

## Slide 10 — PostgreSQL + PostGIS vs MySQL
Durasi: 36 dtk · Kumulatif 5:30 → 6:07 · Kata: 73

<!--S10-->
Saya membandingkan PostgreSQL dengan PostGIS dan MySQL 8.0 pada skema dan data uji yang sama, dengan lima kueri inti, uji fitur keamanan, skalabilitas, konkurensi, dan penulisan data. Pada kueri irisan poligon, PostgreSQL memerlukan 1,15 milidetik, sedangkan MySQL 18,63 milidetik. Hanya PostgreSQL yang mendukung penuh pergantian peran per transaksi, row-level security, dan audit. Skor terbobotnya 4,90 dibanding 3,05, dan tetap unggul pada enam susunan bobot. Di atas DBMS ini saya menyusun desain basis data.
<!--/S10-->

## Slide 11 — Alur perancangan basis data
Durasi: 28 dtk · Kumulatif 6:07 → 6:35 · Kata: 56

<!--S11-->
Perancangan basis data mengikuti alur ini. Masukannya adalah enam kebutuhan, delapan mission objectives, dan pandangan lima peran. Desain konseptual memetakan entitas dan relasinya, lalu desain logikal mengubahnya menjadi relasi yang dinormalisasi. Setelah DBMS dipilih, desain fisik menerjemahkannya ke PostgreSQL lengkap dengan tipe data, indeks, VIEW, dan keamanan. Model konseptual dan logikal juga ditinjau GMLS melalui kuesioner.
<!--/S11-->

## Slide 12 — Desain konseptual
Durasi: 29 dtk · Kumulatif 6:35 → 7:04 · Kata: 58

<!--S12-->
Desain konseptual memetakan entitas bisnis beserta relasinya, tanpa tipe data. Entitas dikelompokkan ke tiga area: Akuisisi dan Lineage untuk RM2, Pemantauan untuk RM1 dan RM3, serta Akses dan Jejak untuk RM4. Area Pemantauan menjadi penghubung: observasi bersumber dari produk data, lalu ditindaklanjuti dan dicatat oleh pengguna. Model ini divalidasi terhadap delapan transaksi pengguna dan ditinjau GMLS melalui kuesioner.
<!--/S12-->

## Slide 13 — Desain logikal
Durasi: 48 dtk · Kumulatif 7:04 → 7:52 · Kata: 97

<!--S13-->Desain logikal mengubah entitas menjadi tabel lengkap dengan kolom, kunci primer, dan kunci asing, tetapi masih bebas dari DBMS. Tabelnya divalidasi dengan normalisasi. Contohnya data observasi Bayah: grup berulang dipecah menjadi baris pada 1NF, lalu atribut wilayah, variabel, dan sumber satelit dipisah sampai 3NF. Untuk seluruh skema, saya menelusuri ke-43 tabel mundur ke dua belas dokumen sumber: pada 1NF menjadi 31 tabel, pada 2NF 36, pada 3NF 42, tetap 42 pada BCNF, dan 43 pada 4NF setelah titik dan skor prakiraan dipisah. Batasan integritasnya 226 constraint: 43 primary key, 80 foreign key, 36 unique, dan 67 check.<!--/S13-->

## Slide 14 — Desain fisik
Durasi: 34 dtk · Kumulatif 7:52 → 8:27 · Kata: 69

<!--S14-->Keputusan fisik terpenting adalah apa yang disimpan di mana, seperti terlihat pada batas sistem ini. Piksel raster yang besar tetap berupa berkas di filesystem, sedangkan basis data hanya menyimpan path, checksum, dan lineage-nya di data_products. Dari raster itu dihitung sekali nilai per kecamatan per hari di region_observations, dan tabel inilah yang dibaca grafik, peringatan, dan laporan. Beberapa redundansi kecil disengaja, misalnya luas wilayah, tetapi konsistensinya dijaga oleh basis data.<!--/S14-->

## Slide 15 — Lineage data
Durasi: 29 dtk · Kumulatif 8:27 → 8:56 · Kata: 58

<!--S15-->
RM2 dijawab dengan lineage data. Contohnya satu scene Sentinel-1: setiap tahap pengolahan, dari RAW sampai COG, menghasilkan satu baris di data_products dengan checksum SHA-256-nya. Tabel data_lineage menghubungkan berkas induk ke berkas anak, lengkap dengan tahap, job, dan parameter transformasinya. Di ujungnya, region_observations menyimpan source_product_id, sehingga setiap nilai kecamatan dapat ditelusuri mundur sampai scene asalnya di satellite_scenes atau nasa_scenes.
<!--/S15-->

## Slide 16 — Kontrol akses
Durasi: 62 dtk · Kumulatif 8:56 → 9:58 · Kata: 124

<!--S16-->
Saya menjawab RM4 sebelum RM3, karena penyajian bergantung pada hak akses. Ada tiga lapis penegakan: menu antarmuka, pemeriksaan peran di API, dan basis data. Lima peran aplikasi dipetakan ke lima role PostgreSQL. API terhubung sebagai monitor_app yang tidak memiliki hak apa pun tanpa pergantian peran. Setiap request menjalankan SET LOCAL ROLE, sehingga peran berlaku hanya selama satu transaksi. Basis data lalu memeriksa GRANT, VIEW, dan row-level security, dan trigger mencatat perubahan ke audit_log. Hasilnya, 165 kasus uji API lulus, yaitu 143 endpoint yang masing-masing dicoba oleh anonim dan keempat peran, 10 kasus dengan pemeriksaan API dimatikan, dan 12 kasus khusus. 390 sel matriks GRANT, yaitu 65 objek kali 6 role, juga cocok dengan rancangan, dan akses tidak berhak tetap ditolak walaupun pemeriksaan API dimatikan.
<!--/S16-->

## Slide 17 — Arsitektur sistem
Durasi: 26 dtk · Kumulatif 9:58 → 10:24 · Kata: 52

<!--S17-->
Semua lapis ini berjalan dalam arsitektur empat lapis. Data diambil dari layanan resmi ESA dan NASA. ETL Python dengan APScheduler mengolahnya dan menulis ke PostgreSQL. Raster disimpan di filesystem, sedangkan basis data hanya menyimpan lokasi dan checksum berkasnya. REST API FastAPI membaca basis data dengan SET LOCAL ROLE, lalu aplikasi web menampilkannya.
<!--/S17-->

## Slide 18 — Website Orbit-U
Durasi: 70 dtk · Kumulatif 10:24 → 11:34 · Kata: 141

<!--S18-->
Untuk RM3, informasi disajikan melalui 22 VIEW, REST API, dan aplikasi web. Tangkapan layar ini adalah Beranda Pantau Lokasi dengan akun Relawan di Kecamatan Bayah, yang menampilkan status kesepuluh kecamatan. Fitur utamanya adalah peringatan hujan yang dikirim melalui surel, arsip kejadian beserta sumber dan status verifikasinya, serta laporan berkala. Angka 72.850 adalah jumlah baris region_observations untuk 1 Januari 2024 sampai 22 Oktober 2026: tujuh variabel harian GPM dan MODIS untuk sepuluh kecamatan selama 1.026 hari menghasilkan 71.820 nilai, ditambah 1.030 nilai Sentinel-1 yang hanya ada pada hari satelit lewat, dan sampai 25 November terbangkit 210 peringatan hujan, yaitu 203 INFO dan 7 WARNING, dari ambang BMKG 50, 100, dan 150 milimeter. Namun 79,2 persen nilai genangan MODIS kosong karena tertutup awan atau tanpa data, sehingga porsi wilayah yang teramati selalu ditampilkan. Apakah informasi ini dapat dipakai, saya uji langsung dengan pengguna.
<!--/S18-->

## Slide 19 — Uji coba pengguna (UAT)
Durasi: 38 dtk · Kumulatif 11:34 → 12:12 · Kata: 75

<!--S19-->
Aplikasi diuji coba oleh 13 responden: tiga peserta pengabdian di GMLS dan sepuluh mahasiswa non-teknik yang mewakili masyarakat awam. Ada enam skenario, dari melihat keadaan di lokasi sampai menindaklanjuti peringatan. Dari 67 percobaan, 62 berhasil, atau 92,5 persen, dengan rata-rata kemudahan 4,36 dari 5. Sembilan responden menilai layak dipakai dan empat layak dengan perbaikan. Lima kegagalan berasal dari server uji yang belum diberi pengaturan surel dan daftar kejadian yang masih kosong, bukan dari basis data.
<!--/S19-->

## Slide 20 — Evaluasi sistem
Durasi: 46 dtk · Kumulatif 12:12 → 12:58 · Kata: 91

<!--S20-->
Sistem dievaluasi dengan enam evaluasi minimum. Tinjauan kebutuhan memakai kuesioner kepada tiga responden GMLS, dan ketiganya menyetujui, dua dengan perbaikan, dengan masukan terbesar agar pemberitahuan dikirim ke ponsel. Integritas dan fungsional diuji otomatis dengan pytest, dan keduanya lulus. Keamanan diuji per peran di API dan dengan matriks GRANT, dan semuanya lulus. Kueri dibandingkan antara PostgreSQL dan MySQL pada data yang sama, dengan kueri inti di bawah 2 milidetik. Pencadangan diuji dengan pg_dump dan pg_restore, hasilnya identik, dan backfill yang dihentikan paksa dapat dilanjutkan tanpa duplikat. [jeda] Dari semua ini saya menarik simpulan.
<!--/S20-->

## Slide 21 — Kesimpulan
Durasi: 42 dtk · Kumulatif 12:58 → 13:39 · Kata: 83

<!--S21-->
Kesimpulannya, keempat rumusan masalah terjawab. RM1: data ketiga satelit disatukan dalam satu deret waktu per kecamatan, buktinya skema 43 tabel dan 72.850 nilai yang sudah tersimpan. RM2: setiap nilai dapat ditelusuri dan diketahui mutunya, buktinya checksum, lineage, dan catatan mutu. RM3: informasi per kecamatan tersaji lewat view, API, dan aplikasi web, dengan 62 dari 67 percobaan berhasil dan persetujuan tiga responden GMLS. RM4: akses dan audit ditegakkan basis data, buktinya role, tiga policy RLS, serta seluruh uji API dan matriks GRANT yang lulus.
<!--/S21-->

## Slide 22 — Terima kasih
Durasi: 3 dtk · Kumulatif 13:39 → 13:42 · Kata: 6

<!--S22-->
Terima kasih. Saya siap menerima pertanyaan.
<!--/S22-->

## Ringkasan waktu

- Total kata skrip (tanpa penanda [jeda] dan **): **1644**
- 110 kata/menit: 14:57
- 120 kata/menit: 13:42
- 130 kata/menit: 12:39
- Batas presentasi 15:00; sisa pada 120 kata/menit: 1:18 untuk jeda dan pindah slide.

## Bagian yang boleh dilewati bila waktu tinggal sedikit

| Bagian | Cara | Hemat |
|---|---|---|
| Slide 5 (penelitian terdahulu) | Cukup ucapkan "lima kelompok penelitian terdahulu tertera di slide; belum ada yang menggabungkan kelimanya" | ±30 dtk |
| Slide 9 (kebutuhan K1–K6) | Cukup ucapkan "enam kebutuhan dari wawancara, tertera di slide", langsung ke DBMS | ±20 dtk |
| Slide 17 (arsitektur) | Lewati penuh; satu kalimat "arsitekturnya empat lapis" | ±20 dtk |
| Slide 7 (metode) | Lewati rincian umpan balik dan teknik pengumpulan data | ±20 dtk |
| Slide 12–14 (konseptual, logikal, fisik) | Cukup satu kalimat per slide; rincian ada di slide cadangan 25–39 | ±60 dtk |
| Slide 10 (DBMS) | Sebut skor 4,90 vs 3,05 saja, tanpa uji kepekaan | ±15 dtk |

Jangan melewati slide 21 (kesimpulan), karena slide ini menjawab rumusan masalah. Keterbatasan data (79,2% genangan MODIS kosong) disampaikan di slide 18. Keterbatasan dan saran tidak lagi punya slide utama; siapkan jawabannya lisan (cadangan 45 untuk batasan lengkap).

## Bila ditanya X → buka slide cadangan Y

| Pertanyaan penguji | Buka slide |
|---|---|
| Bagaimana bobot dan skor DBMS ditetapkan? Apakah bobot menguntungkan PostgreSQL? | 24 — Skor terbobot dan uji kepekaan |
| Mana ERD konseptual per area? | 25–28 — Gambar 4.11–4.13 dan ilustrasi ringkas antararea |
| Mana desain logikalnya? Apa saja enam modul? | 29–30 — ilustrasi enam modul dan Gambar 4.14 |
| Mana bukti normalisasi sampai 3NF? | 31 — Gambar 4.15–4.16 |
| Mana ERD fisik dan role PostgreSQL? | 32–33 — Gambar 4.18–4.19 |
| Mana ERD seluruh 43 tabel? | 34–39 — Lampiran G.1–G.6 |
| Siapa saja aktor dan bagaimana pewarisan haknya? | 40 — Generalisasi aktor |
| Bagaimana SET LOCAL ROLE berjalan dalam satu request? | 41 — Sequence diagram |
| Bagaimana status job dan pencegahan job ganda? | 42 — State machine |
| Bagaimana tiap satelit diolah sampai nilai kecamatan? | 43 — Pipeline per satelit |
| Alat uji apa membuktikan evaluasi mana? | 44 — Strategi pengujian |
| Apa saja batasan penelitian? (Himawari, SMS/WhatsApp, gempa/tsunami) | 45 — Batasan masalah lengkap |
| Dari mana angka 50/100/150 mm, penguncian 5×/15 menit, sesi 8 jam, Lee 7×7, 10%? Mengapa sandi hanya 10 karakter? | 46 — Dasar parameter rancangan (rincian di Daftar_Angka_dan_Sumbernya.md) |

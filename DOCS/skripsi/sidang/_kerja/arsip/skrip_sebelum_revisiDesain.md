# Skrip Presentasi Sidang Skripsi

Perancangan Sistem Basis Data Monitoring Hidrometeorologi untuk Dukungan Mitigasi Bencana Lebak Selatan Berbasis Satelit Sentinel-1, MODIS, dan GPM

Tempo acuan: 120 kata/menit. Durasi tiap slide = jumlah kata ÷ 2 detik. Nomor slide mengikuti berkas Slide_Sidang_Skripsi_00000110782.pptx (46 slide; slide 1–22 utama, slide 23–46 cadangan). Batas presentasi 15 menit.

Alur utama: latar belakang (1–2) → rumusan, batasan, dan pustaka (3–5) → masalah dan metode (6–10) → rancangan (11–16) → hasil (17–19) → penutup (20–22).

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

## Slide 5 — Penelitian terdahulu dan posisi penelitian ini
Durasi: 45 dtk · Kumulatif 2:32 → 3:17 · Kata: 90

<!--S5-->
Penelitian terdahulu saya kelompokkan menjadi lima. Penelitian DBSDLC merancang basis data bisnis, sedangkan saya membawanya sampai implementasi pada data satelit. PostGIS, indeks spasial, dan RBAC sudah terbukti di logistik, penjualan, dan tata guna lahan, lalu saya terapkan pada data kebencanaan. Penelitian multi-sensor memetakan satu kejadian, sedangkan sistem ini menyimpan data setiap hari. Sistem pemantauan berkala seperti Global Flood Monitoring berjalan di platform awan berskala global, sedangkan sistem ini berskala komunitas. Penelitian GMLS sebelumnya membahas gempa dan tsunami. [jeda] Jadi, setiap komponen sudah terbukti secara terpisah, dan penelitian ini menyatukannya untuk GMLS.
<!--/S5-->

## Slide 6 — Data hidrometeorologi GMLS belum tersimpan per wilayah
Durasi: 28 dtk · Kumulatif 3:17 → 3:45 · Kata: 56

<!--S6-->
Diagram sebab-akibat ini merangkum masalah GMLS dari hasil wawancara. Dari sisi data, informasi BMKG masih berupa area, citra satelit tidak diolah per kecamatan, dan GMLS tidak mencatat kejadian sendiri. Dari sisi proses, peringatan disusun tanpa ambang dan tidak pernah dinilai. Dari sisi akses, belum ada wadah data bersama. [jeda] Berikut wilayah dan data yang dipakai untuk menjawabnya.
<!--/S6-->

## Slide 7 — Sepuluh kecamatan GMLS, tiga satelit dengan resolusi berbeda
Durasi: 48 dtk · Kumulatif 3:45 → 4:32 · Kata: 95

<!--S7-->
Wilayah kajiannya adalah **sepuluh** kecamatan cakupan GMLS, seluas sekitar **1.575,8** kilometer persegi, dengan batas poligon dari data COD-AB. Ketiga satelit saling melengkapi. Sentinel-1 adalah radar beresolusi sekitar sepuluh meter yang menembus awan, tetapi lewat setiap enam sampai dua belas hari. MODIS memberi peta genangan dan indeks vegetasi harian pada 250 sampai 500 meter, tetapi terhalang awan. GPM IMERG memberi hujan harian pada sekitar sepuluh kilometer, sehingga satu kecamatan hanya tercakup **satu sampai enam** sel. Karena itu nilainya dihitung dengan bobot luas irisan, bukan dari satu sel terdekat. Untuk menjawab keempat rumusan, saya memakai metode berikut.
<!--/S7-->

## Slide 8 — Penelitian mengikuti sebelas tahap DBSDLC
Durasi: 31 dtk · Kumulatif 4:32 → 5:04 · Kata: 62

<!--S8-->
Metodenya adalah DBSDLC, yaitu siklus hidup pengembangan sistem basis data, dilengkapi UML untuk pemodelan. Penelitian diawali analisis sistem berjalan dengan 5W1H. Setelah itu sebelas tahap DBSDLC dijalankan, dari perencanaan, desain konseptual, logikal, dan fisik, sampai pengujian, dengan dua umpan balik: dari prototipe ke desain antarmuka, dan dari pengujian ke implementasi. Data dikumpulkan melalui observasi, wawancara, studi pustaka, kuesioner, dan uji coba pengguna.
<!--/S8-->

## Slide 9 — Pengolahan data pindah dari baca manual ke scheduler
Durasi: 38 dtk · Kumulatif 5:04 → 5:42 · Kata: 77

<!--S9-->
Pada sistem berjalan, informasi BMKG diteruskan melalui aplikasi Are You In Sys, lalu GMLS memutuskan sendiri apakah perlu memberi peringatan. Tidak ada satu langkah pun yang menghasilkan catatan tersimpan. Pada sistem usulan, scheduler, yaitu proses terjadwal, mengunduh data tiga satelit, menghitung nilai per kecamatan, lalu menyimpannya. Bila hujan melewati ambang, peringatan disimpan dan dikirim melalui surel. Analis menindaklanjuti peringatan dan mencatat kejadian, dan setiap perubahan direkam ke jejak audit. Karena keduanya tercatat, peringatan dapat dibandingkan dengan kejadian.
<!--/S9-->

## Slide 10 — Enam kebutuhan pengguna diturunkan dari wawancara
Durasi: 24 dtk · Kumulatif 5:42 → 6:06 · Kata: 47

<!--S10-->
Rancangan ini berangkat dari enam kebutuhan yang saya turunkan dari notulen wawancara. Pengguna ingin tahu keadaan di lokasinya, menerima pemberitahuan hujan lebat, membaca bahasa saran yang mudah dipahami, memantau genangan, memiliki arsip kejadian dari sumber resmi, dan mendapat akses sesuai tugas. Kebutuhan ini lalu menentukan pilihan DBMS.
<!--/S10-->

## Slide 11 — PostgreSQL + PostGIS terpilih: skor 4,90 dibanding 3,05
Durasi: 36 dtk · Kumulatif 6:06 → 6:42 · Kata: 73

<!--S11-->
Saya membandingkan PostgreSQL dengan PostGIS dan MySQL 8.0 pada skema dan data uji yang sama, dengan lima kueri inti, uji fitur keamanan, skalabilitas, konkurensi, dan penulisan data. Pada kueri irisan poligon, PostgreSQL memerlukan **1,15** milidetik, sedangkan MySQL **18,63** milidetik. Hanya PostgreSQL yang mendukung penuh pergantian peran per transaksi, row-level security, dan audit. Skor terbobotnya **4,90** dibanding **3,05**, dan tetap unggul pada enam susunan bobot. Di atas DBMS ini saya menyusun desain basis data.
<!--/S11-->

## Slide 12 — Konseptual, logikal, lalu fisik: 43 tabel dalam enam modul
Durasi: 40 dtk · Kumulatif 6:42 → 7:22 · Kata: 79

<!--S12-->
Desainnya melalui tiga tahap. Desain konseptual memetakan entitas dalam tiga area: pemantauan, akuisisi dan lineage, serta akses dan jejak. Desain logikal menghasilkan **43** relasi yang dikelompokkan ke **enam** modul seperti pada gambar, lalu dinormalisasi sampai 3NF, dengan tabel inti diperiksa juga terhadap BCNF dan 4NF. Desain fisik di PostgreSQL menghasilkan **226** constraint, **162** indeks, **29** trigger, dan tiga policy row-level security. ERD lengkap tiap tahap ada di slide cadangan. Dari desain ini saya menjawab keempat rumusan, dimulai dari RM1.
<!--/S12-->

## Slide 13 — RM1: Tiga satelit disatukan dalam satu deret waktu per kecamatan
Durasi: 43 dtk · Kumulatif 7:22 → 8:04 · Kata: 86

<!--S13-->
Kunci RM1 adalah menjadikan kecamatan sebagai unit analisis bersama. Data Sentinel-1, MODIS, dan GPM dicatat sebagai metadata scene dan granule. Nilai rasternya diringkas dengan agregasi zonal, yaitu perataan nilai piksel di dalam poligon kecamatan dengan bobot luas irisan. Hasilnya masuk ke satu tabel, region_observations, dengan kunci kecamatan, variabel, dan tanggal. **Sebelas** variabel disimpan sebagai baris, sehingga variabel baru tidak mengubah skema. ERD ringkas ini menunjukkan area Pemantauan sebagai penghubung antara area akuisisi dan area akses. [jeda] Setelah data menyatu, pertanyaan berikutnya adalah dari mana setiap angka berasal.
<!--/S13-->

## Slide 14 — RM2: Setiap nilai dapat ditelusuri ke berkas asalnya
Durasi: 45 dtk · Kumulatif 8:04 → 8:50 · Kata: 90

<!--S14-->
Untuk RM2, setiap berkas keluaran dicatat di data_products beserta checksum SHA-256, yaitu sidik jari berkas untuk mendeteksi perubahan. Setiap transformasi dicatat di data_lineage, dari berkas mentah sampai COG. Nilai per kecamatan menyimpan rujukan ke berkas asalnya, sehingga dapat ditelusuri mundur sampai scene satelit, bahkan setelah raster dihapus karena masa simpan **365** hari. Kualitas dijaga oleh **226** constraint dan trigger yang menolak nilai di luar batas fisik, serta dicatat sebagai valid_fraction dan quality_metrics. Perlu saya tegaskan, ini membuktikan keutuhan dan ketertelusuran, bukan akurasi nilai. Berikutnya, siapa yang boleh mengakses data ini.
<!--/S14-->

## Slide 15 — RM4: Kontrol akses ditegakkan di basis data, bukan hanya di API
Durasi: 47 dtk · Kumulatif 8:50 → 9:36 · Kata: 94

<!--S15-->
Saya menjawab RM4 sebelum RM3, karena penyajian bergantung pada hak akses. Ada tiga lapis penegakan: menu antarmuka, pemeriksaan peran di API, dan basis data. Lima peran aplikasi dipetakan ke **lima** role PostgreSQL. API terhubung sebagai monitor_app yang tidak memiliki hak apa pun tanpa pergantian peran. Setiap request menjalankan SET LOCAL ROLE, sehingga peran berlaku hanya selama satu transaksi. Basis data lalu memeriksa GRANT, VIEW, dan row-level security, dan trigger mencatat perubahan ke audit_log. Hasilnya, **165** kasus uji API dan **390** sel matriks GRANT lulus, dan akses tidak berhak tetap ditolak walaupun pemeriksaan API dimatikan.
<!--/S15-->

## Slide 16 — Arsitektur empat lapis, dari penyedia data sampai aplikasi
Durasi: 26 dtk · Kumulatif 9:36 → 10:02 · Kata: 52

<!--S16-->
Semua lapis ini berjalan dalam arsitektur empat lapis. Data diambil dari layanan resmi ESA dan NASA. ETL Python dengan APScheduler mengolahnya dan menulis ke PostgreSQL. Raster disimpan di filesystem, sedangkan basis data hanya menyimpan lokasi dan checksum berkasnya. REST API FastAPI membaca basis data dengan SET LOCAL ROLE, lalu aplikasi web menampilkannya.
<!--/S16-->

## Slide 17 — RM3: Informasi per kecamatan lewat VIEW, API, dan aplikasi web
Durasi: 44 dtk · Kumulatif 10:02 → 10:46 · Kata: 88

<!--S17-->
Untuk RM3, informasi disajikan melalui **22** VIEW, REST API, dan aplikasi web. Tangkapan layar ini adalah Beranda Pantau Lokasi dengan akun Relawan di Kecamatan Bayah, yang menampilkan status kesepuluh kecamatan. Fitur utamanya adalah peringatan hujan yang dikirim melalui surel, arsip kejadian beserta sumber dan status verifikasinya, serta laporan berkala. Pada uji coba oleh **13** responden, **62 dari 67** percobaan berhasil, dengan rata-rata kemudahan **4,36** dari 5. Kelima kegagalan berasal dari sisi sistem, terutama server uji yang belum dikonfigurasi untuk surel. Sistem ini juga sudah berjalan pada data nyata.
<!--/S17-->

## Slide 18 — Data nyata tersimpan; ketepatan peringatan belum teruji
Durasi: 45 dtk · Kumulatif 10:46 → 11:32 · Kata: 90

<!--S18-->
Sampai 22 Oktober 2026 tersimpan **72.850** nilai per kecamatan. Sampai 25 November terbangkit **210** peringatan hujan, yaitu 203 INFO dan 7 WARNING, dari ambang BMKG **50**, **100**, dan **150** milimeter. Data nyata juga memperlihatkan keterbatasan. **79,2** persen nilai genangan MODIS kosong karena awan. Contohnya di Bayah, genangan **3,7** persen hanya mewakili **12** persen wilayah yang teramati, sehingga porsi teramati selalu ditampilkan. Evaluasi peringatan menghasilkan nol hit, tujuh false alarm, dan dua miss, tetapi angka ini belum bermakna karena kejadian nyata belum tercatat. Seluruh rancangan ini lalu diuji dengan enam evaluasi.
<!--/S18-->

## Slide 19 — Keenam evaluasi minimum terpenuhi
Durasi: 42 dtk · Kumulatif 11:32 → 12:14 · Kata: 85

<!--S19-->
Pada integritas dan fungsional, **1.183 dari 1.185** kasus uji otomatis lulus, nol gagal, dan dua dilewati karena memerlukan berkas shapefile. Pada kueri, kelima kueri inti selesai **di bawah 2 milidetik**. Pada keamanan, seluruh kasus API dan matriks GRANT lulus. Pada pencadangan, hasil restore identik sampai ke checksum seluruh baris, dan backfill yang dihentikan paksa dapat dilanjutkan tanpa duplikat. Pada tinjauan kebutuhan, tiga responden GMLS menyetujui rancangan, dua di antaranya dengan perbaikan. Masukan terbesarnya adalah agar pemberitahuan dikirim ke ponsel. [jeda] Dari semua ini saya menarik simpulan.
<!--/S19-->

## Slide 20 — Rumusan terjawab, keterbatasan dinyatakan terbuka
Durasi: 40 dtk · Kumulatif 12:14 → 12:54 · Kata: 81

<!--S20-->
RM1 terjawab dengan satu deret waktu per kecamatan. RM2 terjawab dengan checksum, lineage, dan catatan mutu. RM3 terjawab dengan VIEW, API, dan aplikasi web yang diterima pengguna. RM4 terjawab dengan peran yang ditegakkan di basis data. Keterbatasannya juga perlu saya sampaikan. Akurasi nilai hidrometeorologi belum divalidasi terhadap pengamatan pembanding. Ketepatan peringatan belum dapat disimpulkan karena belum ada kejadian nyata yang terverifikasi. Aturan peringatan longsor belum aktif karena ambangnya belum ditetapkan. Pemberitahuan baru melalui surel, dan perbandingan DBMS masih memakai data sintetis.
<!--/S20-->

## Slide 21 — Saran: lengkapi data kejadian, validasi nilai, perluas kanal
Durasi: 22 dtk · Kumulatif 12:54 → 13:16 · Kata: 44

<!--S21-->
Saran saya: GMLS mencatat dan memverifikasi kejadian secara rutin, ambang longsor ditetapkan dari literatur atau pemerintah, nilai divalidasi terhadap pos hujan BMKG, dan pemberitahuan dikembangkan ke ponsel bila anggaran tersedia. Rancangan basis datanya tidak perlu diubah, karena langganan kecamatan tidak bergantung pada kanal pengiriman.
<!--/S21-->

## Slide 22 — Terima kasih
Durasi: 3 dtk · Kumulatif 13:16 → 13:20 · Kata: 6

<!--S22-->
Terima kasih. Saya siap menerima pertanyaan.
<!--/S22-->

## Ringkasan waktu

- Total kata skrip (tanpa penanda [jeda] dan **): **1599**
- 110 kata/menit: 14:32
- 120 kata/menit: 13:20
- 130 kata/menit: 12:18
- Batas presentasi 15:00; sisa pada 120 kata/menit: 1:40 untuk jeda dan pindah slide.

## Bagian yang boleh dilewati bila waktu tinggal sedikit

| Bagian | Cara | Hemat |
|---|---|---|
| Slide 5 (penelitian terdahulu) | Cukup ucapkan "lima kelompok penelitian terdahulu tertera di slide; belum ada yang menggabungkan kelimanya" | ±30 dtk |
| Slide 10 (kebutuhan K1–K6) | Cukup ucapkan "enam kebutuhan dari wawancara, tertera di slide", langsung ke DBMS | ±20 dtk |
| Slide 16 (arsitektur) | Lewati penuh; satu kalimat "arsitekturnya empat lapis" | ±20 dtk |
| Slide 8 (metode) | Lewati rincian umpan balik dan teknik pengumpulan data | ±20 dtk |
| Slide 12 (desain) | Sebut "43 tabel, enam modul, 3NF" saja; rincian di cadangan | ±25 dtk |
| Slide 11 (DBMS) | Sebut skor 4,90 vs 3,05 saja, tanpa uji kepekaan | ±15 dtk |

Jangan melewati slide 18 (data nyata) dan slide 20 (keterbatasan). Keduanya menunjukkan kejujuran atas hal yang belum terbukti, dan penguji biasanya menanyakannya.

## Bila ditanya X → buka slide cadangan Y

| Pertanyaan penguji | Buka slide |
|---|---|
| Bagaimana bobot dan skor DBMS ditetapkan? Apakah bobot menguntungkan PostgreSQL? | 23 — Skor terbobot dan uji kepekaan |
| Mana ERD konseptual per area? | 24–27 — Gambar 4.12–4.15 |
| Mana desain logikalnya? Apa saja enam modul? | 28–29 — Gambar 4.16–4.17 |
| Mana bukti normalisasi sampai 3NF? | 30 — Gambar 4.18–4.19 |
| Mana ERD fisik dan role PostgreSQL? | 31–32 — Gambar 4.21–4.22 |
| Mana ERD seluruh 43 tabel? | 33–38 — Lampiran G.1–G.6 |
| Siapa saja aktor dan bagaimana pewarisan haknya? | 39 — Generalisasi aktor |
| Bagaimana SET LOCAL ROLE berjalan dalam satu request? | 40 — Sequence diagram |
| Bagaimana status job dan pencegahan job ganda? | 41 — State machine |
| Bagaimana tiap satelit diolah sampai nilai kecamatan? | 42 — Pipeline per satelit |
| Alat uji apa membuktikan evaluasi mana? | 43 — Strategi pengujian |
| Apa saja batasan penelitian? (Himawari, SMS/WhatsApp, gempa/tsunami) | 44 — Batasan masalah |
| Dari mana angka 50/100/150 mm, penguncian 5×/15 menit, sesi 8 jam, Lee 7×7, 10%? Mengapa sandi hanya 10 karakter? | 45 — Dasar parameter rancangan (rincian di Daftar_Angka_dan_Sumbernya.md) |

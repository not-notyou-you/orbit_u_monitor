# Skrip Presentasi Sidang Skripsi

Perancangan Sistem Basis Data Monitoring Hidrometeorologi untuk Dukungan Mitigasi Bencana Lebak Selatan Berbasis Satelit Sentinel-1, MODIS, dan GPM

Tempo acuan: 120 kata/menit. Durasi tiap slide = jumlah kata ÷ 2 detik. Nomor slide mengikuti berkas Slide_Sidang_Skripsi_00000110782.pptx (40 slide; slide 18–40 cadangan).

---

## Slide 1 — Judul
Durasi: 14 dtk · Kumulatif 0:00 → 0:14 · Kata: 29

<!--S1-->
Selamat pagi, Bapak dan Ibu penguji. Saya Muhammad Faiq Hakim Ulinnuha. Hari ini saya mempresentasikan skripsi tentang perancangan sistem basis data monitoring hidrometeorologi untuk mitigasi bencana di Lebak Selatan.
<!--/S1-->

## Slide 2 — Data hidrometeorologi GMLS belum tersimpan per wilayah
Durasi: 46 dtk · Kumulatif 0:14 → 1:01 · Kata: 93

<!--S2-->
Mitra penelitian ini adalah Gugus Mitigasi Lebak Selatan, atau GMLS, komunitas mitigasi bencana di Kabupaten Lebak. Dari wawancara dengan Ketua GMLS, perhatian mereka juga mencakup banjir, banjir bandang, dan longsor akibat hujan lebat. Masalahnya terlihat pada diagram sebab-akibat ini. Dari sisi data, informasi BMKG masih berupa area, citra satelit tidak diolah per kecamatan, dan GMLS tidak mencatat kejadian sendiri. Dari sisi proses, peringatan disusun tanpa ambang dan tidak pernah dinilai. Dari sisi akses, belum ada wadah data bersama. Padahal data Sentinel-1, MODIS, dan GPM tersedia terbuka. [jeda] Lalu, apa yang sudah dilakukan penelitian terdahulu?
<!--/S2-->

## Slide 3 — Penelitian terdahulu: lima kelompok, belum ada yang menggabungkan
Durasi: 42 dtk · Kumulatif 1:01 → 1:42 · Kata: 83

<!--S3-->
Saya mengelompokkan penelitian terdahulu ke dalam lima kelompok. Penerapan DBSDLC masih pada domain bisnis dengan data transaksional. Keunggulan PostGIS, indeks spasial, dan RBAC di PostgreSQL dibuktikan pada logistik, penjualan, dan tata guna lahan. Penelitian multi-sensor satelit berfokus pada satu kejadian. Sistem pemantauan berkala seperti DETER-R dan Global Flood Monitoring paling dekat, tetapi dibangun di platform awan berskala besar. Penelitian bersama GMLS sebelumnya membahas gempa dan tsunami. [jeda] Belum ada yang menggabungkan kelimanya untuk komunitas mitigasi di tingkat kecamatan. Dari situ muncul empat rumusan masalah.
<!--/S3-->

## Slide 4 — Empat rumusan masalah, masing-masing dijawab satu tujuan
Durasi: 49 dtk · Kumulatif 1:42 → 2:32 · Kata: 98

<!--S4-->
Rumusan pertama, atau RM1, adalah bagaimana menyatukan data tiga satelit yang berbeda format, resolusi, dan frekuensi ke dalam satu unit wilayah. RM2 menyangkut ketertelusuran asal-usul dan kualitas data. RM3 menyangkut penyajian informasi per kecamatan bagi GMLS. RM4 menyangkut kontrol akses berbasis peran dan jejak audit di tingkat basis data. Setiap rumusan dipasangkan dengan satu tujuan, sehingga simpulan nanti dapat diperiksa per rumusan. Batasannya: wilayah kajian adalah **sepuluh** kecamatan cakupan GMLS, bencana yang dicakup hanya hidrometeorologi, dan keluaran sistem bersifat informasi pendukung, bukan peringatan dini resmi, karena kewenangan itu ada pada BMKG. Untuk menjawab keempatnya, saya memakai metode berikut.
<!--/S4-->

## Slide 5 — Penelitian mengikuti sebelas tahap DBSDLC
Durasi: 40 dtk · Kumulatif 2:32 → 3:11 · Kata: 79

<!--S5-->
Metodenya adalah DBSDLC, yaitu siklus hidup pengembangan sistem basis data, dilengkapi UML untuk pemodelan. Penelitian diawali analisis sistem berjalan dan identifikasi masalah dengan 5W1H. Setelah itu sebelas tahap DBSDLC dijalankan, dari perencanaan basis data, desain konseptual, logikal, dan fisik, sampai pengujian, dengan dua umpan balik: dari prototipe ke desain antarmuka, dan dari pengujian ke implementasi. Data dikumpulkan melalui observasi, wawancara, pemeriksaan dokumen, studi pustaka, kuesioner, dan uji coba pengguna. Hasil analisis awalnya adalah perbandingan sistem berjalan dan sistem usulan.
<!--/S5-->

## Slide 6 — Pengolahan data pindah dari baca manual ke scheduler
Durasi: 45 dtk · Kumulatif 3:11 → 3:56 · Kata: 90

<!--S6-->
Pada sistem berjalan, informasi BMKG diteruskan melalui aplikasi Are You In Sys, lalu GMLS memutuskan sendiri apakah perlu memberi peringatan. Tidak ada satu langkah pun yang menghasilkan catatan tersimpan di GMLS. Pada sistem usulan ini, scheduler, yaitu proses terjadwal, mengunduh data tiga satelit, menghitung nilai per kecamatan, lalu menyimpannya ke basis data. Bila hujan melewati ambang, peringatan disimpan dan dikirim melalui surel. Analis menindaklanjuti peringatan dan mencatat kejadian, dan setiap perubahannya direkam ke jejak audit. Karena keduanya tercatat, peringatan dapat dibandingkan dengan kejadian. Rancangan ini berangkat dari enam kebutuhan pengguna.
<!--/S6-->

## Slide 7 — Enam kebutuhan pengguna diturunkan dari wawancara
Durasi: 29 dtk · Kumulatif 3:56 → 4:25 · Kata: 58

<!--S7-->
Keenam kebutuhan ini saya turunkan dari notulen wawancara. Intinya, pengguna ingin tahu keadaan di lokasinya, menerima pemberitahuan hujan lebat, membaca bahasa saran yang mudah dipahami, memantau genangan, memiliki arsip kejadian dari sumber resmi, dan mendapat akses sesuai tugas. Kebutuhan pemberitahuan dan lokasi sendiri lahir langsung dari masukan wawancara, lalu diwujudkan pada prototipe. Kebutuhan ini lalu menentukan pilihan DBMS.
<!--/S7-->

## Slide 8 — PostgreSQL + PostGIS terpilih: skor 4,90 dibanding 3,05
Durasi: 42 dtk · Kumulatif 4:25 → 5:06 · Kata: 83

<!--S8-->
Saya membandingkan PostgreSQL dengan PostGIS dan MySQL 8.0 pada skema dan data uji yang sama, dengan lima kueri inti, uji fitur keamanan, skalabilitas, konkurensi, dan penulisan data. Pada kueri irisan poligon, PostgreSQL memerlukan **1,15** milidetik, sedangkan MySQL **18,63** milidetik. PostgreSQL unggul jauh pada kueri spasial dan evaluasi peringatan, dan hanya PostgreSQL yang mendukung penuh pergantian peran per transaksi, row-level security, dan audit. Skor terbobotnya **4,90** dibanding **3,05**, dan tetap unggul pada enam susunan bobot. Di atas DBMS ini saya menyusun rancangan untuk RM1.
<!--/S8-->

## Slide 9 — RM1: Tiga satelit disatukan dalam satu deret waktu per kecamatan
Durasi: 62 dtk · Kumulatif 5:06 → 6:08 · Kata: 123

<!--S9-->
Sekarang saya menjawab RM1. Kuncinya adalah menjadikan kecamatan sebagai unit analisis bersama, karena resolusi ketiga satelit berbeda, dari sekitar sepuluh meter sampai sepuluh kilometer. Data Sentinel-1, MODIS, dan GPM dicatat sebagai metadata scene dan granule. Nilai rasternya diringkas dengan agregasi zonal, yaitu perataan nilai piksel di dalam poligon kecamatan dengan bobot luas irisan. Hasilnya masuk ke satu tabel, region_observations, dengan kunci kecamatan, variabel, dan tanggal. **Sebelas** variabel disimpan sebagai baris, sehingga variabel baru tidak mengubah skema. ERD ringkas ini menunjukkan area Pemantauan sebagai penghubung antara area akuisisi dan area akses. Secara keseluruhan, basis data memuat **43** tabel dalam **enam** modul dan **22** VIEW, dengan **72.850** nilai per kecamatan sejak 1 Januari 2024. [jeda] Setelah data menyatu, pertanyaan berikutnya adalah dari mana setiap angka berasal.
<!--/S9-->

## Slide 10 — RM2: Setiap nilai dapat ditelusuri ke berkas asalnya
Durasi: 55 dtk · Kumulatif 6:08 → 7:03 · Kata: 110

<!--S10-->
Ini jawaban RM2. Setiap berkas keluaran dicatat di data_products beserta checksum SHA-256, yaitu sidik jari berkas untuk mendeteksi perubahan. Setiap transformasi dicatat di data_lineage, yaitu catatan asal-usul data, dari berkas mentah sampai COG. Nilai per kecamatan menyimpan rujukan ke berkas asalnya, sehingga dapat ditelusuri mundur sampai scene satelit, bahkan setelah raster dihapus karena masa simpan **365** hari. Kualitas dijaga oleh **226** constraint dan trigger yang menolak nilai di luar batas fisik, serta dicatat sebagai valid_fraction dan quality_metrics. Karena setiap sisi graf menyimpan checksum masukan dan keluaran, perubahan berkas setelah diproses dapat dideteksi. Perlu saya tegaskan, ini membuktikan keutuhan dan ketertelusuran, bukan akurasi nilai. Berikutnya, siapa yang boleh mengakses data ini.
<!--/S10-->

## Slide 11 — RM4: Kontrol akses ditegakkan di basis data, bukan hanya di API
Durasi: 52 dtk · Kumulatif 7:03 → 7:55 · Kata: 104

<!--S11-->
Saya menjawab RM4 sebelum RM3, karena penyajian bergantung pada hak akses. Ada tiga lapis penegakan: menu antarmuka, pemeriksaan peran di API, dan basis data. Lima peran aplikasi dipetakan ke **lima** role PostgreSQL. API sendiri terhubung sebagai monitor_app yang tidak memiliki hak apa pun tanpa pergantian peran. Setiap request menjalankan SET LOCAL ROLE, sehingga peran berlaku hanya selama satu transaksi. Basis data lalu memeriksa GRANT tabel dan kolom, VIEW, dan row-level security, dan trigger mencatat perubahan ke audit_log. Hasilnya, **165** kasus uji API dan **390** sel matriks GRANT lulus. Akses tidak berhak tetap ditolak walaupun pemeriksaan API dimatikan. Semua lapis ini berjalan dalam arsitektur berikut.
<!--/S11-->

## Slide 12 — Arsitektur empat lapis, dari penyedia data sampai aplikasi
Durasi: 28 dtk · Kumulatif 7:55 → 8:22 · Kata: 55

<!--S12-->
Arsitekturnya terdiri atas empat lapis. Data diambil dari layanan resmi ESA dan NASA. ETL Python dengan APScheduler mengolahnya dan menulis ke PostgreSQL sebagai monitor_etl. Raster disimpan di filesystem, sedangkan basis data hanya menyimpan lokasi dan checksum berkasnya. REST API FastAPI membaca basis data dengan SET LOCAL ROLE, lalu aplikasi web menampilkannya. Hasilnya terlihat pada prototipe.
<!--/S12-->

## Slide 13 — RM3: Informasi per kecamatan lewat VIEW, API, dan aplikasi web
Durasi: 52 dtk · Kumulatif 8:22 → 9:14 · Kata: 104

<!--S13-->
Ini jawaban RM3. Informasi disajikan melalui **22** VIEW, REST API, dan aplikasi web. Tangkapan layar ini adalah Beranda Pantau Lokasi dengan akun Relawan di Kecamatan Bayah, yang menampilkan status kesepuluh kecamatan. Fitur utamanya adalah peringatan hujan dengan ambang BMKG **50**, **100**, dan **150** milimeter yang dikirim melalui surel, arsip kejadian beserta sumber dan status verifikasinya, serta laporan berkala. Pada uji coba oleh **13** responden, **62 dari 67** percobaan berhasil. Rata-rata kemudahannya **4,36** dari 5, dan tidak ada responden yang menilai aplikasi tidak layak. Kelima kegagalan berasal dari sisi sistem, terutama server uji yang belum dikonfigurasi untuk surel. Seluruh hasil ini diuji dengan enam evaluasi.
<!--/S13-->

## Slide 14 — Keenam evaluasi minimum terpenuhi
Durasi: 48 dtk · Kumulatif 9:14 → 10:03 · Kata: 97

<!--S14-->
Keenam evaluasi minimum terpenuhi. Pada integritas dan fungsional, **1.183 dari 1.185** kasus uji otomatis lulus, nol gagal, dan dua dilewati karena memerlukan berkas shapefile. Pada keamanan, seluruh kasus API dan matriks GRANT lulus. Pada kueri, kelima kueri inti selesai **di bawah 2 milidetik**. Pada pencadangan, hasil restore identik sampai ke checksum seluruh baris, dan backfill yang dihentikan paksa dapat dilanjutkan tanpa duplikat. Pada tinjauan kebutuhan, tiga responden GMLS menyetujui rancangan, dua di antaranya dengan perbaikan. Masukan terbesarnya adalah agar pemberitahuan dikirim ke ponsel, yang belum dapat diwujudkan karena layanan pesan berbayar. [jeda] Dari semua ini saya menarik simpulan.
<!--/S14-->

## Slide 15 — Rumusan terjawab, keterbatasan dinyatakan terbuka
Durasi: 46 dtk · Kumulatif 10:03 → 10:48 · Kata: 91

<!--S15-->
Simpulannya, RM1 terjawab dengan satu deret waktu per kecamatan. RM2 terjawab dengan checksum, lineage, dan catatan mutu. RM3 terjawab dengan VIEW, API, dan aplikasi web yang diterima pengguna. RM4 terjawab dengan peran yang ditegakkan di basis data. Keterbatasannya juga perlu saya sampaikan. Akurasi nilai hidrometeorologi belum divalidasi terhadap pengamatan pembanding. Ketepatan peringatan belum dapat disimpulkan karena belum ada kejadian nyata yang terverifikasi. Aturan peringatan longsor belum aktif karena ambangnya belum ditetapkan. Pemberitahuan juga baru melalui surel, belum ke ponsel, dan perbandingan DBMS masih memakai data sintetis. Keterbatasan ini menjadi dasar saran.
<!--/S15-->

## Slide 16 — Saran: lengkapi data kejadian, validasi nilai, perluas kanal
Durasi: 22 dtk · Kumulatif 10:48 → 11:10 · Kata: 44

<!--S16-->
Saran saya: GMLS mencatat dan memverifikasi kejadian secara rutin, ambang longsor ditetapkan dari literatur atau pemerintah, nilai divalidasi terhadap pos hujan BMKG, dan pemberitahuan dikembangkan ke ponsel bila anggaran tersedia. Rancangan basis datanya tidak perlu diubah, karena langganan kecamatan tidak bergantung pada kanal pengiriman.
<!--/S16-->

## Slide 17 — Terima kasih
Durasi: 3 dtk · Kumulatif 11:10 → 11:14 · Kata: 6

<!--S17-->
Terima kasih. Saya siap menerima pertanyaan.
<!--/S17-->

---

## Ringkasan waktu

- Total kata skrip (tanpa penanda [jeda] dan **): **1347**
- 110 kata/menit: 12:15
- 120 kata/menit: 11:14
- 130 kata/menit: 10:22
- Batas presentasi 12:00; sisa pada 120 kata/menit: 0:46 untuk jeda dan pindah slide.

## Bagian yang boleh dilewati bila waktu tinggal sedikit

| Bagian | Cara | Hemat |
|---|---|---|
| Slide 3 (penelitian terdahulu) | Cukup ucapkan "lima kelompok penelitian terdahulu tertera di slide; belum ada yang menggabungkan kelimanya" | ±25 dtk |
| Slide 7 (kebutuhan K1–K6) | Cukup ucapkan "enam kebutuhan dari wawancara, tertera di slide", langsung ke DBMS | ±25 dtk |
| Slide 12 (arsitektur) | Lewati penuh; satu kalimat "arsitekturnya empat lapis" | ±25 dtk |
| Slide 5 (metode) | Lewati rincian umpan balik dan teknik pengumpulan data | ±20 dtk |
| Slide 8 (DBMS) | Sebut skor 4,90 vs 3,05 saja, tanpa uji kepekaan | ±15 dtk |

## Bila ditanya X → buka slide cadangan Y

| Pertanyaan penguji | Buka slide |
|---|---|
| Bagaimana bobot dan skor DBMS ditetapkan? Apakah bobot menguntungkan PostgreSQL? | 19 — Skor terbobot dan uji kepekaan |
| Mana ERD konseptualnya per area? | 20–23 — Gambar 4.12–4.15 |
| Mana desain logikalnya? Apa saja enam modul? | 24–25 — Gambar 4.16–4.17 |
| Mana bukti normalisasi sampai 3NF? | 26 — Gambar 4.18–4.19 |
| Mana ERD fisik dan role PostgreSQL? | 27–28 — Gambar 4.21–4.22 |
| Mana ERD seluruh 43 tabel? | 29–34 — Lampiran G.1–G.6 |
| Siapa saja aktor dan bagaimana pewarisan haknya? | 35 — Generalisasi aktor |
| Bagaimana SET LOCAL ROLE berjalan dalam satu request? | 36 — Sequence diagram |
| Bagaimana status job dan pencegahan job ganda? | 37 — State machine |
| Bagaimana tiap satelit diolah sampai nilai kecamatan? | 38 — Pipeline per satelit |
| Alat uji apa membuktikan evaluasi mana? | 39 — Strategi pengujian |
| Apa saja batasan penelitian? (Himawari, SMS/WhatsApp, gempa/tsunami) | 40 — Batasan masalah |

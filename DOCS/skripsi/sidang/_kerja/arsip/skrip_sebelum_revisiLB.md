# Skrip Presentasi Sidang Skripsi

Perancangan Sistem Basis Data Monitoring Hidrometeorologi untuk Dukungan Mitigasi Bencana Lebak Selatan Berbasis Satelit Sentinel-1, MODIS, dan GPM

Tempo acuan: 120 kata/menit. Durasi tiap slide = jumlah kata ÷ 2 detik. Nomor slide mengikuti berkas Slide_Sidang_Skripsi_00000110782.pptx (45 slide; slide 1–21 utama, slide 22–45 cadangan). Batas presentasi 15 menit.

Alur utama: latar belakang (1–4) → rumusan dan metode (5–9) → rancangan (10–15) → hasil (16–18) → penutup (19–21).

---

## Slide 1 — Judul
Durasi: 14 dtk · Kumulatif 0:00 → 0:14 · Kata: 29

<!--S1-->
Selamat pagi, Bapak dan Ibu penguji. Saya Muhammad Faiq Hakim Ulinnuha. Hari ini saya mempresentasikan skripsi tentang perancangan sistem basis data monitoring hidrometeorologi untuk mitigasi bencana di Lebak Selatan.
<!--/S1-->

## Slide 2 — Banjir makin sering; satu satelit saja tidak cukup
Durasi: 49 dtk · Kumulatif 0:14 → 1:04 · Kata: 98

<!--S2-->
Saya mulai dari data. Frekuensi banjir di Pulau Jawa naik rata-rata **13,18** persen per tahun sejak 2012, sementara sebagian wilayah tidak punya data yang memadai. Data satelit kini terbuka, tetapi setiap sensor punya keterbatasan. Radar Sentinel-1 berpotensi mengamati **58** persen kejadian banjir di Eropa, sedangkan optik Sentinel-2 hanya **28** persen karena awan. MODIS menyediakan arsip lebih dari dua puluh tahun. GPM IMERG memberi hujan harian beresolusi 0,1 derajat, tetapi cenderung meremehkan hujan ekstrem. Bila digabung, hasilnya lebih lengkap, misalnya pemetaan genangan **199** kilometer persegi di Valencia. Sementara itu, data kejadian yang dimiliki GMLS hanya katalog **1.633** gempa bumi.
<!--/S2-->

## Slide 3 — Data hidrometeorologi GMLS belum tersimpan per wilayah
Durasi: 39 dtk · Kumulatif 1:04 → 1:42 · Kata: 78

<!--S3-->
Mitra penelitian ini adalah Gugus Mitigasi Lebak Selatan, atau GMLS. Dari wawancara dengan Ketua GMLS, perhatian mereka juga mencakup banjir, banjir bandang, dan longsor akibat hujan lebat. Diagram sebab-akibat ini merangkum masalahnya. Dari sisi data, informasi BMKG masih berupa area, citra satelit tidak diolah per kecamatan, dan GMLS tidak mencatat kejadian sendiri. Dari sisi proses, peringatan disusun tanpa ambang dan tidak pernah dinilai. Dari sisi akses, belum ada wadah data bersama. [jeda] Lalu, apa yang sudah dilakukan penelitian terdahulu?
<!--/S3-->

## Slide 4 — Penelitian terdahulu: lima kelompok, belum ada yang menggabungkan
Durasi: 42 dtk · Kumulatif 1:42 → 2:24 · Kata: 83

<!--S4-->
Saya mengelompokkan penelitian terdahulu ke dalam lima kelompok. Penerapan DBSDLC masih pada domain bisnis dengan data transaksional. Keunggulan PostGIS, indeks spasial, dan RBAC di PostgreSQL dibuktikan pada logistik, penjualan, dan tata guna lahan. Penelitian multi-sensor satelit berfokus pada satu kejadian. Sistem pemantauan berkala seperti DETER-R dan Global Flood Monitoring paling dekat, tetapi dibangun di platform awan berskala besar. Penelitian bersama GMLS sebelumnya membahas gempa dan tsunami. [jeda] Belum ada yang menggabungkan kelimanya untuk komunitas mitigasi di tingkat kecamatan. Dari situ muncul empat rumusan masalah.
<!--/S4-->

## Slide 5 — Empat rumusan masalah, masing-masing dijawab satu tujuan
Durasi: 40 dtk · Kumulatif 2:24 → 3:04 · Kata: 81

<!--S5-->
RM1 adalah bagaimana menyatukan data tiga satelit yang berbeda format, resolusi, dan frekuensi ke dalam satu unit wilayah. RM2 menyangkut ketertelusuran asal-usul dan kualitas data. RM3 menyangkut penyajian informasi per kecamatan bagi GMLS. RM4 menyangkut kontrol akses berbasis peran dan jejak audit di tingkat basis data. Setiap rumusan dipasangkan dengan satu tujuan, sehingga simpulan nanti dapat diperiksa per rumusan. Batasannya, bencana yang dicakup hanya hidrometeorologi, dan keluaran sistem bersifat informasi pendukung, bukan peringatan dini resmi, karena kewenangan itu ada pada BMKG.
<!--/S5-->

## Slide 6 — Sepuluh kecamatan GMLS, tiga satelit dengan resolusi berbeda
Durasi: 48 dtk · Kumulatif 3:04 → 3:52 · Kata: 95

<!--S6-->
Wilayah kajiannya adalah **sepuluh** kecamatan cakupan GMLS, seluas sekitar **1.575,8** kilometer persegi, dengan batas poligon dari data COD-AB. Ketiga satelit saling melengkapi. Sentinel-1 adalah radar beresolusi sekitar sepuluh meter yang menembus awan, tetapi lewat setiap enam sampai dua belas hari. MODIS memberi peta genangan dan indeks vegetasi harian pada 250 sampai 500 meter, tetapi terhalang awan. GPM IMERG memberi hujan harian pada sekitar sepuluh kilometer, sehingga satu kecamatan hanya tercakup **satu sampai enam** sel. Karena itu nilainya dihitung dengan bobot luas irisan, bukan dari satu sel terdekat. Untuk menjawab keempat rumusan, saya memakai metode berikut.
<!--/S6-->

## Slide 7 — Penelitian mengikuti sebelas tahap DBSDLC
Durasi: 31 dtk · Kumulatif 3:52 → 4:23 · Kata: 62

<!--S7-->
Metodenya adalah DBSDLC, yaitu siklus hidup pengembangan sistem basis data, dilengkapi UML untuk pemodelan. Penelitian diawali analisis sistem berjalan dengan 5W1H. Setelah itu sebelas tahap DBSDLC dijalankan, dari perencanaan, desain konseptual, logikal, dan fisik, sampai pengujian, dengan dua umpan balik: dari prototipe ke desain antarmuka, dan dari pengujian ke implementasi. Data dikumpulkan melalui observasi, wawancara, studi pustaka, kuesioner, dan uji coba pengguna.
<!--/S7-->

## Slide 8 — Pengolahan data pindah dari baca manual ke scheduler
Durasi: 38 dtk · Kumulatif 4:23 → 5:02 · Kata: 77

<!--S8-->
Pada sistem berjalan, informasi BMKG diteruskan melalui aplikasi Are You In Sys, lalu GMLS memutuskan sendiri apakah perlu memberi peringatan. Tidak ada satu langkah pun yang menghasilkan catatan tersimpan. Pada sistem usulan, scheduler, yaitu proses terjadwal, mengunduh data tiga satelit, menghitung nilai per kecamatan, lalu menyimpannya. Bila hujan melewati ambang, peringatan disimpan dan dikirim melalui surel. Analis menindaklanjuti peringatan dan mencatat kejadian, dan setiap perubahan direkam ke jejak audit. Karena keduanya tercatat, peringatan dapat dibandingkan dengan kejadian.
<!--/S8-->

## Slide 9 — Enam kebutuhan pengguna diturunkan dari wawancara
Durasi: 24 dtk · Kumulatif 5:02 → 5:25 · Kata: 47

<!--S9-->
Rancangan ini berangkat dari enam kebutuhan yang saya turunkan dari notulen wawancara. Pengguna ingin tahu keadaan di lokasinya, menerima pemberitahuan hujan lebat, membaca bahasa saran yang mudah dipahami, memantau genangan, memiliki arsip kejadian dari sumber resmi, dan mendapat akses sesuai tugas. Kebutuhan ini lalu menentukan pilihan DBMS.
<!--/S9-->

## Slide 10 — PostgreSQL + PostGIS terpilih: skor 4,90 dibanding 3,05
Durasi: 36 dtk · Kumulatif 5:25 → 6:02 · Kata: 73

<!--S10-->
Saya membandingkan PostgreSQL dengan PostGIS dan MySQL 8.0 pada skema dan data uji yang sama, dengan lima kueri inti, uji fitur keamanan, skalabilitas, konkurensi, dan penulisan data. Pada kueri irisan poligon, PostgreSQL memerlukan **1,15** milidetik, sedangkan MySQL **18,63** milidetik. Hanya PostgreSQL yang mendukung penuh pergantian peran per transaksi, row-level security, dan audit. Skor terbobotnya **4,90** dibanding **3,05**, dan tetap unggul pada enam susunan bobot. Di atas DBMS ini saya menyusun desain basis data.
<!--/S10-->

## Slide 11 — Konseptual, logikal, lalu fisik: 43 tabel dalam enam modul
Durasi: 40 dtk · Kumulatif 6:02 → 6:41 · Kata: 79

<!--S11-->
Desainnya melalui tiga tahap. Desain konseptual memetakan entitas dalam tiga area: pemantauan, akuisisi dan lineage, serta akses dan jejak. Desain logikal menghasilkan **43** relasi yang dikelompokkan ke **enam** modul seperti pada gambar, lalu dinormalisasi sampai 3NF, dengan tabel inti diperiksa juga terhadap BCNF dan 4NF. Desain fisik di PostgreSQL menghasilkan **226** constraint, **162** indeks, **29** trigger, dan tiga policy row-level security. ERD lengkap tiap tahap ada di slide cadangan. Dari desain ini saya menjawab keempat rumusan, dimulai dari RM1.
<!--/S11-->

## Slide 12 — RM1: Tiga satelit disatukan dalam satu deret waktu per kecamatan
Durasi: 43 dtk · Kumulatif 6:41 → 7:24 · Kata: 86

<!--S12-->
Kunci RM1 adalah menjadikan kecamatan sebagai unit analisis bersama. Data Sentinel-1, MODIS, dan GPM dicatat sebagai metadata scene dan granule. Nilai rasternya diringkas dengan agregasi zonal, yaitu perataan nilai piksel di dalam poligon kecamatan dengan bobot luas irisan. Hasilnya masuk ke satu tabel, region_observations, dengan kunci kecamatan, variabel, dan tanggal. **Sebelas** variabel disimpan sebagai baris, sehingga variabel baru tidak mengubah skema. ERD ringkas ini menunjukkan area Pemantauan sebagai penghubung antara area akuisisi dan area akses. [jeda] Setelah data menyatu, pertanyaan berikutnya adalah dari mana setiap angka berasal.
<!--/S12-->

## Slide 13 — RM2: Setiap nilai dapat ditelusuri ke berkas asalnya
Durasi: 45 dtk · Kumulatif 7:24 → 8:09 · Kata: 90

<!--S13-->
Untuk RM2, setiap berkas keluaran dicatat di data_products beserta checksum SHA-256, yaitu sidik jari berkas untuk mendeteksi perubahan. Setiap transformasi dicatat di data_lineage, dari berkas mentah sampai COG. Nilai per kecamatan menyimpan rujukan ke berkas asalnya, sehingga dapat ditelusuri mundur sampai scene satelit, bahkan setelah raster dihapus karena masa simpan **365** hari. Kualitas dijaga oleh **226** constraint dan trigger yang menolak nilai di luar batas fisik, serta dicatat sebagai valid_fraction dan quality_metrics. Perlu saya tegaskan, ini membuktikan keutuhan dan ketertelusuran, bukan akurasi nilai. Berikutnya, siapa yang boleh mengakses data ini.
<!--/S13-->

## Slide 14 — RM4: Kontrol akses ditegakkan di basis data, bukan hanya di API
Durasi: 47 dtk · Kumulatif 8:09 → 8:56 · Kata: 94

<!--S14-->
Saya menjawab RM4 sebelum RM3, karena penyajian bergantung pada hak akses. Ada tiga lapis penegakan: menu antarmuka, pemeriksaan peran di API, dan basis data. Lima peran aplikasi dipetakan ke **lima** role PostgreSQL. API terhubung sebagai monitor_app yang tidak memiliki hak apa pun tanpa pergantian peran. Setiap request menjalankan SET LOCAL ROLE, sehingga peran berlaku hanya selama satu transaksi. Basis data lalu memeriksa GRANT, VIEW, dan row-level security, dan trigger mencatat perubahan ke audit_log. Hasilnya, **165** kasus uji API dan **390** sel matriks GRANT lulus, dan akses tidak berhak tetap ditolak walaupun pemeriksaan API dimatikan.
<!--/S14-->

## Slide 15 — Arsitektur empat lapis, dari penyedia data sampai aplikasi
Durasi: 26 dtk · Kumulatif 8:56 → 9:22 · Kata: 52

<!--S15-->
Semua lapis ini berjalan dalam arsitektur empat lapis. Data diambil dari layanan resmi ESA dan NASA. ETL Python dengan APScheduler mengolahnya dan menulis ke PostgreSQL. Raster disimpan di filesystem, sedangkan basis data hanya menyimpan lokasi dan checksum berkasnya. REST API FastAPI membaca basis data dengan SET LOCAL ROLE, lalu aplikasi web menampilkannya.
<!--/S15-->

## Slide 16 — RM3: Informasi per kecamatan lewat VIEW, API, dan aplikasi web
Durasi: 44 dtk · Kumulatif 9:22 → 10:06 · Kata: 88

<!--S16-->
Untuk RM3, informasi disajikan melalui **22** VIEW, REST API, dan aplikasi web. Tangkapan layar ini adalah Beranda Pantau Lokasi dengan akun Relawan di Kecamatan Bayah, yang menampilkan status kesepuluh kecamatan. Fitur utamanya adalah peringatan hujan yang dikirim melalui surel, arsip kejadian beserta sumber dan status verifikasinya, serta laporan berkala. Pada uji coba oleh **13** responden, **62 dari 67** percobaan berhasil, dengan rata-rata kemudahan **4,36** dari 5. Kelima kegagalan berasal dari sisi sistem, terutama server uji yang belum dikonfigurasi untuk surel. Sistem ini juga sudah berjalan pada data nyata.
<!--/S16-->

## Slide 17 — Data nyata tersimpan; ketepatan peringatan belum teruji
Durasi: 45 dtk · Kumulatif 10:06 → 10:51 · Kata: 90

<!--S17-->
Sampai 22 Oktober 2026 tersimpan **72.850** nilai per kecamatan. Sampai 25 November terbangkit **210** peringatan hujan, yaitu 203 INFO dan 7 WARNING, dari ambang BMKG **50**, **100**, dan **150** milimeter. Data nyata juga memperlihatkan keterbatasan. **79,2** persen nilai genangan MODIS kosong karena awan. Contohnya di Bayah, genangan **3,7** persen hanya mewakili **12** persen wilayah yang teramati, sehingga porsi teramati selalu ditampilkan. Evaluasi peringatan menghasilkan nol hit, tujuh false alarm, dan dua miss, tetapi angka ini belum bermakna karena kejadian nyata belum tercatat. Seluruh rancangan ini lalu diuji dengan enam evaluasi.
<!--/S17-->

## Slide 18 — Keenam evaluasi minimum terpenuhi
Durasi: 42 dtk · Kumulatif 10:51 → 11:34 · Kata: 85

<!--S18-->
Pada integritas dan fungsional, **1.183 dari 1.185** kasus uji otomatis lulus, nol gagal, dan dua dilewati karena memerlukan berkas shapefile. Pada kueri, kelima kueri inti selesai **di bawah 2 milidetik**. Pada keamanan, seluruh kasus API dan matriks GRANT lulus. Pada pencadangan, hasil restore identik sampai ke checksum seluruh baris, dan backfill yang dihentikan paksa dapat dilanjutkan tanpa duplikat. Pada tinjauan kebutuhan, tiga responden GMLS menyetujui rancangan, dua di antaranya dengan perbaikan. Masukan terbesarnya adalah agar pemberitahuan dikirim ke ponsel. [jeda] Dari semua ini saya menarik simpulan.
<!--/S18-->

## Slide 19 — Rumusan terjawab, keterbatasan dinyatakan terbuka
Durasi: 40 dtk · Kumulatif 11:34 → 12:14 · Kata: 81

<!--S19-->
RM1 terjawab dengan satu deret waktu per kecamatan. RM2 terjawab dengan checksum, lineage, dan catatan mutu. RM3 terjawab dengan VIEW, API, dan aplikasi web yang diterima pengguna. RM4 terjawab dengan peran yang ditegakkan di basis data. Keterbatasannya juga perlu saya sampaikan. Akurasi nilai hidrometeorologi belum divalidasi terhadap pengamatan pembanding. Ketepatan peringatan belum dapat disimpulkan karena belum ada kejadian nyata yang terverifikasi. Aturan peringatan longsor belum aktif karena ambangnya belum ditetapkan. Pemberitahuan baru melalui surel, dan perbandingan DBMS masih memakai data sintetis.
<!--/S19-->

## Slide 20 — Saran: lengkapi data kejadian, validasi nilai, perluas kanal
Durasi: 22 dtk · Kumulatif 12:14 → 12:36 · Kata: 44

<!--S20-->
Saran saya: GMLS mencatat dan memverifikasi kejadian secara rutin, ambang longsor ditetapkan dari literatur atau pemerintah, nilai divalidasi terhadap pos hujan BMKG, dan pemberitahuan dikembangkan ke ponsel bila anggaran tersedia. Rancangan basis datanya tidak perlu diubah, karena langganan kecamatan tidak bergantung pada kanal pengiriman.
<!--/S20-->

## Slide 21 — Terima kasih
Durasi: 3 dtk · Kumulatif 12:36 → 12:39 · Kata: 6

<!--S21-->
Terima kasih. Saya siap menerima pertanyaan.
<!--/S21-->

---

## Ringkasan waktu

- Total kata skrip (tanpa penanda [jeda] dan **): **1518**
- 110 kata/menit: 13:48
- 120 kata/menit: 12:39
- 130 kata/menit: 11:41
- Batas presentasi 15:00; sisa pada 120 kata/menit: 2:21 untuk jeda dan pindah slide.

## Bagian yang boleh dilewati bila waktu tinggal sedikit

| Bagian | Cara | Hemat |
|---|---|---|
| Slide 4 (penelitian terdahulu) | Cukup ucapkan "lima kelompok penelitian terdahulu tertera di slide; belum ada yang menggabungkan kelimanya" | ±30 dtk |
| Slide 9 (kebutuhan K1–K6) | Cukup ucapkan "enam kebutuhan dari wawancara, tertera di slide", langsung ke DBMS | ±20 dtk |
| Slide 15 (arsitektur) | Lewati penuh; satu kalimat "arsitekturnya empat lapis" | ±20 dtk |
| Slide 7 (metode) | Lewati rincian umpan balik dan teknik pengumpulan data | ±20 dtk |
| Slide 11 (desain) | Sebut "43 tabel, enam modul, 3NF" saja; rincian di cadangan | ±25 dtk |
| Slide 10 (DBMS) | Sebut skor 4,90 vs 3,05 saja, tanpa uji kepekaan | ±15 dtk |

Jangan melewati slide 17 (data nyata) dan slide 19 (keterbatasan). Keduanya menunjukkan kejujuran atas hal yang belum terbukti, dan penguji biasanya menanyakannya.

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

# Skrip Presentasi Sidang Skripsi

Perancangan Sistem Basis Data Monitoring Hidrometeorologi untuk Dukungan Mitigasi Bencana Lebak Selatan Berbasis Satelit Sentinel-1, MODIS, dan GPM

Tempo acuan: 120 kata/menit. Durasi tiap slide = jumlah kata ÷ 2 detik. Nomor slide mengikuti berkas Slide_Sidang_Skripsi_00000110782.pptx (47 slide; slide 1–23 utama, slide 24–47 cadangan). Batas presentasi 15 menit.

Alur utama: latar belakang (1–2) → rumusan, batasan, dan pustaka (3–5) → GMLS dan metode (6–9) → DBMS dan desain basis data (10–14) → hasil RM2–RM3 (15–20) → penutup (21–23).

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
Saya membandingkan PostgreSQL dengan PostGIS dan MySQL 8.0 pada skema dan data uji yang sama, dengan lima kueri inti, uji fitur keamanan, skalabilitas, konkurensi, dan penulisan data. Pada kueri irisan poligon, PostgreSQL memerlukan **1,15** milidetik, sedangkan MySQL **18,63** milidetik. Hanya PostgreSQL yang mendukung penuh pergantian peran per transaksi, row-level security, dan audit. Skor terbobotnya **4,90** dibanding **3,05**, dan tetap unggul pada enam susunan bobot. Di atas DBMS ini saya menyusun desain basis data.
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
Durasi: 46 dtk · Kumulatif 7:52 → 8:38 · Kata: 91

<!--S14-->Desain fisik melanjutkan contoh yang sama. Tabel region_observations dari tahap logikal kini diwujudkan di PostgreSQL: setiap kolom mendapat tipe data, kunci alaminya dijaga dengan unique, dan nilainya diperiksa oleh trigger trg_obs_range, sehingga curah hujan negatif ditolak oleh basis data itu sendiri. Potongan ERD fisik di kanan menunjukkan tabel ini terhubung ke alert_events dan alert_rules, lengkap dengan tipe datanya. Indeks dipilih dari pola akses, misalnya indeks tanggal dan band untuk grafik deret waktu, dan keamanan ditegakkan dengan role serta tiga policy RLS. Hasilnya 43 tabel, 22 view, 162 indeks, dan 29 trigger.<!--/S14-->

## Slide 15 — Setiap nilai dapat ditelusuri ke berkas asalnya
Durasi: 45 dtk · Kumulatif 8:38 → 9:23 · Kata: 90

<!--S15-->
Untuk RM2, setiap berkas keluaran dicatat di data_products beserta checksum SHA-256, yaitu sidik jari berkas untuk mendeteksi perubahan. Setiap transformasi dicatat di data_lineage, dari berkas mentah sampai COG. Nilai per kecamatan menyimpan rujukan ke berkas asalnya, sehingga dapat ditelusuri mundur sampai scene satelit, bahkan setelah raster dihapus karena masa simpan **365** hari. Kualitas dijaga oleh **226** constraint dan trigger yang menolak nilai di luar batas fisik, serta dicatat sebagai valid_fraction dan quality_metrics. Perlu saya tegaskan, ini membuktikan keutuhan dan ketertelusuran, bukan akurasi nilai. Berikutnya, siapa yang boleh mengakses data ini.
<!--/S15-->

## Slide 16 — Kontrol akses ditegakkan di basis data, bukan hanya di API
Durasi: 47 dtk · Kumulatif 9:23 → 10:10 · Kata: 94

<!--S16-->
Saya menjawab RM4 sebelum RM3, karena penyajian bergantung pada hak akses. Ada tiga lapis penegakan: menu antarmuka, pemeriksaan peran di API, dan basis data. Lima peran aplikasi dipetakan ke **lima** role PostgreSQL. API terhubung sebagai monitor_app yang tidak memiliki hak apa pun tanpa pergantian peran. Setiap request menjalankan SET LOCAL ROLE, sehingga peran berlaku hanya selama satu transaksi. Basis data lalu memeriksa GRANT, VIEW, dan row-level security, dan trigger mencatat perubahan ke audit_log. Hasilnya, **165** kasus uji API dan **390** sel matriks GRANT lulus, dan akses tidak berhak tetap ditolak walaupun pemeriksaan API dimatikan.
<!--/S16-->

## Slide 17 — Arsitektur empat lapis, dari penyedia data sampai aplikasi
Durasi: 26 dtk · Kumulatif 10:10 → 10:36 · Kata: 52

<!--S17-->
Semua lapis ini berjalan dalam arsitektur empat lapis. Data diambil dari layanan resmi ESA dan NASA. ETL Python dengan APScheduler mengolahnya dan menulis ke PostgreSQL. Raster disimpan di filesystem, sedangkan basis data hanya menyimpan lokasi dan checksum berkasnya. REST API FastAPI membaca basis data dengan SET LOCAL ROLE, lalu aplikasi web menampilkannya.
<!--/S17-->

## Slide 18 — Informasi per kecamatan lewat VIEW, API, dan aplikasi web
Durasi: 44 dtk · Kumulatif 10:36 → 11:20 · Kata: 88

<!--S18-->
Untuk RM3, informasi disajikan melalui **22** VIEW, REST API, dan aplikasi web. Tangkapan layar ini adalah Beranda Pantau Lokasi dengan akun Relawan di Kecamatan Bayah, yang menampilkan status kesepuluh kecamatan. Fitur utamanya adalah peringatan hujan yang dikirim melalui surel, arsip kejadian beserta sumber dan status verifikasinya, serta laporan berkala. Pada uji coba oleh **13** responden, **62 dari 67** percobaan berhasil, dengan rata-rata kemudahan **4,36** dari 5. Kelima kegagalan berasal dari sisi sistem, terutama server uji yang belum dikonfigurasi untuk surel. Sistem ini juga sudah berjalan pada data nyata.
<!--/S18-->

## Slide 19 — Data nyata tersimpan; ketepatan peringatan belum teruji
Durasi: 45 dtk · Kumulatif 11:20 → 12:05 · Kata: 90

<!--S19-->
Sampai 22 Oktober 2026 tersimpan **72.850** nilai per kecamatan. Sampai 25 November terbangkit **210** peringatan hujan, yaitu 203 INFO dan 7 WARNING, dari ambang BMKG **50**, **100**, dan **150** milimeter. Data nyata juga memperlihatkan keterbatasan. **79,2** persen nilai genangan MODIS kosong karena awan. Contohnya di Bayah, genangan **3,7** persen hanya mewakili **12** persen wilayah yang teramati, sehingga porsi teramati selalu ditampilkan. Evaluasi peringatan menghasilkan nol hit, tujuh false alarm, dan dua miss, tetapi angka ini belum bermakna karena kejadian nyata belum tercatat. Seluruh rancangan ini lalu diuji dengan enam evaluasi.
<!--/S19-->

## Slide 20 — Keenam evaluasi minimum terpenuhi
Durasi: 42 dtk · Kumulatif 12:05 → 12:48 · Kata: 85

<!--S20-->
Pada integritas dan fungsional, **1.183 dari 1.185** kasus uji otomatis lulus, nol gagal, dan dua dilewati karena memerlukan berkas shapefile. Pada kueri, kelima kueri inti selesai **di bawah 2 milidetik**. Pada keamanan, seluruh kasus API dan matriks GRANT lulus. Pada pencadangan, hasil restore identik sampai ke checksum seluruh baris, dan backfill yang dihentikan paksa dapat dilanjutkan tanpa duplikat. Pada tinjauan kebutuhan, tiga responden GMLS menyetujui rancangan, dua di antaranya dengan perbaikan. Masukan terbesarnya adalah agar pemberitahuan dikirim ke ponsel. [jeda] Dari semua ini saya menarik simpulan.
<!--/S20-->

## Slide 21 — Rumusan terjawab, keterbatasan dinyatakan terbuka
Durasi: 40 dtk · Kumulatif 12:48 → 13:28 · Kata: 81

<!--S21-->
RM1 terjawab dengan satu deret waktu per kecamatan. RM2 terjawab dengan checksum, lineage, dan catatan mutu. RM3 terjawab dengan VIEW, API, dan aplikasi web yang diterima pengguna. RM4 terjawab dengan peran yang ditegakkan di basis data. Keterbatasannya juga perlu saya sampaikan. Akurasi nilai hidrometeorologi belum divalidasi terhadap pengamatan pembanding. Ketepatan peringatan belum dapat disimpulkan karena belum ada kejadian nyata yang terverifikasi. Aturan peringatan longsor belum aktif karena ambangnya belum ditetapkan. Pemberitahuan baru melalui surel, dan perbandingan DBMS masih memakai data sintetis.
<!--/S21-->

## Slide 22 — Saran: lengkapi data kejadian, validasi nilai, perluas kanal
Durasi: 22 dtk · Kumulatif 13:28 → 13:50 · Kata: 44

<!--S22-->
Saran saya: GMLS mencatat dan memverifikasi kejadian secara rutin, ambang longsor ditetapkan dari literatur atau pemerintah, nilai divalidasi terhadap pos hujan BMKG, dan pemberitahuan dikembangkan ke ponsel bila anggaran tersedia. Rancangan basis datanya tidak perlu diubah, karena langganan kecamatan tidak bergantung pada kanal pengiriman.
<!--/S22-->

## Slide 23 — Terima kasih
Durasi: 3 dtk · Kumulatif 13:50 → 13:53 · Kata: 6

<!--S23-->
Terima kasih. Saya siap menerima pertanyaan.
<!--/S23-->

## Ringkasan waktu

- Total kata skrip (tanpa penanda [jeda] dan **): **1666**
- 110 kata/menit: 15:09
- 120 kata/menit: 13:53
- 130 kata/menit: 12:49
- Batas presentasi 15:00; sisa pada 120 kata/menit: 1:07 untuk jeda dan pindah slide.

## Bagian yang boleh dilewati bila waktu tinggal sedikit

| Bagian | Cara | Hemat |
|---|---|---|
| Slide 5 (penelitian terdahulu) | Cukup ucapkan "lima kelompok penelitian terdahulu tertera di slide; belum ada yang menggabungkan kelimanya" | ±30 dtk |
| Slide 9 (kebutuhan K1–K6) | Cukup ucapkan "enam kebutuhan dari wawancara, tertera di slide", langsung ke DBMS | ±20 dtk |
| Slide 17 (arsitektur) | Lewati penuh; satu kalimat "arsitekturnya empat lapis" | ±20 dtk |
| Slide 7 (metode) | Lewati rincian umpan balik dan teknik pengumpulan data | ±20 dtk |
| Slide 12–14 (konseptual, logikal, fisik) | Cukup satu kalimat per slide; rincian ada di slide cadangan 26–40 | ±60 dtk |
| Slide 10 (DBMS) | Sebut skor 4,90 vs 3,05 saja, tanpa uji kepekaan | ±15 dtk |

Jangan melewati slide 19 (data nyata) dan slide 21 (keterbatasan). Keduanya menunjukkan kejujuran atas hal yang belum terbukti, dan penguji biasanya menanyakannya.

## Bila ditanya X → buka slide cadangan Y

| Pertanyaan penguji | Buka slide |
|---|---|
| Bagaimana bobot dan skor DBMS ditetapkan? Apakah bobot menguntungkan PostgreSQL? | 25 — Skor terbobot dan uji kepekaan |
| Mana ERD konseptual per area? | 26–29 — Gambar 4.11–4.13 dan ilustrasi ringkas antararea |
| Mana desain logikalnya? Apa saja enam modul? | 30–31 — ilustrasi enam modul dan Gambar 4.14 |
| Mana bukti normalisasi sampai 3NF? | 32 — Gambar 4.15–4.16 |
| Mana ERD fisik dan role PostgreSQL? | 33–34 — Gambar 4.18–4.19 |
| Mana ERD seluruh 43 tabel? | 35–40 — Lampiran G.1–G.6 |
| Siapa saja aktor dan bagaimana pewarisan haknya? | 41 — Generalisasi aktor |
| Bagaimana SET LOCAL ROLE berjalan dalam satu request? | 42 — Sequence diagram |
| Bagaimana status job dan pencegahan job ganda? | 43 — State machine |
| Bagaimana tiap satelit diolah sampai nilai kecamatan? | 44 — Pipeline per satelit |
| Alat uji apa membuktikan evaluasi mana? | 45 — Strategi pengujian |
| Apa saja batasan penelitian? (Himawari, SMS/WhatsApp, gempa/tsunami) | 46 — Batasan masalah lengkap |
| Dari mana angka 50/100/150 mm, penguncian 5×/15 menit, sesi 8 jam, Lee 7×7, 10%? Mengapa sandi hanya 10 karakter? | 47 — Dasar parameter rancangan (rincian di Daftar_Angka_dan_Sumbernya.md) |

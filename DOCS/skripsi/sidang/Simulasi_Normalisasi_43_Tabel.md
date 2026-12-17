# Simulasi Normalisasi Seluruh Skema (UNF → 4NF)

Dokumen ini menelusuri ke-43 tabel di `database/monitor_schema.sql` mundur ke **12 dokumen sumber** dalam bentuk tidak normal (UNF). Dokumen sumber adalah catatan datar yang akan dibuat bila data dicatat di spreadsheet tanpa basis data. Setiap tahap normalisasi lalu memecahnya sampai menjadi skema akhir.

> **Status:** ini simulasi untuk menjelaskan asal setiap tabel, bukan catatan proses yang dijalankan saat penelitian. Skema sebenarnya dirancang dari model konseptual (subbab 4.2.2.1), lalu divalidasi dengan normalisasi (subbab 4.2.2.2, Tabel 4.16). Simulasi ini konsisten dengan contoh observasi di naskah (1 → 1 → 3 → 4 tabel) dan dengan pemisahan `band_forecast_points`/`band_forecast_scores` untuk 4NF (Tabel 4.16).

## Ringkasan jumlah tabel

| Tahap | Jumlah tabel | Tambahan | Yang terjadi |
|---|---|---|---|
| UNF | **12** | – | 12 dokumen sumber, masing-masing satu tabel datar dengan grup berulang |
| 1NF | **31** | +19 | Grup berulang dipecah menjadi tabel anak |
| 2NF | **36** | +5 | Atribut yang bergantung pada sebagian kunci komposit dipindah ke tabel master |
| 3NF | **42** | +6 | Ketergantungan transitif dipindah ke tabel rujukan |
| BCNF | **42** | 0 | Semua determinan sudah kunci kandidat |
| 4NF | **43** | +1 | Titik prakiraan dan skor model dipisah karena saling bebas (multivalued dependency) |

## 12 dokumen sumber (UNF)

| No | Dokumen sumber | Grup berulang di dalamnya |
|---|---|---|
| D1 | Lembar observasi harian per kecamatan | beberapa variabel (hujan, NDVI, …) per baris |
| D2 | Catatan peringatan hujan | – (sudah atomik, kunci komposit) |
| D3 | Catatan kejadian bencana | – |
| D4 | Katalog scene Sentinel-1 | produk per scene, induk tiap produk, tahap proses, metrik mutu, peringatan mutu |
| D5 | Katalog granule NASA (MODIS, GPM) | – (produk dan job memakai tabel yang sama dengan D4) |
| D6 | Formulir dataset | konfigurasi sumber, job, status scene per job, pembersihan, log proses, produk fusion |
| D7 | Daftar akun pengguna | token API, kecamatan langganan, surel terkirim, log aktivitas |
| D8 | Lembar prakiraan per variabel dan kecamatan | titik prakiraan per hari, skor per model |
| D9 | Lembar pemantauan area langsung (live) | scene per tanggal, metrik per scene, kejadian proses |
| D10 | Arsip laporan | – |
| D11 | Log audit | – |
| D12 | Pengaturan aplikasi | – |

## Asal setiap tabel

### 1NF: 31 tabel (memecah grup berulang)

| Dokumen | Tabel hasil 1NF |
|---|---|
| D1 | `region_observations` (variabel menjadi baris; kunci tanggal, pcode, kode_band) |
| D2 | `alert_events` |
| D3 | `disaster_events` |
| D4 | `satellite_scenes`, `data_products`, `data_lineage`, `processing_jobs`, `quality_metrics`, `quality_alerts` |
| D5 | `nasa_scenes` |
| D6 | `datasets`, `dataset_source_config`, `dataset_jobs`, `scene_job_state`, `cleanup_operations`, `processing_logs`, `fusion_products` |
| D7 | `users`, `api_tokens`, `user_notify_regions`, `notify_sent`, `user_activity_logs` |
| D8 | `band_forecasts`, `forecast_detail` (titik dan skor masih satu tabel: forecast_id, step, model, …) |
| D9 | `live_areas`, `live_scenes`, `live_scene_metrics`, `live_events` |
| D10 | `generated_reports` |
| D11 | `audit_log` |
| D12 | `app_settings` |

### 2NF: +5 tabel (ketergantungan parsial)

| Tabel baru | Ketergantungan parsial yang dihapus |
|---|---|
| `administrative_regions` | pcode → kecamatan, kabupaten (di observasi, peringatan, langganan) |
| `spectral_bands` | kode_band → nama, satuan, sumber (di observasi, metrik live) |
| `alert_rules` | kode_aturan → pembanding, ambang, severity, jenis (di peringatan) |
| `processing_stages` | kode_tahap → nama, urutan, batas waktu (di job proses per scene × tahap) |
| `quality_thresholds` | (band, metrik) → ambang peringatan dan gagal (di metrik mutu per produk) |

### 3NF: +6 tabel (ketergantungan transitif)

| Tabel baru | Ketergantungan transitif yang dihapus |
|---|---|
| `satellite_sources` | band → sumber → penyedia, sensor, resolusi |
| `disaster_types` | aturan/kejadian → kode jenis → nama jenis, kategori |
| `roles` | pengguna → kode peran → nama peran, role basis data |
| `regions_of_interest` | scene/dataset → kode AOI → nama, bbox, luas |
| `fusion_strategies` | dataset → kode strategi → sumbu unduh dan rakit |
| `report_types` | laporan → kode jenis → nama, periode, peran audiens |

Kabupaten tidak menjadi tabel baru, karena kabupaten juga wilayah. Kabupaten menjadi rujukan rekursif `parent_region_id` di `administrative_regions`.

### BCNF: tetap 42

Semua determinan pada tabel inti adalah kunci kandidat (Tabel 4.16). Pengecualiannya adalah salinan nilai historis di `alert_events`, yang disengaja.

### 4NF: 43 tabel

`forecast_detail` memuat dua fakta yang saling bebas untuk satu prakiraan, yaitu titik per hari (step) dan skor per model. Bila keduanya disimpan bersama, setiap titik akan diulang untuk setiap model. Tabel ini dipecah menjadi `band_forecast_points` dan `band_forecast_scores` (−1 +2).

## Kalimat untuk sidang

"Untuk menunjukkan asal setiap tabel, saya menelusuri ke-43 tabel mundur ke dua belas dokumen sumber. Pada 1NF, grup berulang dipecah menjadi 31 tabel. Pada 2NF, ketergantungan parsial menghasilkan 36 tabel, dan pada 3NF ketergantungan transitif menghasilkan 42 tabel. Pada BCNF tidak ada perubahan. Pada 4NF, titik dan skor prakiraan dipisah sehingga menjadi 43 tabel. Ini simulasi penjelas; rancangan sebenarnya dibuat dari model konseptual lalu divalidasi dengan normalisasi."

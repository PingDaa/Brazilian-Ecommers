# Backup and Recovery — Brazilian Mart

## 1. Overview

Brazilian Mart menerapkan mekanisme backup dan recovery untuk menjaga ketersediaan serta konsistensi data pada database `brazilian_mart`.

Implementasi ini mencakup full database backup, pengarsipan binary log, simulasi strategi penyimpanan 3-2-1, serta pengujian pemulihan menggunakan Point-in-Time Recovery (PITR).

## 2. Recovery Objectives

Target pemulihan yang digunakan dalam pengujian:

| Parameter | Target | Hasil Pengujian |
|---|---:|---:|
| RPO | 1 jam | Sekitar 3 menit 55 detik sebelum kejadian pada skenario PITR |
| RTO | 2 jam | 434,57 detik (7 menit 14,57 detik) |

RPO menunjukkan batas kehilangan data yang dapat diterima, sedangkan RTO menunjukkan batas waktu pemulihan layanan.

Hasil pengujian RTO berada di bawah target 2 jam. Titik pemulihan pada pengujian PITR juga berada dalam rentang target RPO 1 jam.

## 3. Backup Implementation

### 3.1 Full Database Backup

Script: `scripts/backup_rotate.ps1`

Script ini menjalankan proses:
1. Membuat direktori backup jika belum tersedia.
2. Menggunakan `mysqldump` untuk mengekspor database `brazilian_mart`.
3. Menyertakan routines, triggers, dan events.
4. Menggunakan opsi `--single-transaction`.
5. Mengompres file SQL menjadi ZIP.
6. Menghapus file SQL sementara setelah kompresi.
7. Melakukan rotasi binary log dan menyalin file binary log ke direktori backup.
8. Menghapus file backup ZIP yang telah melewati masa retensi 7 hari.

### 3.2 Binary Log Archiving

Script: `scripts/archive_binlog.ps1`

Script ini menjalankan proses:
1. Menutup binary log aktif dengan perintah `FLUSH BINARY LOGS`.
2. Membaca status binary log aktif.
3. Mengambil daftar binary log yang tersedia.
4. Melewati binary log yang masih aktif.
5. Memeriksa arsip sebelumnya berdasarkan ukuran file dan hash SHA-256.
6. Menyalin binary log yang belum memiliki salinan identik.
7. Membuat manifest berisi informasi hasil pengarsipan.

Pemeriksaan SHA-256 digunakan untuk membandingkan file sumber dengan arsip yang sudah tersedia. Untuk salinan baru, script memverifikasi ukuran file setelah proses penyalinan.

## 4. Backup Storage Strategy (3-2-1)

Pengujian menggunakan simulasi strategi 3-2-1 dengan tiga salinan backup pada direktori penyimpanan berbeda:

- Salinan utama: direktori backup utama.
- Salinan kedua: direktori penyimpanan terpisah.
- Salinan ketiga: direktori simulasi offsite.

Ketiga salinan diperiksa menggunakan SHA-256 untuk memastikan kesamaan file.

File backup utama yang diuji:
- Nama: `brazilian_mart_full_20261219_162344.sql.zip`
- Ukuran: 73.521.553 bytes
- SHA-256: `08DCCDDD9EDB8DC9F0AD80737875ED3C732FBF2979308FBD2F9AF48E4239EDC6`

Ketiga salinan memiliki nilai SHA-256 yang sama.

Catatan: implementasi ini merupakan simulasi 3-2-1 berbasis direktori lokal. Salinan ketiga belum ditempatkan pada lokasi geografis atau penyedia cloud yang benar-benar terpisah.

## 5. Recovery and PITR Testing

Pengujian pemulihan dilakukan menggunakan database pengujian terpisah agar tidak mengganggu database utama.

Tahapan pengujian:
1. Membuat baseline backup database pengujian.
2. Mencatat koordinat binary log sebagai titik acuan pemulihan.
3. Melakukan simulasi perubahan dan penghapusan data.
4. Menggunakan binary log untuk memulihkan transaksi sebelum kejadian penghapusan.
5. Memeriksa kembali data menggunakan query SELECT.

Pada tabel pengujian `pitr_demo_20261219`, dua baris data berhasil dipulihkan, termasuk data yang sebelumnya dihapus dalam skenario pengujian.

Pemulihan juga diuji pada database `brazilian_mart_pitr_test`. Hasil pemeriksaan menunjukkan:
- 7 tabel berhasil dipulihkan.
- 2 view tersedia.
- Tabel customers berisi 25.000 baris.
- Tabel orders berisi 250.000 baris.
- Tabel order_items berisi 1.000.000 baris.

## 6. Data Integrity Verification

Pemeriksaan integritas dilakukan menggunakan `CHECKSUM TABLE`.

Tabel hasil pemulihan memiliki:
- Jumlah baris: 2
- Checksum: `3051745385`

Nilai tersebut sama dengan tabel referensi yang direkonstruksi dari transaksi binary log yang digunakan dalam pengujian.

Catatan: tabel referensi direkonstruksi dari transaksi binary log setelah proses pemulihan. Oleh karena itu, hasil ini merupakan perbandingan terhadap referensi hasil rekonstruksi, bukan checksum historis yang disimpan sebelum kejadian.

## 7. Recovery Time Measurement

Pengujian RTO mencatat:
- Waktu mulai: 19 Desember 2026, 13:47:41.
- Waktu selesai: 19 Desember 2026, 13:54:56.
- Durasi: 434,57 detik atau sekitar 7 menit 14,57 detik.

Hasil tersebut menunjukkan bahwa durasi pemulihan pada skenario pengujian berada di bawah target RTO 2 jam.

## 8. Repository Files

File implementasi yang berkaitan dengan backup dan recovery:

| File | Keterangan |
|---|---|
| `scripts/backup_rotate.ps1` | Full backup dan rotasi backup |
| `scripts/archive_binlog.ps1` | Pengarsipan binary log dan pembuatan manifest |
| `docs/backup-recovery.md` | Dokumentasi implementasi dan hasil pengujian |

File backup database, binary log mentah, dan file hasil pengujian berukuran besar disimpan di direktori backup lokal dan tidak dimasukkan ke repository Git.

## 9. Conclusion

Implementasi backup dan recovery Brazilian Mart telah diuji melalui full backup, pengarsipan binary log, simulasi penyimpanan 3-2-1, serta pemulihan PITR.

Hasil pengujian menunjukkan bahwa data dapat dipulihkan pada database pengujian dan waktu pemulihan memenuhi target RTO yang ditetapkan. Simulasi ini menjadi dasar mekanisme perlindungan dan pemulihan data pada sistem Brazilian Mart.

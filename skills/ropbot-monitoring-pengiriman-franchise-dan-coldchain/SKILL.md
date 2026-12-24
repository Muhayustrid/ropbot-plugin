---
name: ropbot-monitoring-pengiriman-franchise-dan-coldchain
description: "Gunakan untuk memantau antrean kirim pesanan Franchise (Beli Putus) dan memastikan pemilihan batch FEFO untuk produk frozen dough."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Monitoring Pengiriman Franchise & Cold-Chain FEFO

## Langkah Eksekusi
1. Baca `Sales Order` terbuka untuk Customer Franchise (`is_internal_customer = 0`) yang menunggu `Delivery Note`.
2. Verifikasi status pembayaran / piutang jatuh tempo Franchise sebelum merekomendasikan dispatch.
3. Panggil resep **R2 fefo-expiring-batches** (skill `ropbot-mcp-query-recipes`) pada gudang SFG pusat untuk menentukan nomor `Batch` yang wajib di-pick lebih dulu (namun pastikan sisa umur simpan masih aman untuk durasi pengiriman ke lokasi Franchise).
4. Periksa juga `Laporan Posisi Driver` dan `Perjalanan Dinas` (dari app `custom_hr`) untuk memantau status armada & keterlambatan perjalanan kirim.
5. Susun jadwal pengiriman prioritas beserta daftar batch yang direkomendasikan.

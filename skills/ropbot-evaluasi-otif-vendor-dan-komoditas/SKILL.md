---
name: ropbot-evaluasi-otif-vendor-dan-komoditas
description: "Gunakan untuk menilai performa ketepatan waktu/jumlah supplier (OTIF) serta membandingkan tren harga bahan baku bakery."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Evaluasi OTIF Vendor & Benchmark Harga Komoditas

## Langkah Eksekusi
1. Tarik `Purchase Order` dan `Purchase Receipt` 30–90 hari terakhir pada Company JURI.
2. Hitung per Supplier: **On-Time %** (`PR posting_date <= PO schedule_date`), **In-Full %** (`PR qty >= PO qty`), tingkat retur (`is_return=1`), dan perubahan harga rata-rata dibanding periode sebelumnya.
3. Tandai kenaikan harga beli bahan baku utama (tepung, gula, mentega, cokelat, kemasan) > 5%.
4. Bila user meminta perbandingan pasar, gunakan `web_search` untuk mengecek tren harga komoditas pangan/bakery terkini di Indonesia dan rekomendasikan strategi negosiasi atau *dual-sourcing*.

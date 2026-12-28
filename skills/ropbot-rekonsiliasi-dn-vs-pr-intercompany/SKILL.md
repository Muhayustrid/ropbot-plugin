---
name: ropbot-rekonsiliasi-dn-vs-pr-intercompany
description: "Gunakan untuk melacak pengiriman JURI ke Outlet Reguler, menemukan selisih qty (mis. kirim 80 terima 78), dan DN yang belum diterima >24 jam."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Rekonsiliasi DN vs PR Intercompany

## Langkah Eksekusi
1. Panggil resep **R3 intercompany-dn-pr-variance** (skill `ropbot-mcp-query-recipes`).
2. Untuk setiap `Delivery Note` yang memiliki `variance_qty != 0`, baca baris item DN dan PR pasangannya untuk menemukan SKU & qty selisih persisnya.
3. Untuk `Delivery Note` yang sudah dikirim > 24 jam tanpa `Purchase Receipt`, siapkan daftar tindak lanjut ke PIC Outlet dan Driver/Dispatcher.
4. Tampilkan tabel: DN, Pengirim, Outlet Penerima, Qty Kirim, Qty Terima, Selisih, Status, dan Link `<SITE_URL><SITE_URL>/desk/...`.

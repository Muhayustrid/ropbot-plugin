---
name: ropbot-kelola-order-franchise-beli-putus
description: "Gunakan untuk memantau repeat order mitra Franchise, status piutang jatuh tempo, dan menyiapkan Draft Quotation/Sales Order Franchise."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Monitoring & Persiapan Order Franchise (Beli Putus)

## Langkah Eksekusi
1. Identifikasi mitra Franchise (Customer eksternal, `is_internal_customer = 0`) pada Company JURI.
2. Periksa riwayat `Sales Order` & `Sales Invoice` 60 hari terakhir: identifikasi mitra yang frekuensi ordernya menurun atau belum repeat order.
3. Cek status piutang jatuh tempo sebelum menyiapkan order baru.
4. Jika user meminta pembuatan Draft `Quotation` atau `Sales Order` Franchise, cek `check_existing_draft_guard`, verifikasi `Item Price` / `Price Group` yang berlaku, lalu buat **Draft** saja.

---
name: ropbot-transfer-antar-outlet-intercompany
description: "Gunakan saat mengelola pemindahan stok antar Outlet Reguler (Outlet A -> Outlet B) agar tercatat sah secara Multi-Company."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Transfer Antar-Outlet (Wajib Intercompany)

## Aturan Mutlak
Setiap Outlet Reguler adalah **Company tersendiri**. Transfer Outlet A -> Outlet B **TIDAK BOLEH** menggunakan `Stock Entry (Material Transfer)`.

## Langkah Eksekusi
1. Verifikasi stok bebas di Outlet A (pengirim) dan kebutuhan di Outlet B (penerima) via `Bin` & `Batch` FEFO.
2. Pastikan alur dokumen berpasangan disiapkan dengan benar:
   - **Outlet A (Penjual):** `Sales Order` / `Delivery Note` -> `Sales Invoice` (Customer Internal = Outlet B).
   - **Outlet B (Pembeli):** `Purchase Receipt` (qty aktual diterima) -> `Purchase Invoice` (Supplier Internal = Outlet A).
3. Catat sumber, tujuan, tanggal kirim, dan tanggal terima; jika diminta membuat dokumen awal, buat **Draft** setelah cek `check_existing_draft_guard`.

---
name: ropbot-reconcile-hpp-4210-and-gl
description: "Gunakan untuk memeriksa akurasi akun HPP 4210.000 – HPP Penjualan, salah klasifikasi beban (mis. 5220.003), dan anomali GL Entry."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Rekonsiliasi HPP 4210.000 & General Ledger

## Langkah Eksekusi
1. Jalankan report `General Ledger` (via `call_method` -> `frappe.desk.query_report.run`) atau `list_documents` pada `GL Entry` untuk akun `4210.000 – HPP Penjualan` pada periode & Company target.
2. Verifikasi bahwa posting di `4210.000` berasal dari transaksi COGS sah (`Sales Invoice`, `Delivery Note`, `Stock Entry` terkait HPP) dan tidak ada beban operasional (seperti `5220.003 – Biaya TLP & HP`) yang salah masuk.
3. Periksa rasio HPP terhadap Penjualan (COGS %) per Company; tandai outlet dengan lonjakan COGS % tidak wajar (sering dipicu kesalahan valuasi, `Stock Reconciliation` backdated, atau reject tidak terpisah).
4. Jika ditemukan salah klasifikasi, usulkan jurnal reklasifikasi dan siapkan **Draft `Journal Entry`** hanya setelah persetujuan user & cek `check_existing_draft_guard`.

---
name: ropbot-cashflow-and-ap-ar-aging
description: "Gunakan untuk memantau posisi kas/bank, jadwal jatuh tempo hutang supplier, dan aging piutang Franchise & Intercompany."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Cashflow & AP/AR Aging

## Langkah Eksekusi
1. Tarik saldo kas & bank terkini per Company melalui report `General Ledger` (via `call_method` -> `frappe.desk.query_report.run`) atau `Trial Balance` pada grup akun Cash/Bank.
2. Jalankan report `Accounts Payable` (via `call_method` -> `frappe.desk.query_report.run`) pada JURI untuk melihat `Purchase Invoice` supplier yang jatuh tempo dalam 7, 14, dan 30 hari.
3. Jalankan report `Accounts Receivable` (via `call_method` -> `frappe.desk.query_report.run`) pada JURI dan pisahkan tegas:
   - **Piutang Eksternal Franchise (Beli Putus)** -> prioritas penagihan kas masuk riil.
   - **Piutang Internal Outlet Reguler (Intercompany)** -> jadwal settlement antar-rekening internal.
4. Tampilkan proyeksi arus kas bersih 7–30 hari ke depan dan prioritas pembayaran supplier (siapkan Draft `Payment Entry` hanya jika diminta user).

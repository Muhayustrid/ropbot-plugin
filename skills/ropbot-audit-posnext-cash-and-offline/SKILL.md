---
name: ropbot-audit-posnext-cash-and-offline
description: "Gunakan untuk mengaudit integritas 2 shift / 1 cash drawer POSNext, diskon/refund code, incident kasir, dan potensi duplicate offline invoice."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Audit POSNext Cash, Shift & Offline Integrity (Read-Only)

## Langkah Pemeriksaan
1. Panggil resep **R5 posnext-shift-recon** (skill `ropbot-mcp-query-recipes`).
2. Cek `POS Closing Shift` untuk Shift 1 (`05.00-13.00`) dan Shift 2 (`13.00-18.00`) pada 1 cash drawer; verifikasi `POS Pending Reconciliation` & `Bank Deposits`.
3. Periksa `Offline Invoice Sync`, `POS Sync Operation`, dan `POS Idempotency Record` untuk mendeteksi kegagalan sync atau indikasi *duplicate invoice*.
4. Periksa `POS Discount Confirmation Code`, `POS Refund Code`, `POS Spend Request` (dan `POS Spend Rejection`), serta `POS Cashier Incident`.
5. Susun tabel temuan per outlet dengan tingkat risiko dan tautan record lengkap.

---
name: ropbot-rekonsiliasi-shift-posnext
description: "Gunakan untuk merekonsiliasi penjualan, modal awal, pengeluaran shift, setoran bank, dan selisih kas pada Shift 1 & Shift 2 POSNext."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Rekonsiliasi 2 Shift / 1 Cash Drawer POSNext

## Langkah Eksekusi
1. Panggil resep **R5 posnext-shift-recon** (skill `ropbot-mcp-query-recipes`).
2. Periksa detail `POS Opening Shift`, `POS Closing Shift` (termasuk child table detail pembayaran & spend), `POS Spend Request`, dan `Bank Deposits`.
3. Terapkan rumus kontrol kas harian (2 shift `05.00-13.00` & `13.00-18.00` berbagi 1 cash drawer):
   `Expected Cash = Modal Awal + Tunai Shift 1 + Tunai Shift 2 - Spend Tunai Approved - Setoran Bank Deposits`.
4. Pisahkan ringkasan berdasarkan metode bayar: **Tunai**, **QRIS**, **Transfer**, **Wallet**, dan cek status `POS Pending Reconciliation`.
5. Laporkan tabel per outlet: Gross Sales, Retur, Net Sales, Expected vs Actual Cash, Selisih Kas, dan status setoran.

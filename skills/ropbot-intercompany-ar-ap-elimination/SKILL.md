---
name: ropbot-intercompany-ar-ap-elimination
description: "Gunakan untuk mencocokkan saldo Piutang (AR) JURI terhadap Utang (AP) masing-masing Outlet Reguler dan menemukan transaksi penyebab selisih."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Rekonsiliasi & Eliminasi AR/AP Intercompany

## Langkah Eksekusi
1. Tarik report `Accounts Receivable Summary` pada Company JURI dengan filter Customer Internal (Outlet Reguler).
2. Tarik report `Accounts Payable Summary` pada masing-masing Company Outlet Reguler untuk Supplier Internal (JURI).
3. Bandingkan saldo per pasangan `(JURI, Outlet X)`: `Selisih = AR_JURI - AP_Outlet` (presisi 2 digit).
4. Untuk setiap pasangan berselisih != 0, telusuri `Sales Invoice` JURI vs `Purchase Invoice` Outlet, `Payment Entry` yang baru tercatat di satu sisi, atau retur yang belum berpasangan.
5. Tampilkan tabel rekonsiliasi per outlet dengan daftar dokumen penyebab selisih lengkap dengan link `<SITE_URL><SITE_URL>/desk/...`.

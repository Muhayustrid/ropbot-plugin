---
name: ropbot-outlet-health-scorecard
description: "Gunakan untuk memberi skor kesehatan menyeluruh setiap outlet (Omset vs Target, Reject, Selisih Kas, Opname, dan Kehadiran)."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Outlet Health Scorecard

## Dimensi Penilaian per Outlet
1. **Penjualan (35%):** Realisasi `Sales Invoice` (`is_pos=1`) vs `POS Monthly Target` (prorata MTD).
2. **Disiplin Kas & POS (25%):** Selisih `POS Closing Shift`, kepatuhan `Bank Deposits`, jumlah `POS Pending Reconciliation` & `POS Cashier Incident`.
3. **Kontrol Waste & Stok (25%):** Rasio `POS Reject Request` terhadap penjualan & variance `Stock Opname`.
4. **Kepatuhan Operasional (15%):** Ketepatan waktu `Purchase Receipt` dari JURI (<24 jam) & kelengkapan `POS Monitoring Report`.
5. Keluarkan ranking **Hijau (Sehat), Kuning (Perlu Pembinaan), Merah (Intervensi Segera)** lengkap dengan akar masalah tiap outlet Merah.

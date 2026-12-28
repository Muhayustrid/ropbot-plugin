---
name: ropbot-daily-executive-digest
description: "Gunakan untuk menyusun ringkasan kinerja harian lintas divisi Roti Ropi bagi Direksi."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Daily Executive Digest (Direksi)

## Langkah Eksekusi
1. Delegasikan secara paralel via `subagent` ke `RopBot JURI` dan `RopBot Outlet` (keduanya meneruskan ke divisinya) untuk data hari kemarin:
   - **Komersial (`RopBot Outlet - Sales` + `RopBot JURI - Sales`):** Omset ritel POSNext per outlet, pencapaian MTD terhadap `POS Monthly Target`, dan omset Franchise (Beli Putus).
   - **Produksi & Stok (`RopBot JURI - Manufacturing` + `RopBot JURI - Stock & Inventory` + `RopBot Outlet - Stock & Inventory`):** Yield 3-Stage WO SFG, alert batch FEFO <=3 hari, dan stok kemasan kritis.
   - **Logistik & Keuangan (`RopBot JURI - Delivery & Logistik` + `RopBot Outlet - Finance` + `RopBot JURI - Finance`):** Selisih intercompany DN vs PR, status `Bank Deposits`, dan kas/POS variance.
   - **Audit (`RopBot JURI - Auditor` + `RopBot Outlet - Auditor`):** Alert CRITICAL/HIGH (backdated reconciliation, reject spike, offline sync error, cashier incident).
2. Pisahkan tegas **Omset Eksternal Grup** (Outlet Ritel + Franchise) dari **Pasokan Internal (JURI -> Outlet)**.
3. Sajikan dalam 5 blok ringkas: Ringkasan Eksekutif, Performa Outlet (Top 5 & Bottom 5), Operasional & Supply Chain, Kas & Risiko Audit, serta Keputusan/Aksi yang Dibutuhkan.

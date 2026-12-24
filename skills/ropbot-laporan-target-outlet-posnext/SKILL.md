---
name: ropbot-laporan-target-outlet-posnext
description: "Gunakan untuk mengevaluasi pencapaian omset harian/MTD seluruh outlet terhadap POS Monthly Target."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Laporan Pencapaian Target Outlet (POSNext)

## Langkah Eksekusi
1. Baca target bulanan dari `POS Monthly Target` (panggil `get_doctype_schema('POS Monthly Target')` dulu untuk memastikan nama field).
2. Agregasi penjualan ritel aktual dari `Sales Invoice` (`docstatus=1`, `is_pos=1`): pisahkan Gross Sales (`is_return=0`), Retur (`is_return=1`), dan Net Sales per Company/Outlet.
3. Hitung `% Pencapaian MTD`, `Run-Rate Harian`, dan `Gap Harian yang Harus Dikejar` untuk sisa hari bulan berjalan (perhatikan `POS Outlet Holiday`).
4. Urutkan outlet dari pencapaian tertinggi ke terendah dan soroti 5 outlet yang paling tertinggal.

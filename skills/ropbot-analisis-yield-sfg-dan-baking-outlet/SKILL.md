---
name: ropbot-analisis-yield-sfg-dan-baking-outlet
description: "Gunakan untuk mengevaluasi yield/scrap produksi SFG di pabrik dan realisasi baking outlet via POS Production Log & POS Reject Request."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Analisis Yield SFG Pabrik & Baking Outlet

## Langkah Eksekusi
1. Panggil resep **R4 sfg-conversion-yield** (skill `ropbot-mcp-query-recipes`) untuk mengevaluasi yield WO pabrik (flag setiap WO selesai dengan yield < `98.5%`).
2. Periksa `Stock Entry` (`Manufacture`) untuk melihat selisih pemakaian aktual bahan baku vs BOM standar.
3. Untuk sisi outlet, periksa `POS Production Log`, `POS Production Recipe`, dan `POS Reject Request` agar terlihat rasio *frozen dough* yang berhasil jadi roti terjual vs gagal panggang/reject.
4. Sajikan tabel perbandingan standar konversi vs aktual, total scrap/reject, dan rekomendasi perbaikan proses.

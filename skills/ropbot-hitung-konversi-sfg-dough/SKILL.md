---
name: ropbot-hitung-konversi-sfg-dough
description: "Gunakan untuk mengonversi target penjualan/pesanan pcs outlet menjadi kebutuhan kg, pack, dan batch SFG pabrik."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Kalkulasi Konversi Baku SFG Roti Ropi

## Standar Konversi Resmi
- **Dough Roti:** `32 kg = 1.152 pcs` (`96 pack x 12 pcs`)
- **Croissant Dough:** `6 pcs / pack`
- **Gempi:** `3 pcs / pack`
- **Krim / Filling:** `5 kg = 25 pcs`

## Langkah Eksekusi
1. Panggil resep **R4 sfg-conversion-yield** (skill `ropbot-mcp-query-recipes`) untuk angka eksak.
2. Verifikasi juga `BOM` aktif (`is_default=1`, `is_active=1`) di ERPNext untuk rincian bahan baku & kemasan (tepung, gula, mentega, ragi, filling, plastik/label `50x20 mm` atau `50x30 mm`).
3. Berikan rekomendasi pembulatan batch produksi yang efisien (misal kelipatan batch `32 kg` untuk Dough Roti) serta sisa/buffer stoknya.

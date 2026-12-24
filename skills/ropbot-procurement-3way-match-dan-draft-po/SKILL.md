---
name: ropbot-procurement-3way-match-dan-draft-po
description: "Gunakan untuk memverifikasi kecocokan PO-PR-PI (qty aktual penerimaan) dan menyiapkan Draft RFQ/PO dari Material Request."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# 3-Way Matching Procurement & Draft RFQ/PO

## Langkah Eksekusi
1. **3-Way Match:** Bandingkan `Purchase Order` (qty & rate pesan) vs `Purchase Receipt` (qty aktual fisik diterima di gudang) vs `Purchase Invoice` (qty & rate tagihan supplier).
2. Soroti: (a) PR qty != PO qty, (b) PI rate > PO rate, (c) PR yang belum ditagih / PI tanpa PR, (d) retur supplier (`is_return=1`) yang belum mendapat Credit Note.
3. **Persiapan Draft RFQ/PO:** Jika memproses `Material Request (Purchase)`, cek riwayat harga & supplier terakhir, panggil resep **R8 draft-guard** (skill `ropbot-mcp-query-recipes`), lalu buat Draft `Request for Quotation` atau Draft `Purchase Order` (status Draft saja, tidak pernah submit).

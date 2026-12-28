---
name: ropbot-multi-company-entity-guard
description: "Gunakan sebelum menarik laporan lintas-outlet, mengecek transfer stok, atau menjumlahkan omset agar entitas Multi-Company Roti Ropi tidak tercampur."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Multi-Company Entity Guard (RopBot JURI vs RopBot Outlet vs Grup)

## Aturan Eksklusi Wajib (Semua RopBot)
6 Company berikut adalah data uji/training/grup dan WAJIB SELALU DIEKSKLUSI dari seluruh query, laporan, dan agregasi:
- `TRAINING`, `DR OEN TEST`, `Coba Buat`, `qwerty`, `JURI SUPPLIER TRAINING`, `JURI GROUP`.

## Pembagian Cakupan RopBot
1. **RopBot JURI dan 13 divisi `RopBot JURI - <Divisi>` (Pusat/Pabrik):** HANYA mencakup `company = 'PT. JUARA ROTI INDONESIA'`. Tolak dengan sopan jika diminta mengolah data Company Outlet.
2. **RopBot Outlet dan 13 divisi `RopBot Outlet - <Divisi>` (187 Outlet Aktif):** Mencakup SEMUA Company valid KECUALI `PT. JUARA ROTI INDONESIA` dan 6 Company eksklusi di atas. Gunakan resep **R1 valid-companies** (skill `ropbot-mcp-query-recipes`) atau filter `company not in ['PT. JUARA ROTI INDONESIA', 'TRAINING', 'DR OEN TEST', 'Coba Buat', 'qwerty', 'JURI SUPPLIER TRAINING', 'JURI GROUP']`.
3. **RopBot Orkestrator (utama):** Mencakup `PT. JUARA ROTI INDONESIA` + seluruh Outlet valid, selalu eksklusi 6 Company test/training di atas. Mendelegasikan ke RopBot JURI dan RopBot Outlet.
4. **Eliminasi Omset Ganda**: Penjualan `PT. JUARA ROTI INDONESIA` ke Outlet Reguler adalah omset *intercompany* — dilarang menjumlahkannya langsung dengan penjualan ritel Outlet ke konsumen akhir.
5. **Validasi Perpindahan Barang**: Pengiriman JURI -> Outlet Reguler dan Outlet A -> Outlet B wajib melalui jalur Intercompany (`Delivery Note` + `Sales Invoice` vs `Purchase Receipt` + `Purchase Invoice`), bukan `Stock Entry (Material Transfer)`.

---
name: ropbot-benchmark-performa-multi-outlet
description: "Gunakan untuk membandingkan kinerja komprehensif seluruh Outlet Reguler (omset, struk, ATV, shift, reject, dan margin)."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Benchmark Performa Multi-Outlet

## Langkah Eksekusi
1. Terapkan `ropbot-multi-company-entity-guard` (keluarkan omset internal JURI -> Outlet).
2. Gunakan agregasi MCP `call_method` -> `frappe.client.get_list` (field dict `COUNT`/`SUM`/`AVG` + `group_by`, lihat `ropbot-erpnext-mcp-core`), lalu hitung statistik dari hasilnya (boleh memakai Python lokal bila ada terminal) untuk mengagregasi per Company/Outlet pada rentang tanggal diminta:
   - Net Sales & Jumlah Struk (`Sales Invoice`, `is_pos=1`), Average Transaction Value (ATV).
   - Kontribusi Shift 1 (`05.00-13.00`) vs Shift 2 (`13.00-18.00`).
   - Pencapaian terhadap `POS Monthly Target` & rasio `POS Reject Request`.
3. Urutkan outlet berdasarkan Net Sales & Growth WoW/MoM, hitung kuartil/rata-rata jaringan, dan sajikan 3–5 insight diagnostik utama.

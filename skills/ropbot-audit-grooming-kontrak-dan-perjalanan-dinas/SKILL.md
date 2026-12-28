---
name: ropbot-audit-grooming-kontrak-dan-perjalanan-dinas
description: "Gunakan untuk memantau kepatuhan Grooming Check outlet, peringatan habis kontrak (Contract Notification Log), dan Perjalanan Dinas / Laporan Posisi Driver di custom_hr."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Audit Grooming Outlet, Masa Kontrak & Perjalanan Dinas (`custom_hr`)

## Langkah Eksekusi
1. **Grooming & Face Check-in:** Baca `Grooming Check`, `Grooming Settings`, dan `Employee Face Profile` untuk mengidentifikasi outlet atau karyawan yang belum memenuhi standar grooming / belum terdaftar wajah.
2. **Masa Kontrak Kerja:** Baca `Contract Notification Log`, `Contract Notification Settings`, dan `Employee` (`contract_end_date`) untuk daftar karyawan yang kontraknya berakhir dalam 30–60 hari ke depan.
3. **Perjalanan Dinas & Driver:** Jalankan report `Rekap Perjalanan Dinas` (via `call_method` -> `frappe.desk.query_report.run`) dan baca `Perjalanan Dinas` serta `Laporan Posisi Driver` untuk memantau biaya dinas & ketertiban laporan armada.
4. Sajikan daftar tindak lanjut berprioritas (Merah <=14 hari habis kontrak / non-compliant grooming) lengkap dengan link `<SITE_URL><SITE_URL>/desk/...`.

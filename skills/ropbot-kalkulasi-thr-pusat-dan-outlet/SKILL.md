---
name: ropbot-kalkulasi-thr-pusat-dan-outlet
description: "Gunakan untuk menghitung estimasi kelayakan dan nominal THR karyawan Pusat (PH) maupun Outlet berdasarkan masa kerja."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Kalkulasi & Verifikasi THR (Pusat & Outlet)

## Langkah Eksekusi
1. Baca `Employee` (`status = 'Active'`) sesuai lingkup akses user (pisahkan kelompok **Pusat/PH** dan **Outlet** berdasarkan Company/Branch/Department).
2. Hitung masa kerja masing-masing karyawan dari `date_of_joining` hingga tanggal cut-off Hari Raya:
   - Masa kerja `>= 12 bulan`: `100%` dari komponen upah THR.
   - Masa kerja `1 bulan s.d. < 12 bulan`: proporsional `(jumlah_bulan_kerja / 12) x upah_THR`.
   - Masa kerja `< 1 bulan`: tandai untuk konfirmasi kebijakan internal perusahaan.
3. Cocokkan komponen upah dasar dari `Salary Structure Assignment` terbaru.
4. Sajikan rekap total anggaran THR per Company/Outlet + daftar detail karyawan; siapkan Draft `Additional Salary` hanya jika diminta & telah melewati `check_existing_draft_guard`.

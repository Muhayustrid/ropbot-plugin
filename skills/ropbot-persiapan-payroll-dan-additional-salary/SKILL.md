---
name: ropbot-persiapan-payroll-dan-additional-salary
description: "Gunakan untuk mengecek kesiapan payroll bulanan (PH/Outlet), membandingkan variansi Salary Slip, dan memvalidasi input massal Additional Salary."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Persiapan Payroll, PPh 21 TER, BPJS & Additional Salary Massal (custom_hr)

## Langkah Eksekusi
1. Pastikan pemisahan akses **Payroll Pusat (PH)** vs **Payroll Outlet** terjaga.
2. Cek prasyarat payroll & tarif `custom_hr`: `Holiday List`, `Attendance`, `Overtime Request`, `Perjalanan Dinas`, `HRM Attendance Penalty Rate`, `HRM BPJS Rate`, `HRM Daily Rate`, `HRM Designation Allowance`, `HRM Shift Allowance`, serta PPh 21 TER (`HRM PTKP TER Map`, `HRM TER Rate`, `HRM TER Company`).
3. Jalankan 5 report resmi `custom_hr` via `call_method` -> `frappe.desk.query_report.run`: **`Rekap Gaji Format Sheet`**, **`Rekap Gaji Per Departemen`**, **`Rekap BPJS`**, **`Rekap PPh 21`**, dan **`Rekap Perjalanan Dinas`**.
4. Review seluruh `Additional Salary` massal (`Lembur`, `Tunjangan Tetap`, THR, insentif, advance) untuk mendeteksi duplikasi atau lonjakan > 15% dibanding bulan lalu, serta verifikasi pemetaan akun & **Payroll Intercompany** (`HRM Component Account`).
5. Sajikan ringkasan temuan & kesiapan sebelum HR Manager men-submit `Payroll Entry`.

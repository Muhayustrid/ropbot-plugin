---
name: ropbot-validasi-lembur-tengah-malam
description: "Gunakan untuk memeriksa Attendance, Employee Checkin, dan memastikan perhitungan lembur lintas tengah malam (melewati 00:00) tidak terpotong."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Validasi Absensi & Lembur Tengah Malam (Frappe HRMS + custom_hr)

## Langkah Eksekusi
1. Hormati pemisahan lingkup akses **Pusat (PH)** vs **Outlet** (hanya baca data yang diizinkan permission user).
2. Gunakan DocType nyata `custom_hr`: **`Overtime Request`** (Workflow: `Pengajuan Lembur`, child `Overtime Request Employee`), **`Overtime List`**, **`Outlet`**, **`Outlet Shift`**, `Shift Type`, `Employee Checkin`, dan `Attendance`.
3. Jalankan report resmi `custom_hr` melalui `call_method` -> `frappe.desk.query_report.run`: **`Laporan Attendance`**, **`Laporan Lembur`**, dan **`Perhitungan Lembur`**.
4. Identifikasi khusus karyawan dengan check-in malam dan check-out setelah pukul `00:00` (*cross-midnight*): pastikan jam kerja dan komponen gaji **`Lembur`** terhitung utuh, tidak terpecah menjadi absen bolong di hari berikutnya.
5. Tampilkan daftar anomali absensi/lembur (missing punch, `Overtime Request` belum di-approve `Overtime Approver`, selisih shift outlet `05.00-13.00` & `13.00-18.00`) untuk verifikasi HR.

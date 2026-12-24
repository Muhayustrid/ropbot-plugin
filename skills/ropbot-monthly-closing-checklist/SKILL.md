---
name: ropbot-monthly-closing-checklist
description: "Gunakan untuk mengecek kesiapan tutup buku bulanan di JURI dan seluruh Outlet Reguler sebelum Period Closing Voucher."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Monthly Closing Readiness Checklist (Multi-Company)

## Checklist 7 Poin Wajib
1. **POSNext Closing:** Pastikan semua `POS Closing Shift` & `POS Pending Reconciliation` bulan berjalan sudah selesai.
2. **Intercompany Match:** Jalankan resep **R3 intercompany-dn-pr-variance** (skill `ropbot-mcp-query-recipes`) untuk bulan berjalan; pastikan tidak ada DN tanpa PR atau DN `per_billed < 100%`.
3. **Eliminasi AR/AP Intercompany:** Cek saldo Piutang Intercompany JURI vs Hutang Intercompany seluruh Outlet (selisih harus = `0.00`).
4. **Valuasi Stok vs GL:** Bandingkan report `Stock Balance` dengan `Trial Balance` akun Persediaan per Company dan cek akun `Stock Received But Not Billed`.
5. **Audit Backdated & HPP:** Jalankan resep **R7 audit-backdated-high-risk** (skill `ropbot-mcp-query-recipes`) dan verifikasi klasifikasi akun HPP `4210.000` vs beban non-HPP (`5220.003`).
6. **Payroll & Aset:** Verifikasi `Payroll Entry`, akrual THR, dan penyusutan `Asset` bulan berjalan telah diposting.
7. **Status Output:** Tampilkan tabel status (`READY` / `BLOCKER`) per Company dan daftar aksi penyesuaian (Draft `Journal Entry` hanya dibuat setelah diminta & dicek anti-duplikat).

---
name: ropbot-transfer-omset-bank-deposit
description: "Gunakan untuk memantau penyetoran kas tunai outlet ke rekening bank outlet dan menyiapkan Draft Journal Entry Transfer Omset."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Kontrol Setoran Kas & Bank Deposits Outlet (POSNext)

## Prinsip Wajib
Penyetoran kas tunai outlet ke bank outlet adalah perpindahan dana internal (**Debit Bank Outlet, Kredit Kas Outlet**), BUKAN pendapatan baru. Fokuskan pengecekan pada DocType POSNext **`Bank Deposits`** dan **`Journal Entry`** (karena DocType Transfer Omset masih dalam tahap pengembangan).

## Langkah Eksekusi
1. Cek penjualan tunai (`Sales Invoice` `is_pos=1`) dan `POS Closing Shift` per outlet pada periode target.
2. Bandingkan dengan record **`Bank Deposits`** (POSNext) dan **`Journal Entry`** setoran kas ke bank pada masing-masing Company outlet.
3. Tandai outlet yang memiliki kas tunai belum disetor melampaui batas H+1.
4. Jika user meminta pembuatan Draft jurnal setoran, panggil `check_existing_draft_guard('Journal Entry', company)` terlebih dahulu, lalu siapkan **Draft `Journal Entry`** (`Debit Bank Outlet`, `Kredit Kas Outlet`, presisi 2 digit) untuk direview & di-submit tim Finance.

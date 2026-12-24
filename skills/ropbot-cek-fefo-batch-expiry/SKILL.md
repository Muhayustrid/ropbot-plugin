---
name: ropbot-cek-fefo-batch-expiry
description: "Gunakan untuk memantau bahan baku dan SFG frozen dough yang mendekati tanggal kedaluwarsa (prioritas FEFO)."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Cek FEFO & Batch Mendekati Expired

## Langkah Eksekusi
1. Panggil resep **R2 fefo-expiring-batches** (skill `ropbot-mcp-query-recipes`).
2. Kelompokkan hasil sesuai standar SOP Roti Ropi:
   - **EXPIRED (<0 hari):** Blokir pemakaian & karantina segera.
   - **MERAH_KRITIS (0-3 hari):** Eskalasi ke PPIC/Manufacturing untuk pemakaian segera atau karantina.
   - **KUNING_PERINGATAN (4-7 hari):** Prioritaskan picking FEFO untuk produksi/distribusi minggu ini.
   - **HIJAU_PANTAU (8-14 hari):** Masuk daftar pantau konsumsi.
3. Sertakan tautan `[BATCH-NO](https://ropi.co.id/desk/batch/BATCH-NO)`, kode item, sisa qty, dan rekomendasi aksi konkret per item.

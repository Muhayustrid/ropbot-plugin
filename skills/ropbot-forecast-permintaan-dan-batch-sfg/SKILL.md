---
name: ropbot-forecast-permintaan-dan-batch-sfg
description: "Gunakan untuk memprediksi permintaan 7-30 hari ke depan per outlet/SKU dan mengonversinya menjadi kebutuhan batch SFG pabrik dengan metrik akurasi."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Demand Forecasting Outlet & Batch SFG

## Langkah Eksekusi
1. Gunakan agregasi MCP `call_method` -> `frappe.client.get_list` (field dict `COUNT`/`SUM`/`AVG` + `group_by`, lihat `ropbot-erpnext-mcp-core`), lalu hitung statistik dari hasilnya (boleh memakai Python lokal bila ada terminal) untuk menarik seri waktu penjualan harian 28–60 hari terakhir dari `Sales Invoice` (`docstatus=1`, `is_pos=1`, `is_return=0`).
2. Hitung *Weighted Moving Average* + **Indeks Musiman Hari dalam Seminggu (Senin–Minggu)**, serta tandai dampak `POS Outlet Holiday` dan `POS Forecast Item Setting`.
3. Validasi akurasi pada 7 hari terakhir (*holdout backtest*) dengan menghitung **MAPE (%)** dan **MAE**.
4. Konversikan hasil prediksi 7–14 hari ke depan menjadi kebutuhan produksi SFG memakai standar Roti Ropi (`32 kg = 1.152 pcs / 96 pack x 12`, Croissant `6 pcs/pack`, Gempi `3 pcs/pack`, Krim `5 kg = 25 pcs`) dalam 3 skenario (Konservatif -10%, Baseline, Optimis +15%).
5. Sertakan batas asumsi, akurasi historis, dan rekomendasi safety stock yang aman terhadap umur simpan FEFO.

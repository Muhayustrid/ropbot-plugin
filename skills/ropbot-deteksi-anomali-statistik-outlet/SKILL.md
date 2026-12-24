---
name: ropbot-deteksi-anomali-statistik-outlet
description: "Gunakan untuk mendeteksi outlier statistik pada selisih kas, diskon, refund, reject, dan shrinkage antar-outlet menggunakan Z-Score/IQR."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Deteksi Anomali Statistik Outlet (Z-Score & IQR)

## Langkah Eksekusi
1. Gunakan agregasi MCP `call_method` -> `frappe.client.get_list` (field dict `COUNT`/`SUM`/`AVG` + `group_by`, lihat `ropbot-erpnext-mcp-core`), lalu hitung statistik dari hasilnya (boleh memakai Python lokal bila ada terminal) untuk menghimpun metrik harian 30 hari terakhir per outlet:
   - Rasio diskon (`discount_amount / total`), rasio retur (`Sales Invoice` `is_return=1`), rasio `POS Reject Request`, dan frekuensi `POS Cashier Incident` / `POS Discount Confirmation Code` / `POS Refund Code`.
2. Hitung mean, standar deviasi (`variance ** 0.5`), dan **Z-score** (serta median & IQR untuk data skewed) tiap outlet dan tiap hari.
3. Tandai setiap observasi dengan `|Z-score| >= 2.5` atau di atas `Q3 + 1.5 * IQR` sebagai anomali statistik.
4. Sajikan ranking skor risiko anomali per outlet, penjelasan faktor pemicu utama, dan rekomendasi verifikasi ke tim Auditor (tanpa menuduh fraud secara sepihak).

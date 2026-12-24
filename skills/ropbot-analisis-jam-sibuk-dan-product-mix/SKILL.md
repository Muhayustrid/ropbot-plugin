---
name: ropbot-analisis-jam-sibuk-dan-product-mix
description: "Gunakan untuk menganalisis tren penjualan per jam, perbandingan Shift 1 vs Shift 2, produk terlaris, dan alasan produk tidak terjual."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Analisis Jam Sibuk, 2 Shift & Product Mix POSNext

## Langkah Eksekusi
1. Tarik `Sales Invoice` (`docstatus=1`, `is_pos=1`, `is_return=0`) beserta child table `items` untuk periode & outlet diminta.
2. Bandingkan performa **Shift 1 (`05.00–13.00`)** vs **Shift 2 (`13.00–18.00`)**: omset, jumlah transaksi, Average Transaction Value (ATV), dan jam puncak.
3. Tampilkan Top 10 & Bottom 10 SKU berdasarkan qty dan kontribusi omset, serta cek `Price Group` & `POS Package` yang paling laku.
4. Gabungkan dengan data `POS Reject Request` (alasan tidak terjual / kehabisan atau sisa) untuk memberi rekomendasi jadwal baking (`POS Production Log`) dan penyesuaian stok outlet.

---
name: ropbot-alokasi-stok-outlet-dan-kemasan
description: "Gunakan untuk membagi alokasi stok SFG terbatas ke outlet serta memantau stok kemasan kritis (paper bag vs plastik seal)."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Alokasi SFG & Kesiapan Kemasan Outlet

## Langkah Eksekusi
1. Bandingkan stok bebas SFG & kemasan di Gudang Pusat dengan total permintaan seluruh outlet dan Franchise, serta cek **`Warehouse Fulfillment Profile`** dan **`Warehouse Fulfillment Run`** (`warehouse_app`) untuk rencana alokasi & pemenuhan berjalan.
2. Jika stok terbatas (*shortage*), prioritaskan alokasi berdasarkan: (a) rata-rata penjualan harian outlet, (b) sisa DOI outlet terendah, (c) jadwal `POS Outlet Holiday` / event promo `POS Offer` aktif.
3. Cek khusus stok kemasan utama (**paper bag**) dan kemasan substitusi (**plastik seal**) di tiap outlet untuk mencegah kendala operasional POSNext.
4. Sajikan tabel alokasi per outlet beserta gap yang harus segera diproduksi atau dibeli.

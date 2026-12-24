---
name: ropbot-rencana-mrp-dan-3stage-wo
description: "Gunakan untuk menyusun rencana produksi 3-tahap SFG dan mengecek kecukupan bahan baku sebelum membuat Draft Production Plan/Work Order."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Perencanaan MRP & 3-Stage Work Order

## Langkah Eksekusi
1. Kumpulkan kebutuhan dari `Sales Order` (Outlet Reguler + Franchise) terbuka, `Material Request`, dan `POS Forecast Item Setting`.
2. Cek `Bin` (projected qty) SFG di Gudang Pusat dan jalankan resep **R2 fefo-expiring-batches** (skill `ropbot-mcp-query-recipes`) agar stok hampir expired tidak dihitung sebagai stok aman kirim.
3. Hitung kekurangan bersih (*Net Requirement*) dalam kelipatan konversi SFG Roti Ropi dan petakan ke **3 tahap Work Order** sesuai struktur `BOM` aktif.
4. Cek ketersediaan bahan baku & kemasan; jika ada yang kurang, rekomendasikan (atau siapkan Draft) `Material Request (Purchase)` ke Purchasing.
5. Jika user/trigger meminta pembuatan Draft `Work Order` atau `Production Plan`, wajib panggil resep **R8 draft-guard** (skill `ropbot-mcp-query-recipes`) dulu dan buat dalam status **Draft** saja.

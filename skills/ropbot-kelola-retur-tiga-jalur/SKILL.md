---
name: ropbot-kelola-retur-tiga-jalur
description: "Gunakan untuk melacak dan memverifikasi kelengkapan retur Outlet->Pabrik, Pelanggan->Outlet, dan JURI->Supplier beserta dampaknya ke keuangan."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Kontrol Retur Barang 3 Jalur

## Jalur Wajib Diperiksa
1. **Outlet -> Pabrik (Intercompany):** Pastikan `Purchase Receipt` (`is_return=1`) di Outlet berpasangan dengan `Delivery Note` (`is_return=1`) di Pabrik, dan kondisi barang diklasifikasikan (**Layak Jual / Rusak / Dimusnahkan**) + koreksi tagihan intercompany.
2. **Pelanggan -> Outlet:** Cek `Sales Invoice` (`is_return=1`) beserta penyelesaian pembayaran (`Payment Entry` / refund / saldo) dan apakah barang masuk stok layak jual atau reject.
3. **Perusahaan -> Supplier:** Cek `Purchase Receipt` (`is_return=1`) berpasangan dengan `Purchase Invoice` (`is_return=1` / Credit Note).
4. Laporkan dokumen retur yang baru selesai di satu sisi (stok sudah balik tapi keuangan/pasangan belum) dengan tautan `<SITE_URL><SITE_URL>/desk/...`.

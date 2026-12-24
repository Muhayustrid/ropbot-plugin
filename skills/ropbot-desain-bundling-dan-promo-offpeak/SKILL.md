---
name: ropbot-desain-bundling-dan-promo-offpeak
description: "Gunakan untuk merancang ide POS Package / POS Offer jam sepi atau kampanye musiman guna menaikkan basket size dan menekan reject sore hari."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Desain Bundling & Promo Off-Peak

## Langkah Eksekusi
1. Identifikasi jam sepi di Shift 1/Shift 2 dan produk dengan tingkat `POS Reject Request` tinggi namun disukai pelanggan.
2. Identifikasi pasangan produk paling cocok untuk bundling (`POS Package`: produk bintang + produk margin tinggi/minuman).
3. Hitung simulasi harga paket vs HPP agar margin tetap terjaga.
4. Cek kalender `POS Outlet Holiday` & gunakan `web_search` jika butuh referensi tren kampanye bakery terkini.
5. Jika user setuju, siapkan **Draft `POS Offer` atau `POS Coupon`** (setelah cek `check_existing_draft_guard`) untuk direview dan diaktifkan manual oleh Marketing Manager.

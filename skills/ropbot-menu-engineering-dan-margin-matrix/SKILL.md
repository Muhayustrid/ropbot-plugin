---
name: ropbot-menu-engineering-dan-margin-matrix
description: "Gunakan untuk mengelompokkan produk Roti Ropi ke kuadran Star, Plowhorse, Puzzle, dan Dog berdasarkan volume jual dan margin HPP."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Menu Engineering & Margin Matrix (BCG Produk)

## Langkah Eksekusi
1. Gunakan agregasi MCP `call_method` -> `frappe.client.get_list` (field dict `COUNT`/`SUM`/`AVG` + `group_by`, lihat `ropbot-erpnext-mcp-core`), lalu hitung statistik dari hasilnya (boleh memakai Python lokal bila ada terminal) untuk menarik volume terjual & net amount per `item_code` dari `Sales Invoice Item` (`Sales Invoice` `docstatus=1`, `is_pos=1`, `is_return=0`) serta estimasi valuation rate / HPP (`Bin` / `Stock Ledger Entry` / `Item Price`).
2. Hitung per SKU: Total Qty, Total Net Sales, Estimasi Margin per unit, Total Kontribusi Margin, dan Rasio Reject.
3. Klasifikasikan terhadap median popularitas & median margin:
   - **STAR** (Volume Tinggi, Margin Tinggi): Pertahankan kualitas & ketersediaan stok.
   - **PLOWHORSE** (Volume Tinggi, Margin Rendah): Optimalkan food cost / bundling.
   - **PUZZLE** (Volume Rendah, Margin Tinggi): Dorong lewat promosi `POS Offer` / upselling kasir.
   - **DOG** (Volume Rendah, Margin Rendah): Evaluasi harga, resep, atau rasionalisasi SKU.

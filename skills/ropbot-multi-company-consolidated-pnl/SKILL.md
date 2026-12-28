---
name: ropbot-multi-company-consolidated-pnl
description: "Gunakan untuk menyusun analisis Laba Rugi konsolidasi JURI dan seluruh Outlet Reguler dengan eliminasi transaksi intercompany."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Multi-Company Consolidated P&L Brief

## Langkah Eksekusi
1. Minta `RopBot JURI - Accounting` dan `RopBot Outlet - Accounting` (lewat `RopBot JURI` / `RopBot Outlet`) menarik `Profit and Loss Statement` per Company (JURI + setiap Outlet Reguler) untuk periode diminta.
2. Identifikasi nilai pendapatan internal JURI ke Outlet Reguler dan pembelian internal Outlet dari JURI untuk **eliminasi intercompany**.
3. Evaluasi rasio **Gross Margin** dengan memastikan HPP merujuk `4210.000 – HPP Penjualan` dan beban operasional seperti `5220.003 – Biaya TLP & HP` berada di OPEX.
4. Tampilkan tabel per Company + baris Eliminasi Intercompany + Total Konsolidasi Grup, diikuti sorotan outlet dengan margin terendah dan biaya tertinggi.

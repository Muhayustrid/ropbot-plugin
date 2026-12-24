---
name: ropbot-audit-backdated-and-reject-anomaly
description: "Gunakan untuk mengaudit Stock Reconciliation bertanggal mundur, POS Backdate Entry, lonjakan POS Reject Request, dan retur 3 jalur."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Audit Backdated Entry, Opname & Reject Anomaly (Read-Only)

## Langkah Pemeriksaan
1. Panggil resep **R7 audit-backdated-high-risk** (skill `ropbot-mcp-query-recipes`).
2. Untuk setiap `Stock Reconciliation` bertanggal mundur (`posting_date < creation`), evaluasi nilai `difference_amount`, user pembuat, dan potensi dampak *reposting* valuasi & GL.
3. Periksa `POS Backdate Entry`, `Stock Opname` outlet (termasuk kelengkapan `Stock Opname Evidence`), dan `POS Reject Request` (`POS Reject Purpose`, `POS Reject Liability`).
4. Verifikasi retur 3 jalur (`Purchase Receipt`, `Delivery Note`, `Sales Invoice`, `Purchase Invoice` dengan `is_return=1`) apakah koreksi stok sudah berpasangan dengan koreksi nilai tagihan.
5. Sajikan temuan berurutan dari CRITICAL ke LOW.

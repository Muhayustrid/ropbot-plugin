---
name: ropbot-evaluasi-stock-opname-outlet
description: "Gunakan untuk mengevaluasi hasil Stock Opname POSNext di outlet, kelengkapan foto bukti, dan selisih stok."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Evaluasi Stock Opname Outlet (POSNext)

## Langkah Eksekusi
1. Gunakan `get_doctype_schema('Stock Opname')` lalu `list_documents` pada `Stock Opname` untuk periode & outlet target; cek juga `POS Stock Opname Schedule` untuk kepatuhan jadwal.
2. Periksa selisih fisik vs sistem per item (perhatikan UOM pilihan pengguna) dan verifikasi apakah bukti foto (`Stock Opname Evidence`) telah terlampir sesuai `Stock Opname Item Policy`.
3. Cocokkan item berselisih besar dengan catatan `POS Reject Request` dan `POS Production Log` pada hari yang sama.
4. **PERINGATAN:** Jangan membuat `Stock Reconciliation` bertanggal mundur (*backdated*) tanpa persetujuan Accounting & Auditor.

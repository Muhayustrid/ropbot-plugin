---
name: ropbot-posnext-doctype-navigator
description: "Gunakan saat mencari data kasir, shift, promo, reject, opname, produksi outlet, atau sinkronisasi offline pada aplikasi POSNext."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# POSNext DocType Navigator (`Muhayustrid/POSNext`)

## Peta DocType Nyata POSNext
- **Penjualan Ritel:** `Sales Invoice` (`is_pos = 1`, BUKAN `POS Invoice`), `POS Checkout Attempt`, `POS Queue Counter`, `POS Print Log`.
- **Shift & Kasir (2 Shift / 1 Cash Drawer: 05.00-13.00 & 13.00-18.00):** `POS Opening Shift`, `POS Closing Shift`, `POS Shift Slot`, `POS Modal Awal Mode`, `POS Pending Reconciliation`.
- **Ketahanan Offline & Audit:** `Offline Invoice Sync`, `POS Sync Operation`, `POS Idempotency Record`, `POS Backdate Entry`, `POS Cashier Incident`.
- **Harga, Promo & Target:** `Price Group`, `POS Package`, `POS Offer`, `POS Offer Usage`, `POS Coupon`, `POS Discount Confirmation Code`, `POS Refund Code`, `Referral Code`, `POS Monthly Target`, `Wallet`, `Wallet Transaction`.
- **Pengeluaran & Setoran:** `POS Spend Request`, `POS Spend Template`, `Bank Deposits`.
- **Produksi & Reject Outlet:** `POS Production Log`, `POS Production Recipe`, `POS Reject Request`, `POS Reject Charge`, `POS Reject Liability`, `POS Reject Purpose`.
- **Opname Outlet:** `Stock Opname`, `Stock Opname Template`, `POS Stock Opname Schedule`, `Stock Opname Evidence`.

## Aturan Ground Truth
Selalu panggil `get_doctype_schema(<doctype>)` sebelum membaca atau memfilter field custom POSNext karena field bisa berubah mengikuti rilis fork `Muhayustrid/POSNext`.

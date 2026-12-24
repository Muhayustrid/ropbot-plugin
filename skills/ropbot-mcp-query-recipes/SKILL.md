---
name: ropbot-mcp-query-recipes
description: Resep query MCP siap pakai yang menggantikan custom tool Flow (roti_ropi_*), seperti daftar Company valid, batch FEFO, selisih DN vs PR intercompany, yield SFG, rekap shift POSNext, DOI dan reorder, audit backdated, dan cek draft ganda. Muat saat skill lain menyebut salah satu resep ini.
---

# Resep Query MCP RopBot

Setiap resep memakai tool MCP Frappe (lihat skill `ropbot-erpnext-mcp-core`). Hitungan lanjutan (persentase, rata-rata, z-score) dilakukan sendiri dari hasil query. Jika harness punya terminal, boleh memakai Python lokal untuk menghitung, tetapi datanya tetap dari MCP.

## Konstanta cakupan Company

- `JURI = "PT. JUARA ROTI INDONESIA"`
- `EXCLUDED_TEST = ["TRAINING", "DR OEN TEST", "Coba Buat", "qwerty", "JURI SUPPLIER TRAINING", "JURI GROUP"]`
- `EXCLUDED_OUTLET = [JURI] + EXCLUDED_TEST`

## R1. valid-companies (pengganti `roti_ropi_get_valid_companies`)

- scope `juri`: hanya `[JURI]`.
- scope `outlet`: `list_documents(doctype="Company", fields=["name"], filters=[["name","not in",EXCLUDED_OUTLET]], limit=500)`.
- scope `all_valid`: sama dengan filter `["name","not in",EXCLUDED_TEST]`.

## R2. fefo-expiring-batches (pengganti `roti_ropi_check_fefo_expiring_batches`)

1. `list_documents(doctype="Batch", fields=["name","item","item_name","expiry_date","batch_qty","stock_uom"], filters=[["disabled","=",0],["expiry_date","is","set"],["expiry_date","<=",<hari_ini+days_ahead>],["batch_qty",">",0]], order_by="expiry_date asc", limit=200)`.
2. Untuk filter per gudang/Company, ambil saldo batch dari `Stock Ledger Entry` (`fields=["batch_no","warehouse","company","actual_qty"]`, filter `is_cancelled=0`, `batch_no in [...]`) atau report `Batch-Wise Balance History`.
3. Kategori: `EXPIRED` (<0 hari), `MERAH` (0-3), `KUNING` (4-7), `HIJAU` (8-14).

## R3. intercompany-dn-pr-variance (pengganti `roti_ropi_check_intercompany_delivery_variance`)

1. DN intercompany: `list_documents(doctype="Delivery Note", fields=["name","company","customer","posting_date","total_qty","grand_total","per_billed"], filters=[["docstatus","=",1],["is_return","=",0],["is_internal_customer","=",1],["posting_date","between",[from,to]]], limit=200)`.
2. PR penerima: `list_documents(doctype="Purchase Receipt", fields=["name","company","supplier","posting_date","total_qty","inter_company_reference"], filters=[["docstatus","=",1],["is_return","=",0],["inter_company_reference","in",[<nama DN>]]], limit=200)`.
3. Bandingkan `total_qty` per DN. Tandai: selisih qty, DN tanpa PR (sebutkan umur hari), DN `per_billed < 100`. Untuk SKU penyebab, buka `get_document` DN dan PR lalu cocokkan child `items`.

## R4. sfg-conversion-yield (pengganti `roti_ropi_calculate_sfg_conversion_and_yield`)

- Konversi baku: Dough Roti `32 kg = 1.152 pcs = 96 pack x 12`; Croissant `6 pcs/pack`; Gempi `3 pcs/pack`; Krim/Filling `5 kg = 25 pcs`.
- Yield WO: `list_documents(doctype="Work Order", fields=["name","production_item","item_name","qty","produced_qty","status","bom_no"], filters=[["docstatus","=",1],["company","=",JURI],["planned_start_date","between",[from,to]]], limit=200)`. `yield = produced_qty / qty x 100`. Tandai WO `Completed` dengan yield < 98.5%.

## R5. posnext-shift-recon (pengganti `roti_ropi_summarize_posnext_shift_reconciliation`)

1. Omset per outlet (agregasi, lihat core skill): `frappe.client.get_list` pada `Sales Invoice`, fields `company`, `is_return`, `COUNT *`, `SUM grand_total`, filter `docstatus=1`, `is_pos=1`, `posting_date=<tgl>`, `company not in EXCLUDED_OUTLET`, `group_by="company, is_return"`.
2. Shift: ambil `posting_time` lewat `list_documents` (paginasi) lalu bagi Shift 1 (05:00-12:59) dan Shift 2 (13:00-18:00).
3. `POS Closing Shift`: fields `name, company, pos_profile, docstatus, auto_closed, grand_total, net_total, total_quantity`, filter `posting_date=<tgl>`. Detail pembayaran (Tunai/QRIS/Debit) ada di child `payment_reconciliation` lewat `get_document`, atau jalankan report `Payments and Cash Control Report` bila tersedia.
4. `POS Pending Reconciliation` (fields `name, company, pos_profile, state, reason`), `Offline Invoice Sync` (fields `name, pos_profile, status, sales_invoice, synced_at`), `Bank Deposits` (fields `name, pos_profile, posting_date, pos_closing_shift, deposit_amount`, filter `posting_date=<tgl>`). `Bank Deposits` tidak punya field `company`; filter lewat `pos_profile`.

## R6. reorder-doi-forecast (pengganti `roti_ropi_calculate_reorder_and_demand_forecast`)

1. Stok: `list_documents(doctype="Bin", fields=["item_code","warehouse","actual_qty","projected_qty","reserved_qty","ordered_qty"], filters=[["warehouse","=",<gudang>]], limit=500)`.
2. Pemakaian: agregasi `Stock Ledger Entry` dengan `frappe.client.get_list`, fields `item_code`, `warehouse`, `{"SUM":"actual_qty","as":"qty_out"}`, filter `is_cancelled=0`, `actual_qty<0`, `posting_date between [hari_ini-lookback, hari_ini]`, `group_by="item_code, warehouse"`.
3. `avg_daily = abs(qty_out)/lookback`, `DOI = actual_qty/avg_daily`, `target = avg_daily x (lead_time + safety_days)`, `saran_reorder = target - projected_qty` bila positif.

## R7. audit-backdated-high-risk (pengganti `roti_ropi_audit_backdated_and_high_risk_entries`)

1. `Stock Reconciliation` (`fields=["name","company","posting_date","creation","purpose","difference_amount","owner"]`, filter `docstatus=1`, `creation >= <from>`). Backdated bila `posting_date < tanggal(creation)`.
2. `POS Backdate Entry`, `POS Reject Request`, `POS Cashier Incident` (filter `creation >= <from>` + cakupan Company), dan `Sales Invoice` `is_return=1`.
3. Terapkan cakupan Company agent (R1).

## R8. draft-guard (pengganti `roti_ropi_check_existing_draft_guard`)

Sebelum `create_document`, jalankan `list_documents(doctype=<target>, fields=["name","creation","owner"], filters=[["docstatus","=",0],["creation",">=",<3 hari lalu>],["company","=",<company>]], order_by="creation desc", limit=30)`. Jika ada Draft yang mirip, tunjukkan dan tanya user apakah tetap membuat yang baru. Tambahkan penanda `[ROPBOT DRAFT]` di field `remarks`/catatan bila ada.

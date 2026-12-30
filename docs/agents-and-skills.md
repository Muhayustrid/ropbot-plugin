# Katalog 30 Agent & 45 Skill RopBot

Ekosistem **RopBot** disusun secara simetris antara **Pusat/Pabrik (`JURI`)** dan **187 Outlet Reguler (`Outlet`)**, dikoordinasikan oleh 3 orkestrator dan 1 builder teknis Frappe Flow.

---

## Arsitektur Hirarki Agent

```text
                    ropbot-orkestrator (Read-Only, Grup Valid)
                    /                                        \
         ropbot-juri (Read-Only)                    ropbot-outlet (Read-Only)
         Hanya PT. JUARA ROTI INDONESIA             187 Outlet Valid (tanpa JURI & 6 test)
         └── 13 Divisi Simetris                     └── 13 Divisi Simetris
             • sales            (Draft)                 • sales            (Draft)
             • marketing        (Draft)                 • marketing        (Draft)
             • purchasing       (Draft)                 • purchasing       (Draft)
             • ppic             (Draft)                 • ppic             (Draft)
             • manufacturing    (Draft)                 • manufacturing    (Draft)
             • stock-inventory  (Draft)                 • stock-inventory  (Draft)
             • delivery-logistik(Draft)                 • delivery-logistik(Draft)
             • accounting       (Draft)                 • accounting       (Draft)
             • finance          (Draft)                 • finance          (Draft)
             • auditor          (Read-Only)             • auditor          (Read-Only)
             • human-resource   (Draft)                 • human-resource   (Draft)
             • data-analysis    (Analytics RO)          • data-analysis    (Analytics RO)
             • data-science     (Analytics RO)          • data-science     (Analytics RO)

   ropbot-flow-builder (Khusus konfigurasi Frappe Flow — tidak menyentuh transaksi bisnis)
```

---

## Kapan Memakai Agent yang Mana?

| Kebutuhan Anda | Agent yang Dipilih |
|---|---|
| Ringkasan Direksi, Laba Rugi konsolidasi + eliminasi intercompany, audit lintas pusat & outlet | `ropbot-orkestrator` |
| Pertanyaan umum/lintas divisi khusus pusat & pabrik (`PT. JUARA ROTI INDONESIA`) | `ropbot-juri` |
| Pertanyaan umum/lintas divisi khusus 187 outlet reguler | `ropbot-outlet` |
| Tugas spesifik 1 divisi di pusat/pabrik (misalnya PO bahan baku, 3-Stage WO, FEFO pusat, AR Franchise) | `ropbot-juri-<divisi>` |
| Tugas spesifik 1 divisi di outlet (misalnya rekonsiliasi 2 shift POSNext, opname outlet, reject outlet, payroll outlet) | `ropbot-outlet-<divisi>` |
| Mengelola konfigurasi Frappe Flow di ERPNext (Flow Agent, Tool, Skill, Trigger, KB) | `ropbot-flow-builder` |

---

## Daftar Lengkap 30 Agent

### Orkestrator & Builder (4 Agent)

| Nama Agent | Tier Model (Agy / Claude) | Otoritas | Cakupan |
|---|---|---|---|
| `ropbot-orkestrator` | `pro` / `opus` | Strictly Read-Only | JURI + 187 Outlet (eksklusi 6 Company uji) |
| `ropbot-juri` | `pro` / `opus` | Strictly Read-Only | Hanya `PT. JUARA ROTI INDONESIA` |
| `ropbot-outlet` | `pro` / `opus` | Strictly Read-Only | 187 Outlet valid (eksklusi JURI + 6 Company uji) |
| `ropbot-flow-builder` | `pro` / `opus` | Konfigurasi Flow | DocType Frappe Flow saja (tanpa delete) |

### 13 Divisi Simetris (`ropbot-juri-<divisi>` & `ropbot-outlet-<divisi>`, total 26 Agent)

| Divisi | Tier Model | Otoritas | Fokus JURI (Pusat/Pabrik) | Fokus Outlet (187 Outlet) |
|---|---|---|---|---|
| `sales` | `flash` / `sonnet` | Draft + Submit/Cancel (izin user) | Franchise Beli Putus, B2B/korporat, pasokan internal | POSNext `Sales Invoice`, `POS Monthly Target`, 2 shift, jam sibuk |
| `marketing` | `flash` / `sonnet` | Draft + Submit/Cancel (izin user) | Program Franchise, Price List Franchise, kampanye brand | `POS Offer`, `POS Coupon`, `POS Package`, Referral/Wallet |
| `purchasing` | `flash` / `sonnet` | Draft + Submit/Cancel (izin user) | Material Request, Draft RFQ/PO eksternal, 3-way match, OTIF | PO/PR intercompany dari JURI (qty aktual), beli lokal |
| `ppic` | `flash` / `sonnet` | Draft + Submit/Cancel (izin user) | MRP, konversi baku SFG, 3-Stage Work Order, kesiapan bahan | Kebutuhan SFG & kemasan outlet, jadwal baking, Draft MR |
| `manufacturing` | `flash` / `sonnet` | Draft + Submit/Cancel (izin user) | 3-Stage WO SFG, Handover Box Plan, yield/scrap, QR Batch | Baking akhir SFG, `POS Production Log/Recipe`, reject baking |
| `stock-inventory` | `flash` / `sonnet` | Draft + Submit/Cancel (izin user) | FEFO bahan baku & SFG, Warehouse Fulfillment Run, reorder | Stock Opname POSNext (+ Evidence), reject, kemasan kritis |
| `delivery-logistik` | `flash` / `sonnet` | Draft + Submit/Cancel (izin user) | Pengiriman keluar intercompany & Franchise, cold chain, Driver | Penerimaan dari JURI (<=24 jam), transfer antar-outlet IC, retur |
| `accounting` | `pro` / `opus` | Draft + Submit/Cancel (izin user) | GL pusat, HPP `4210.000`, AR intercompany, eliminasi, closing | GL per outlet, HPP `4210.000`, AP intercompany, closing outlet |
| `finance` | `pro` / `opus` | Draft + Submit/Cancel (izin user) | Cashflow pusat, bayar supplier, piutang Franchise, settlement IC | Rekonsiliasi 2 shift POSNext, `Bank Deposits`, `POS Spend Request` |
| `auditor` | `pro` / `opus` | Strictly Read-Only | Audit 3-way match, WO yield, backdated, DN-PR, HPP, payroll | Audit 2 shift/1 drawer, Offline Sync, diskon/refund, opname, reject |
| `human-resource` | `flash` / `sonnet` | Draft + Submit/Cancel (izin user) | Karyawan PH & pabrik, lembur tengah malam, THR, BPJS, PPh 21 | Karyawan outlet, `Outlet Shift`, `Grooming Check`, kontrak, THR |
| `data-analysis` | `pro` / `opus` | Read-Only Analytics | KPI produksi, procurement, penjualan Franchise, margin SFG | Benchmark 187 outlet, target MTD, Shift 1 vs 2, Menu Engineering |
| `data-science` | `pro` / `opus` | Read-Only Analytics | Forecast pesanan ke batch SFG, safety stock FEFO, anomali | Forecast per outlet/SKU, elastisitas promo, market basket, outlier |

---

## Indeks 45 Skill

### 4 Skill Inti (Tulis Manual)
- `ropbot-erpnext-mcp-core` — Panduan 12 tool MCP Frappe, format filter, agregasi `group_by`, dan query report.
- `ropbot-mcp-query-recipes` — 8 resep query deterministik (R1–R8: valid companies, FEFO, DN-PR variance, SFG yield, shift POSNext, DOI/reorder, audit backdated, draft guard).
- `ropbot-export-dokumen` — Export data MCP ke Excel (`.xlsx`), CSV (UTF-8 BOM), HTML/PDF, dan link PDF resmi ERPNext.
- `ropbot-flow-builder` — Skema terverifikasi dan aturan deploy/audit Frappe Flow via MCP.

### 41 Skill SOP Divisi (Dikonversi dari Frappe Flow)
- **Guard & Protokol (3)**: `ropbot-multi-company-entity-guard`, `ropbot-erpnext-safe-draft-protocol`, `ropbot-posnext-doctype-navigator`
- **Eksekutif & Konsolidasi (3)**: `ropbot-daily-executive-digest`, `ropbot-multi-company-consolidated-pnl`, `ropbot-outlet-health-scorecard`
- **Sales & Marketing (5)**: `ropbot-laporan-target-outlet-posnext`, `ropbot-analisis-jam-sibuk-dan-product-mix`, `ropbot-kelola-order-franchise-beli-putus`, `ropbot-evaluasi-roi-promo-posnext`, `ropbot-desain-bundling-dan-promo-offpeak`
- **Purchasing, PPIC & Manufacturing (6)**: `ropbot-procurement-3way-match-dan-draft-po`, `ropbot-evaluasi-otif-vendor-dan-komoditas`, `ropbot-hitung-konversi-sfg-dough`, `ropbot-rencana-mrp-dan-3stage-wo`, `ropbot-monitoring-3stage-work-order`, `ropbot-analisis-yield-sfg-dan-baking-outlet`
- **Stock, Inventory & Logistik (7)**: `ropbot-cek-fefo-batch-expiry`, `ropbot-alokasi-stok-outlet-dan-kemasan`, `ropbot-evaluasi-stock-opname-outlet`, `ropbot-rekonsiliasi-dn-vs-pr-intercompany`, `ropbot-transfer-antar-outlet-intercompany`, `ropbot-monitoring-pengiriman-franchise-dan-coldchain`, `ropbot-kelola-retur-tiga-jalur`
- **Accounting & Finance (6)**: `ropbot-monthly-closing-checklist`, `ropbot-reconcile-hpp-4210-and-gl`, `ropbot-intercompany-ar-ap-elimination`, `ropbot-cashflow-and-ap-ar-aging`, `ropbot-rekonsiliasi-shift-posnext`, `ropbot-transfer-omset-bank-deposit`
- **Audit (3)**: `ropbot-audit-intercompany-reconciliation`, `ropbot-audit-posnext-cash-and-offline`, `ropbot-audit-backdated-and-reject-anomaly`
- **Human Resource (4)**: `ropbot-validasi-lembur-tengah-malam`, `ropbot-kalkulasi-thr-pusat-dan-outlet`, `ropbot-persiapan-payroll-dan-additional-salary`, `ropbot-audit-grooming-kontrak-dan-perjalanan-dinas`
- **Data Analysis & Data Science (4)**: `ropbot-benchmark-performa-multi-outlet`, `ropbot-menu-engineering-dan-margin-matrix`, `ropbot-forecast-permintaan-dan-batch-sfg`, `ropbot-deteksi-anomali-statistik-outlet`

---

## Contoh Prompt Siap Pakai

- `ropbot-orkestrator`: *"Susun ringkasan harian Direksi untuk kemarin: pisahkan omset ritel outlet, omset Franchise, dan pengiriman intercompany, plus 5 outlet tertinggi & terendah."*
- `ropbot-outlet-finance`: *"Rekonsiliasi Shift 1 dan Shift 2 POSNext kemarin di seluruh outlet, tandai yang ada selisih kas atau belum input Bank Deposits, lalu export ke Excel."*
- `ropbot-juri-stock-inventory`: *"Cek batch bahan baku dan SFG frozen dough di PT. JUARA ROTI INDONESIA yang akan expired dalam 7 hari ke depan."*
- `ropbot-juri-ppic`: *"Hitung kebutuhan batch SFG dan bahan baku untuk memenuhi Sales Order outlet & Franchise 3 hari ke depan, lalu siapkan ringkasan Draft Work Order."*
- `ropbot-outlet-auditor`: *"Audit seluruh Stock Reconciliation bertanggal mundur, POS Backdate Entry, dan lonjakan POS Reject Request 7 hari terakhir."*

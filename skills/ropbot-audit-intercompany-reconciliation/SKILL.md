---
name: ropbot-audit-intercompany-reconciliation
description: "Gunakan untuk mengaudit kesesuaian Delivery Note vs Purchase Receipt, Sales Invoice vs Purchase Invoice, dan transfer antar-outlet."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# Audit Intercompany Reconciliation (Read-Only)

## Langkah Pemeriksaan
1. Panggil resep **R3 intercompany-dn-pr-variance** (skill `ropbot-mcp-query-recipes`).
2. Audit 4 risiko utama:
   - **Selisih Kuantitas:** DN dikirim != PR diterima (contoh kirim 80 pcs, terima 78 pcs -> telusuri selisih 2 pcs).
   - **DN Menggantung:** DN intercompany sudah submit > 24 jam namun belum ada PR di Company penerima.
   - **Unbilled / Unmatched Invoicing:** DN sudah submit namun `Sales Invoice` / `Purchase Invoice` pasangannya belum lengkap.
   - **Pelanggaran Transfer Antar-Outlet:** Cek `Stock Entry` (Material Transfer) yang berpotensi memindahkan stok antar-gudang outlet berbeda Company secara tidak sah.
3. Klasifikasikan temuan (CRITICAL/HIGH/MEDIUM), sertakan link `<SITE_URL><SITE_URL>/desk/...`, PIC penanggung jawab, dan rekomendasi tindak lanjut.

---
name: ropbot-erpnext-mcp-core
description: Wajib dimuat sebelum menyentuh data ERPNext ROPI lewat MCP. Berisi daftar 12 tool Frappe MCP, format argumen yang sudah diuji (filters, fields, paginasi), cara agregasi group_by, cara menjalankan Report, format link record, dan penanganan error login/permission.
---

# ERPNext ROPI lewat MCP (Frappe v16)

Semua data ERPNext WAJIB diambil dan diubah lewat server MCP Frappe yang terhubung (`<SITE_URL>/api/v2/mcp`, default `https://ropi.co.id`, fleksibel mengikuti situs aktif di `~/.config/ropi-mcp/config.json` atau env `ROPI_URL`). Jangan memakai curl, scraping, akses database, atau menebak angka.

## Nama server per harness

| Harness | Nama server MCP | Cara memanggil |
|---|---|---|
| Antigravity (plugin RopBot) | `ropbot_erp` | `call_mcp_tool(ServerName="ropbot_erp", ToolName=..., Arguments=...)` atau `mcp_ropbot_erp_<tool>` |
| Claude Code (plugin RopBot) | `ropbot-erp` | tool `mcp__...ropbot-erp__<tool>` |
| Codex / Cursor / Gemini CLI | `ropbot-erp` | sesuai konfigurasi user |

Jika server di atas tidak ada tetapi ada server lain ke situs yang sama (misalnya `ropi` atau `ropi-mcp-app_ropi`), pakai server itu. Tool-nya identik.

## Identitas, login OAuth, dan hak akses

Server MCP berjalan sebagai user ERPNext yang login (OAuth). Data yang terlihat dan aksi yang boleh mengikuti Role dan User Permission user tersebut. Jika hasil kosong atau `PermissionError`, laporkan apa adanya dan arahkan ke administrator. Jangan pernah mencoba mengakali permission.

### Tool autentikasi bawaan (tersedia di semua harness)

| Tool | Kegunaan | Argumen penting |
|---|---|---|
| `ropi_login` | Login OAuth 2.0 + PKCE langsung dari chat: membuka browser otomatis, menunggu persetujuan, menyimpan sesi ke `~/.config/ropi-mcp/config.json` (berlaku untuk semua harness di komputer ini), dan langsung menyegarkan daftar tool ERPNext tanpa restart | `siteUrl` (opsional), `force` (opsional, untuk ganti akun), `openBrowser` (default `true`), `waitSeconds` (default `120`) |
| `ropi_auth_status` | Cek situs aktif, akun ERPNext yang login, metode auth, dan jumlah tool siap pakai (otomatis menyinkronkan tool bila user login dari terminal/harness lain) | `force` (default `true`) |
| `ropi_logout` | Revoke dan hapus sesi OAuth lokal | — |

## 12 tool yang dipakai

| Tool | Kegunaan | Argumen penting |
|---|---|---|
| `search_doctypes` | Cari nama DocType yang mengandung kata | `query` (string atau list), `limit` |
| `get_doctype_schema` | Field + permission DocType | `doctype` |
| `list_documents` | Ambil daftar record (seperti `frappe.get_list`) | `doctype`, `fields` (list string), `filters`, `order_by`, `limit` (default 20), `start` |
| `count_documents` | Hitung record | `doctype`, `filters` |
| `get_document` | Satu record lengkap dengan child table | `doctype`, `name` |
| `search_methods` / `get_method_schema` / `list_document_methods` | Temukan dan baca argumen method whitelisted | `query` / `method` (+`doctype`) |
| `call_method` | Jalankan method whitelisted (laporan, agregasi, mapping dokumen) | `method`, `args` |
| `call_document_method` | Method milik satu dokumen | `doctype`, `name`, `method`, `args` |
| `create_document` / `update_document` | Tulis record (Draft saja, lihat aturan keamanan) | `doctype`, `data` (+`name`) |

`delete_document` (serta method penghapusan `delete`/`trash`/`discard`) diblokir keras oleh hook RopBot dan tidak boleh dicoba. Aksi `submit` dan `cancel` (serta `amend`/rename/workflow) diperbolehkan hanya setelah menampilkan ringkasan dokumen dan mendapat persetujuan eksplisit user — hook RopBot selalu memicu prompt persetujuan user (`force_ask` / `ask`) sebelum mengeksekusinya.

## Format argumen (sudah diuji di ERPNext v16)

- **filters**: list of list `[["field", "operator", value], ...]`. Operator: `=`, `!=`, `>`, `<`, `>=`, `<=`, `in`, `not in`, `like`, `between`, `is` (`"set"`/`"not set"`). Contoh: `[["docstatus","=",1],["posting_date","between",["2026-12-01","2026-12-23"]]]`.
- **fields**: list string, misalnya `["name","company","grand_total"]`. Child table field dipanggil lewat `get_document`.
- **Paginasi**: `list_documents` mengembalikan `{"documents": [...], "has_next_page": true/false}`. Naikkan `start` sebesar `limit` sampai `has_next_page` false. Untuk total cepat pakai `count_documents`.
- **JANGAN** menulis SQL string di fields seperti `"count(name) as n"`; server menolak (`SQL functions are not allowed as strings`).

## Agregasi (group by, sum, count)

`list_documents` tidak punya `group_by`. Pakai `call_method`:

```json
{
  "method": "frappe.client.get_list",
  "args": {
    "doctype": "Sales Invoice",
    "fields": ["company", {"COUNT": "*", "as": "invoice_count"}, {"SUM": "grand_total", "as": "total"}],
    "filters": [["docstatus","=",1],["posting_date",">=","2026-12-20"]],
    "group_by": "company",
    "order_by": "total desc",
    "limit_page_length": 500
  }
}
```

Fungsi dict yang didukung: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`. Hasil ada di `result`.

## Menjalankan Report ERPNext

```json
{"method": "frappe.desk.query_report.run", "args": {"report_name": "General Ledger", "filters": {"company": "PT. JUARA ROTI INDONESIA", "from_date": "2026-12-01", "to_date": "2026-12-23"}}}
```

Jika gagal karena filter wajib, baca `get_doctype_schema("Report")` atau minta user menyebut filternya. Report custom_hr: `Laporan Attendance`, `Laporan Lembur`, `Perhitungan Lembur`, `Rekap BPJS`, `Rekap PPh 21`, `Rekap Gaji Format Sheet`, `Rekap Gaji Per Departemen`, `Rekap Perjalanan Dinas`.

## Link record

Tautkan setiap record memakai base URL situs ERPNext aktif: `[SINV-JURI-261223002](<SITE_URL>/desk/sales-invoice/SINV-JURI-261223002)` (cek URL situs aktif lewat `open_ropi` bila perlu; default `https://ropi.co.id`). Slug = nama DocType huruf kecil, spasi jadi `-`.

## Error yang sering muncul

| Gejala | Tindakan |
|---|---|
| 401 / Unauthorized / server belum terhubung | Langsung panggil tool `ropi_login` (bisa sertakan `siteUrl` bila bukan `https://ropi.co.id`) agar browser login terbuka otomatis dan tool ERPNext langsung aktif. Jika user tidak bisa membuka browser dari sesi itu, berikan link `authUrl` dari output `ropi_login` atau arahkan menjalankan `node scripts/setup.mjs --login`. |
| `PermissionError` / hasil kosong padahal seharusnya ada | Laporkan bahwa akun user tidak punya akses ke Company/DocType itu. |
| `DocType ... not found` | Cari nama yang benar dengan `search_doctypes`. |
| Field tidak dikenal | Cek `get_doctype_schema` lalu ulangi dengan nama field yang benar. |

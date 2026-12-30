# Keamanan, Hak Akses & Write Guard

Plugin RopBot menerapkan **4 lapis pengamanan** agar agent AI aman digunakan langsung pada ERPNext production.

---

## Lapis 1: Autentikasi Per-User (OAuth PKCE, Tanpa Shared API Key)

- Repository plugin **tidak menyimpan** API key, secret, password, atau token apa pun.
- Setiap pengguna login dengan akun ERPNext pribadinya lewat bridge OAuth (`scripts/ropi-bridge/server.mjs`); token disimpan lokal di `~/.config/ropi-mcp/config.json` dengan izin `0600` (hanya bisa dibaca pemilik akun OS).
- Seluruh query dan aksi MCP berjalan atas nama user tersebut sehingga otomatis dibatasi **Role Permission** dan **User Permission** ERPNext.

---

## Lapis 2: Multi-Company Entity Guard

- **6 Company uji selalu dikecualikan** dari semua laporan dan agregasi:
  `TRAINING`, `DR OEN TEST`, `Coba Buat`, `qwerty`, `JURI SUPPLIER TRAINING`, `JURI GROUP`.
- **`ropbot-juri` + 13 divisi JURI**: hanya boleh membaca/menulis untuk `company = "PT. JUARA ROTI INDONESIA"`.
- **`ropbot-outlet` + 13 divisi Outlet**: hanya boleh mengakses 187 Company Outlet valid (selalu mengecualikan `PT. JUARA ROTI INDONESIA` dan 6 Company uji).
- **`ropbot-orkestrator`**: memisahkan omset eksternal grup (Outlet ritel + Franchise Beli Putus) dari pasokan internal intercompany (JURI → Outlet) agar omset tidak terhitung ganda.

---

## Lapis 3: Konfirmasi Manusia & Anti-Delete

- Agent `Orkestrator`, `JURI` hub, `Outlet` hub, `Auditor`, `Data Analysis`, dan `Data Science` bersifat **Read-Only**.
- Agent operasional/keuangan/HR selalu menyiapkan dokumen baru sebagai **Draft (`docstatus = 0`)** lebih dulu setelah menjalankan resep **R8 draft-guard** (cek Draft serupa 3 hari terakhir agar tidak ganda), memeriksa field wajib dengan `get_doctype_schema`, dan menampilkan ringkasan isi dokumen.
- Aksi **`submit`** dan **`cancel`** (serta `amend`/workflow bila diminta) diperbolehkan **hanya setelah persetujuan eksplisit user** — agent wajib menampilkan ringkasan dokumen + dampaknya dulu, dan hook RopBot memaksa prompt persetujuan user sebelum eksekusi.
- Aksi **`delete` / hapus permanen dilarang keras** dan tetap hanya boleh dilakukan manual oleh user di Desk ERPNext.

---

## Lapis 4: PreToolUse Hook 3-Tingkat (`scripts/erp_write_guard.mjs`)

Di **Antigravity** (`hooks.json`) dan **Claude Code** (`claude/hooks.json`), setiap pemanggilan tool MCP dicegat otomatis oleh `scripts/erp_write_guard.mjs` sebelum dieksekusi.

### 1. Diblokir Keras (`deny`) — Khusus Penghapusan Permanen

| Pola Panggilan MCP | Keputusan Hook |
|---|---|
| `delete_document` | **Deny** |
| `call_document_method` / `call_method` dengan method mengandung `delete`, `trash`, `discard`, `delete_items` | **Deny** |
| `call_method` → `*.savedocs` dengan `action` = `Delete` / `Discard` / `Trash` | **Deny** |
| Payload JSON rusak yang tampak seperti aksi `delete` | **Deny** (fail-closed) |

### 2. Wajib Persetujuan Eksplisit User (`force_ask` di Antigravity / `ask` di Claude Code)

> Di Antigravity, keputusan **`force_ask`** selalu menampilkan dialog persetujuan user dan **mengabaikan cache "Always Allow"**, sehingga `submit` / `cancel` tidak pernah lolos tanpa persetujuan.

| Pola Panggilan MCP | Keputusan Hook |
|---|---|
| `call_document_method` dengan method mengandung `submit`, `cancel`, `amend`, `rename`, `apply_workflow`, `bulk_update` | **force_ask / ask** |
| `call_method` dengan method mengandung token di atas (mis. `frappe.client.submit`, `frappe.client.cancel`, `frappe.model.workflow.apply_workflow`) | **force_ask / ask** |
| `call_method` → `*.savedocs` dengan `action` = `Submit` / `Cancel` / `Update` | **force_ask / ask** |
| `call_method` → `*.save` dengan `doc.docstatus` = `1` atau `2` | **force_ask / ask** |
| `call_method` → `*.set_value` dengan `fieldname = "docstatus"` | **force_ask / ask** |
| `create_document` / `update_document` yang mengatur `docstatus` ke `1` atau `2` | **force_ask / ask** |
| Payload JSON rusak yang tampak seperti write non-delete ERPNext | **force_ask / ask** |

### 3. Diizinkan (`allow`)

- Semua tool baca (`search_doctypes`, `get_doctype_schema`, `list_documents`, `count_documents`, `get_document`, `search_methods`, `get_method_schema`, `list_document_methods`).
- Tool auth (`ropi_login`, `ropi_auth_status`, `ropi_logout`, `open_ropi`).
- `call_method` baca seperti `frappe.client.get_list` (agregasi `group_by`) dan `frappe.desk.query_report.run`.
- `create_document` / `update_document` untuk dokumen Draft (`docstatus = 0` atau tidak diatur).
- Tool non-ERPNext (server MCP lain) dilewatkan tanpa gangguan.

> **Catatan Codex, Cursor, dan Gemini CLI**: harness tersebut tidak menjalankan `PreToolUse` hook Antigravity/Claude Code. Perlindungan berasal dari `portable/AGENTS.md` + persetujuan tool manual bawaan harness — jangan aktifkan auto-approve untuk tool tulis MCP.

---

## Menguji Guard & Validasi Plugin

Dari repo induk (`Robot AI ERPNext`), jalankan:

```bash
python3 scripts/validate_ropbot_plugin.py    # unit test guard 3-tingkat + secret scan + struktur
agy plugin validate --strict ./ropbot-plugin # validasi manifest Antigravity
(cd ropbot-plugin && claude plugin validate .)
```

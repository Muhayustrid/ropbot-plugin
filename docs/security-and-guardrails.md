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

## Lapis 3: Draft-Only & Konfirmasi Manusia

- Agent `Orkestrator`, `JURI` hub, `Outlet` hub, `Auditor`, `Data Analysis`, dan `Data Science` bersifat **Read-Only**.
- Agent operasional/keuangan/HR hanya diizinkan membuat atau mengubah dokumen **Draft (`docstatus = 0`)**.
- Sebelum memanggil `create_document`, agent wajib menjalankan resep **R8 draft-guard** (cek Draft serupa 3 hari terakhir agar tidak ganda), memeriksa field wajib dengan `get_doctype_schema`, menampilkan ringkasan isi dokumen, dan meminta konfirmasi user.
- Review, submit, cancel, dan approval tetap dilakukan manual oleh manusia di Desk ERPNext.

---

## Lapis 4: PreToolUse Hook Pemblokir (`scripts/erp_write_guard.mjs`)

Di **Antigravity** (`hooks.json`) dan **Claude Code** (`claude/hooks.json`), setiap pemanggilan tool MCP dicegat otomatis oleh `scripts/erp_write_guard.mjs` sebelum dieksekusi.

### Aksi yang Otomatis Diblokir (Hard Deny)

| Pola Panggilan MCP | Status |
|---|---|
| `delete_document` | Diblokir |
| `call_document_method` dengan method mengandung `submit`, `cancel`, `delete`, `discard`, `amend`, `rename`, `trash`, `apply_workflow`, `bulk_update`, `delete_items` | Diblokir |
| `call_method` dengan method mengandung token blokir di atas (mis. `frappe.client.cancel`, `frappe.model.workflow.apply_workflow`) | Diblokir |
| `call_method` → `*.savedocs` dengan `action` = `Submit` / `Cancel` / `Update` | Diblokir |
| `call_method` → `*.save` dengan `doc.docstatus` = `1` atau `2` | Diblokir |
| `call_method` → `*.set_value` dengan `fieldname = "docstatus"` | Diblokir |
| `create_document` / `update_document` yang mengatur `docstatus` ke `1` atau `2` | Diblokir |
| Payload JSON rusak yang tampak seperti write ERPNext | **Fail-closed** (diblokir) |

### Aksi yang Diizinkan (Tetap Lewat Persetujuan Harness)

- Semua tool baca (`search_doctypes`, `get_doctype_schema`, `list_documents`, `count_documents`, `get_document`, `search_methods`, `get_method_schema`, `list_document_methods`).
- `call_method` baca seperti `frappe.client.get_list` (agregasi `group_by`) dan `frappe.desk.query_report.run`.
- `create_document` / `update_document` tanpa mengubah `docstatus` ke 1/2 (Draft saja).
- Tool non-ERPNext (server MCP lain) dilewatkan tanpa gangguan.

> **Catatan Codex, Cursor, dan Gemini CLI**: harness tersebut tidak menjalankan `PreToolUse` hook Antigravity/Claude Code. Perlindungan berasal dari `portable/AGENTS.md` + persetujuan tool manual bawaan harness — jangan aktifkan auto-approve untuk tool tulis MCP.

---

## Menguji Guard & Validasi Plugin

Dari repo induk (`Robot AI ERPNext`), jalankan:

```bash
python3 scripts/validate_ropbot_plugin.py    # 19 unit test guard + secret scan + struktur
agy plugin validate --strict ./ropbot-plugin # validasi manifest Antigravity
(cd ropbot-plugin && claude plugin validate .)
```

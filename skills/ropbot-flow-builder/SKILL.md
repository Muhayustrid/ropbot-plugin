---
name: ropbot-flow-builder
description: Gunakan saat membuat, memperbarui, atau mengaudit Frappe Flow di ERPNext ROPI (Flow Agent, Flow Tool, Flow Skill, Flow Knowledge Base/Source, Flow Trigger) lewat MCP. Berisi skema DocType yang sudah diverifikasi dan semua aturan validasi server yang ditemukan saat deploy RopBot.
---

# Membangun dan Mengelola Frappe Flow lewat MCP

Semua perubahan dilakukan dengan `create_document` / `update_document` pada DocType Flow. Penghapusan diblokir hook RopBot; untuk menonaktifkan pakai `enabled = 0`.

## Sumber kebenaran

Jika workspace berisi repo "Robot AI ERPNext", definisi resmi ada di `imports/json/` (`flow_tools_custom.json`, `flow_skills.json`, `flow_agents.json`, `flow_knowledge_bases.json`, `flow_knowledge_sources.json`, `flow_triggers.json`) dan generatornya di `scripts/`. Utamakan file itu daripada menulis ulang dari ingatan.

## Skema yang terverifikasi (Frappe Flow v16)

| DocType | Autoname | Field wajib dan penting |
|---|---|---|
| `Flow Tool` | `field:slug` | `title`, `slug`, `type` (`Script`/`Imported`/`Server`), `description`, `enabled`, `requires_confirmation`, `background`, `is_system_generated`, `summary`, `import_path`, `code` |
| `Flow Skill` | `field:title` | `title` (= slug skill), `description`, `instructions`, `enabled`, `is_global`, `user_invocable`, `is_system_generated`, `app` |
| `Flow Agent` | `field:title` | `title`, `model` (Link `Flow Model`), `instructions`, `max_iterations`, `enabled`, `public`, child table: `tools` (`tool`), `sub_agents` (`agent`), `skills` (`skill`), `knowledge_bases` (`knowledge_base`), `roles` (`role`) |
| `Flow Knowledge Base` | `field:title` | `title`, `description`, `enabled` |
| `Flow Knowledge Source` | `hash` | `title`, `knowledge_base`, `source_type` (`Text`/`File`/`URL`/`DocType`), `content`, `reference_doctype`, `filters` (JSON), `auto_sync` |
| `Flow Trigger` | `field:title` | `title`, `agent`, `event` (`Scheduled`/`DocType Event`), `cron_expression`, `target_doctype`, `doc_event`, `condition`, `run_as`, `prompt_template`, `enabled` |

Selalu jalankan `get_doctype_schema` dulu; skema bisa berubah saat Frappe di-update.

## Aturan validasi server (dari error nyata saat deploy)

1. **Slug Flow Tool** wajib snake_case tanpa `/` (contoh `roti_ropi_check_fefo_expiring_batches`).
2. **Judul Flow Trigger** tidak boleh mengandung `/`.
3. **Record buatan user**: `is_system_generated = 0` dan `app` dikosongkan. Format `app/nama` hanya untuk record system milik app.
4. **Knowledge Base** hanya bisa dibuat setelah `Flow Knowledge Settings.embedding_model` diisi Flow Model embedding. Cek dulu dengan `get_document("Flow Knowledge Settings", "Flow Knowledge Settings")`.
5. **Urutan Flow Agent**: buat 26 agent divisi dulu (13 JURI + 13 Outlet), lalu hub `RopBot JURI` dan `RopBot Outlet`, lalu `RopBot Orkestrator` paling akhir agar semua link `sub_agents` valid.
6. **Flow Trigger baru** selalu `enabled = 0`; user menguji dengan **Run Now** sebelum menyalakan.
7. **Idempoten**: `list_documents` dulu. Jika record sudah ada, `update_document`; jangan membuat duplikat.

## Aturan sandbox Script Flow Tool

- Satu fungsi top-level `def main(param: type = default, ...) -> dict:` yang me-*return* hasil. Tanpa `*args/**kwargs`, jangan memanggil `main()`.
- Tanpa `import`; `frappe`, `frappe.utils`, `json` sudah tersedia. Pakai `json.loads`, BUKAN `frappe.parse_json`.
- Untuk membuat record di dalam Script Tool pakai `frappe.call("frappe.client.insert", doc={...})`; fungsi `create()` tidak tersedia di Script Tool.
- Dilarang: nama/atribut berawalan `_`, `frappe.db.sql`, `frappe.get_all`, `frappe.qb`, `.format()`, `round`, `isinstance`, `getattr`, `type`.
- Dilarang tuple unpacking (`for k, v in ...`, `a, b = ...`) karena memicu `name '_unpack_sequence_' is not defined`. Pakai `for k in d: v = d[k]`.
- Untuk `frappe/execute` di agent Flow analitik: selalu `read_only = True`.

## Prosedur deploy

1. Tampilkan rencana (record apa yang dibuat/diubah) dan minta konfirmasi user.
2. Deploy berurutan: Flow Tool, Knowledge Base, Knowledge Source, Flow Skill, Flow Agent (hub terakhir), Flow Trigger.
3. Verifikasi dengan `list_documents` per DocType dan `get_document` pada satu agent hub (jumlah tools, sub_agents, skills, roles).
4. Laporkan ringkasan created/updated/skipped/failed beserta link `<SITE_URL>/desk/flow-agent/<nama>` (`<SITE_URL>` = situs ERPNext aktif, default `https://ropi.co.id`).

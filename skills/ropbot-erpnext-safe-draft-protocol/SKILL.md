---
name: ropbot-erpnext-safe-draft-protocol
description: "Gunakan wajib sebelum membuat atau memperbarui dokumen Draft di ERPNext agar tidak terjadi duplikasi dan tetap mematuhi batas Draft-Only."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# ERPNext Safe Draft Protocol

## Langkah Wajib Sebelum `create` atau `update`
1. Pastikan dokumen target berstatus Draft (`docstatus = 0`). Jangan pernah mencoba submit, cancel, amend, atau delete.
2. Panggil resep **R8 draft-guard** (skill `ropbot-mcp-query-recipes`) untuk memastikan belum ada Draft serupa yang menggantung.
3. Panggil `get_doctype_schema(<doctype>)` untuk memverifikasi seluruh field wajib (`reqd`) dan nama field yang valid.
4. Tampilkan ringkasan field penting yang akan dibuat/diubah (Company, Tanggal, Item/Akun, Qty/Nominal) lalu jalankan `create` atau `update`.
5. Setelah berhasil, berikan tautan `[DOC-NAME](https://ropi.co.id/desk/<doctype-slug>/DOC-NAME)` dan ingatkan user bahwa dokumen berstatus **Draft** dan perlu direview/di-submit manual.

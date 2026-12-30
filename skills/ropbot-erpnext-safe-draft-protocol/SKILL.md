---
name: ropbot-erpnext-safe-draft-protocol
description: "Gunakan wajib sebelum membuat, memperbarui, men-submit, atau men-cancel dokumen ERPNext agar tidak terjadi duplikasi, tidak menghapus data, dan selalu mendapat persetujuan user."
---
> Prasyarat: muat `ropbot-erpnext-mcp-core`. Semua data diambil lewat MCP Frappe; resep query ada di `ropbot-mcp-query-recipes`.

# ERPNext Safe Write Protocol (Draft, Submit & Cancel)

## Aturan Dasar
- **Dilarang `delete` / hapus permanen:** `delete_document` dan method penghapusan diblokir keras oleh hook RopBot.
- **Draft terlebih dahulu:** buat/perbarui dokumen baru sebagai Draft (`docstatus = 0`) dulu sebelum men-submit.
- **Submit & Cancel wajib persetujuan user:** hanya boleh dijalankan setelah menampilkan ringkasan lengkap dokumen + dampak transaksi dan menerima konfirmasi eksplisit user (hook RopBot juga akan selalu memicu prompt persetujuan user).

## Langkah Wajib Sebelum `create` atau `update` (Draft)
1. Panggil resep **R8 draft-guard** (skill `ropbot-mcp-query-recipes`) untuk memastikan belum ada Draft serupa yang menggantung.
2. Panggil `get_doctype_schema(<doctype>)` untuk memverifikasi seluruh field wajib (`reqd`) dan nama field yang valid.
3. Tampilkan ringkasan field penting yang akan dibuat/diubah (Company, Tanggal, Item/Akun, Qty/Nominal) dan minta konfirmasi user sebelum memanggil `create_document` / `update_document`.
4. Setelah berhasil, berikan tautan `[DOC-NAME](<SITE_URL>/desk/<doctype-slug>/DOC-NAME)`.

## Langkah Wajib Sebelum `submit` atau `cancel`
1. Baca dokumen target terlebih dahulu dengan `get_document` untuk memastikan status (`docstatus`), Company, tanggal, item/akun, dan total nominal sudah benar.
2. Tampilkan ringkasan dokumen dan dampak akuntansi/stok dari aksi `submit` atau `cancel`, lalu minta persetujuan eksplisit user.
3. Setelah user menyetujui, jalankan `call_document_method` (`submit` / `cancel`) — user juga akan diminta menyetujui prompt konfirmasi dari hook RopBot (`force_ask` / `ask`).
4. Setelah selesai, berikan tautan `[DOC-NAME](<SITE_URL>/desk/<doctype-slug>/DOC-NAME)` beserta status terbarunya.

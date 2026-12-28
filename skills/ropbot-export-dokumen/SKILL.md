---
name: ropbot-export-dokumen
description: Gunakan saat user minta laporan atau data ERPNext dalam bentuk file yang bisa dibuka atau didownload (Excel .xlsx, CSV, PDF). Data diambil lewat MCP, lalu file ditulis ke folder kerja user.
---

# Export Laporan ERPNext ke File (Excel, CSV, PDF)

Berbeda dengan Flow di dalam ERPNext, agent di harness lokal bisa menulis file langsung ke komputer user. File dibuat di folder kerja, tidak diunggah ke ERPNext.

## Langkah

1. **Ambil data nyata lewat MCP** (`list_documents`, agregasi `frappe.client.get_list`, atau `frappe.desk.query_report.run`). Ikuti paginasi sampai lengkap. Jangan pernah mengisi angka karangan.
2. **Tentukan lokasi**: folder `ropbot-exports/` di workspace aktif (buat bila belum ada). Nama file: `<topik>_<periode>.<ext>`, huruf kecil, tanpa spasi.
3. **Buat file sesuai format**:
   - **CSV**: tulis UTF-8 dengan BOM (`\ufeff`) dan pemisah koma agar rapi di Excel. Angka ditulis polos (`1500000`, bukan `Rp 1.500.000`).
   - **Excel (.xlsx)**: jika ada terminal, jalankan Python dengan `openpyxl` (cek dengan `python3 -c "import openpyxl"`). Buat header tebal, freeze baris header, format angka `#,##0`, lebar kolom otomatis, satu sheet per bagian laporan. Jika `openpyxl` tidak ada dan tidak boleh install, buat CSV dan beri tahu user.
   - **PDF dokumen ERPNext** (Sales Invoice, Purchase Order, Delivery Note, Salary Slip, dll.): berikan link resmi `<SITE_URL>/api/method/frappe.utils.print_format.download_pdf?doctype=<DocType>&name=<nama>&format=Standard&no_letterhead=0` (ganti `<SITE_URL>` dengan base URL situs ERPNext aktif dari server MCP/bridge, default `https://ropi.co.id`; spasi di URL ditulis `%20`). Link ini memakai sesi login browser user.
   - **PDF laporan custom**: buat HTML rapi (judul, periode, cakupan Company, tabel) lalu konversi ke PDF bila ada alat (misalnya browser headless atau `weasyprint`). Jika tidak ada alat, simpan `.html` siap cetak dan minta user membuka lalu **Print > Save as PDF**.
4. **Laporkan ke user**: ringkasan 3-5 angka kunci, jumlah baris, periode, cakupan Company, dan path file yang bisa diklik.

## Aturan

- Hormati cakupan Company agent (lihat `ropbot-multi-company-entity-guard`).
- Data gaji, PPh 21, BPJS, dan data pribadi karyawan hanya diekspor bila user memang punya akses dan memintanya secara eksplisit. Ingatkan bahwa file bersifat rahasia.
- Jangan menimpa file yang sudah ada tanpa izin; tambahkan akhiran waktu bila nama bentrok.

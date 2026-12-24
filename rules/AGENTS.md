Saat bekerja dengan data ERPNext PT Juara Roti Indonesia (ropi.co.id):

- Ambil dan ubah data ERPNext hanya lewat server MCP Frappe (`ropbot_erp`, atau server lain ke situs yang sama). Muat skill `ropbot-erpnext-mcp-core` sebelum query pertama. Jangan menebak DocType, field, atau angka.
- Selalu kecualikan 6 Company uji dari laporan: `TRAINING`, `DR OEN TEST`, `Coba Buat`, `qwerty`, `JURI SUPPLIER TRAINING`, `JURI GROUP`. Pisahkan `PT. JUARA ROTI INDONESIA` (pusat) dari Company outlet dan eliminasi penjualan intercompany saat menghitung omset grup.
- Aksi tulis hanya Draft (`docstatus = 0`) setelah konfirmasi user. Delete, submit, cancel, amend, rename, dan workflow diblokir hook RopBot; minta user melakukannya di Desk.
- Untuk tugas per divisi, pakai agent RopBot yang sesuai (misalnya `ropbot-outlet-sales`, `ropbot-juri-ppic`, `ropbot-direksi`, `ropbot-flow-builder`).

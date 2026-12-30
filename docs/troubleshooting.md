# Troubleshooting RopBot ERPNext

---

## 1. Error `401 Unauthorized` atau `No credentials configured`

**Penyebab:** belum login, sesi OAuth habis dan gagal refresh, atau token mengarah ke situs lain.

**Solusi tercepat (tanpa chat di Antigravity App):**
Buka **Plugins → ROPI ERPNext** di sidebar kiri (atau tombol **`+`** di side panel) → tab **Connection** → masukkan/periksa **Site URL** → klik **Sign in with ERPNext**.

**Solusi dari chat (semua harness):**
Cukup ketik **"login ERPNext"** agar agent memanggil tool `ropi_login` (bisa tambahkan `force: true` untuk registrasi ulang OAuth client jika `client_id` lama sudah dihapus di server).

**Solusi via terminal (berlaku untuk semua harness sekaligus):**
```bash
node scripts/setup.mjs --login https://domain-erpnext-anda.com
# atau cek status:
node scripts/setup.mjs --status
```

---

## 2. Ingin Pindah ke Situs Staging / Domain ERPNext Lain

Cek apakah shell atau config Anda memasang `ROPI_URL`:
- `ROPI_URL` di environment **mengalahkan** URL di `~/.config/ropi-mcp/config.json`.
- Untuk pindah permanen dari chat: panggil `ropi_login(siteUrl="https://staging.ropi.co.id", force=true)` — daftar tool ERPNext langsung diperbarui otomatis tanpa restart.
- Atau lewat terminal:
  ```bash
  node scripts/setup.mjs --login https://staging.ropi.co.id --force-login
  ```
- Jika harness lama tidak otomatis memuat ulang daftar tool, panggil `ropi_auth_status` atau lakukan reconnect MCP (`/mcp` di Claude Code, atau **MCP Servers → Refresh** di Antigravity).

---

## 3. Error `invalid_scope` atau `Mismatching redirect URI`

**Penyebab:** harness memakai koneksi HTTP OAuth langsung ke `/api/v2/mcp` alih-alih bridge lokal `scripts/ropi-bridge/server.mjs`.

**Solusi:** pastikan `mcp_config.json` (Antigravity), `claude/mcp.json` (Claude Code), dan `gemini-extension.json` (Gemini CLI) menjalankan `node .../scripts/ropi-bridge/server.mjs`. Bridge ini sudah mengirim `scope: "mcp"` dan memakai 1 loopback callback (`http://127.0.0.1:43821/callback`).

---

## 4. `PermissionError` atau Data Outlet / Company Kosong

**Penyebab:** akun ERPNext yang login tidak memiliki Role atau User Permission untuk Company / DocType yang diminta.

**Solusi:** ini perilaku keamanan yang diharapkan. Cek siapa yang sedang login lewat tool `open_ropi` (tab **Connection**). Jika salah akun, jalankan `logout` lalu `login` dengan akun yang tepat, atau minta System Manager ERPNext menambahkan User Permission.

---

## 5. `node: command not found` atau Hook Guard Gagal

**Penyebab:** Node.js 20+ belum terpasang atau tidak ada di `PATH` yang dibaca aplikasi desktop.

**Solusi:**
1. Pastikan `node -v` mengembalikan versi **20.x atau lebih baru**.
2. Uji guard secara manual:
   ```bash
   echo '{"toolCall":{"name":"call_mcp_tool","args":{"ServerName":"ropbot_erp","ToolName":"delete_document","Arguments":{"doctype":"Item","name":"TEST"}}}}' | node scripts/erp_write_guard.mjs
   ```
   Output yang benar harus mengandung `"decision":"deny"`.

---

## 6. Agent / Skill Baru Belum Muncul di Antigravity

- Pastikan plugin terpasang di `~/.gemini/config/plugins/ropbot/` dan dalam keadaan aktif di **Plugins > Installed > RopBot ERPNext**.
- Jika baru saja memperbarui file di disk, mulai chat baru (atau restart Antigravity UI jika halaman detail plugin belum menampilkan daftar terbaru).
- Untuk menyegarkan server MCP saja tanpa restart penuh: buka **Additional Options (...) > MCP Servers** lalu klik refresh pada `ropbot_erp`.

---

## 7. `Dynamic Client Registration is disabled on this Frappe site`

Jika situs ERPNext tujuan menonaktifkan DCR di **OAuth Settings**, gunakan autentikasi Frappe API Key/Secret via environment variable (`ROPI_URL` + `ROPI_API_KEY` + `ROPI_API_SECRET`, atau `ROPI_TOKEN=key:secret`). Detailnya ada di [docs/configuration-and-urls.md](./configuration-and-urls.md).

# Konfigurasi URL Situs ERPNext (Fleksibel) & Autentikasi

Plugin **RopBot ERPNext** tidak mengunci pengguna pada satu domain. Setiap user bisa menghubungkan plugin ke situs ERPNext v16 / Frappe MCP mana pun (production `https://ropi.co.id`, Frappe Cloud `https://ropierpnext.frappe.cloud`, staging, atau domain internal lain) tanpa mengedit file plugin.

---

## Urutan Prioritas Penentuan URL Situs

Bridge MCP lokal (`scripts/ropi-bridge/server.mjs`, dipakai bersama oleh Antigravity, Claude Code, dan Gemini CLI) menentukan URL situs ERPNext aktif dengan urutan:

1. **Environment variable `ROPI_URL` atau `ROPI_SITE_URL`** — prioritas tertinggi; cocok untuk override sementara (misalnya sesi staging atau proyek khusus).
2. **Field `"url"` di `~/.config/ropi-mcp/config.json`** — tersimpan otomatis setiap kali user login via CLI atau UI `open_ropi` (file izin `0600`, juga dipakai bersama plugin `ropi-mcp-app`).
3. **Fallback default `https://ropi.co.id`** — dipakai bila belum ada env var maupun `config.json`.

> Anda cukup memasukkan base URL (misalnya `https://staging.ropi.co.id`). Bridge otomatis menormalisasi endpoint menjadi `<SITE_URL>/api/v2/mcp`.

---

## Metode 1: Browser OAuth 2.0 + PKCE (Disarankan — Tanpa API Key)

Setiap anggota tim login menggunakan akun ERPNext masing-masing. Hak akses data (Company, DocType, read/write) otomatis mengikuti Role dan User Permission akun tersebut di ERPNext.

### Via Terminal (CLI)

Jalankan dari folder repo `ropbot-plugin` (atau dari folder instalasi `~/.gemini/config/plugins/ropbot`):

```bash
# Login ke situs default (https://ropi.co.id)
node scripts/ropi-bridge/server.mjs login

# Login ke situs ERPNext lain (staging / Frappe Cloud / domain khusus)
node scripts/ropi-bridge/server.mjs login https://ropierpnext.frappe.cloud
node scripts/ropi-bridge/server.mjs login https://erp.domain-anda.com

# Logout dan hapus sesi OAuth lokal
node scripts/ropi-bridge/server.mjs logout
```

Yang dilakukan bridge secara otomatis:
1. Menemukan metadata OAuth dari `<SITE_URL>/.well-known/oauth-protected-resource` dan `/.well-known/oauth-authorization-server`.
2. Mendaftarkan public OAuth client via RFC 7591 (Dynamic Client Registration) dengan `scope: "mcp"` dan callback loopback tunggal (`http://127.0.0.1:43821/callback`) — menghindari error `invalid_scope` dan `Mismatching redirect URI` di Frappe.
3. Membuka browser agar user login & menyetujui akses.
4. Menyimpan `url`, token OAuth, dan refresh token (auto-refresh otomatis) ke `~/.config/ropi-mcp/config.json`.

### Via UI Antigravity (`open_ropi`)

Di dalam chat Antigravity:
1. Minta agent memanggil tool `open_ropi` (tab `connection`).
2. Masukkan **Site URL** tujuan (misalnya `https://staging.ropi.co.id`).
3. Klik **Sign in with ERPNext** dan selesaikan login di browser.

---

## Metode 2: Environment Variable (Multi-Environment / CI / API Key)

Cocok jika Anda sering berpindah antar situs (production vs staging) atau menggunakan Frappe API Key/Secret (misalnya untuk situs yang mematikan Dynamic Client Registration):

| Environment Variable | Fungsi | Contoh |
|---|---|---|
| `ROPI_URL` / `ROPI_SITE_URL` | Override base URL situs ERPNext | `https://staging.ropi.co.id` |
| `ROPI_CONFIG_PATH` | Pakai file profil/kredensial terpisah | `~/.config/ropi-mcp/staging.json` |
| `ROPI_API_KEY` + `ROPI_API_SECRET` | Auth API Key (otomatis jadi `token key:secret`) | — |
| `ROPI_TOKEN` | Menerima `key:secret` atau `token key:secret` | — |
| `ROPI_AUTH_HEADER` | Header `Authorization` penuh | — |
| `ROPI_NO_ENTRYPOINTS` | Set `1` untuk menyembunyikan tab sidebar ganda (default di plugin RopBot) | `1` |

### Contoh: Menyimpan Dua Profil (Production & Staging)

```bash
# Login profil production (default)
node scripts/ropi-bridge/server.mjs login https://ropi.co.id

# Login profil staging ke file terpisah
ROPI_CONFIG_PATH=~/.config/ropi-mcp/staging.json \
  node scripts/ropi-bridge/server.mjs login https://staging.ropi.co.id
```

Saat ingin menjalankan Claude Code atau harness lain terhadap staging, cukup jalankan dengan `ROPI_CONFIG_PATH=~/.config/ropi-mcp/staging.json`.

---

## Perilaku Link Record & PDF

Seluruh prompt agent dan skill memakai `<SITE_URL>` dinamis (tidak meng-hardcode `ropi.co.id` pada link dokumen):
- Link dokumen Desk: `<SITE_URL>/desk/<doctype-slug>/<NAMA>`
- Link download PDF resmi: `<SITE_URL>/api/method/frappe.utils.print_format.download_pdf?doctype=<DocType>&name=<NAMA>&format=Standard&no_letterhead=0`

Agent mengikuti URL situs yang aktif pada sesi MCP saat ini (default `https://ropi.co.id`).

---

## Prasyarat di Sisi Server ERPNext / Frappe

Agar OAuth PKCE/DCR berjalan tanpa konfigurasi manual:
1. Situs menjalankan Frappe v16 dengan endpoint MCP aktif di `/api/v2/mcp`.
2. **OAuth Settings** di Frappe mengizinkan Dynamic Client Registration (default pada Frappe MCP). Jika dimatikan oleh admin, user tetap bisa memakai Metode 2 (`ROPI_API_KEY` + `ROPI_API_SECRET` atau `ROPI_TOKEN`).

# RopBot ERPNext

30 agent AI untuk ERPNext PT Juara Roti Indonesia (Roti Ropi), versi lokal dari ekosistem Frappe Flow "RopBot". Semua agent bekerja **hanya lewat server MCP Frappe** (`/api/v2/mcp`) dengan URL situs yang fleksibel (default `https://ropi.co.id`, bisa diarahkan ke staging/Frappe Cloud/domain ERPNext lain tanpa edit plugin).

| Kelompok | Agent | Cakupan Company |
|---|---|---|
| RopBot Orkestrator (1) | `ropbot-orkestrator` (hub utama atas JURI & Outlet) | Pusat + 187 outlet valid, tanpa 6 Company uji |
| RopBot JURI (14) | `ropbot-juri` (hub) + 13 divisi simetris (`-sales`, `-marketing`, `-purchasing`, `-ppic`, `-manufacturing`, `-stock-inventory`, `-delivery-logistik`, `-accounting`, `-finance`, `-auditor`, `-human-resource`, `-data-analysis`, `-data-science`) | Hanya `PT. JUARA ROTI INDONESIA` |
| RopBot Outlet (14) | `ropbot-outlet` (hub) + 13 divisi simetris (`-sales`, `-marketing`, `-purchasing`, `-ppic`, `-manufacturing`, `-stock-inventory`, `-delivery-logistik`, `-accounting`, `-finance`, `-auditor`, `-human-resource`, `-data-analysis`, `-data-science`) | Semua Company kecuali pusat dan 6 Company uji |
| Builder (1) | `ropbot-flow-builder` | Konfigurasi Frappe Flow di ERPNext |

6 Company uji yang selalu dikecualikan: `TRAINING`, `DR OEN TEST`, `Coba Buat`, `qwerty`, `JURI SUPPLIER TRAINING`, `JURI GROUP`.

## Isi paket

| Path | Untuk | Isi |
|---|---|---|
| `.antigravity-plugin/plugin.json`, `mcp_config.json`, `hooks.json`, `agents/`, `rules/` | Antigravity (App, CLI, IDE) | Manifest, server MCP `erp` (jadi `ropbot_erp`), hook pemblokir, 30 agent, rule singkat |
| `.claude-plugin/plugin.json`, `claude/mcp.json`, `claude/hooks.json`, `claude/agents/` | Claude Code | Manifest, server MCP `ropbot-erp`, hook pemblokir, 30 subagent |
| `skills/` (45 skill) | Semua harness yang mendukung Agent Skills | 4 skill inti MCP + 41 SOP divisi |
| `portable/AGENTS.md` | Codex, Cursor, Gemini CLI, dan lainnya | Aturan MCP, konteks perusahaan, daftar peran |
| `gemini-extension.json` | Gemini CLI | Extension manifest + MCP |
| `scripts/erp_write_guard.mjs` | Antigravity + Claude Code | Hook PreToolUse (butuh Node.js) |
| `scripts/setup.mjs` | Semua harness (macOS/Windows/Linux) | Installer 1 perintah + shared OAuth login untuk komputer/harness baru |

## Login ke ERPNext & Mengganti URL Situs (Fleksibel, Tanpa API Key)

Server MCP Frappe v16 mendukung OAuth MCP (PKCE + Dynamic Client Registration). Plugin tidak menyimpan kredensial. Tiap orang login dengan akun ERPNext masing-masing, dan data yang terlihat mengikuti Role serta User Permission akun itu.

**URL situs tidak dikunci ke `ropi.co.id`**. Bridge lokal (`scripts/ropi-bridge/server.mjs`, dipakai bersama oleh Antigravity, Claude Code, dan Gemini CLI) menentukan URL situs dengan urutan prioritas:
1. Environment variable `ROPI_URL` atau `ROPI_SITE_URL` (opsional, untuk override per sesi/staging).
2. Field `"url"` yang tersimpan saat login di `~/.config/ropi-mcp/config.json` (dibagikan bersama plugin `ropi-mcp-app`).
3. Default `https://ropi.co.id` jika belum ada konfigurasi.

### Cara Login atau Pindah Situs ERPNext (Tanpa Harus Minta AI)

1. **Langsung dari UI Plugin Antigravity (1 klik, tanpa chat):** buka **Plugins → ROPI ERPNext** di sidebar kiri (atau tombol **`+`** di side panel → **ROPI ERPNext**). Jika belum login, otomatis terbuka tab **Connection** — ubah **Site URL** bila perlu (default `https://ropi.co.id`), lalu klik **Sign in with ERPNext** dan tekan **Allow** di browser. Anda juga bisa **Switch account**, **Sign out**, atau menjelajahi DocType langsung dari panel ini.
2. **Langsung dari chat di harness mana pun:** cukup ketik *"login ERPNext"* (agent memanggil tool `ropi_login`). Browser terbuka otomatis, klik **Allow**, dan seluruh tool ERPNext langsung aktif tanpa restart MCP.
3. **Satu perintah untuk komputer baru atau harness baru:**
   ```bash
   # Auto-detect Antigravity / Claude Code / Codex / Cursor / Gemini CLI + login OAuth 1x
   node scripts/setup.mjs

   # Atau hanya login / pindah situs / cek status / logout
   node scripts/setup.mjs --login https://staging.ropi.co.id
   node scripts/setup.mjs --status
   node scripts/setup.mjs --logout
   ```
   Login **1x** otomatis tersimpan di `~/.config/ropi-mcp/config.json` (`0600`) dan langsung dipakai bersama oleh **semua harness** di komputer tersebut (bridge Antigravity otomatis memantau perubahan file konfigurasi dan menyegarkan daftar tool ERPNext).
4. **CLI bridge langsung (opsional):**
   ```bash
   node scripts/ropi-bridge/server.mjs login [https://domain-erpnext-anda.com]
   node scripts/ropi-bridge/server.mjs status
   node scripts/ropi-bridge/server.mjs logout
   ```

> **Kenapa memakai bridge lokal (`scripts/ropi-bridge/server.mjs`)?** Remote HTTP OAuth bawaan beberapa harness gagal di Frappe (`invalid_scope` saat DCR tidak mengirim `scope: "mcp"`, dan `Mismatching redirect URI` jika `OAuth Client` manual memiliki 2 baris `Redirect URIs` dipisah newline). Bridge ini menjalankan **OAuth 2.0 + PKCE + DCR** otomatis dengan `scope: "mcp"` dan 1 loopback redirect (`http://127.0.0.1:43821/callback`), menyimpan token + auto-refresh + URL situs lokal di `~/.config/ropi-mcp/config.json` (`0600`), tanpa perlu `OAuth Client` manual di ERPNext.

## Instalasi

### Cara Cepat (1 Perintah untuk Semua Harness)

Clone repo ini lalu jalankan:

```bash
git clone https://github.com/Muhayustrid/ropbot-plugin.git
cd ropbot-plugin
node scripts/setup.mjs
```

Skrip `scripts/setup.mjs` otomatis mendeteksi harness yang terpasang (`Antigravity`, `Claude Code`, `Codex`, `Cursor`, `Gemini CLI`), menuliskan konfigurasi MCP bridge, menyinkronkan skill, lalu menjalankan **1x browser OAuth login** yang berlaku untuk seluruh harness. Tambahkan `--harness codex,cursor` untuk memilih harness tertentu, atau `--dry-run` untuk melihat pratinjau dulu.

### Antigravity (App, CLI, IDE)

```bash
# dari GitHub
agy plugin install https://github.com/Muhayustrid/ropbot-plugin
# atau dari folder lokal
agy plugin install /path/to/ropbot-plugin
agy plugin validate /path/to/ropbot-plugin
```

Setelah terpasang, cukup buka chat dan ketik **"login ERPNext"** (agent memanggil tool `ropi_login`) atau jalankan `node ~/.gemini/config/plugins/ropbot/scripts/setup.mjs --login`. Pilih agent di daftar agent App, atau dari terminal: `agy --agent ropbot-outlet`.

### Claude Code

```bash
claude plugin marketplace add Muhayustrid/ropbot-plugin   # jika repo dijadikan marketplace
claude plugin install ropbot
# atau langsung dari folder lokal saat development
claude --plugin-dir /path/to/ropbot-plugin
```

Claude Code memakai bridge stdio yang sama (`~/.config/ropi-mcp/config.json`), jadi cukup login sekali (lewat `node scripts/ropi-bridge/server.mjs login [https://domain-erpnext-anda]` atau env `ROPI_URL`). Subagent dipanggil dengan nama, misalnya "pakai ropbot-outlet-finance untuk rekonsiliasi shift kemarin".

### Codex CLI

Tambahkan di `~/.codex/config.toml` (ganti `<SITE_URL>` dengan domain ERPNext Anda, misalnya `https://ropi.co.id` — atau pakai command bridge stdio `node /path/to/ropbot-plugin/scripts/ropi-bridge/server.mjs`):

```toml
[mcp_servers.ropbot-erp]
command = "node"
args = ["/path/to/ropbot-plugin/scripts/ropi-bridge/server.mjs"]
env = { ROPI_NO_ENTRYPOINTS = "1" }
# Atau HTTP langsung:
# url = "https://<SITE_URL>/api/v2/mcp"
```

Salin `portable/AGENTS.md` ke root project (atau ke `~/.codex/AGENTS.md`) dan folder `skills/` ke `~/.agents/skills/` agar skill terbaca.

### Cursor

Tambahkan di `.cursor/mcp.json` (project) atau `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "ropbot-erp": {
      "command": "node",
      "args": ["/path/to/ropbot-plugin/scripts/ropi-bridge/server.mjs"],
      "env": { "ROPI_NO_ENTRYPOINTS": "1" }
    }
  }
}
```

Salin `portable/AGENTS.md` ke root project; Cursor membacanya sebagai rule.

### Gemini CLI

```bash
gemini extensions install https://github.com/Muhayustrid/ropbot-plugin
```

Otomatis memakai bridge lokal dan konfigurasi `~/.config/ropi-mcp/config.json` (atau env `ROPI_URL`).

> Hook pemblokir otomatis aktif di Antigravity dan Claude Code. Di Codex, Cursor, dan Gemini CLI, aturan keamanan berasal dari `portable/AGENTS.md` dan prompt persetujuan bawaan harness, jadi biarkan persetujuan tool MCP tetap manual.

## Dokumentasi Lengkap

| Dokumen | Isi |
|---|---|
| [docs/configuration-and-urls.md](./docs/configuration-and-urls.md) | Cara mengganti URL situs ERPNext (fleksibel), login OAuth PKCE/DCR, multi-profil & env var |
| [docs/agents-and-skills.md](./docs/agents-and-skills.md) | Katalog 30 agent, panduan memilih agent, contoh prompt, dan indeks 45 skill |
| [docs/security-and-guardrails.md](./docs/security-and-guardrails.md) | 4 lapis keamanan, Multi-Company guard, Draft-Only, dan rincian hook pemblokir |
| [docs/troubleshooting.md](./docs/troubleshooting.md) | Solusi cepat error 401, ganti situs, `invalid_scope`, permission, dan Node.js |

## Keamanan

- Default read-only. Agent operasional dapat membuat/mengubah **Draft** serta menjalankan **`submit` / `cancel`** hanya setelah menampilkan ringkasan dan mendapat **persetujuan eksplisit user**.
- `scripts/erp_write_guard.mjs` menerapkan guard 3 tingkat: **blokir keras (`deny`)** hanya untuk aksi hapus permanen (`delete_document`, `delete`/`trash`/`discard`), **wajib prompt persetujuan user (`force_ask` di Antigravity / `ask` di Claude Code)** untuk setiap `submit`, `cancel`, `amend`, `rename`, `apply_workflow`, `bulk_update`, atau perubahan `docstatus` ke 1/2, serta **izinkan** untuk baca dan Draft (`docstatus = 0`).
- Hak akses tetap ditentukan ERPNext. Plugin tidak bisa melihat atau mengubah data yang tidak diizinkan akun user.

## Mengubah atau membangun ulang

Sumber definisi ada di repo "Robot AI ERPNext" (`scripts/data_agents.py`, `scripts/data_skills.py`). Setelah mengubahnya:

```bash
python3 scripts/build_ropbot_plugin.py      # generate ulang agents/, claude/agents/, skills/, portable/AGENTS.md
python3 scripts/validate_ropbot_plugin.py   # validasi struktur + uji hook
```

Untuk pindah situs ERPNext tanpa rebuild: jalankan `node scripts/ropi-bridge/server.mjs login https://domain-baru.com` atau set env `ROPI_URL=https://domain-baru.com`.

# RopBot ERPNext

26 agent AI untuk ERPNext PT Juara Roti Indonesia (Roti Ropi), versi lokal dari ekosistem Frappe Flow "RopBot". Semua agent bekerja **hanya lewat server MCP Frappe** di `https://ropi.co.id/api/v2/mcp`.

| Kelompok | Agent | Cakupan Company |
|---|---|---|
| RopBot JURI (5) | `ropbot-juri` (hub), `-purchasing`, `-ppic`, `-manufacturing`, `-stock-inventory` | Hanya `PT. JUARA ROTI INDONESIA` |
| RopBot Outlet (12) | `ropbot-outlet` (hub), `-sales`, `-marketing`, `-stock-inventory`, `-ppic`, `-purchasing`, `-accounting`, `-auditor`, `-finance`, `-data-analysis`, `-data-science`, `-human-resource` | Semua Company kecuali pusat dan 6 Company uji |
| RopBot Grup (8) | `ropbot-direksi` (hub utama), `-auditor`, `-accounting`, `-finance`, `-delivery-logistik`, `-human-resource`, `-data-analysis`, `-data-science` | Pusat + outlet, tanpa 6 Company uji |
| Builder (1) | `ropbot-flow-builder` | Konfigurasi Frappe Flow di ERPNext |

6 Company uji yang selalu dikecualikan: `TRAINING`, `DR OEN TEST`, `Coba Buat`, `qwerty`, `JURI SUPPLIER TRAINING`, `JURI GROUP`.

## Isi paket

| Path | Untuk | Isi |
|---|---|---|
| `.antigravity-plugin/plugin.json`, `mcp_config.json`, `hooks.json`, `agents/`, `rules/` | Antigravity (App, CLI, IDE) | Manifest, server MCP `erp` (jadi `ropbot_erp`), hook pemblokir, 26 agent, rule singkat |
| `.claude-plugin/plugin.json`, `claude/mcp.json`, `claude/hooks.json`, `claude/agents/` | Claude Code | Manifest, server MCP `ropbot-erp`, hook pemblokir, 26 subagent |
| `skills/` (45 skill) | Semua harness yang mendukung Agent Skills | 4 skill inti MCP + 41 SOP divisi |
| `portable/AGENTS.md` | Codex, Cursor, Gemini CLI, dan lainnya | Aturan MCP, konteks perusahaan, daftar peran |
| `gemini-extension.json` | Gemini CLI | Extension manifest + MCP |
| `scripts/erp_write_guard.mjs` | Antigravity + Claude Code | Hook PreToolUse (butuh Node.js) |

## Login ke ERPNext (OAuth, tanpa API key)

Server MCP ropi.co.id mendukung OAuth MCP (PKCE). Plugin tidak menyimpan kredensial. Tiap orang login dengan akun ERPNext masing-masing, dan data yang terlihat mengikuti Role serta User Permission akun itu. Jadi kalau akun outlet hanya punya akses ke Company outletnya, agent juga hanya melihat outlet itu.

> **Kenapa ada `oauth.clientId` di `mcp_config.json`?** Frappe menolak login dengan `invalid_scope` bila client didaftarkan otomatis (DCR) tanpa scope: client mendapat scope `all`, lalu Antigravity meminta scope `mcp`. Karena itu plugin memakai OAuth Client publik yang sudah terdaftar di ropi.co.id dengan scope `mcp` (`9hb6mgpsft`, app "RopBot ERPNext (Antigravity)", redirect `https://antigravity.google/oauth-callback` dan `https://antigravity.google.com/oauth/callback`). Client ID publik ini bukan rahasia. Jika situs ERPNext diganti, daftarkan client baru dengan scope `mcp` lalu ganti ID-nya.
>
> Harness lain mengalami hal yang sama bila client DCR-nya tidak meminta scope `mcp`. Codex sudah terbukti mendaftar dengan scope `mcp`. Jika Claude Code menampilkan `invalid_scope`, daftarkan OAuth Client dengan scope `mcp` dan redirect localhost-nya, lalu isi `oauth.clientId` di `claude/mcp.json`.

## Instalasi

### Antigravity (App, CLI, IDE)

```bash
# dari GitHub (setelah repo ini di-push)
agy plugin install https://github.com/<org>/ropbot-plugin
# atau dari folder lokal
agy plugin install /path/to/ropbot-plugin
agy plugin validate /path/to/ropbot-plugin
```

Lalu buka **Plugins > Installed > RopBot ERPNext**, klik **Authenticate** pada server `erp`, dan login dengan akun ERPNext. Pilih agent di daftar agent App, atau dari terminal: `agy --agent ropbot-outlet`.

### Claude Code

```bash
claude plugin marketplace add <org>/ropbot-plugin   # jika repo dijadikan marketplace
claude plugin install ropbot
# atau langsung dari folder lokal saat development
claude --plugin-dir /path/to/ropbot-plugin
```

Jalankan `/mcp`, pilih `ropbot-erp`, lalu **Authenticate**. Subagent dipanggil dengan nama, misalnya "pakai ropbot-outlet-finance untuk rekonsiliasi shift kemarin".

### Codex CLI

Tambahkan di `~/.codex/config.toml`:

```toml
[mcp_servers.ropbot-erp]
url = "https://ropi.co.id/api/v2/mcp"
```

Jalankan `codex mcp login ropbot-erp`. Salin `portable/AGENTS.md` ke root project (atau ke `~/.codex/AGENTS.md`) dan folder `skills/` ke `~/.agents/skills/` agar skill terbaca.

### Cursor

Tambahkan di `.cursor/mcp.json` (project) atau `~/.cursor/mcp.json`:

```json
{ "mcpServers": { "ropbot-erp": { "url": "https://ropi.co.id/api/v2/mcp" } } }
```

Login lewat **Settings > MCP**. Salin `portable/AGENTS.md` ke root project; Cursor membacanya sebagai rule.

### Gemini CLI

```bash
gemini extensions install https://github.com/<org>/ropbot-plugin
```

Lalu `/mcp auth ropbot-erp`.

> Hook pemblokir otomatis aktif di Antigravity dan Claude Code. Di Codex, Cursor, dan Gemini CLI, aturan keamanan berasal dari `portable/AGENTS.md` dan prompt persetujuan bawaan harness, jadi biarkan persetujuan tool MCP tetap manual.

## Keamanan

- Default read-only. Agent operasional hanya boleh membuat/mengubah **Draft** setelah konfirmasi user.
- `scripts/erp_write_guard.mjs` memblokir `delete_document`, submit/cancel/amend/rename/workflow lewat `call_document_method` atau `call_method`, dan create/update yang mengubah `docstatus` ke 1 atau 2.
- Hak akses tetap ditentukan ERPNext. Plugin tidak bisa melihat data yang tidak boleh dilihat akun user.

## Mengubah atau membangun ulang

Sumber definisi ada di repo "Robot AI ERPNext" (`scripts/data_agents.py`, `scripts/data_skills.py`). Setelah mengubahnya:

```bash
python3 scripts/build_ropbot_plugin.py      # generate ulang agents/, claude/agents/, skills/, portable/AGENTS.md
python3 scripts/validate_ropbot_plugin.py   # validasi struktur + uji hook
```

Ganti situs ERPNext dengan mengubah URL di `mcp_config.json`, `claude/mcp.json`, dan `gemini-extension.json`.

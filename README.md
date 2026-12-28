# RopBot ERPNext

30 agent AI untuk ERPNext PT Juara Roti Indonesia (Roti Ropi), versi lokal dari ekosistem Frappe Flow "RopBot". Semua agent bekerja **hanya lewat server MCP Frappe** di `https://ropi.co.id/api/v2/mcp`.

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

## Login ke ERPNext (OAuth, tanpa API key)

Server MCP ropi.co.id mendukung OAuth MCP (PKCE). Plugin tidak menyimpan kredensial. Tiap orang login dengan akun ERPNext masing-masing, dan data yang terlihat mengikuti Role serta User Permission akun itu. Jadi kalau akun outlet hanya punya akses ke Company outletnya, agent juga hanya melihat outlet itu.

> **Kenapa Antigravity memakai bridge lokal (`scripts/ropi-bridge/server.mjs`)?** Remote HTTP OAuth bawaan Antigravity gagal di Frappe (`invalid_scope` saat DCR tidak mengirim `scope: "mcp"`, dan `Mismatching redirect URI` jika `OAuth Client` manual memiliki 2 baris `Redirect URIs` dipisah newline karena `confirm_redirect_uri` Frappe memisah dengan spasi). Bridge ini menjalankan **OAuth 2.0 + PKCE + DCR** otomatis dengan `scope: "mcp"` dan **1** loopback redirect (`http://127.0.0.1:43821/callback`), menyimpan token + auto-refresh lokal di `~/.config/ropi-mcp/config.json` (dibagikan bersama plugin `ropi-mcp-app`), tanpa perlu `OAuth Client` manual di ERPNext.
>
> Untuk login/ganti akun lewat terminal: `node scripts/ropi-bridge/server.mjs login` (logout: `logout`). Harness lain (`claude/mcp.json`, Codex, Cursor) tetap dapat memakai HTTP OAuth bawaan masing-masing.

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

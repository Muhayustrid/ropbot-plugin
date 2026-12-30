#!/usr/bin/env node
/**
 * One-command cross-harness setup & shared OAuth login for RopBot ERPNext.
 * Works on macOS, Windows, and Linux with Node.js 20+ (zero external dependencies).
 *
 * Usage:
 *   node scripts/setup.mjs                          # Auto-detect harnesses + 1x browser OAuth login
 *   node scripts/setup.mjs --url https://staging.ropi.co.id
 *   node scripts/setup.mjs --harness codex,cursor   # Configure specific harness(es)
 *   node scripts/setup.mjs --login [https://...]    # Browser OAuth login only
 *   node scripts/setup.mjs --status                 # Show auth & harness status
 *   node scripts/setup.mjs --logout                 # Sign out from all harnesses
 *   node scripts/setup.mjs --dry-run                # Preview without writing files
 */

import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = resolve(__dirname, "..");
const SOURCE_BRIDGE = join(PLUGIN_ROOT, "scripts", "ropi-bridge", "server.mjs");
const HOME = homedir();
const AGY_PLUGIN_DIR = join(HOME, ".gemini", "config", "plugins", "ropbot");
const VALID_HARNESSES = ["antigravity", "claude", "codex", "cursor", "gemini"];

function printHelp() {
  console.log(`RopBot ERPNext — Setup & Shared OAuth Login (macOS / Windows / Linux)

Usage:
  node scripts/setup.mjs [options]

Options:
  --url <site>        ERPNext base URL (default: saved URL or https://ropi.co.id)
  --harness <list>    auto (default), all, or comma-separated:
                      antigravity, claude, codex, cursor, gemini
  --login             Run browser OAuth login only (do not modify harness configs)
  --logout            Sign out and clear shared ~/.config/ropi-mcp/config.json
  --status            Check ERPNext connection and installed harness status
  --skip-login        Configure harnesses only, skip browser OAuth login
  --force-login       Force fresh browser login / switch ERPNext account
  --no-browser        Print OAuth URL instead of opening system browser
  --dry-run           Show planned changes without modifying any files
  -h, --help          Show this help message

Examples:
  node scripts/setup.mjs
  node scripts/setup.mjs --url https://staging.ropi.co.id --force-login
  node scripts/setup.mjs --harness antigravity,codex,cursor
  node scripts/setup.mjs --status
`);
}

function parseArgs(argv) {
  const opts = {
    url: "",
    harness: "auto",
    loginOnly: false,
    logout: false,
    status: false,
    skipLogin: false,
    forceLogin: false,
    noBrowser: false,
    dryRun: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") opts.help = true;
    else if (a === "--login" || a === "login") opts.loginOnly = true;
    else if (a === "--logout" || a === "logout") opts.logout = true;
    else if (a === "--status" || a === "status") opts.status = true;
    else if (a === "--skip-login") opts.skipLogin = true;
    else if (a === "--force-login" || a === "--force") opts.forceLogin = true;
    else if (a === "--no-browser") opts.noBrowser = true;
    else if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--url" && argv[i + 1]) opts.url = argv[++i];
    else if (a.startsWith("--url=")) opts.url = a.slice(6);
    else if (a === "--harness" && argv[i + 1]) opts.harness = argv[++i];
    else if (a.startsWith("--harness=")) opts.harness = a.slice(10);
    else if (!a.startsWith("-") && !opts.url && /^https?:\/\//i.test(a)) opts.url = a;
    else {
      console.error(`Unknown option: ${a}`);
      process.exit(1);
    }
  }
  return opts;
}

function hasCommand(cmd) {
  const checker = process.platform === "win32" ? "where" : "which";
  const res = spawnSync(checker, [cmd], { stdio: "ignore" });
  return res.status === 0;
}

function readJsonFile(path) {
  if (!existsSync(path)) return {};
  const raw = readFileSync(path, "utf8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function writeFileAtomic(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  const tmp = `${path}.tmp.${process.pid}.${Date.now()}`;
  try {
    writeFileSync(tmp, content, "utf8");
    renameSync(tmp, path);
  } catch {
    try {
      unlinkSync(tmp);
    } catch {
    }
    writeFileSync(path, content, "utf8");
  }
}

function getAuthStatus(bridgePath) {
  const res = spawnSync(process.execPath, [bridgePath, "status", "--json"], {
    encoding: "utf8",
    timeout: 25_000,
  });
  const out = (res.stdout || "").trim();
  if (out) {
    try {
      return JSON.parse(out);
    } catch {
    }
  }
  return {
    ok: false,
    state: "error",
    error: (res.stderr || res.stdout || "Could not check auth status").trim(),
  };
}

function runBridgeAuth(bridgePath, subcommand, extraArgs = []) {
  const res = spawnSync(process.execPath, [bridgePath, subcommand, ...extraArgs], {
    stdio: "inherit",
  });
  return res.status === 0;
}

function detectHarnesses() {
  return {
    antigravity: existsSync(join(HOME, ".gemini", "config")) || hasCommand("agy"),
    claude: existsSync(join(HOME, ".claude")) || existsSync(join(HOME, ".claude.json")) || hasCommand("claude"),
    codex: existsSync(join(HOME, ".codex")) || hasCommand("codex"),
    cursor: existsSync(join(HOME, ".cursor")) || hasCommand("cursor"),
    gemini: existsSync(join(HOME, ".gemini", "settings.json")) || hasCommand("gemini"),
  };
}

function resolveTargetHarnesses(spec, detected) {
  if (spec === "all") return [...VALID_HARNESSES];
  if (spec === "auto") {
    const found = VALID_HARNESSES.filter((h) => detected[h]);
    return found.length > 0 ? found : ["antigravity"];
  }
  const list = spec
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  for (const item of list) {
    if (!VALID_HARNESSES.includes(item)) {
      console.error(`Invalid harness "${item}". Valid values: ${VALID_HARNESSES.join(", ")}, auto, all`);
      process.exit(1);
    }
  }
  return [...new Set(list)];
}

function syncDirNoGit(src, dst) {
  if (resolve(src) === resolve(dst)) return;
  mkdirSync(dirname(dst), { recursive: true });
  rmSync(dst, { recursive: true, force: true });
  cpSync(src, dst, {
    recursive: true,
    filter: (source) => !source.split(sep).includes(".git"),
  });
}

function configureAntigravity(dryRun) {
  const samePath = resolve(PLUGIN_ROOT) === resolve(AGY_PLUGIN_DIR);
  if (samePath) {
    console.log(`[antigravity] Already running from ${AGY_PLUGIN_DIR} (no copy needed).`);
    return join(AGY_PLUGIN_DIR, "scripts", "ropi-bridge", "server.mjs");
  }
  if (dryRun) {
    console.log(`[antigravity] (dry-run) Would sync plugin -> ${AGY_PLUGIN_DIR}`);
  } else {
    syncDirNoGit(PLUGIN_ROOT, AGY_PLUGIN_DIR);
    console.log(`[antigravity] Synced plugin -> ${AGY_PLUGIN_DIR}`);
  }
  return join(AGY_PLUGIN_DIR, "scripts", "ropi-bridge", "server.mjs");
}

function upsertJsonMcpServer(filePath, serverName, entry, dryRun, label) {
  let data = {};
  try {
    data = readJsonFile(filePath);
  } catch (err) {
    console.error(`[${label}] Skipped: invalid JSON in ${filePath} (${err.message})`);
    return false;
  }
  if (!data.mcpServers || typeof data.mcpServers !== "object" || Array.isArray(data.mcpServers)) {
    data.mcpServers = {};
  }
  data.mcpServers[serverName] = entry;
  if (dryRun) {
    console.log(`[${label}] (dry-run) Would set mcpServers.${serverName} in ${filePath}`);
  } else {
    writeFileAtomic(filePath, JSON.stringify(data, null, 2) + "\n");
    console.log(`[${label}] Configured mcpServers.${serverName} in ${filePath}`);
  }
  return true;
}

function upsertCodexToml(filePath, bridgePath, dryRun) {
  const existing = existsSync(filePath) ? readFileSync(filePath, "utf8") : "";
  const lines = existing ? existing.split(/\r?\n/) : [];
  const blockHeaderRe = /^\[mcp_servers\.(?:"ropbot-erp"|'ropbot-erp'|ropbot-erp)(?:\.env)?\]\s*$/;
  const anyHeaderRe = /^\[/;

  const kept = [];
  let skipping = false;
  for (const line of lines) {
    if (anyHeaderRe.test(line.trim())) {
      skipping = blockHeaderRe.test(line.trim());
    }
    if (!skipping) kept.push(line);
  }
  while (kept.length > 0 && kept[kept.length - 1].trim() === "") kept.pop();

  const block = [
    "[mcp_servers.ropbot-erp]",
    'command = "node"',
    `args = [${JSON.stringify(bridgePath)}]`,
    "",
    "[mcp_servers.ropbot-erp.env]",
    'ROPI_NO_ENTRYPOINTS = "1"',
  ];

  const next = (kept.length > 0 ? kept.join("\n") + "\n\n" : "") + block.join("\n") + "\n";
  if (dryRun) {
    console.log(`[codex] (dry-run) Would configure [mcp_servers.ropbot-erp] in ${filePath}`);
  } else {
    writeFileAtomic(filePath, next);
    console.log(`[codex] Configured [mcp_servers.ropbot-erp] in ${filePath}`);
  }

  // Sync ropbot-* skills into ~/.agents/skills/ without touching unrelated skills.
  const srcSkills = join(PLUGIN_ROOT, "skills");
  const dstSkills = join(HOME, ".agents", "skills");
  if (existsSync(srcSkills)) {
    const skillDirs = readdirSync(srcSkills).filter((d) => d.startsWith("ropbot-"));
    if (dryRun) {
      console.log(`[codex] (dry-run) Would sync ${skillDirs.length} ropbot-* skills -> ${dstSkills}`);
    } else {
      mkdirSync(dstSkills, { recursive: true });
      for (const name of skillDirs) {
        const target = join(dstSkills, name);
        rmSync(target, { recursive: true, force: true });
        cpSync(join(srcSkills, name), target, { recursive: true });
      }
      console.log(`[codex] Synced ${skillDirs.length} ropbot-* skills -> ${dstSkills}`);
    }
  }
}

function configureClaude(bridgePath, dryRun) {
  const claudeJson = join(HOME, ".claude.json");
  const entry = {
    type: "stdio",
    command: "node",
    args: [bridgePath],
    env: { ROPI_NO_ENTRYPOINTS: "1" },
  };
  upsertJsonMcpServer(claudeJson, "ropbot-erp", entry, dryRun, "claude");
}

function configureCursor(bridgePath, dryRun) {
  const cursorMcp = join(HOME, ".cursor", "mcp.json");
  const entry = {
    command: "node",
    args: [bridgePath],
    env: { ROPI_NO_ENTRYPOINTS: "1" },
  };
  upsertJsonMcpServer(cursorMcp, "ropbot-erp", entry, dryRun, "cursor");
}

function configureGemini(bridgePath, dryRun) {
  const geminiSettings = join(HOME, ".gemini", "settings.json");
  const entry = {
    command: "node",
    args: [bridgePath],
    env: { ROPI_NO_ENTRYPOINTS: "1" },
  };
  upsertJsonMcpServer(geminiSettings, "ropbot-erp", entry, dryRun, "gemini");
}

function showStatus(bridgePath) {
  const detected = detectHarnesses();
  const status = getAuthStatus(bridgePath);
  console.log("=== RopBot ERPNext Auth Status ===");
  if (status.ok) {
    console.log(`Status  : CONNECTED`);
    console.log(`Site    : ${status.siteUrl}`);
    console.log(`User    : ${status.serverInfo?.connectedUser || "(authenticated)"}`);
    console.log(`Method  : ${status.authSource} (${status.maskedAuth || ""})`);
    console.log(`Tools   : ${status.toolCount} ERPNext tools ready`);
    console.log(`Config  : ${status.configPath} (shared across all harnesses)`);
  } else {
    console.log(`Status  : NOT CONNECTED (${status.state || "unconfigured"})`);
    console.log(`Site    : ${status.siteUrl || "https://ropi.co.id"}`);
    console.log(`Detail  : ${status.error || "Run: node scripts/setup.mjs --login"}`);
    if (status.configPath) console.log(`Config  : ${status.configPath}`);
  }

  console.log("\n=== Harness Detection ===");
  const checks = [
    ["antigravity", detected.antigravity, existsSync(join(AGY_PLUGIN_DIR, "scripts", "ropi-bridge", "server.mjs"))],
    ["claude", detected.claude, existsSync(join(HOME, ".claude.json")) && readFileSync(join(HOME, ".claude.json"), "utf8").includes("ropbot-erp")],
    ["codex", detected.codex, existsSync(join(HOME, ".codex", "config.toml")) && readFileSync(join(HOME, ".codex", "config.toml"), "utf8").includes("ropbot-erp")],
    ["cursor", detected.cursor, existsSync(join(HOME, ".cursor", "mcp.json")) && readFileSync(join(HOME, ".cursor", "mcp.json"), "utf8").includes("ropbot-erp")],
    ["gemini", detected.gemini, existsSync(join(HOME, ".gemini", "settings.json")) && readFileSync(join(HOME, ".gemini", "settings.json"), "utf8").includes("ropbot-erp")],
  ];
  for (const [name, present, configured] of checks) {
    console.log(`- ${name.padEnd(12)} detected=${present ? "yes" : "no "}  ropbot-erp=${configured ? "configured" : "not set"}`);
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }
  if (!existsSync(SOURCE_BRIDGE)) {
    console.error(`Bridge script not found at ${SOURCE_BRIDGE}`);
    process.exit(1);
  }

  if (opts.status) {
    showStatus(SOURCE_BRIDGE);
    return;
  }

  if (opts.logout) {
    if (opts.dryRun) {
      console.log("(dry-run) Would sign out and clear local OAuth session.");
      return;
    }
    const ok = runBridgeAuth(SOURCE_BRIDGE, "logout");
    process.exit(ok ? 0 : 1);
  }

  let stableBridge = existsSync(join(AGY_PLUGIN_DIR, "scripts", "ropi-bridge", "server.mjs"))
    ? join(AGY_PLUGIN_DIR, "scripts", "ropi-bridge", "server.mjs")
    : SOURCE_BRIDGE;

  if (!opts.loginOnly) {
    const detected = detectHarnesses();
    const targets = resolveTargetHarnesses(opts.harness, detected);
    console.log(`Configuring RopBot for harness(es): ${targets.join(", ")}`);

    if (targets.includes("antigravity")) {
      stableBridge = configureAntigravity(opts.dryRun);
    }
    if (targets.includes("codex")) {
      upsertCodexToml(join(HOME, ".codex", "config.toml"), stableBridge, opts.dryRun);
    }
    if (targets.includes("cursor")) {
      configureCursor(stableBridge, opts.dryRun);
    }
    if (targets.includes("gemini")) {
      configureGemini(stableBridge, opts.dryRun);
    }
    if (targets.includes("claude")) {
      configureClaude(stableBridge, opts.dryRun);
    }
  }

  if (opts.skipLogin) {
    console.log("\nHarness configuration complete (--skip-login set).");
    return;
  }

  const bridgeForAuth = opts.dryRun ? SOURCE_BRIDGE : stableBridge;
  const current = getAuthStatus(bridgeForAuth);
  const requestedUrl = opts.url ? opts.url.trim().replace(/\/+$/, "") : "";
  const sameSite = !requestedUrl || current.siteUrl === requestedUrl;

  if (current.ok && sameSite && !opts.forceLogin) {
    console.log(
      `\n[oauth] Already connected to ${current.siteUrl} as ${current.serverInfo?.connectedUser || "authenticated user"} (${current.toolCount} ERPNext tools ready).`
    );
    console.log(`[oauth] Shared credentials: ${current.configPath} (use --force-login to switch account).`);
    return;
  }

  const loginArgs = [];
  if (requestedUrl) loginArgs.push(requestedUrl);
  if (opts.forceLogin) loginArgs.push("--force");
  if (opts.noBrowser) loginArgs.push("--no-browser");

  if (opts.dryRun) {
    console.log(`\n[oauth] (dry-run) Would run browser OAuth login: node ${bridgeForAuth} login ${loginArgs.join(" ")}`);
    return;
  }

  console.log("\n[oauth] Launching browser OAuth login (1x login applies to all harnesses on this machine)...");
  const ok = runBridgeAuth(bridgeForAuth, "login", loginArgs);
  if (!ok) process.exit(1);
}

main();

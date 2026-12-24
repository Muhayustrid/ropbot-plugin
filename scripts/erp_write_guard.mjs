#!/usr/bin/env node
// RopBot ERP write guard (PreToolUse hook) for Antigravity AND Claude Code.
//
// Blocks irreversible ERPNext actions sent through the Frappe MCP server:
//   - delete_document
//   - submit / cancel / amend / delete / rename / workflow transitions via
//     call_document_method or call_method
//   - create_document / update_document that set docstatus to 1 (submit) or 2 (cancel)
// Everything else (reads, Draft create/update) passes through to the harness's
// normal approval prompt.
//
// Input formats:
//   Antigravity : {"toolCall": {"name": "call_mcp_tool" | "mcp_<server>_<tool>", "args": {...}}, ...}
//   Claude Code : {"tool_name": "mcp__<server>__<tool>", "tool_input": {...}, ...}
// Output:
//   Antigravity : {"decision": "deny", "reason": "..."}  or  {}
//   Claude Code : {"hookSpecificOutput": {"hookEventName": "PreToolUse",
//                  "permissionDecision": "deny", "permissionDecisionReason": "..."}}  or nothing
//
// Safety gate rule (Antigravity hooks fail open on crashes): this script always exits 0
// and, when it cannot parse a call that looks like an ERP write, it denies.

const FRAPPE_TOOLS = [
  "call_document_method",
  "delete_document",
  "update_document",
  "create_document",
  "call_method",
];

const BLOCKED_TOKENS = [
  "submit",
  "cancel",
  "delete",
  "discard",
  "amend",
  "rename",
  "trash",
  "apply_workflow",
  "bulk_update",
  "delete_items",
];

const DENY_REASON_PREFIX =
  "Diblokir oleh RopBot write guard: aksi permanen di ERPNext (delete/submit/cancel/amend/rename/workflow) " +
  "tidak boleh dijalankan agent. Siapkan dokumen sebagai Draft lalu minta user melakukan aksi ini sendiri di Desk ERPNext.";

function readStdin() {
  return new Promise((resolve) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => (data += chunk));
    process.stdin.on("end", () => resolve(data));
    process.stdin.on("error", () => resolve(data));
  });
}

function asObject(value) {
  if (value && typeof value === "object") return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }
  return {};
}

function frappeToolFromName(rawName) {
  const name = String(rawName || "");
  for (const tool of FRAPPE_TOOLS) {
    if (name === tool || name.endsWith(`__${tool}`) || name.endsWith(`_${tool}`)) return tool;
  }
  return "";
}

// Returns {harness, tool, args} or null when the call is not a Frappe MCP tool.
function extractCall(payload) {
  if (payload && payload.toolCall) {
    const call = payload.toolCall;
    const args = asObject(call.args);
    if (call.name === "call_mcp_tool") {
      const toolName = args.ToolName || args.toolName || args.tool_name || "";
      const tool = frappeToolFromName(toolName);
      const inner = asObject(args.Arguments ?? args.arguments ?? {});
      return tool ? { harness: "antigravity", tool, args: inner } : { harness: "antigravity", tool: "", args: {} };
    }
    const tool = frappeToolFromName(call.name);
    return { harness: "antigravity", tool, args };
  }
  if (payload && payload.tool_name) {
    const tool = frappeToolFromName(payload.tool_name);
    return { harness: "claude", tool, args: asObject(payload.tool_input) };
  }
  return null;
}

function hasBlockedToken(text) {
  const lowered = String(text || "").toLowerCase();
  const tokens = lowered.split(/[^a-z0-9]+/).filter(Boolean);
  const joined = `_${tokens.join("_")}_`;
  return BLOCKED_TOKENS.some((token) => tokens.includes(token) || joined.includes(`_${token}_`));
}

function setsSubmittedDocstatus(data) {
  const obj = asObject(data);
  const ds = obj.docstatus;
  return ds === 1 || ds === 2 || ds === "1" || ds === "2";
}

function evaluate(tool, args) {
  switch (tool) {
    case "delete_document":
      return `${DENY_REASON_PREFIX} (delete_document ${args.doctype || ""} ${args.name || ""})`;
    case "call_document_method": {
      const method = String(args.method || "");
      if (hasBlockedToken(method)) {
        return `${DENY_REASON_PREFIX} (call_document_method ${args.doctype || ""} ${args.name || ""} -> ${method})`;
      }
      return "";
    }
    case "call_method": {
      const method = String(args.method || "");
      const inner = asObject(args.args);
      if (hasBlockedToken(method)) return `${DENY_REASON_PREFIX} (call_method ${method})`;
      const action = String(inner.action || "");
      if (/savedocs$/.test(method) && /^(submit|cancel|update)$/i.test(action)) {
        return `${DENY_REASON_PREFIX} (call_method ${method} action=${action})`;
      }
      if (/\.save$/.test(method) && setsSubmittedDocstatus(inner.doc)) {
        return `${DENY_REASON_PREFIX} (call_method ${method} docstatus=${asObject(inner.doc).docstatus})`;
      }
      if (/set_value$/.test(method) && String(inner.fieldname || "") === "docstatus") {
        return `${DENY_REASON_PREFIX} (call_method ${method} fieldname=docstatus)`;
      }
      return "";
    }
    case "create_document":
    case "update_document":
      if (setsSubmittedDocstatus(args.data)) {
        return `${DENY_REASON_PREFIX} (${tool} ${args.doctype || ""} docstatus=${asObject(args.data).docstatus})`;
      }
      return "";
    default:
      return "";
  }
}

function emit(harness, reason) {
  if (harness === "claude") {
    if (reason) {
      process.stdout.write(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: "PreToolUse",
            permissionDecision: "deny",
            permissionDecisionReason: reason,
          },
        }),
      );
    }
    return;
  }
  process.stdout.write(JSON.stringify(reason ? { decision: "deny", reason } : {}));
}

async function main() {
  const raw = await readStdin();
  let harness = raw.includes('"toolCall"') ? "antigravity" : raw.includes('"tool_name"') ? "claude" : "antigravity";
  try {
    const payload = JSON.parse(raw || "{}");
    const call = extractCall(payload);
    if (!call) return emit(harness, "");
    harness = call.harness;
    if (!call.tool) return emit(harness, "");
    return emit(harness, evaluate(call.tool, call.args));
  } catch (error) {
    // Fail closed only for calls that look like ERP writes; never block unrelated tools.
    const looksLikeErpWrite = /delete_document|call_document_method|call_method|update_document|create_document/.test(raw);
    return emit(harness, looksLikeErpWrite ? `${DENY_REASON_PREFIX} (guard error: ${String(error && error.message)})` : "");
  }
}

main().finally(() => process.exit(0));

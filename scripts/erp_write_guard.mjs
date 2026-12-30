#!/usr/bin/env node
// RopBot ERP write guard (PreToolUse hook) for Antigravity AND Claude Code.
//
// 3-tier policy for Frappe MCP calls:
//   1. HARD DENY ("deny") — permanent deletion only:
//        - delete_document
//        - call_document_method / call_method containing delete / trash / discard / delete_items
//        - savedocs with action Delete / Discard / Trash
//   2. MANDATORY USER APPROVAL ("force_ask" on Antigravity, "ask" on Claude Code):
//        - submit / cancel / amend / rename / apply_workflow / bulk_update via
//          call_document_method or call_method
//        - savedocs with action Submit / Cancel / Update
//        - save / create_document / update_document setting docstatus to 1 (submit) or 2 (cancel)
//        - set_value modifying docstatus
//      Uses "force_ask" on Antigravity so cached "Always Allow" grants cannot bypass user approval.
//   3. ALLOW ({} on Antigravity, empty stdout on Claude Code):
//        - reads, auth tools, Draft create/update (docstatus = 0), and non-ERP tools
//
// Safety gate rule (Antigravity hooks fail open on crashes): this script always exits 0
// and fails closed (deny for delete-like, force_ask/ask for other write-like payloads) on parse errors.

const FRAPPE_TOOLS = [
  "call_document_method",
  "delete_document",
  "update_document",
  "create_document",
  "call_method",
];

const DELETE_TOKENS = [
  "delete",
  "discard",
  "trash",
  "delete_items",
];

const CONFIRM_TOKENS = [
  "submit",
  "cancel",
  "amend",
  "rename",
  "apply_workflow",
  "bulk_update",
];

const DENY_REASON_PREFIX =
  "Diblokir oleh RopBot write guard: aksi hapus permanen (delete/trash/discard) di ERPNext " +
  "tidak diperbolehkan untuk agent. Jika benar-benar perlu dihapus, lakukan manual di Desk ERPNext.";

const CONFIRM_REASON_PREFIX =
  "Perlu persetujuan eksplisit user (RopBot write guard): aksi submit/cancel/perubahan status dokumen di ERPNext " +
  "wajib dikonfirmasi user sebelum dijalankan.";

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

function hasAnyToken(text, tokenList) {
  const lowered = String(text || "").toLowerCase();
  const tokens = lowered.split(/[^a-z0-9]+/).filter(Boolean);
  const joined = `_${tokens.join("_")}_`;
  return tokenList.some((token) => tokens.includes(token) || joined.includes(`_${token}_`));
}

function setsSubmittedDocstatus(data) {
  const obj = asObject(data);
  const ds = obj.docstatus;
  return ds === 1 || ds === 2 || ds === "1" || ds === "2";
}

// Returns {action: "allow" | "ask" | "deny", reason: string}
function evaluate(tool, args) {
  switch (tool) {
    case "delete_document":
      return {
        action: "deny",
        reason: `${DENY_REASON_PREFIX} (delete_document ${args.doctype || ""} ${args.name || ""})`.trim(),
      };
    case "call_document_method": {
      const method = String(args.method || "");
      const detail = `(call_document_method ${args.doctype || ""} ${args.name || ""} -> ${method})`;
      if (hasAnyToken(method, DELETE_TOKENS)) {
        return { action: "deny", reason: `${DENY_REASON_PREFIX} ${detail}` };
      }
      if (hasAnyToken(method, CONFIRM_TOKENS)) {
        return { action: "ask", reason: `${CONFIRM_REASON_PREFIX} ${detail}` };
      }
      return { action: "allow", reason: "" };
    }
    case "call_method": {
      const method = String(args.method || "");
      const inner = asObject(args.args);
      if (hasAnyToken(method, DELETE_TOKENS)) {
        return { action: "deny", reason: `${DENY_REASON_PREFIX} (call_method ${method})` };
      }
      const action = String(inner.action || "");
      if (/savedocs$/.test(method) && /^(delete|discard|trash)$/i.test(action)) {
        return { action: "deny", reason: `${DENY_REASON_PREFIX} (call_method ${method} action=${action})` };
      }
      if (hasAnyToken(method, CONFIRM_TOKENS)) {
        return { action: "ask", reason: `${CONFIRM_REASON_PREFIX} (call_method ${method})` };
      }
      if (/savedocs$/.test(method) && /^(submit|cancel|update)$/i.test(action)) {
        return { action: "ask", reason: `${CONFIRM_REASON_PREFIX} (call_method ${method} action=${action})` };
      }
      if (/\.save$/.test(method) && setsSubmittedDocstatus(inner.doc)) {
        return {
          action: "ask",
          reason: `${CONFIRM_REASON_PREFIX} (call_method ${method} docstatus=${asObject(inner.doc).docstatus})`,
        };
      }
      if (/set_value$/.test(method) && String(inner.fieldname || "") === "docstatus") {
        return { action: "ask", reason: `${CONFIRM_REASON_PREFIX} (call_method ${method} fieldname=docstatus)` };
      }
      return { action: "allow", reason: "" };
    }
    case "create_document":
    case "update_document":
      if (setsSubmittedDocstatus(args.data)) {
        return {
          action: "ask",
          reason: `${CONFIRM_REASON_PREFIX} (${tool} ${args.doctype || ""} docstatus=${asObject(args.data).docstatus})`,
        };
      }
      return { action: "allow", reason: "" };
    default:
      return { action: "allow", reason: "" };
  }
}

function emit(harness, decision) {
  if (harness === "claude") {
    if (decision.action === "deny" || decision.action === "ask") {
      process.stdout.write(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: "PreToolUse",
            permissionDecision: decision.action,
            permissionDecisionReason: decision.reason,
          },
        }),
      );
    }
    return;
  }
  if (decision.action === "deny") {
    process.stdout.write(JSON.stringify({ decision: "deny", reason: decision.reason }));
    return;
  }
  if (decision.action === "ask") {
    process.stdout.write(JSON.stringify({ decision: "force_ask", reason: decision.reason }));
    return;
  }
  process.stdout.write("{}");
}

async function main() {
  const raw = await readStdin();
  let harness = raw.includes('"toolCall"') ? "antigravity" : raw.includes('"tool_name"') ? "claude" : "antigravity";
  try {
    const payload = JSON.parse(raw || "{}");
    const call = extractCall(payload);
    if (!call) return emit(harness, { action: "allow", reason: "" });
    harness = call.harness;
    if (!call.tool) return emit(harness, { action: "allow", reason: "" });
    return emit(harness, evaluate(call.tool, call.args));
  } catch (error) {
    // Fail closed for calls that look like ERP deletes or writes; never block unrelated tools.
    const looksLikeDelete = /delete_document|delete_items|"delete"|"trash"|"discard"/i.test(raw);
    if (looksLikeDelete) {
      return emit(harness, {
        action: "deny",
        reason: `${DENY_REASON_PREFIX} (guard parse error: ${String(error && error.message)})`,
      });
    }
    const looksLikeErpWrite = /call_document_method|call_method|update_document|create_document/.test(raw);
    if (looksLikeErpWrite) {
      return emit(harness, {
        action: "ask",
        reason: `${CONFIRM_REASON_PREFIX} (guard parse error: ${String(error && error.message)})`,
      });
    }
    return emit(harness, { action: "allow", reason: "" });
  }
}

main().finally(() => process.exit(0));

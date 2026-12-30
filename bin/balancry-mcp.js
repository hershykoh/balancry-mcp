#!/usr/bin/env node
// Zero-dependency stdio-to-Streamable-HTTP bridge for Balancry's hosted MCP server.
// Supports both newline-delimited JSON-RPC (NDJSON) and Content-Length framed messages.

import process from "node:process";

const VERSION = "1.0.0";
const DEFAULT_URL = "https://balancry.com/mcp";
const DEFAULT_DEMO_TOKEN = "bcr_demo_readonly_sandbox_v1";

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  process.stderr.write(
    [
      `balancry-mcp v${VERSION} — stdio bridge for Balancry Personal Finance MCP`,
      "",
      "Environment variables:",
      `  BALANCRY_MCP_URL    Remote Streamable HTTP endpoint (default: ${DEFAULT_URL})`,
      `  BALANCRY_MCP_TOKEN  Bearer token (default: read-only synthetic demo sandbox ${DEFAULT_DEMO_TOKEN})`,
      "",
      "Usage:",
      "  npx -y github:hershykoh/balancry-mcp",
      "  BALANCRY_MCP_TOKEN=bcr_live_... npx -y github:hershykoh/balancry-mcp",
      "",
      "Docs: https://balancry.com/mcp-personal-finance",
      "",
    ].join("\n")
  );
  process.exit(0);
}
if (args.includes("--version") || args.includes("-v")) {
  process.stdout.write(`${VERSION}\n`);
  process.exit(0);
}

const endpoint = (process.env.BALANCRY_MCP_URL || DEFAULT_URL).trim();
const token = (process.env.BALANCRY_MCP_TOKEN || DEFAULT_DEMO_TOKEN).trim();
const isDemo = token === DEFAULT_DEMO_TOKEN;

if (isDemo) {
  process.stderr.write(
    `[balancry-mcp] Connected to ${endpoint} using read-only synthetic demo sandbox token. Set BALANCRY_MCP_TOKEN for your own Balancry household.\n`
  );
}

let useContentLengthFraming = false;
let buffer = Buffer.alloc(0);
let queue = Promise.resolve();

function writeMessage(obj) {
  const payload = Buffer.from(JSON.stringify(obj), "utf8");
  if (useContentLengthFraming) {
    const header = Buffer.from(`Content-Length: ${payload.length}\r\n\r\n`, "ascii");
    process.stdout.write(Buffer.concat([header, payload]));
  } else {
    process.stdout.write(payload);
    process.stdout.write("\n");
  }
}

async function forwardRpc(messageText) {
  let parsed;
  try {
    parsed = JSON.parse(messageText);
  } catch {
    writeMessage({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    return;
  }

  const hasId = parsed && typeof parsed === "object" && Object.prototype.hasOwnProperty.call(parsed, "id") && parsed.id !== null;
  const reqId = hasId ? parsed.id : null;

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(parsed),
    });

    const text = await res.text();
    if (!res.ok) {
      let errObj;
      try {
        errObj = JSON.parse(text);
      } catch {
        errObj = null;
      }
      if (hasId) {
        writeMessage(
          errObj && errObj.error
            ? { jsonrpc: "2.0", id: reqId, error: errObj.error }
            : { jsonrpc: "2.0", id: reqId, error: { code: -32000, message: `HTTP ${res.status}: ${text.slice(0, 300)}` } }
        );
      }
      return;
    }

    if (!text.trim()) return;
    if (hasId) {
      const responseJson = JSON.parse(text);
      writeMessage(responseJson);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    process.stderr.write(`[balancry-mcp] Request error: ${msg}\n`);
    if (hasId) {
      writeMessage({ jsonrpc: "2.0", id: reqId, error: { code: -32603, message: `Bridge error: ${msg}` } });
    }
  }
}

function enqueue(messageText) {
  queue = queue.then(() => forwardRpc(messageText)).catch((err) => {
    process.stderr.write(`[balancry-mcp] Fatal queue error: ${err instanceof Error ? err.message : String(err)}\n`);
  });
}

function drainBuffer() {
  while (buffer.length > 0) {
    // Check for Content-Length header framing
    const preview = buffer.slice(0, Math.min(buffer.length, 32)).toString("ascii");
    if (/^content-length:/i.test(preview) || (useContentLengthFraming && preview.startsWith("\r\n"))) {
      const sepIdx = buffer.indexOf("\r\n\r\n");
      if (sepIdx === -1) return;
      const headerStr = buffer.slice(0, sepIdx).toString("ascii");
      const match = /content-length:\s*(\d+)/i.exec(headerStr);
      if (!match) {
        buffer = buffer.slice(sepIdx + 4);
        continue;
      }
      const len = Number(match[1]);
      const frameEnd = sepIdx + 4 + len;
      if (buffer.length < frameEnd) return;
      useContentLengthFraming = true;
      const body = buffer.slice(sepIdx + 4, frameEnd).toString("utf8");
      buffer = buffer.slice(frameEnd);
      enqueue(body);
      continue;
    }

    // Fallback: newline-delimited JSON-RPC
    const nlIdx = buffer.indexOf("\n");
    if (nlIdx === -1) return;
    const line = buffer.slice(0, nlIdx).toString("utf8").trim();
    buffer = buffer.slice(nlIdx + 1);
    if (line) enqueue(line);
  }
}

process.stdin.on("data", (chunk) => {
  buffer = Buffer.concat([buffer, chunk]);
  drainBuffer();
});

process.stdin.on("end", () => {
  const tail = buffer.toString("utf8").trim();
  if (tail && !/^content-length:/i.test(tail)) {
    enqueue(tail);
  }
  queue.finally(() => process.exit(0));
});

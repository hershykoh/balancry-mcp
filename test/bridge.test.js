import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BIN_PATH = path.resolve(__dirname, "..", "bin", "balancry-mcp.js");

function startMockMcpServer() {
  const received = [];
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const rpc = JSON.parse(body);
      received.push({ auth: req.headers.authorization, rpc });
      res.writeHead(200, { "Content-Type": "application/json" });
      if (rpc.method === "initialize") {
        res.end(
          JSON.stringify({
            jsonrpc: "2.0",
            id: rpc.id,
            result: { protocolVersion: "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "mock-balancry", version: "1.0.0" } },
          })
        );
      } else if (rpc.method === "tools/list") {
        res.end(
          JSON.stringify({
            jsonrpc: "2.0",
            id: rpc.id,
            result: { tools: [{ name: "balancry_summary", annotations: { readOnlyHint: true } }] },
          })
        );
      } else if (rpc.method === "tools/call") {
        res.end(
          JSON.stringify({
            jsonrpc: "2.0",
            id: rpc.id,
            result: { content: [{ type: "text", text: JSON.stringify({ demo: true, readyToAssign: 214.25 }) }] },
          })
        );
      } else {
        res.end(JSON.stringify({ jsonrpc: "2.0", id: rpc.id, result: {} }));
      }
    });
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, url: `http://127.0.0.1:${port}/mcp`, received });
    });
  });
}

function runBridge(url, input, extraEnv = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [BIN_PATH], {
      env: { ...process.env, BALANCRY_MCP_URL: url, ...extraEnv },
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString("utf8")));
    child.stderr.on("data", (d) => (stderr += d.toString("utf8")));
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, stdout, stderr }));
    child.stdin.write(input);
    child.stdin.end();
  });
}

test("stdio bridge forwards NDJSON initialize, tools/list, and tools/call with default demo token", async () => {
  const { server, url, received } = await startMockMcpServer();
  try {
    const input = [
      JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } }),
      JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" }),
      JSON.stringify({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "balancry_summary", arguments: {} } }),
    ].join("\n") + "\n";

    const res = await runBridge(url, input);
    assert.equal(res.code, 0);
    const lines = res.stdout.trim().split("\n").map((l) => JSON.parse(l));
    assert.equal(lines.length, 3);
    assert.equal(lines[0].result.serverInfo.name, "mock-balancry");
    assert.equal(lines[1].result.tools[0].name, "balancry_summary");
    assert.equal(JSON.parse(lines[2].result.content[0].text).demo, true);
    assert.equal(received[0].auth, "Bearer bcr_demo_readonly_sandbox_v1");
  } finally {
    server.close();
  }
});

test("stdio bridge supports Content-Length framing and custom Bearer token", async () => {
  const { server, url, received } = await startMockMcpServer();
  try {
    const frame = (obj) => {
      const s = JSON.stringify(obj);
      return `Content-Length: ${Buffer.byteLength(s, "utf8")}\r\n\r\n${s}`;
    };
    const input =
      frame({ jsonrpc: "2.0", id: 10, method: "initialize" }) +
      frame({ jsonrpc: "2.0", id: 11, method: "tools/list" });

    const res = await runBridge(url, input, { BALANCRY_MCP_TOKEN: "bcr_live_test_token" });
    assert.equal(res.code, 0);
    assert.match(res.stdout, /Content-Length:\s*\d+\r\n\r\n/);
    assert.equal(received.length, 2);
    assert.equal(received[0].auth, "Bearer bcr_live_test_token");
  } finally {
    server.close();
  }
});

// PreToolUse hook của Claude Code: mỗi lần Claude muốn sửa tệp / chạy lệnh đều phải được chủ duyệt qua Zalo.
// Hook ghi yêu cầu vào <hồ sơ>/approvals/<id>.req.json, bot Zalo gửi cho chủ, rồi ghi <id>.res ("ok" hoặc "no").
// Hết thời gian chờ mà không có phản hồi thì TỪ CHỐI.
import fs from "node:fs";
import path from "node:path";
import { profileDir, loadConfig } from "./common.mjs";

const dir = profileDir();
const DIR = path.join(dir, "approvals") + path.sep;
const cfg = loadConfig(dir);
const owner = cfg.ownerName || "chủ nhân";
const timeout = Math.max(30, +cfg.approvalTimeoutSec || 240);
const input = JSON.parse(fs.readFileSync(0, "utf8"));
const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(`${DIR}${id}.req.json`, JSON.stringify({ id, tool: input.tool_name, input: input.tool_input }));

function decide(decision, reason) {
  fs.rmSync(`${DIR}${id}.req.json`, { force: true });
  fs.rmSync(`${DIR}${id}.res`, { force: true });
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: decision, permissionDecisionReason: reason } }));
  process.exit(0);
}

const deadline = Date.now() + timeout * 1000;
while (Date.now() < deadline) {
  const resFile = `${DIR}${id}.res`;
  if (fs.existsSync(resFile)) {
    const answer = fs.readFileSync(resFile, "utf8").trim();
    if (answer === "ok") decide("allow", `${owner} đã duyệt qua Zalo`);
    decide("deny", `${owner} đã từ chối qua Zalo`);
  }
  await new Promise((r) => setTimeout(r, 500));
}
decide("deny", `Hết thời gian chờ ${owner} duyệt (${Math.round(timeout / 60)} phút)`);

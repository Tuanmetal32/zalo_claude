// Dùng chung: tìm thư mục hồ sơ (profile) của một tài khoản Zalo và đọc cấu hình.
// Mỗi tài khoản Zalo = một hồ sơ riêng: ~/.zalo_claude/<tên>/ gồm credentials.json (phiên đăng nhập, bí mật),
// config.json (chủ nhân, quyền), chat/ (phiên trò chuyện với Claude), approvals/ (yêu cầu duyệt).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function profileName(argv = process.argv.slice(2)) {
  const i = argv.indexOf("--profile");
  return (i >= 0 && argv[i + 1]) || process.env.ZALO_CLAUDE_PROFILE || "default";
}

export function profileDir(argv) {
  if (process.env.ZALO_CLAUDE_HOME) return path.resolve(process.env.ZALO_CLAUDE_HOME);
  const name = profileName(argv);
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(name)) throw new Error("Tên hồ sơ chỉ gồm chữ, số, _ và -");
  return path.join(os.homedir(), ".zalo_claude", name);
}

export function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  return dir;
}

export function loadCredentials(dir) {
  const f = path.join(dir, "credentials.json");
  if (!fs.existsSync(f)) {
    console.error(`Chưa có phiên đăng nhập Zalo: ${f}\nChạy trước:  npm run login${dir.endsWith("default") ? "" : " -- --profile " + path.basename(dir)}`);
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(f, "utf8"));
}

export function loadConfig(dir) {
  const f = path.join(dir, "config.json");
  try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return {}; }
}

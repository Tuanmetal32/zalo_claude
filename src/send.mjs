// Gửi một tin nhắn Zalo cá nhân từ dòng lệnh (cho các dự án khác dùng chung phiên Zalo này).
//   echo "nội dung" | node src/send.mjs --to <uid> [--profile tên]
//   node src/send.mjs --to <uid> --text "nội dung"
import { Zalo, ThreadType } from "zca-js";
import fs from "node:fs";
import { profileDir, loadCredentials } from "./common.mjs";

const a = process.argv.slice(2), arg = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : ""; };
const to = arg("--to");
const text = (arg("--text") || (process.stdin.isTTY ? "" : fs.readFileSync(0, "utf8"))).trim();
if (!/^\d{5,25}$/.test(to) || !text) { console.error("Dùng: echo nội dung | node src/send.mjs --to <uid> [--profile tên]"); process.exit(1); }
const api = await new Zalo({ logging: false, checkUpdate: false }).login(loadCredentials(profileDir()));
for (let i = 0; i < text.length; i += 1800) await api.sendMessage({ msg: text.slice(i, i + 1800) }, to, ThreadType.User);
console.log("Đã gửi.");
process.exit(0);

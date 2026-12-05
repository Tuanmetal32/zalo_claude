// Tra UID Zalo từ số điện thoại (để đặt "ownerUid" trong config.json hoặc làm đích của send.mjs).
//   npm run uid -- 0912345678 [--profile tên]
import { Zalo } from "zca-js";
import { profileDir, loadCredentials } from "./common.mjs";

const phone = process.argv.slice(2).find((a) => /^\+?\d{9,15}$/.test(a));
if (!phone) { console.error("Dùng: npm run uid -- <số điện thoại> [--profile tên]"); process.exit(1); }
const api = await new Zalo({ logging: false, checkUpdate: false }).login(loadCredentials(profileDir()));
try {
  const r = await api.findUser(phone);
  console.log(r?.uid ? `UID: ${r.uid}\nTên: ${r.display_name || r.zalo_name || "?"}` : "Không tìm thấy tài khoản Zalo với số này (hoặc người đó chặn tìm bằng số).");
} catch (e) { console.error("Lỗi tra cứu:", String(e?.message || e).slice(0, 200)); }
process.exit(0);

// Đăng nhập Zalo bằng mã QR rồi lưu phiên vào ~/.zalo_claude/<hồ sơ>/credentials.json
//   npm run login                       (hồ sơ "default")
//   npm run login -- --profile me2      (tài khoản Zalo khác, hồ sơ "me2")
// Quét bằng app Zalo trên điện thoại: Cài đặt > Đăng nhập bằng mã QR (hoặc biểu tượng QR ở ô tìm kiếm).
import { Zalo, LoginQRCallbackEventType } from "zca-js";
import fs from "node:fs";
import path from "node:path";
import { profileDir, ensureDir } from "./common.mjs";

const dir = ensureDir(profileDir());
const qrPath = path.join(dir, "qr.png");
let terminalQR = null;
try { terminalQR = (await import("qrcode-terminal")).default; } catch {}

const zalo = new Zalo({ selfListen: false, checkUpdate: false, logging: false });
const api = await zalo.loginQR({ qrPath }, (event) => {
  switch (event.type) {
    case LoginQRCallbackEventType.QRCodeGenerated:
      event.actions.saveToFile(qrPath);
      console.log(`\nMã QR đã lưu: ${qrPath}\nMở ảnh đó (hoặc mã bên dưới) và quét bằng app Zalo, rồi xác nhận trên điện thoại.\n`);
      if (terminalQR && event.data?.code) terminalQR.generate(event.data.code, { small: true });
      break;
    case LoginQRCallbackEventType.QRCodeScanned:
      console.log(`Đã quét bởi: ${event.data.display_name}. Hãy xác nhận đăng nhập trên điện thoại.`);
      break;
    case LoginQRCallbackEventType.QRCodeExpired:
      console.log("Mã QR hết hạn, tạo lại…");
      event.actions.retry();
      break;
    case LoginQRCallbackEventType.QRCodeDeclined:
      console.log("Bạn đã từ chối đăng nhập.");
      break;
    case LoginQRCallbackEventType.GotLoginInfo:
      fs.writeFileSync(path.join(dir, "credentials.json"),
        JSON.stringify({ imei: event.data.imei, cookie: event.data.cookie, userAgent: event.data.userAgent }, null, 2), { mode: 0o600 });
      console.log("Đã lưu phiên vào credentials.json (giữ bí mật tệp này, ai có nó là dùng được Zalo của bạn).");
      break;
  }
});
fs.rmSync(qrPath, { force: true });
console.log("Đăng nhập thành công. UID Zalo của tài khoản này:", api.getContext().uid);
process.exit(0);

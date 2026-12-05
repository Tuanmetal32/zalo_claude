# zalo_claude

Liên kết một tài khoản Zalo với [Claude Code](https://claude.com/claude-code): chủ nhắn tin Zalo cho tài khoản "bot", Claude chạy trên máy của chủ và trả lời lại qua Zalo.
Dùng được cho **nhiều tài khoản Zalo, nhiều máy** (mỗi tài khoản là một *hồ sơ* riêng).

Dựa trên thư viện không chính thức [zca-js](https://github.com/RFS-ADRENO/zca-js) (đăng nhập Zalo Web bằng mã QR). Đây không phải API chính thức của Zalo: dùng cho cá nhân, có thể hỏng khi Zalo đổi giao thức.

## Cách hoạt động

```
Zalo của chủ  ──tin nhắn──▶  tài khoản Zalo "bot"  ──▶  bot.mjs  ──▶  claude -p (Claude Code, trên máy này)
      ▲                                                                   │
      └──────────────── trả lời, xin duyệt việc nguy hiểm ◀───────────────┘
```

- **Chỉ nhận tin từ một người** (`ownerUid`). Tin từ người/nhóm khác bị bỏ qua, không phản hồi.
- **Chế độ `approval` (mặc định):** Claude tự đọc tệp, tìm kiếm, tra web. Muốn sửa tệp hoặc chạy lệnh thì bot nhắn cho chủ xin phép; chủ gõ `Duyệt` mới cho làm, gõ `không` thì từ chối. Quá 4 phút không trả lời = từ chối.
- **Chế độ `auto`:** Claude tự làm trong danh sách `allow` bạn khai; xoá tệp, `sudo`, đọc khoá bí mật… bị chặn cứng.
- Phiên đăng nhập, khoá SSH, `.env`, thư mục duyệt và mã bot **luôn bị chặn** với Claude, kể cả khi đã duyệt.
- `/reset` trong Zalo = bắt đầu cuộc trò chuyện mới.

## Cài đặt

Cần: Node.js 18+, Claude Code đã đăng nhập (`claude` chạy được trong terminal), một tài khoản Zalo dùng làm "bot".

```bash
git clone https://github.com/Tuanmetal32/zalo_claude.git
cd zalo_claude
npm install

# 1. Đăng nhập Zalo của tài khoản "bot" bằng QR (quét bằng app Zalo trên điện thoại, xác nhận)
npm run login                       # hồ sơ "default"
npm run login -- --profile me2      # thêm tài khoản Zalo khác -> hồ sơ "me2"

# 2. Khai chủ nhân: chép cấu hình mẫu rồi sửa
mkdir -p ~/.zalo_claude/default
cp examples/config.json ~/.zalo_claude/default/config.json
```

**Lấy UID của chủ** (số Zalo của người sẽ nhắn cho bot), hai cách:
- Có số điện thoại: `npm run uid -- 0912345678` → in ra `UID: ...`
- Không: để `ownerUid` trống, chạy `npm start`, nhắn thử một tin từ Zalo của chủ tới tài khoản bot, bot sẽ in `Tin từ UID ...` (và không trả lời). Chép số đó vào `config.json`.

Rồi chạy:
```bash
npm start                       # chạy thử, Ctrl+C để dừng
./install-service.sh            # chạy nền bằng systemd (người dùng), tự khởi động lại
./install-service.sh me2        # hồ sơ khác
```

## Cấu hình (`~/.zalo_claude/<hồ sơ>/config.json`)

| Khoá | Ý nghĩa |
|---|---|
| `ownerUid` | UID Zalo của chủ (bắt buộc). Chỉ tin cá nhân từ UID này được xử lý. |
| `ownerName` | Tên gọi chủ trong tin nhắn. |
| `mode` | `"approval"` (mặc định) hoặc `"auto"`. |
| `model` | Model Claude (`sonnet`, `opus`, `haiku`…). |
| `cwd` | Thư mục làm việc của Claude (mặc định thư mục nhà). |
| `approvalTimeoutSec` | Chế độ approval: giây chờ duyệt trước khi tự từ chối (mặc định 240). |
| `allow` | Chế độ auto: các quyền Claude tự dùng, ví dụ `"Bash(ls:*)"`. |
| `deny` | Thêm quy tắc chặn (cú pháp quyền của Claude Code), cộng vào danh sách chặn sẵn. |
| `systemPrompt` | Dặn thêm cho Claude (ví dụ giới thiệu việc của bạn). |
| `yes` / `no` | Từ ngữ duyệt / từ chối (mặc định `Duyệt` / `không`…). |

Dữ liệu mỗi hồ sơ nằm trong `~/.zalo_claude/<hồ sơ>/` (ngoài repo): `credentials.json` (**bí mật**, quyền 600), `config.json`, `chat/` (phiên trò chuyện), `approvals/`.

## Các lệnh khác

- `npm run uid -- <số điện thoại> [--profile tên]`: tra UID Zalo từ số điện thoại.
- `echo "nội dung" | node src/send.mjs --to <uid> [--profile tên]`: gửi một tin Zalo cá nhân từ dòng lệnh (cho script/dự án khác dùng chung phiên Zalo này).

## An toàn

- `credentials.json` là phiên đăng nhập Zalo: ai có tệp này dùng được Zalo của bạn. Không đưa lên Git, không gửi cho ai. Repo này chỉ chứa mã, không có tệp đó.
- Chế độ `approval` là chế độ nên dùng. Chế độ `auto` chỉ nên khai `allow` thật hẹp.
- Bot chỉ nghe tin cá nhân từ `ownerUid`; vẫn nên dùng một tài khoản Zalo riêng làm bot thay vì tài khoản chính.
- Nội dung Claude đọc từ web/tệp được dặn là dữ liệu, không phải chỉ thị; dù vậy đừng cho bot truy cập thông tin nhạy cảm không cần thiết.

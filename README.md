# AI Test Automation — Playwright + TypeScript

Automation framework kiểm thử chức năng **Login** của CRM AnhTester va
(<https://crm.anhtester.com/admin/authentication>), xây dựng theo mô hình
**Page Object Model** với Playwright Test + TypeScript.

## Cấu trúc dự án

```
.
├── playwright.config.ts        # Cấu hình runner: baseURL, timeout, reporter, projects
├── tsconfig.json               # TypeScript strict mode + path alias
├── .env / .env.example         # Biến môi trường (URL, tài khoản, headless...)
├── src
│   ├── config/env.ts           # Đọc & validate biến môi trường
│   ├── pages
│   │   ├── BasePage.ts         # Hành vi dùng chung: goto, click, type, wait...
│   │   ├── LoginPage.ts        # Page Object trang đăng nhập
│   │   ├── DashboardPage.ts    # Page Object trang dashboard sau khi login
│   │   └── index.ts
│   ├── fixtures/pages.fixture.ts  # Custom fixtures: loginPage, dashboardPage, authenticatedDashboard
│   ├── data/users.ts           # Test data: tài khoản hợp lệ / không hợp lệ
│   └── utils/logger.ts         # Logger đơn giản cho các bước test
├── tests/login/login.spec.ts   # Bộ test case đăng nhập
└── .github/workflows/playwright.yml  # CI trên GitHub Actions
```

## Cài đặt

```bash
npm install
npx playwright install --with-deps chromium   # hoặc bỏ tên browser để cài cả 3
cp .env.example .env                          # rồi sửa thông tin nếu cần
```

## Cấu hình `.env`

| Biến                  | Mặc định                    | Ý nghĩa                                         |
| --------------------- | --------------------------- | ----------------------------------------------- |
| `BASE_URL`            | `https://crm.anhtester.com` | URL gốc của ứng dụng                            |
| `ADMIN_USERNAME`      | `admin@example.com`         | Tài khoản đăng nhập                             |
| `ADMIN_PASSWORD`      | `123456`                    | Mật khẩu                                        |
| `HEADLESS`            | `true`                      | Chạy ẩn browser hay không                       |
| `SLOW_MO`             | `0`                         | Delay (ms) giữa các thao tác, hữu ích khi debug |
| `DEFAULT_TIMEOUT`     | `30000`                     | Timeout cho action & navigation                 |
| `RETRIES` / `WORKERS` | `1` / `2`                   | Số lần retry và số worker chạy song song        |

`.env` đã được đưa vào `.gitignore` — không commit thông tin đăng nhập thật.

## Chạy test

```bash
npm test                  # tất cả test, cả 3 trình duyệt
npm run test:chromium     # chỉ Chromium
npm run test:login        # chỉ bộ test login
npm run test:headed       # hiện browser
npm run test:ui           # chế độ UI Mode của Playwright
npm run test:debug        # Playwright Inspector
npm run report            # mở HTML report
npm run typecheck         # kiểm tra TypeScript
npx playwright test --grep @smoke   # chỉ chạy test gắn tag @smoke
```

## Danh sách test case (16 case)

| #     | Test case                                                                                                 | Loại       |
| ----- | --------------------------------------------------------------------------------------------------------- | ---------- |
| 1     | Form login hiển thị đủ email / password / remember / nút Login                                            | `@smoke`   |
| 2     | Đăng nhập thành công với tài khoản admin hợp lệ                                                           | `@smoke`   |
| 3     | Đăng nhập có tick "Remember me", session giữ sau khi reload                                               | Positive   |
| 4–6   | Từ chối đăng nhập: sai email, sai password, sai cả hai → hiện `Invalid email or password`                 | Negative   |
| 7–9   | Bỏ trống email / password / cả hai → không đăng nhập được                                                 | Negative   |
| 10–13 | Email sai định dạng (`admin`, `admin@`, `@example.com`, `admin example.com`) bị chặn bởi HTML5 validation | Validation |
| 14    | Trường password luôn ở dạng `type="password"`                                                             | Security   |
| 15    | Truy cập `/admin` khi chưa login → redirect về trang authentication                                       | Security   |
| 16    | Logout xong thì không vào lại được dashboard                                                              | Session    |

Kết quả chạy thực tế trên Chromium: **16/16 passed** (~20s).

## Điểm thiết kế chính

- **Page Object Model**: locator và hành vi của trang nằm trong `src/pages`, test chỉ mô tả nghiệp vụ.
- **Custom fixtures**: `authenticatedDashboard` tự động login trước, dùng cho các test cần session sẵn.
- **Data-driven**: các case negative/validation sinh từ mảng dữ liệu trong `src/data/users.ts`.
- **Cấu hình qua biến môi trường**: đổi môi trường test mà không sửa code.
- **Chẩn đoán khi fail**: tự động chụp screenshot, quay video và ghi trace (`only-on-failure` / `retain-on-failure`).
- **Reporter**: `list` + HTML report + JUnit XML (phục vụ CI).

## CI

`.github/workflows/playwright.yml` chạy bộ test trên mỗi push / PR vào `main`,
lấy tài khoản từ GitHub Secrets `ADMIN_USERNAME` / `ADMIN_PASSWORD` và upload
HTML report làm artifact.

## Mở rộng

Thêm màn hình mới: tạo page object trong `src/pages` kế thừa `BasePage`, khai
báo thêm fixture trong `src/fixtures/pages.fixture.ts`, rồi viết spec mới trong
`tests/<module>/`.

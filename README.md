# Bloom English · B2 lên C1

Trang web tự học tiếng Anh từ B2 lên C1: từ vựng, nghe, nói, đọc, viết, ngữ pháp, trò chơi và đề luyện thi IELTS, VSTEP, CAE.

A self-study website for English learners moving from B2 to C1: vocabulary, listening, speaking, reading, writing, grammar, games, and IELTS, VSTEP and CAE practice tests.

## Tiếng Việt

- Đây là trang tĩnh (HTML + JavaScript), không cần cài đặt hay build.
- Chạy thử trên máy: mở `index.html` bằng trình duyệt, hoặc chạy `python3 -m http.server` trong thư mục này rồi mở http://localhost:8000.
- Triển khai miễn phí: kết nối repo này với Vercel hoặc Cloudflare Pages, để trống lệnh build, thư mục xuất bản là thư mục gốc (`/`).
- Tiến độ học được lưu trong trình duyệt (localStorage).
- Khi chạy ngoài Claude, giọng đọc dùng giọng có sẵn của trình duyệt.
- Chấm phát âm miễn phí: dùng nhận dạng giọng nói của trình duyệt (Chrome, Edge, Safari). Firefox chưa hỗ trợ nên nút micro sẽ ẩn.
- Cài như app: trên điện thoại bấm "Cài app" (Android) hoặc Chia sẻ → Thêm vào MH chính (iPhone). Sau lần mở đầu, trang dùng được cả khi mất mạng; riêng chấm bằng AI cần mạng.
- Chấm bài Viết và Nói bằng AI: hàm `api/grade.js` chạy trên Vercel và gọi Claude API. Thêm biến môi trường `ANTHROPIC_API_KEY` trong Vercel (Settings → Environment Variables), rồi Redeploy. Mỗi lần chấm có tính phí theo lượt dùng API.

## English

- Static site (HTML + JavaScript): no install, no build step.
- Run locally: open `index.html` in a browser, or run `python3 -m http.server` here and visit http://localhost:8000.
- Free hosting: connect this repo to Vercel or Cloudflare Pages with no build command and the repository root as the output directory.
- Learning progress is saved in the browser (localStorage).
- Outside Claude, read-aloud uses the browser's built-in voices.
- Free pronunciation scoring uses the browser's speech recognition (Chrome, Edge, Safari). Firefox has none, so the mic buttons stay hidden there.
- Installable app with offline use (manifest + service worker `sw.js`). AI feedback needs a connection.
- AI feedback for Writing and Speaking: `api/grade.js` is a Vercel function that calls the Claude API. Set `ANTHROPIC_API_KEY` in the Vercel project (Settings → Environment Variables) and redeploy. Each request is billed by the API.

## Cấu trúc / Layout

- `index.html` – trang chính / main page
- `vocab.js`, `grammar.js`, `readings*.js`, `practice.js`, `games2.js`, `arcade.js`, `writing-drills.js` – nội dung và bài tập / content and exercises
- `exams.js`, `exam-*.js`, `tests/` – đề luyện thi / practice tests
- `c1-read.js`, `c1-listen.js`, `level-test.js`, `c1-plus.js` – mục Lên C1: bài đọc và nghe dài, bài kiểm tra tháng / C1 track: long reading and listening, monthly test
- `web-features.js` – micro, chấm AI và cài app khi chạy trên web / mic, AI feedback and install on the web
- `api/grade.js` – hàm Vercel chấm bài bằng AI / Vercel function for AI feedback
- `sw.js`, `manifest.webmanifest`, `icons/` – app cài được và dùng offline / installable offline app

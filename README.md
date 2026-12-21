# Bloom English · B2 lên C1

Trang web tự học tiếng Anh từ B2 lên C1: từ vựng, nghe, nói, đọc, viết, ngữ pháp, trò chơi và đề luyện thi IELTS, VSTEP, CAE.

A self-study website for English learners moving from B2 to C1: vocabulary, listening, speaking, reading, writing, grammar, games, and IELTS, VSTEP and CAE practice tests.

## Tiếng Việt

- Đây là trang tĩnh (HTML + JavaScript), không cần cài đặt hay build.
- Chạy thử trên máy: mở `index.html` bằng trình duyệt, hoặc chạy `python3 -m http.server` trong thư mục này rồi mở http://localhost:8000.
- Triển khai miễn phí: kết nối repo này với Vercel hoặc Cloudflare Pages, để trống lệnh build, thư mục xuất bản là thư mục gốc (`/`).
- Tiến độ học được lưu trong trình duyệt (localStorage).
- Khi chạy ngoài Claude, giọng đọc dùng giọng có sẵn của trình duyệt; nút micro và chấm bài bằng AI sẽ ẩn đi.

## English

- Static site (HTML + JavaScript): no install, no build step.
- Run locally: open `index.html` in a browser, or run `python3 -m http.server` here and visit http://localhost:8000.
- Free hosting: connect this repo to Vercel or Cloudflare Pages with no build command and the repository root as the output directory.
- Learning progress is saved in the browser (localStorage).
- Outside Claude, read-aloud uses the browser's built-in voices, and the microphone and AI-grading buttons stay hidden.

## Cấu trúc / Layout

- `index.html` – trang chính / main page
- `vocab.js`, `grammar.js`, `readings*.js`, `practice.js`, `games2.js`, `arcade.js`, `writing-drills.js` – nội dung và bài tập / content and exercises
- `exams.js`, `exam-*.js`, `tests/` – đề luyện thi / practice tests

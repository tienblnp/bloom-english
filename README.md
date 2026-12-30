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
- Chấm bài Viết và Nói bằng AI: hàm `api/grade.js` chạy trên Vercel và gọi cổng API tương thích OpenAI (model Luna). Trong Vercel (Settings → Environment Variables) thêm `AI_API_KEY` (khóa) và `AI_BASE_URL` (địa chỉ kết thúc bằng `/v1`), rồi Redeploy. `AI_MODEL` không bắt buộc: nếu bỏ trống, trang tự chọn model có chữ "luna". Không có hai biến này thì trang dùng `ANTHROPIC_API_KEY` nếu có. Đừng ghi khóa vào mã nguồn vì repo công khai. Muốn khóa phần AI, thêm `AI_PASSCODE` (mật khẩu tự chọn) rồi Redeploy; mỗi máy nhập mật khẩu một lần. Mỗi lần chấm có tính phí theo lượt dùng API.

- Sổ lỗi sai (`mistakes.js`, trang `#mist`): câu sai ở Lên C1, Nghe, Đọc, Ngữ pháp, Luyện thi và Kiểm tra tháng tự vào sổ, ôn lại sau 1, 3, 7, 14, 30 ngày.
- Luyện nói theo bài nghe: trong mỗi bài nghe dài C1, sau khi trả lời hết câu hỏi, nghe từng câu rồi nói lại; micro chấm mức khớp từng từ.
- Đồng bộ tiến độ (`cloud.js`, `api/sync.js`): tạo mã đồng bộ trên một máy, nhập mã đó trên máy khác. Cần một kho lưu: **Vercel Blob riêng tư** (Storage → Create Storage → Blob → Private, nối với dự án; không cần tài khoản khác) hoặc **Upstash for Redis**, rồi Redeploy. Biến `KV_REST_API_URL`, `KV_REST_API_TOKEN` được Vercel tự thêm.
- Nhắc học mỗi ngày (`api/remind.js`, `sw.js`): thông báo trên điện thoại vào giờ đã chọn. Dùng kho **Blob riêng tư** ở trên và lịch chạy mỗi giờ trong `vercel.json`, thông báo đến trong giờ đã chọn. Muốn đúng phút thì dùng Redis và thêm **Upstash QStash** (`QSTASH_TOKEN`). Khóa VAPID tự tạo và lưu trong kho. Không cần máy chủ thì vẫn dùng được nút "Thêm vào lịch".
- TOEIC Listening & Reading (`toeic.js`, `toeic-script.js`, `toeic-art.js`, `tests/toeic-NN.js`): nút TOEIC trong Luyện thi. 3 đề tự soạn 200 câu (Part 1–7), luyện từng Part, thi thử như thật (Nghe tự phát một lần, Đọc 75 phút tự nộp), điểm ước lượng theo thang 10–990. Tranh Part 1 vẽ bằng SVG. Lời nghe ghi sẵn bằng Kokoro (giọng Mỹ và Anh) qua `tools/toeic-audio.mjs` và `tools/toeic-audio.py`.

## English

- Static site (HTML + JavaScript): no install, no build step.
- Run locally: open `index.html` in a browser, or run `python3 -m http.server` here and visit http://localhost:8000.
- Free hosting: connect this repo to Vercel or Cloudflare Pages with no build command and the repository root as the output directory.
- Learning progress is saved in the browser (localStorage).
- Outside Claude, read-aloud uses the browser's built-in voices.
- Free pronunciation scoring uses the browser's speech recognition (Chrome, Edge, Safari). Firefox has none, so the mic buttons stay hidden there.
- Installable app with offline use (manifest + service worker `sw.js`). AI feedback needs a connection.
- AI feedback for Writing and Speaking: `api/grade.js` is a Vercel function that calls an OpenAI-compatible gateway (model Luna). Set `AI_API_KEY` and `AI_BASE_URL` (ending in `/v1`) in the Vercel project (Settings → Environment Variables) and redeploy. `AI_MODEL` is optional; without it the first model with "luna" in its name is used. Without the gateway, `ANTHROPIC_API_KEY` is used if set. Never put a key in the code: this repo is public. To lock the AI features, set `AI_PASSCODE` and redeploy; each device enters it once. Each request is billed by the API.

- Mistake notebook (`mistakes.js`, page `#mist`): wrong answers from the C1 track, Listening, Reading, Grammar, Exam prep and the monthly test, reviewed after 1, 3, 7, 14 and 30 days.
- Shadowing in the long C1 listenings: after the questions, play each sentence and say it back; the mic scores the match word by word.
- Progress sync (`cloud.js`, `api/sync.js`): create a sync code on one device and enter it on another. Needs one store: a **private Vercel Blob** store (Storage → Create Storage → Blob → Private, connected to the project; no other account) or **Upstash for Redis**, then a redeploy. Vercel sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
- Daily reminder (`api/remind.js`, `sw.js`): a phone notification at the chosen time. Uses the **private Blob** store above and the hourly cron jobs in `vercel.json`; the notification arrives within the chosen hour. For to-the-minute timing use Redis plus **Upstash QStash** (`QSTASH_TOKEN`). The VAPID key pair is created and kept in the store. Without the server, the "Add to calendar" buttons still work.
- Real-life English (`talk.js`, page `#talk`): 34 illustrated conversations (`talk-data.js`, pictures drawn in `talk-art.js`) with role-play scored by the mic, plus film scenes and songs (`talk-media.js`) played from official YouTube channels. Lyrics and film dialogue are copyrighted: never paste them into the repo, only our own notes and exercises.
- `talk-adv.js` holds the B2–C1 conversations, accent videos, quick reactions and picture stories; `talk-more.js` adds the tabs Reactions, Picture stories and Review (saved sentences in `S.talk.s`, conversations due from memory in `S.talk.d`) and gives `daily-plan.js` one item a day through `TALK_TODAY`.
- Loading: `index.html` loads only what the home page needs; the list `F` in the loader at its end brings in the rest in the background (`bloom:ready` when done). `sw.js` serves saved files per `VERSION`. **On every push change both `VERSION` in `sw.js` and `BLOOM_VERSION` in `version.js`**, and add new files to `F` and `CORE`. `node tools/check.mjs` checks this.
- `lab.js` + `lab-data.js` (#lab): common Vietnamese mistakes, natural phrasing, thinking in English, using learned words (`S.use`), presentations. `teach-data.js`: teacher topics for #work. Situations that develop and instant correction are in `ai-lab.js`; folders for saved sentences (`S.talk.s[en].f`) in `talk-more.js`; skills radar and study calendar in `progress.js`.
- `adapt.js` (#adapt) adaptive questions, lessons from repeated mistakes, spreading overdue reviews after a break; `real.js` + `real-data.js` (#real) real-life listening, noise made with Web Audio; `wordmap.js` + `map-data.js` (#map); `readplus.js` reading tools in #read; `daily.js` home cards, streak shields, challenges, badges; `tools.js` (#tools) timer, notes, Excel/CSV/Anki lists.
- `files.js` reads PDF, Word, PowerPoint and Excel files on the device (`lib/` holds pdf.js 6.5.438, Apache 2.0, loaded only when a PDF is opened). `cam.js` (#cam) sends one reduced photo to `api/grade.js` (`mode: "see"`); the gateway model must accept pictures, otherwise the page explains that it cannot.
- `review.js` (#review) one review session for words, mistakes and saved sentences; `search.js` site search (`exam-index.js` is made by `tools/exam-index.mjs`); `coach.js` weekly AI report (#prog) and topic lessons (#week); `mock.js` + `mock-data.js` AI speaking test (#mock); `voice.js` (#voice) recordings kept only on the device.
- TOEIC Listening & Reading (`toeic.js`, `toeic-script.js`, `toeic-art.js`, `tests/toeic-NN.js`): the TOEIC button in Exam prep. Three original 200-question tests (Parts 1–7), part practice, a real-style mock (Listening plays once by itself, Reading 75 minutes with auto-submit) and an estimated 10–990 score. Part 1 pictures are drawn in SVG. Audio is pre-recorded with Kokoro (US and UK voices) by `tools/toeic-audio.mjs` and `tools/toeic-audio.py`.

## Cấu trúc / Layout

- `index.html` – trang chính / main page
- `vocab.js`, `grammar.js`, `readings*.js`, `practice.js`, `games2.js`, `arcade.js`, `writing-drills.js` – nội dung và bài tập / content and exercises
- `exams.js`, `exam-*.js`, `tests/` – đề luyện thi / practice tests
- `c1-read.js`, `c1-listen.js`, `level-test.js`, `c1-plus.js` – mục Lên C1: bài đọc và nghe dài, bài kiểm tra tháng / C1 track: long reading and listening, monthly test
- `c1-read2.js`, `c1-listen2.js` – thêm 10 bài đọc và 10 bài nghe C1 / 10 more long readings and listenings
- `c1-tasks.js`, `c1-ws.js` – đề viết và nói C1, chấm bằng AI hoặc tự chấm / C1 writing and speaking tasks with AI or self-check marking
- `c1-game.js` – trò chơi từ C1 dùng từ khóa của các bài dài / word games built from the C1 lesson vocabulary
- `mistakes.js` – sổ lỗi sai chung / site-wide mistake notebook
- `cloud.js`, `api/sync.js`, `api/remind.js`, `api/_store.js` – đồng bộ tiến độ và nhắc học / progress sync and daily reminder
- `web-features.js` – micro, chấm AI và cài app khi chạy trên web / mic, AI feedback and install on the web
- `ai-lab.js` – trang Luyện AI: hội thoại, bài tập theo lỗi, đặt câu, tóm tắt, đề AI, lịch sử / AI practice page
- `ai-log.js` – lịch sử chấm AI và so sánh hai lần viết / AI marking history
- `work.js`, `work-data.js` – Tiếng Anh công việc / English at work
- `ai-card.js` – bảng điểm AI cho bài viết và nói / AI score card
- `api/_llm.js` – kết nối cổng API / gateway client
- `api/grade.js` – hàm Vercel chấm bài bằng AI / Vercel function for AI feedback
- `sw.js`, `manifest.webmanifest`, `icons/` – app cài được và dùng offline / installable offline app

### Bloom English nâng cấp · 2026-12-30

- Lộ trình mỗi ngày khớp mục tiêu 10, 15, 20, 30, 45 hoặc 60 phút; giữ nguyên cơ chế ưu tiên từ đến hạn, lỗi sai, bài kiểm tra tháng và lộ trình 48 tuần.
- Luyện AI có chế độ rảnh tay (tự gửi sau khoảng hai giây ngừng nói), chỉ bật khi người học chủ động chọn; nhận dạng và giọng phản hồi dùng khả năng có sẵn của thiết bị. AI chấm bản chữ, không phải âm vị.
- Phòng luyện → Ứng dụng C1: 24 câu chọn từ và đặt câu, 12 bài nghe suy luận/chép lời/shadowing, viết theo bản gốc–bản sửa, 12 chủ đề phản biện và 12 tình huống giáo viên. Dữ liệu luyện mới đi vào tiến độ riêng và lịch sử AI/sổ lỗi hiện có. Đây là luyện tập, không phải chứng nhận trình độ chính thức.
- Kiểm tra tháng có 6 bộ luân phiên (cùng cấu trúc, không phải các đề đã hiệu chuẩn psychometric).
- Young Learners: quy trình GitHub Actions tạo MP3 cho đúng 200 Listening Part dùng Kokoro-82M, British English, giọng Emma/George. Kịch bản lấy trực tiếp từ bộ đề đã có, không tạo lại nội dung hoặc thay đổi đáp án. Chỉ publish manifest khi đủ file, kiểm tra hash lời thoại, codec và duration. Các Part chưa có file tiếp tục dùng giọng thiết bị. Khi workflow này hoàn tất, workflow bổ sung tạo MP3 giám khảo và các bài nghe UK/US mới; bài giọng Úc vẫn dùng thiết bị khi không có audio thu sẵn.
- Test cục bộ: `node tools/test-applied.cjs` (lộ trình, các màn luyện, cấu trúc đề). Workflow âm thanh: `British English listening audio` và `Examiner and advanced listening audio` trong GitHub Actions. Cần kiểm tra tai người chất lượng phát âm để sử dụng như bài luyện Cambridge; tất cả nội dung tự soạn, không phải audio chính thức của Cambridge.

### Young Learners audio — chất lượng và mô phỏng nghe

- Mỗi Part có người dẫn đề AI Anh–Anh riêng (Isabella), hai giọng hội thoại (George/Emma), hướng dẫn, ví dụ đã đọc, năm câu đánh số và khoảng nghỉ làm bài. Giọng nhân vật là giọng tổng hợp, không phải diễn viên trẻ em hoặc bản thu chính thức Cambridge.
- MP3 phiên bản 3 ghi rõ điểm bắt đầu phần câu hỏi; thi thử tự phát lại phần câu hỏi lần hai trên cùng phần tử audio, không phát lại ví dụ. Luyện từng Part vẫn nghe lại tùy ý, có tốc độ chậm và lời thoại. Khi mạng lỗi, lượt phát lỗi được hoàn lại; giọng thiết bị chỉ là lựa chọn dự phòng.
- 101 chuỗi đánh vần được tổng hợp từng chữ với khoảng ngắt riêng, kể cả tên chữ Anh–Anh (zed, aitch). Tốc độ hội thoại điều chỉnh riêng Movers/Flyers. Các câu giám khảo bị gắn cờ được tổng hợp lại; mạo từ trong câu hỏi về địa điểm được sửa, không tác động đáp án Reading/Listening hay tiến độ.
- Quy trình phát hành: chạy `British English listening audio` trên nhánh nâng cấp (hoặc chạy thủ công trên một nhánh kiểm thử), kiểm tra đủ 200 file và toàn bộ MP3 giám khảo trước khi đưa nhánh đã kiểm tra lên main. Workflow production xác thực MP3 trên Vercel. `node tools/test-young-audio-routing.cjs` kiểm thử định tuyến 200 Part, hai lượt nghe/fallback; `node tools/test-young-quality-data.cjs` kiểm tra cấu trúc. Kiểm tra tai người vẫn cần để xác nhận ngữ điệu và độ tự nhiên.

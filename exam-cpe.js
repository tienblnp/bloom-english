/* Bloom English: luyện thi Cambridge C2 Proficiency (nội dung soạn mới, mô phỏng định dạng đề). Các đề nằm trong tests/cpe-NN.js và tải khi cần. */
window.EXAM_DATA=window.EXAM_DATA||{};
window.EXAM_DATA.cpe={
name:['Cambridge C2 Proficiency','Cambridge C2 Proficiency'],
short:'C2 Proficiency',
overview:{
 intro:['C2 Proficiency (trước đây là CPE) là chứng chỉ cao nhất của Cambridge, gồm 4 bài thi, tổng khoảng 4 giờ, thi trên giấy hoặc trên máy với cùng định dạng. Phần Nói thi theo cặp với một thí sinh khác.','C2 Proficiency (formerly CPE) is Cambridge\'s highest qualification: four papers, about 4 hours in total, on paper or computer with the same format. Speaking is taken in pairs.'],
 rows:[
  ['Đọc & Use of English','Reading & Use of English','90 phút','7 phần, 53 câu: (1) trắc nghiệm điền từ, (2) điền từ tự do, (3) biến đổi từ, (4) viết lại câu với từ khóa (3–8 từ), (5) trắc nghiệm bài dài, (6) điền đoạn văn bị bỏ (1 đoạn thừa), (7) nối thông tin.','7 parts, 53 questions: MC cloze, open cloze, word formation, key word transformations (3–8 words), multiple choice, gapped text, multiple matching.'],
  ['Viết','Writing','90 phút','Phần 1: bài luận bắt buộc tóm tắt và đánh giá hai văn bản ngắn (240–280 từ). Phần 2: chọn 1 trong 3: bài báo, thư, báo cáo hoặc bài đánh giá (280–320 từ).','Part 1: compulsory essay summarising and evaluating two short texts (240–280 words). Part 2: one of article, letter, report or review (280–320 words).'],
  ['Nghe','Listening','≈40 phút','4 phần, 30 câu, mỗi bài nghe 2 lần: (1) 3 đoạn ngắn, mỗi đoạn 2 câu trắc nghiệm, (2) điền 9 câu từ một bài nói, (3) trắc nghiệm phỏng vấn 5 câu, (4) nối thông tin 5 người nói (2 nhiệm vụ).','4 parts, 30 questions, each heard twice: three short extracts, sentence completion (9), interview MC (5), multiple matching with 5 speakers (2 tasks).'],
  ['Nói','Speaking','16 phút / cặp','3 phần: phỏng vấn, thảo luận cặp có tranh và ra quyết định, nói một mình 2 phút theo thẻ gợi ý rồi thảo luận mở rộng.','3 parts: interview, collaborative task with pictures and a decision, 2-minute long turn from a prompt card followed by discussion.']],
 score:['Kết quả theo Cambridge English Scale. Đọc, Use of English, Viết, Nghe, Nói mỗi phần chiếm 20%. Từ 200 đến 212 đạt C2 (Grade C), 213–219 là Grade B, 220–230 là Grade A. Từ 180 đến 199 nhận chứng chỉ C1.','Results use the Cambridge English Scale. Reading, Use of English, Writing, Listening and Speaking each count 20%. 200–212 = C2 (Grade C), 213–219 = Grade B, 220–230 = Grade A; 180–199 = C1 certificate.'],
 tips:[
  ['Use of English ở C2 kiểm tra rất kỹ collocation, thành ngữ và sắc thái giữa các từ gần nghĩa. Hãy học theo cụm và ghi lại cả câu ví dụ.','C2 Use of English tests collocations, idioms and fine distinctions between near-synonyms; learn chunks with example sentences.'],
  ['Phần 4 (viết lại câu) mỗi câu 2 điểm, chấm từng nửa câu và cho phép 3–8 từ. Các cấu trúc hay gặp: đảo ngữ, bị động tường thuật, thành ngữ.','Part 4 gives 2 marks per item with partial credit and allows 3–8 words; expect inversion, passive reporting and idioms.'],
  ['Đọc phần 6: có một đoạn thừa. Đọc toàn bài trước để nắm mạch lập luận, rồi tìm liên kết về đại từ, thời gian và ý ở cả trước lẫn sau chỗ trống.','Reading Part 6 has one extra paragraph: read the whole text for the argument first, then check links before and after each gap.'],
  ['Viết phần 1: phải tóm tắt ý chính của CẢ HAI văn bản bằng lời của mình, đánh giá chúng và nêu ý kiến riêng. Chép nguyên câu trong đề sẽ bị trừ điểm.','Writing Part 1: summarise the key points of BOTH texts in your own words, evaluate them and add your own view; copying loses marks.'],
  ['Nghe phần 1 và 3 hỏi về thái độ, ý kiến và hàm ý nhiều hơn là chi tiết. Chú ý những từ như "admittedly", "I\'m not convinced", "to be fair".','Listening Parts 1 and 3 test attitude, opinion and implication more than facts; listen for signals like "admittedly" or "I\'m not convinced".'],
  ['Nói phần 3: nói liền mạch 2 phút, có mở bài, phát triển ý theo thẻ gợi ý và tự thêm ý riêng, rồi kết luận ngắn.','Speaking Part 3: talk for two minutes with a clear opening, develop the card ideas and your own, and round off briefly.']]
},
rubric:{name:['Tiêu chí chấm Cambridge Writing C2 (mỗi tiêu chí 0–5)','Cambridge C2 Writing criteria (0–5 each)'],items:[
 ['Content','Mọi nội dung đều liên quan đến đề, người đọc được cung cấp đầy đủ thông tin; ở Phần 1 phải nêu đủ ý chính của cả hai văn bản.','All content is relevant and the reader is fully informed; in Part 1 the key points of both texts are covered.'],
 ['Communicative Achievement','Dùng quy ước thể loại một cách thuần thục và linh hoạt, giữ được sự chú ý của người đọc, truyền đạt ý tưởng phức tạp một cách thuyết phục.','Uses genre conventions with sophistication and flexibility; holds the reader\'s attention; communicates complex ideas convincingly.'],
 ['Organisation','Bài liền mạch, tổ chức chặt, dùng nhiều phương tiện liên kết và mẫu tổ chức một cách tinh tế, gần như không thấy được.','Impressively organised and coherent, using a wide range of cohesive devices and organisational patterns with complete flexibility.'],
 ['Language','Từ vựng rất phong phú, kể cả từ ít gặp, dùng chính xác về sắc thái; ngữ pháp đa dạng, tự nhiên, gần như không lỗi.','A wide range of vocabulary, including less common lexis, used with precision and style; a wide range of grammar used with full control and flexibility.']]},
srubric:{name:['Tiêu chí chấm Cambridge Speaking C2','Cambridge C2 Speaking criteria'],items:[
 ['Grammatical Resource','Dùng linh hoạt nhiều cấu trúc phức tạp, kiểm soát tốt, gần như không lỗi.','Maintains control of a wide range of grammatical forms and uses them with flexibility.'],
 ['Lexical Resource','Từ vựng rộng và chính xác để diễn đạt sắc thái, dùng thành ngữ và cách nói tự nhiên.','Uses a wide range of appropriate vocabulary with flexibility to give and exchange views on unfamiliar and abstract topics.'],
 ['Discourse Management','Lời nói dài, mạch lạc, phát triển ý trọn vẹn và có cấu trúc rõ, liên kết đa dạng.','Produces extended stretches of language with flexibility and ease; contributions are relevant, coherent and fully developed.'],
 ['Pronunciation','Ngữ điệu, trọng âm và âm đơn tự nhiên, luôn dễ hiểu, dùng ngữ điệu để truyền tải sắc thái.','Is intelligible; uses intonation, stress and individual sounds to convey finer shades of meaning.'],
 ['Interactive Communication','Tương tác tự nhiên và tinh tế, khởi xướng, phát triển ý của người khác và dẫn dắt cuộc thảo luận đến kết quả.','Interacts with ease by skilfully interweaving contributions into the conversation; widens the scope of the interaction and negotiates towards an outcome.']]},
tests:[]
};

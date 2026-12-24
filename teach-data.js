/* Bloom English: four more topics for "Công việc", for teachers (same shape as work-data.js).  */
(window.WORK_TOPICS=window.WORK_TOPICS||[]).push(
{id:'tclass',ic:'🏫',t:['Giáo viên: điều khiển lớp','Teachers: running a class'],d:['Mở đầu tiết học, ra hướng dẫn, giữ trật tự và kết thúc lớp.','Start a lesson, give instructions, keep order and finish well.'],
groups:[
['Hướng dẫn rõ ràng','Clear instructions',[
 ["Eyes on me, please. I'll explain this once, and then you'll try it.","Các em nhìn lên đây. Cô nói một lần, rồi các em tự làm.","Nói trước việc sẽ xảy ra để học sinh chú ý"],
 ["You have five minutes. Work in pairs, and write down two ideas.","Các em có 5 phút. Làm theo cặp và ghi lại hai ý.","Thời gian, hình thức, sản phẩm: ba thứ cần có"],
 ["Before you start, who can tell me what to do first?","Trước khi làm, ai nói lại được bước đầu tiên?","Tốt hơn hỏi \"Do you understand?\""],
 ["Don't worry about spelling for now. Just get your ideas down.","Chưa cần lo chính tả. Cứ viết ý ra đã.","get something down = ghi ra"]]],
['Giữ lớp tập trung','Keeping the class on task',[
 ["I'll wait until everyone is ready.","Cô sẽ đợi đến khi cả lớp sẵn sàng.","Bình tĩnh, không cần lớn tiếng"],
 ["Minh, I need you to put the phone away, please.","Minh, em cất điện thoại đi nhé.","I need you to... rõ ràng mà vẫn lịch sự"],
 ["Let's keep the noise down so everyone can think.","Mình nói nhỏ lại để cả lớp suy nghĩ được.","Nêu lý do giúp học sinh hợp tác"],
 ["You can choose: work quietly here, or move to the front with me.","Em chọn nhé: ngồi đây làm yên lặng, hoặc lên bàn đầu với cô.","Cho hai lựa chọn mà giáo viên đều chấp nhận"]]],
['Kết thúc tiết học','Finishing the lesson',[
 ["Let's wrap up. What is one thing you learned today?","Mình kết thúc nhé. Hôm nay em học được điều gì?","wrap up = kết thúc, tổng kết"],
 ["Please save your work, log off and push your chairs in.","Các em lưu bài, đăng xuất và đẩy ghế vào.","log off = đăng xuất khỏi máy"],
 ["If you didn't finish, that's fine. We'll pick it up next time.","Chưa xong cũng không sao. Tiết sau mình làm tiếp.","pick up = tiếp tục từ chỗ dừng"]]]],
model:{t:'Starting a computer lesson',tv:'Mở đầu một tiết Tin học',p:`Teacher: Good morning, everyone. Please leave your screens off for a moment and look at the board. Today we're going to make a short quiz in Scratch, and by the end of the lesson you'll have one question that works.

Student: Do we have to work alone?

Teacher: No, in pairs. One of you is the driver, so you use the mouse. The other is the navigator, so you read the steps and check for mistakes. After ten minutes, you'll swap.

Student: What if it doesn't work?

Teacher: Good question. First, read your code out loud to your partner. If that doesn't help, compare it with the example on the board. Then put your hand up. Now, before we start, who can remind me what the navigator does?

Student: Reads the steps and looks for mistakes.

Teacher: Exactly. You may turn your screens on. You have ten minutes, starting now.`,notes:['Nêu mục tiêu bằng một sản phẩm cụ thể: "one question that works".','Giao vai rõ ràng trước khi mở máy.','Cho học sinh ba cách tự xử lý trước khi giơ tay.','Kiểm tra hiểu bài bằng cách nhờ học sinh nhắc lại.']},
quiz:[
 {q:"Which question checks understanding best?",o:["What will you do first?","Do you understand?","Is everything OK?","Any questions?"],a:0,e:'Học sinh phải nói lại việc cần làm, nên bạn biết các em hiểu hay chưa.'},
 {q:"Please ___ off your computers before you leave.",o:['log','lock','lose','let'],a:0,e:'log off = đăng xuất.'},
 {q:"You ___ ten minutes to finish the task.",o:['have','are','take','do'],a:0,e:'You have + thời gian: cách nói tự nhiên khi giao việc.'},
 {q:"Work ___ pairs and compare your answers.",o:['in','by','with','on'],a:0,e:'in pairs, in groups.'},
 {q:"Let's keep the noise ___.",o:['down','low','under','less'],a:0,e:'keep the noise down = giữ trật tự.'},
 {q:"We'll pick this ___ next lesson.",o:['up','on','out','off'],a:0,e:'pick something up = làm tiếp từ chỗ đang dừng.'}],
write:{t:['Viết lời mở đầu tiết học','Write a lesson opening'],task:"Write what you would say in the first three minutes of a lesson you teach. Include the goal, how students will work, how long they have, and one question to check that they understand.",tv:'Viết lời bạn sẽ nói trong 3 phút đầu của một tiết học: mục tiêu, hình thức làm việc, thời gian và một câu kiểm tra hiểu bài.',words:'100-150'},
talk:{t:['Lớp học có nhiều kiểu học sinh','A lively class'],own:'a primary or secondary classroom: the AI plays three different students, one at a time and named in each turn (one confused, one distracted, one who finished early), and the learner is the teacher'}},

{id:'tict',ic:'🖥️',t:['Giáo viên: tiết Tin học','Teachers: computing lessons'],d:['Thuật ngữ và câu nói khi dạy Tin, khi máy gặp sự cố và khi nói về an toàn mạng.','Terms and phrases for computing lessons, computer problems and online safety.'],
groups:[
['Hướng dẫn thao tác','Explaining steps',[
 ["Right-click on the folder and choose Rename.","Nhấp chuột phải vào thư mục và chọn Đổi tên.","right-click on something"],
 ["Drag the block into the script area and snap it under the first one.","Kéo khối lệnh vào vùng viết lệnh và ghép dưới khối đầu.","snap = ghép khớp vào nhau"],
 ["Scroll down until you see the Submit button.","Cuộn xuống đến khi thấy nút Nộp bài.","scroll down / up"],
 ["Save the file with your name and class in the title.","Lưu tệp, đặt tên có họ tên và lớp.","save the file as... = lưu với tên"]]],
['Khi máy gặp sự cố','When something goes wrong',[
 ["Your screen has frozen. Give it a minute before you press anything.","Máy em bị đơ rồi. Đợi một phút, đừng bấm gì cả.","freeze - froze - frozen"],
 ["Try refreshing the page. If that doesn't work, let me know.","Thử tải lại trang. Nếu không được thì báo cô.","Câu mẫu: thử bước 1, rồi báo lại"],
 ["Is the cable plugged in properly?","Dây đã cắm chặt chưa?","plugged in = đã cắm"],
 ["Let's swap to another computer, and I'll look at this one later.","Em đổi sang máy khác, lát cô xem máy này.","swap to = đổi sang"]]],
['Tư duy lập trình và an toàn mạng','Coding and online safety',[
 ["An algorithm is a set of steps for solving a problem.","Thuật toán là một chuỗi các bước để giải quyết vấn đề.","Định nghĩa ngắn, dễ nhớ"],
 ["There's a bug somewhere. Let's test it one step at a time.","Có lỗi ở đâu đó. Mình thử từng bước một.","bug = lỗi; debug = tìm và sửa lỗi"],
 ["Never share your password, not even with a close friend.","Đừng bao giờ cho ai biết mật khẩu, kể cả bạn thân.","not even = kể cả... cũng không"],
 ["Check where the information comes from before you believe it.","Kiểm tra nguồn trước khi tin một thông tin.","source = nguồn"]]]],
model:{t:'Fixing a bug together',tv:'Cùng học sinh tìm lỗi chương trình',p:`Student: Miss, my cat won't stop moving. It just goes off the screen.

Teacher: OK, let's find out why. Can you read me your code from the top?

Student: When the flag is clicked, forever, move ten steps.

Teacher: Good. So what does "forever" tell the computer to do?

Student: To keep going. Oh! It never stops.

Teacher: That's right. You've just found the bug yourself. Now, what do you want the cat to do when it reaches the edge?

Student: Turn around and come back.

Teacher: Have a look in the Motion blocks. There is one that will help you. Add it, test it, and then tell your partner what changed.

Student: It works! It bounces now.

Teacher: Well done. Save it, and try changing the number of steps. What do you think will happen?`,notes:['Giáo viên hỏi thay vì sửa hộ.','"Read me your code" giúp học sinh tự thấy lỗi.','Khen việc cụ thể: "You\'ve just found the bug yourself."','Kết thúc bằng một câu hỏi dự đoán.']},
quiz:[
 {q:"My computer has ___. Nothing happens when I click.",o:['frozen','freezed','froze','freezing'],a:0,e:'has + V3: freeze, froze, frozen.'},
 {q:"A mistake in a program is called a ___.",o:['bug','hole','fail','miss'],a:0,e:'bug = lỗi trong chương trình.'},
 {q:"Try ___ the page and see if it loads.",o:['refreshing','refresh to','to refreshing','refreshed'],a:0,e:'try + V-ing = thử một cách xem có hiệu quả không.'},
 {q:"Drag the picture ___ the slide.",o:['onto','at','through','for'],a:0,e:'onto = lên trên bề mặt.'},
 {q:"A set of steps for solving a problem is ___.",o:['an algorithm','a variable','a browser','a keyboard'],a:0,e:'algorithm = thuật toán. variable = biến.'},
 {q:"Never share your password, not ___ with a friend.",o:['even','also','only','yet'],a:0,e:'not even = kể cả... cũng không.'}],
write:{t:['Viết hướng dẫn thao tác','Write step-by-step instructions'],task:"Write instructions for students who are using a program for the first time (for example, making a slide show or a simple Scratch project). Use numbered steps, and say what to do if something goes wrong.",tv:'Viết hướng dẫn cho học sinh lần đầu dùng một phần mềm. Đánh số các bước và nói cách xử lý khi gặp lỗi.',words:'120-180'},
talk:{t:['Học sinh gặp sự cố máy tính','A student with a computer problem'],own:'a computer lab: the AI is a worried student whose computer has frozen just before a project is due, then whose file seems to be missing; the learner is the teacher who must help step by step'}},

{id:'tparent',ic:'👨‍👩‍👧',t:['Giáo viên: nhận xét và phụ huynh','Teachers: feedback and parents'],d:['Nhận xét học sinh, viết thư và nói chuyện với phụ huynh đang lo hoặc chưa hài lòng.','Give feedback, write to parents and handle worried or unhappy parents.'],
groups:[
['Nhận xét học sinh','Student feedback',[
 ["Your explanation is clear. To improve it, add an example.","Phần giải thích của em rõ. Thêm ví dụ thì sẽ hay hơn.","Khen điểm cụ thể, rồi một bước tiếp theo"],
 ["She has made steady progress in her problem-solving skills.","Em ấy tiến bộ đều về kỹ năng giải quyết vấn đề.","make steady progress in"],
 ["He is a capable student who sometimes rushes his work.","Em ấy có năng lực, đôi khi làm hơi vội.","Nói về việc làm, không phán xét con người"],
 ["I'd encourage him to check his work before handing it in.","Tôi khuyến khích em kiểm tra bài trước khi nộp.","hand in = nộp bài"]]],
['Viết cho phụ huynh','Writing to parents',[
 ["I'm writing to let you know how Linh is getting on in class.","Tôi viết để báo tình hình học tập của Linh.","get on = tiến triển, học hành ra sao"],
 ["I've noticed that he has been rather quiet over the past two weeks.","Tôi để ý hai tuần nay em khá trầm.","Nêu điều quan sát được, chưa kết luận"],
 ["Would you be available for a short call this week?","Tuần này anh chị có tiện nói chuyện qua điện thoại một chút không?","Lịch sự, cho phụ huynh lựa chọn"]]],
['Khi phụ huynh chưa hài lòng','When a parent is unhappy',[
 ["Thank you for telling me. I can see why you're concerned.","Cảm ơn anh chị đã cho tôi biết. Tôi hiểu vì sao anh chị lo.","Ghi nhận trước, giải thích sau"],
 ["Let me explain how the grade was worked out.","Để tôi giải thích cách tính điểm.","work out = tính ra"],
 ["What we both want is for her to feel confident again.","Điều cả hai bên muốn là em tự tin trở lại.","Tìm mục tiêu chung"],
 ["Here's what I suggest we do over the next two weeks.","Đây là việc tôi đề nghị mình làm trong hai tuần tới.","Kết thúc bằng kế hoạch cụ thể"]]]],
model:{t:'A message to a parent',tv:'Thư gửi phụ huynh về việc học của con',p:`Dear Mrs Tran,

I'm writing to let you know how Khoa is getting on in computing this term. He asks thoughtful questions, and his last project showed real imagination.

I have also noticed that he has missed three homework tasks this month. When I spoke to him, he said that he starts them but loses track of time. I don't think this is a lack of effort, but it is beginning to affect his marks.

Here is what I suggest. For the next two weeks, Khoa will write each task in his planner before he leaves the classroom, and I will check it. It would help if you could look at the planner with him in the evening for five minutes.

Would you be available for a short call on Thursday or Friday? I'd be glad to hear how things look from home.

Kind regards,
Ms Le`,notes:['Mở đầu bằng điều tốt và cụ thể.','Nêu sự việc bằng con số: "three homework tasks", không dán nhãn "lazy".','Đề xuất có thời hạn và nói rõ ai làm gì.','Kết thư bằng lời mời trao đổi hai chiều.']},
quiz:[
 {q:"Which sentence is best in a report to parents?",o:["He sometimes rushes and misses small details.","He is careless.","He never listens.","He is a lazy boy."],a:0,e:'Mô tả hành vi cụ thể, không dán nhãn học sinh.'},
 {q:"She has ___ steady progress this term.",o:['made','done','taken','got'],a:0,e:'make progress.'},
 {q:"Please hand ___ your homework by Friday.",o:['in','on','to','up'],a:0,e:'hand in = nộp bài.'},
 {q:"How is my son ___ in your class?",o:['getting on','going up','taking on','coming out'],a:0,e:'get on = tình hình học tập, tiến triển.'},
 {q:"A parent is upset about a grade. What do you say first?",o:["Thank you for telling me. I can see why you're concerned.","The grade is correct.","That's not my problem.","You should ask your son."],a:0,e:'Ghi nhận cảm xúc trước rồi mới giải thích.'},
 {q:"I'd encourage her ___ more questions in class.",o:['to ask','asking','ask','to asking'],a:0,e:'encourage somebody to do something.'}],
write:{t:['Viết thư cho phụ huynh','Write to a parent'],task:"Write a message to the parent of a student whose behaviour or results have changed recently (use an invented name). Say something positive, describe what you have noticed, suggest a plan and invite a reply.",tv:'Viết thư cho phụ huynh của một học sinh (dùng tên tự đặt) có thay đổi gần đây: nêu điểm tốt, điều bạn quan sát, kế hoạch và lời mời trao đổi.',words:'140-190'},
talk:{t:['Gặp phụ huynh chưa hài lòng','Meeting an unhappy parent'],own:'a parent-teacher meeting: the AI is a parent who is upset about a low grade, interrupts at first and calms down only if the teacher listens and proposes a clear plan; the learner is the teacher'}},

{id:'tpres',ic:'🎤',t:['Giáo viên: họp và thuyết trình','Teachers: meetings and presenting'],d:['Chia sẻ trong họp tổ, dự giờ, và trình bày đề tài nghiên cứu.','Share in staff meetings, talk about observed lessons and present research.'],
groups:[
['Trong họp tổ','In staff meetings',[
 ["Could I add something to what David said?","Tôi bổ sung ý của David một chút được không?","Xin phép chen vào lịch sự"],
 ["In my Year 5 class, this worked better than I expected.","Ở lớp 5 của tôi, cách này hiệu quả hơn tôi nghĩ.","Year 5 (Anh) = Grade 4 (Mỹ), gần đúng theo tuổi"],
 ["Can we agree on who will prepare the materials?","Mình thống nhất ai chuẩn bị tài liệu nhé?","Chốt việc và người làm"],
 ["I see it slightly differently, if you don't mind me saying so.","Tôi nhìn hơi khác một chút, nếu bạn không phiền.","Bất đồng nhẹ nhàng"]]],
['Dự giờ và góp ý','Observing and giving feedback',[
 ["What went well was the way you grouped the students.","Điểm tốt là cách bạn chia nhóm học sinh.","What went well was..."],
 ["One thing you might try is giving them more time to think.","Bạn có thể thử cho các em thêm thời gian nghĩ.","might try: góp ý nhẹ"],
 ["How did you feel the lesson went?","Bạn thấy tiết dạy thế nào?","Để đồng nghiệp nói trước"]]],
['Trình bày nghiên cứu','Presenting research',[
 ["This study looks at how teachers use digital tools in primary schools.","Nghiên cứu này tìm hiểu cách giáo viên dùng công cụ số ở tiểu học.","This study looks at / examines"],
 ["I'll begin with the background, and then move on to the method.","Tôi bắt đầu với bối cảnh, rồi đến phương pháp.","Báo trước cấu trúc bài nói"],
 ["As you can see from this chart, the results were mixed.","Như biểu đồ này cho thấy, kết quả không đồng nhất.","mixed results = có tốt có chưa tốt"],
 ["That's a fair question. The short answer is that we don't know yet.","Câu hỏi rất hợp lý. Nói ngắn gọn là chúng tôi chưa biết.","Thành thật khi chưa có câu trả lời"]]]],
model:{t:'Two minutes about a project',tv:'Hai phút trình bày một đề tài',p:`Good afternoon, and thank you for coming. My project looks at a simple question: what helps teachers to use technology with confidence?

I'll begin with the problem, then explain what I did, and finish with two suggestions.

Many schools buy new equipment, but teachers are often left to learn it alone. In my own school, I noticed that the same three people answered everyone's questions. That made me curious.

So I interviewed a small group of teachers and visited their lessons. Because the group was small, I can't claim that the findings are true for every school. Even so, one pattern was clear. Teachers who could practise with a colleague tried new tools sooner than those who only attended a workshop.

This leads me to two suggestions. First, give teachers a partner, not just a manual. Second, protect one hour a month for practice.

Thank you. I'd be happy to take any questions.`,notes:['Mở bằng một câu hỏi đơn giản, không đọc lại tên đề tài dài.','Báo trước cấu trúc: problem, what I did, two suggestions.','Nói rõ giới hạn: "Because the group was small, I can\'t claim..."','Kết bằng hai đề xuất ngắn, dễ nhớ.']},
quiz:[
 {q:"This study ___ how students learn to code.",o:['looks at','looks after','looks like','looks up to'],a:0,e:'look at = tìm hiểu, xem xét. look after = chăm sóc.'},
 {q:"I'll begin with the background and then move ___ to the results.",o:['on','up','in','over'],a:0,e:'move on to = chuyển sang phần tiếp theo.'},
 {q:"The results were ___: some classes improved, others did not.",o:['mixed','mixing','confused','double'],a:0,e:'mixed results = kết quả không đồng nhất.'},
 {q:"Which is the most polite way to disagree?",o:["I see it slightly differently.","You're wrong.","No way.","That's nonsense."],a:0,e:'slightly làm câu nhẹ đi.'},
 {q:"The sample was small, ___ we should be careful with the findings.",o:['so','because','although','unless'],a:0,e:'so nối nguyên nhân với kết quả.'},
 {q:"I'd be happy to ___ any questions.",o:['take','do','make','have to'],a:0,e:'take questions = nhận câu hỏi từ người nghe.'}],
write:{t:['Viết đoạn giới thiệu đề tài','Introduce a project'],task:"Write a short introduction for a talk about a project or research topic of yours. Say what question it asks, why it matters, what you did or plan to do, and one limit of the work.",tv:'Viết phần mở đầu cho bài nói về một đề tài của bạn: câu hỏi nghiên cứu, vì sao quan trọng, bạn đã hoặc sẽ làm gì, và một giới hạn.',words:'130-180'},
talk:{t:['Hỏi đáp sau thuyết trình','Questions after a talk'],own:'the question session after a research talk: the AI is a friendly but sharp committee member who asks about the method, the small sample and the practical value; the learner is the presenter'}}
);

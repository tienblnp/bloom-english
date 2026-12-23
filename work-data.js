/* Bloom English: content of the "Công việc" page (written for this site).
   Topic: id, ic, t [vi,en], d [vi,en], groups [[title vi, title en, [[phrase, meaning vi, note vi]]]], model {t, tv, p, notes [vi]},
   quiz [{q, o:[4], a, e}] , write {t [vi,en], task, tv, words}, talk {t [vi,en], own (situation for the role-play)} */
window.WORK_TOPICS=[
{id:'email',ic:'✉️',t:['Email','Emails'],d:['Mở đầu, nhờ vả, nhắc việc và báo tin không vui mà vẫn lịch sự.','Open, ask, chase and give bad news politely.'],
groups:[
['Mở đầu và nêu lý do','Opening and purpose',[
 ["I'm writing to follow up on our call last week.","Tôi viết để tiếp nối cuộc gọi tuần trước.","follow up on = tiếp tục xử lý việc đã nói"],
 ["Just a quick note to let you know that the report is ready.","Tôi viết ngắn để báo rằng báo cáo đã xong.","Thân thiện, hợp với đồng nghiệp"],
 ["Further to your email of 3 May, please find the figures attached.","Theo email ngày 3 tháng 5 của bạn, tôi gửi kèm số liệu.","Trang trọng"],
 ["Thank you for getting back to me so promptly.","Cảm ơn bạn đã phản hồi nhanh như vậy.","promptly = nhanh chóng, đúng lúc"]]],
['Nhờ vả và nhắc việc','Requests and reminders',[
 ["I'd be grateful if you could send me the final version by Thursday.","Tôi rất cảm ơn nếu bạn gửi bản cuối trước thứ Năm.","by = trước hoặc vào hạn đó"],
 ["Would it be possible to bring the deadline forward?","Có thể dời hạn chót sớm lên không?","bring forward = dời sớm; push back = lùi lại"],
 ["I was wondering whether you'd had a chance to look at my proposal.","Không biết bạn đã có dịp xem đề xuất của tôi chưa.","Nhắc khéo, không gây áp lực"],
 ["Please let me know if anything is unclear.","Nếu có gì chưa rõ, bạn cứ cho tôi biết.","Tự nhiên hơn \"if you don't understand\""]]],
['Báo tin không vui và kết thư','Bad news and closing',[
 ["Unfortunately, we won't be able to meet the original date.","Rất tiếc, chúng tôi không thể kịp ngày ban đầu.","meet a date/deadline = kịp hạn"],
 ["I appreciate that this is not the news you were hoping for.","Tôi hiểu đây không phải tin bạn mong đợi.","appreciate that = hiểu và ghi nhận rằng"],
 ["To make up for the delay, we can offer free express delivery.","Để bù cho sự chậm trễ, chúng tôi có thể giao nhanh miễn phí.","make up for = bù đắp"],
 ["I look forward to hearing from you.","Tôi mong nhận được phản hồi của bạn.","look forward to + V-ing"]]]],
model:{t:'Delay to the training materials',tv:'Báo chậm tài liệu đào tạo',p:`Dear Ms Turner,

I'm writing to update you on the training materials we agreed to deliver on 14 June.

Unfortunately, one of our designers has been off sick, and we won't be able to finish the final module on time. I appreciate that this is inconvenient, particularly as your first session is only a week later.

To keep the disruption to a minimum, we will send the first three modules on 14 June as planned, and the last one by 18 June at the latest. That would still leave you three days to review everything before the session. If it would help, I would also be happy to walk your trainers through the materials online.

Please accept my apologies for the delay, and let me know whether this arrangement works for you.

Kind regards,
Minh Tran`,notes:['Nêu mục đích ngay câu đầu.','Báo tin xấu bằng "Unfortunately", kèm lý do ngắn.','Đưa ra phương án và mốc thời gian cụ thể trước khi xin lỗi lần cuối.','Kết bằng một câu hỏi để người nhận dễ trả lời.']},
quiz:[
 {q:"I look forward to ___ you at the conference.",o:['meeting','meet','have met','be meeting'],a:0,e:'"to" ở đây là giới từ, nên theo sau là V-ing.'},
 {q:"We need to ___ the meeting forward to Monday, as I'm away on Tuesday.",o:['bring','set','put off','call'],a:0,e:'bring forward = dời sớm lên. "put off" và "push back" là lùi lại.'},
 {q:"I'd be grateful if you ___ confirm your address.",o:['could','can to','will be','are'],a:0,e:'Mẫu lịch sự: I\'d be grateful if you could + động từ nguyên mẫu.'},
 {q:"Please find the invoice ___.",o:['attached','attaching','attach','to attach'],a:0,e:'please find attached = xin xem tệp đính kèm.'},
 {q:"We can offer a discount to ___ for the inconvenience.",o:['make up','make out','make over','make do'],a:0,e:'make up for = bù đắp cho.'},
 {q:"Which line is the most suitable reminder to a client?",o:["I was wondering whether you'd had a chance to review the contract.","Why haven't you read the contract?","You must read the contract today.","Read the contract, please, it is late."],a:0,e:'Câu gián tiếp với "I was wondering whether" lịch sự mà vẫn rõ ý.'}],
write:{t:['Viết email báo chậm tiến độ','Write an email about a delay'],task:"Your team promised a client a website by the end of this month, but testing has shown a serious problem and you need ten more days. Write an email to the client explaining the situation, offering a solution and asking for their agreement.",tv:'Báo khách hàng rằng website cần thêm 10 ngày, đưa giải pháp và xin họ đồng ý.',words:'150-200'},
talk:{t:['Gọi điện cho khách về việc chậm','Phone the client about it'],own:'phoning an unhappy client to explain that their website will be ten days late'}},
{id:'meeting',ic:'🗓️',t:['Họp','Meetings'],d:['Điều hành, nêu ý kiến, phản đối khéo và chốt việc.','Chair, give opinions, disagree tactfully and agree actions.'],
groups:[
['Điều hành cuộc họp','Running the meeting',[
 ["Shall we make a start?","Chúng ta bắt đầu nhé?","Tự nhiên hơn \"Let's begin the meeting\""],
 ["The aim of today's meeting is to agree on a budget.","Mục tiêu hôm nay là thống nhất ngân sách.","agree on + danh từ"],
 ["We're running short of time, so let's move on.","Chúng ta sắp hết giờ, nên chuyển sang mục tiếp theo.","run short of = sắp cạn"],
 ["Can we come back to that point later?","Ý này mình quay lại sau được không?","Gác một ý mà không phủ nhận nó"]]],
['Nêu ý kiến và phản đối','Opinions and disagreement',[
 ["The way I see it, the risk is manageable.","Theo cách tôi nhìn, rủi ro vẫn kiểm soát được.","Mềm hơn \"I think\""],
 ["I take your point, but I'm not entirely convinced.","Tôi hiểu ý bạn, nhưng tôi chưa hoàn toàn bị thuyết phục.","Công nhận trước, phản đối sau"],
 ["I see where you're coming from; however, the data suggests otherwise.","Tôi hiểu vì sao bạn nghĩ vậy, nhưng dữ liệu lại cho thấy điều khác.","otherwise = ngược lại"],
 ["Could you elaborate on that?","Bạn nói rõ hơn được không?","elaborate on = giải thích kỹ"]]],
['Làm rõ và chốt việc','Checking and closing',[
 ["If I've understood correctly, you're suggesting we wait.","Nếu tôi hiểu đúng, bạn đề nghị chúng ta chờ.","Dùng để xác nhận lại"],
 ["So, to sum up, we've agreed on two actions.","Tóm lại, chúng ta đã thống nhất hai việc.","action = việc cần làm sau họp"],
 ["Who's going to take the lead on this?","Ai sẽ phụ trách chính việc này?","take the lead on = dẫn dắt"],
 ["I'll circulate the minutes this afternoon.","Chiều nay tôi sẽ gửi biên bản cho mọi người.","minutes = biên bản họp"]]]],
model:{t:'Should we delay the launch?',tv:'Có nên lùi ngày ra mắt?',p:`Anna: Right, shall we make a start? The aim today is to decide whether we launch on the first of March or wait two weeks.

Ben: The way I see it, waiting is risky. Our main competitor is releasing something similar in mid-March.

Linh: I take your point, Ben, but I'm not entirely convinced. The last round of testing found eleven bugs, and three of them affect payments.

Ben: If I've understood correctly, those three could be fixed this week, though?

Linh: Two of them, yes. The third depends on our payment provider, and they haven't given us a date yet.

Anna: So what if we launched on the first, but only to existing customers? That would limit the damage if something went wrong.

Linh: I could live with that, provided we tell them it's an early version.

Anna: Great. So, to sum up: a limited launch on the first, and a full launch two weeks later. Linh, could you take the lead on the message to customers? I'll circulate the minutes this afternoon.`,notes:['"I take your point, but…" công nhận ý người khác trước khi phản đối.','"what if we launched…" là cách đề xuất phương án trung gian.','"I could live with that, provided…" là đồng ý có điều kiện.','Người chủ trì chốt lại quyết định và người phụ trách.']},
quiz:[
 {q:"I'll ___ the minutes to everyone after the meeting.",o:['circulate','circle','rotate','surround'],a:0,e:'circulate the minutes = gửi biên bản cho mọi người.'},
 {q:"Could you ___ on what you mean by \"flexible\"?",o:['elaborate','enlarge up','explain','detail'],a:0,e:'elaborate on = nói rõ hơn. "explain" không đi với "on" ở đây.'},
 {q:"I ___ your point, but the budget is fixed.",o:['take','catch up','hold','bring'],a:0,e:'I take your point = tôi hiểu và ghi nhận ý bạn.'},
 {q:"We're running ___ of time.",o:['short','little','less','small'],a:0,e:'run short of = sắp hết.'},
 {q:"I could live with that, ___ we review it in June.",o:['provided','unless','despite','whereas'],a:0,e:'provided (that) = với điều kiện là.'},
 {q:"Which reply disagrees most tactfully?",o:["I see where you're coming from, but have we considered the cost?","You're wrong about the cost.","That makes no sense.","No, we can't do that."],a:0,e:'Công nhận quan điểm rồi nêu lo ngại dưới dạng câu hỏi.'}],
write:{t:['Viết tóm tắt cuộc họp','Write a meeting summary'],task:"You chaired a meeting about moving the team to a four-day week. Write a short summary for colleagues who could not attend: the main arguments, what was decided, and who will do what by when.",tv:'Tóm tắt cuộc họp về tuần làm việc 4 ngày: ý kiến chính, quyết định, ai làm gì và hạn.',words:'150-200'},
talk:{t:['Họp bàn tuần làm việc 4 ngày','Discuss a four-day week'],own:'a team meeting where a sceptical manager questions my idea of a four-day working week'}},
{id:'present',ic:'📽️',t:['Thuyết trình','Presentations'],d:['Dẫn dắt, nói về biểu đồ, xử lý câu hỏi khó.','Signpost, describe charts and handle questions.'],
groups:[
['Mở đầu và dẫn dắt','Opening and signposting',[
 ["I'd like to walk you through our results for the year.","Tôi xin lần lượt trình bày kết quả trong năm.","walk sb through = giải thích từng bước"],
 ["I've divided my talk into three parts.","Bài nói của tôi gồm ba phần.","divide into"],
 ["This brings me to my next point.","Điều này dẫn tôi tới ý tiếp theo.","Câu chuyển ý"],
 ["Let me put that into perspective.","Để tôi đặt con số đó vào bối cảnh cho dễ hình dung.","Dùng trước một phép so sánh"]]],
['Nói về số liệu','Talking about data',[
 ["As you can see from the chart, sales levelled off in autumn.","Như bạn thấy trên biểu đồ, doanh số chững lại vào mùa thu.","level off = chững lại"],
 ["Costs rose sharply before falling back to last year's level.","Chi phí tăng mạnh rồi giảm về mức năm ngoái.","rise sharply, fall back"],
 ["Online orders account for roughly a third of the total.","Đơn trực tuyến chiếm khoảng một phần ba tổng số.","account for = chiếm"],
 ["What stands out here is the gap between the two regions.","Điều nổi bật là khoảng cách giữa hai khu vực.","stand out = nổi bật"]]],
['Kết thúc và trả lời câu hỏi','Closing and questions',[
 ["If you take away just one thing, let it be this.","Nếu bạn chỉ nhớ một điều, hãy nhớ điều này.","take away = rút ra, ghi nhớ"],
 ["That's a fair question.","Đó là một câu hỏi hợp lý.","Cho bạn thêm vài giây suy nghĩ"],
 ["I don't have that figure to hand, but I'll find out and let you know.","Tôi chưa có con số đó ở đây, tôi sẽ tìm và báo lại.","to hand = có sẵn bên mình"],
 ["Does that answer your question?","Như vậy đã trả lời câu hỏi của bạn chưa?","Kiểm tra lại với người hỏi"]]]],
model:{t:'One year of flexible hours',tv:'Một năm giờ làm linh hoạt',p:`Good morning, everyone. I'd like to walk you through what we've learned from our first year of flexible working hours. I've divided my talk into three parts: what we did, what changed, and what I think we should do next.

So, what did we do? Since last January, staff have been free to start at any time between seven and ten. That was all. No new software, no extra budget.

This brings me to what changed. As you can see from the chart, the number of late arrivals fell sharply in the first two months and then levelled off. What stands out, though, is sick leave: it dropped by about a fifth. Let me put that into perspective. That is roughly the same as gaining one extra colleague for the whole year.

It hasn't all been smooth. Some teams struggled to find a time when everyone was in, and that is why my recommendation is to keep the scheme but agree on shared hours, from ten until three.

If you take away just one thing, let it be this: a small amount of trust cost us nothing and gave us a great deal back. Thank you. I'd be happy to take any questions.`,notes:['Báo trước cấu trúc ba phần.','Đặt câu hỏi "So, what did we do?" để chuyển ý.','Giải thích con số bằng hình ảnh dễ hiểu.','Thừa nhận hạn chế trước khi đưa đề xuất.','Câu kết ngắn, dễ nhớ.']},
quiz:[
 {q:"After rising all summer, prices finally ___ off in October.",o:['levelled','lined','lowered','equalled'],a:0,e:'level off = chững lại, đi ngang.'},
 {q:"Exports ___ for almost half of our income.",o:['account','amount','count','represent'],a:0,e:'account for = chiếm. "represent" không dùng "for".'},
 {q:"I don't have the exact number ___ hand.",o:['to','by','on the','with'],a:0,e:'to hand = có sẵn.'},
 {q:"Let me ___ you through the main changes.",o:['walk','carry','go','move'],a:0,e:'walk somebody through something = trình bày từng bước.'},
 {q:"This ___ me to my final point.",o:['brings','takes up','comes','arrives'],a:0,e:'This brings me to… là câu chuyển ý quen thuộc.'},
 {q:"You don't know the answer to a question. What is the best reply?",o:["I don't have that to hand, but I'll find out and get back to you.","That's not important.","Next question, please.","I already told you that."],a:0,e:'Thành thật và hẹn trả lời sau giúp bạn giữ uy tín.'}],
write:{t:['Viết phần mở đầu bài thuyết trình','Write the opening of a talk'],task:"You are going to give a ten-minute presentation to senior managers proposing that the company should pay for language courses for staff. Write what you will say in the first two minutes: catch their attention, outline the structure and give your first argument.",tv:'Viết lời nói 2 phút đầu cho bài thuyết trình đề nghị công ty trả tiền học ngoại ngữ.',words:'180-230'},
talk:{t:['Trả lời câu hỏi sau thuyết trình','Take questions after a talk'],own:'answering tough questions from a senior manager after my presentation proposing paid language courses for staff'}},
{id:'nego',ic:'🤝',t:['Đàm phán','Negotiation'],d:['Đặt điều kiện, nhượng bộ có đổi lại và chốt thỏa thuận.','Set conditions, trade concessions and close the deal.'],
groups:[
['Nêu lập trường','Stating your position',[
 ["We're looking for a price closer to nine thousand.","Chúng tôi mong một mức giá gần chín nghìn hơn.","Cho biết mong muốn mà chưa chốt cứng"],
 ["Delivery time is our top priority.","Thời gian giao hàng là ưu tiên hàng đầu của chúng tôi.","Nói rõ ưu tiên"],
 ["How flexible are you on the payment terms?","Bên bạn linh hoạt tới đâu về điều khoản thanh toán?","flexible on"],
 ["I'm afraid that's beyond our budget.","Tôi e rằng mức đó vượt ngân sách của chúng tôi.","I'm afraid làm mềm lời từ chối"]]],
['Trao đổi có điều kiện','Conditional offers',[
 ["If you could guarantee the date, we'd be willing to order more.","Nếu bên bạn đảm bảo được ngày giao, chúng tôi sẵn sàng đặt nhiều hơn.","If + quá khứ, would: đề nghị mang tính thăm dò"],
 ["We could agree to that, provided that the price stays fixed for a year.","Chúng tôi có thể đồng ý, miễn là giá giữ nguyên trong một năm.","provided that = với điều kiện"],
 ["What if we split the difference?","Hay là chúng ta mỗi bên chịu một nửa phần chênh lệch?","split the difference = chia đôi khoảng cách"],
 ["In return, we would expect faster support.","Đổi lại, chúng tôi mong được hỗ trợ nhanh hơn.","in return = đổi lại"]]],
['Chốt hoặc hoãn','Closing or pausing',[
 ["I think we've found some common ground.","Tôi nghĩ hai bên đã tìm được điểm chung.","common ground = điểm chung"],
 ["Let me run that past my manager.","Để tôi xin ý kiến quản lý của tôi.","run sth past sb = hỏi ý kiến"],
 ["Can we put that in writing?","Mình ghi lại bằng văn bản được chứ?","in writing"],
 ["It sounds as though we have a deal.","Có vẻ chúng ta đã đạt thỏa thuận.","Câu chốt thân thiện"]]]],
model:{t:'The office chairs',tv:'Lô ghế văn phòng',p:`Buyer: Thanks for the quote. We like the chairs, but I'm afraid 180 pounds each is beyond our budget. We're looking for something closer to 150.

Seller: I see. 150 would be difficult, I have to be honest. How many are you planning to order?

Buyer: Forty to begin with, and possibly another thirty next spring.

Seller: If you could commit to all seventy now, we'd be willing to go down to 160.

Buyer: That's a step in the right direction, but we don't have the space to store seventy. What if we signed for seventy, with thirty of them delivered in April?

Seller: We could agree to that, provided that you paid a deposit on the second delivery.

Buyer: How much did you have in mind?

Seller: Twenty per cent.

Buyer: That seems reasonable. In return, we would expect free assembly for both deliveries.

Seller: I think we can manage that. It sounds as though we have a deal.

Buyer: Excellent. Could you put that in writing, and I'll run it past our finance team today?`,notes:['Người mua nêu con số và lý do, không chê sản phẩm.','Mỗi lần nhượng bộ đều đi kèm một điều kiện.','"That\'s a step in the right direction, but…" ghi nhận tiến triển mà chưa đồng ý.','Kết thúc bằng việc ghi lại bằng văn bản.']},
quiz:[
 {q:"If you ordered 500 units, we ___ offer a ten per cent discount.",o:['could','can have','will to','must be'],a:0,e:'Câu điều kiện loại 2 dùng để đề nghị thăm dò: If + quá khứ, could/would.'},
 {q:"We'll accept the later date, ___ that shipping is free.",o:['provided','unless','whereas','even'],a:0,e:'provided that = với điều kiện là.'},
 {q:"You want 100, we want 120. Shall we ___ the difference?",o:['split','cut','break','share out'],a:0,e:'split the difference là cụm cố định.'},
 {q:"I'll need to ___ this past our legal team.",o:['run','walk','go','fly'],a:0,e:'run something past somebody = xin ý kiến ai.'},
 {q:"We can pay earlier. In ___, we'd like a lower price.",o:['return','change','back','reply'],a:0,e:'in return = đổi lại.'},
 {q:"Which line refuses an offer but keeps the talk open?",o:["That's a step in the right direction, but we'd need a little more.","That's a terrible offer.","No. Goodbye.","We accept."],a:0,e:'Ghi nhận tiến triển rồi nói rõ còn thiếu gì.'}],
write:{t:['Viết email phản hồi báo giá','Reply to a quote'],task:"A supplier has quoted 12,000 euros for new laptops, with delivery in six weeks. Your budget is 10,500 and you need them in four weeks. Write an email negotiating both points, offering something in return.",tv:'Thương lượng giá và thời gian giao laptop, có đưa điều kiện đổi lại.',words:'150-200'},
talk:{t:['Đàm phán giá laptop','Negotiate the laptops'],own:'negotiating with a supplier who quoted 12,000 euros and six weeks for laptops, when I need 10,500 and four weeks'}},
{id:'interview',ic:'💼',t:['Phỏng vấn','Job interviews'],d:['Giới thiệu bản thân, kể tình huống theo STAR và hỏi ngược lại.','Introduce yourself, tell STAR stories and ask good questions.'],
groups:[
['Giới thiệu bản thân','Introducing yourself',[
 ["I've spent the last five years working in logistics.","Năm năm qua tôi làm trong ngành hậu cần.","spend time + V-ing"],
 ["My role involves coordinating three teams.","Công việc của tôi gồm điều phối ba nhóm.","involve + V-ing"],
 ["What drew me to this position is the chance to train others.","Điều thu hút tôi ở vị trí này là cơ hội đào tạo người khác.","draw sb to = thu hút"],
 ["I'm now looking for a role with more responsibility.","Hiện tôi đang tìm vị trí có nhiều trách nhiệm hơn.","Nói tích cực, không chê nơi cũ"]]],
['Kể một tình huống','Telling a story',[
 ["We were facing a tight deadline and a staff shortage.","Chúng tôi vừa bị gấp hạn vừa thiếu người.","face + khó khăn"],
 ["I took the initiative to contact the client directly.","Tôi chủ động liên hệ trực tiếp với khách hàng.","take the initiative to"],
 ["As a result, we cut waiting times by a third.","Kết quả là chúng tôi giảm một phần ba thời gian chờ.","cut by = giảm đi bao nhiêu"],
 ["Looking back, I would have asked for help sooner.","Nhìn lại, lẽ ra tôi nên nhờ giúp sớm hơn.","would have + V3: rút kinh nghiệm"]]],
['Câu hỏi khó và hỏi lại','Tricky questions and yours',[
 ["That's something I've been working on.","Đó là điều tôi đang cải thiện.","Dùng khi nói về điểm yếu"],
 ["I haven't had direct experience of that, but I have done something similar.","Tôi chưa trực tiếp làm việc đó, nhưng từng làm việc tương tự.","Thành thật rồi nối sang điểm mạnh"],
 ["What does success look like in the first six months?","Trong sáu tháng đầu, thế nào là làm tốt?","Câu hỏi ngược rất ghi điểm"],
 ["What are the next steps in the process?","Các bước tiếp theo là gì ạ?","Câu hỏi cuối buổi"]]]],
model:{t:'Tell me about a difficult situation',tv:'Hãy kể về một tình huống khó',p:`Interviewer: Can you tell me about a time when something went wrong at work?

Candidate: Certainly. Last autumn I was coordinating a move to a new booking system in a small hotel group. Two days before the launch, we discovered that around four hundred bookings had been copied with the wrong dates.

Interviewer: That sounds stressful. What did you do?

Candidate: My job was to keep the launch on track, so I took the initiative to split the problem in two. I asked one colleague to correct the bookings for the following fortnight, because those guests would be affected first. Meanwhile, I contacted the software company and worked with them on a tool to fix the rest.

Interviewer: And how did it turn out?

Candidate: We launched a day late, which I explained to all three hotel managers personally. As a result, no guest arrived to find they had no room. Looking back, I would have tested a sample of the data a week earlier, and that is now a step in every project I run.

Interviewer: Good. Do you have any questions for me?

Candidate: Yes, I do. What does success look like in the first six months in this role?`,notes:['Situation: nêu bối cảnh trong hai câu.','Task và Action: nói rõ việc của riêng bạn, dùng "I" thay vì chỉ "we".','Result: kết quả cụ thể, kể cả phần chưa hoàn hảo.','Thêm bài học rút ra, rồi hỏi lại một câu có suy nghĩ.']},
quiz:[
 {q:"My current job ___ dealing with customers from ten countries.",o:['involves','includes to','consists','contains of'],a:0,e:'involve + V-ing. "consist" cần "of".'},
 {q:"We cut costs ___ 15 per cent, from 200,000 to 170,000.",o:['by','to','of','at'],a:0,e:'by = mức giảm; to = con số cuối cùng.'},
 {q:"Looking back, I would ___ the client earlier.",o:['have called','call','had called','calling'],a:0,e:'would have + V3 nói về điều lẽ ra nên làm.'},
 {q:"I took the ___ to set up weekly calls with the team.",o:['initiative','initiation','initial','beginning'],a:0,e:'take the initiative = chủ động.'},
 {q:"What ___ me to this company is its training programme.",o:['drew','fetched','dragged','pushed'],a:0,e:'draw somebody to something = thu hút.'},
 {q:"The interviewer asks about a skill you lack. What is the best reply?",o:["I haven't used it directly, but I learnt a similar system in a month.","I don't know.","I know everything about it.","Can we talk about something else?"],a:0,e:'Thành thật, rồi cho thấy khả năng học nhanh.'}],
write:{t:['Viết câu trả lời theo STAR','Write a STAR answer'],task:"Write your answer to this interview question: \"Tell me about a time when you had to persuade someone who disagreed with you.\" Describe the situation, your task, what you did and the result.",tv:'Viết câu trả lời về một lần bạn thuyết phục người không đồng ý, theo cấu trúc STAR.',words:'150-200'},
talk:{t:['Phỏng vấn thử với AI','Mock interview'],own:'a job interview for a team leader position, where the interviewer asks about persuading people and handling conflict'}}];

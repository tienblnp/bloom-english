/* Bloom English: ten speaking tests in three parts (original questions, same format as an IELTS interview).
   {id, t:[vi,en], p1:[[topic,[q,q,q]] ×2], card:{t, b:[…]}, after, p3:[q ×3]}. Read aloud in voice 1 (see audio/index-new.js). */
window.MOCK_TESTS=[
{id:'home',t:['Nơi ở và hàng xóm','Homes and neighbours'],
 p1:[['Your home',["Do you live in a house or a flat?","What do you like most about the area where you live?","If you could change one thing about your home, what would it be?"]],['Mornings',["What do you usually do first thing in the morning?","Were your mornings different when you were a child?","Do you do your best work in the morning or later in the day?"]]],
 card:{t:"Describe a place in your town where you like to spend time.",b:["where it is","how often you go there","what you do there","and explain why this place matters to you"]},after:"Do you think you will still go there in ten years?",
 p3:["Why do some people know their neighbours well, while others never speak to them?","Is it better for a city to grow upwards or outwards?","How might the way people live together change in the future?"]},
{id:'learn',t:['Học tập và kỹ năng','Learning and skills'],
 p1:[['Studying',["What did you enjoy studying at school?","Do you prefer to study alone or with other people?","Is there a subject you wish you had paid more attention to?"]],['Being busy',["How do you organise your day when you have a lot to do?","What do you do when you need a break?","Do you ever leave things until the last minute?"]]],
 card:{t:"Describe a skill that took you a long time to learn.",b:["what the skill was","how you learned it","what was difficult about it","and explain how you felt when you finally managed it"]},after:"Would you recommend other people to learn it?",
 p3:["Should schools teach more practical skills, such as cooking or managing money?","Why do some adults give up learning new things?","Can a computer programme ever replace a good teacher?"]},
{id:'food',t:['Ăn uống','Food and eating'],
 p1:[['Food',["What kind of food do you eat most often?","Do you enjoy cooking for other people?","Have your eating habits changed in the last few years?"]],['Shopping',["Where do you usually buy your food?","Do you make a list before you go shopping?","Do you ever buy things that you do not need?"]]],
 card:{t:"Describe a meal that you remember well.",b:["when and where you had it","who you were with","what you ate","and explain why you still remember it"]},after:"Do you often go back to the same places to eat?",
 p3:["Why is sharing a meal important in so many cultures?","How has food delivery changed the way families eat?","Who should be responsible for reducing food waste, shops or customers?"]},
{id:'tech',t:['Công nghệ hằng ngày','Everyday technology'],
 p1:[['Phones',["How much time do you spend on your phone each day?","What do you use it for most?","Could you live without it for a week?"]],['Photos',["Do you take a lot of photos?","What do you do with the photos you take?","Do you prefer being behind the camera or in front of it?"]]],
 card:{t:"Describe a piece of technology that has made your life easier.",b:["what it is","when you started using it","how you use it","and explain what life would be like without it"]},after:"Do older people in your family use it too?",
 p3:["Does technology bring families closer together or push them apart?","Should there be limits on how children use screens?","Which jobs do you think will always need a human being?"]},
{id:'trip',t:['Du lịch','Travel'],
 p1:[['Holidays',["What did you do on your last holiday?","Do you prefer to plan every detail or decide as you go?","Is there a place you never want to visit again?"]],['Weather',["What is your favourite kind of weather?","Does the weather affect your mood?","How do people in your country deal with very hot days?"]]],
 card:{t:"Describe a journey that did not go as planned.",b:["where you were going","what went wrong","what you did about it","and explain what you learned from the experience"]},after:"Do you still enjoy travelling after that?",
 p3:["Do tourists help or harm the places they visit?","Why do some people prefer to travel alone?","Will people fly less in the future because of climate change?"]},
{id:'work',t:['Công việc','Work'],
 p1:[['Your work',["What do you do, or what would you like to do?","What does a typical working day look like for you?","What part of your work or studies do you find hardest?"]],['Clothes',["Do you wear different clothes for work and for home?","Is comfort more important to you than style?","Have you ever had to wear a uniform?"]]],
 card:{t:"Describe a person you have worked or studied with whom you admire.",b:["who the person is","how you know them","what they do well","and explain what you have learned from them"]},after:"Have you ever told this person that you admire them?",
 p3:["What makes someone a good leader?","Is a high salary more important than interesting work?","How will working from home change our cities?"]},
{id:'money',t:['Tiền bạc và lựa chọn','Money and choices'],
 p1:[['Presents',["Do you enjoy choosing presents for people?","What is the best present you have ever received?","Is it acceptable to give money as a present?"]],['Free time',["What do you do when you have a free evening?","Do you spend much money on your hobbies?","Would you like to have more free time?"]]],
 card:{t:"Describe something you bought that was worth the money.",b:["what it was","where you bought it","how you decided to buy it","and explain why it was worth what you paid"]},after:"Do you usually think for a long time before you buy something?",
 p3:["Should children learn about money from an early age?","Why do people buy things that they cannot really afford?","Does having more choice make people happier?"]},
{id:'env',t:['Môi trường','The environment'],
 p1:[['Nature',["Are there many trees where you live?","How often do you spend time in nature?","Did you play outside a lot as a child?"]],['Transport',["How do you usually travel around your city?","What would make you use public transport more?","Do you enjoy walking?"]]],
 card:{t:"Describe a change you have made to live in a greener way.",b:["what the change was","why you decided to make it","how easy or difficult it was","and explain whether you think it makes a difference"]},after:"Have other people followed your example?",
 p3:["Do small actions by ordinary people really matter?","Should polluting activities be taxed more heavily?","How can cities make room for both people and wildlife?"]},
{id:'media',t:['Tin tức và mạng xã hội','News and social media'],
 p1:[['News',["Where do you get your news from?","Do you prefer reading the news or watching it?","Is there any kind of news that you avoid?"]],['Books and films',["When did you last read a book for pleasure?","Do you like to see a film more than once?","Do you read reviews before you choose a film?"]]],
 card:{t:"Describe a story in the news that interested you.",b:["what the story was about","where you heard about it","how people reacted to it","and explain why it interested you"]},after:"Did you talk about it with your friends?",
 p3:["How can people tell whether a news story is true?","Should social media companies be responsible for what users post?","Is it harder to be famous today than it was in the past?"]},
{id:'health',t:['Sức khỏe và thói quen','Health and habits'],
 p1:[['Exercise',["What do you do to keep fit?","Did you enjoy sport at school?","Is it easy to find time for exercise?"]],['Sleep',["How many hours do you usually sleep?","What helps you to fall asleep?","Do you ever take a nap during the day?"]]],
 card:{t:"Describe a habit that you would like to change.",b:["what the habit is","how it started","what you have tried so far","and explain how your life would be different without it"]},after:"Do you think you will manage to change it?",
 p3:["Why is it so difficult to break a bad habit?","Should employers help their staff to stay healthy?","Are people today healthier than their grandparents were?"]}
];
/* Lines for "Nghe lại giọng mình" (voice.js): [group, English, Vietnamese, what to listen for]. Voice 0. */
window.VOICE_SETS=[['down',['Xuống giọng ở cuối câu','Falling at the end']],['up',['Lên giọng khi hỏi','Rising questions']],['stress',['Nhấn từ quan trọng','Stressing the key word']],['link',['Nối âm','Linking sounds']],['list',['Liệt kê và ngắt nhịp','Lists and pauses']],['mood',['Giọng theo cảm xúc','Tone and feeling']]];
window.VOICE_LINES=[
['down',"I'll send it to you tomorrow morning.","Sáng mai tôi sẽ gửi cho bạn.","Giọng xuống rõ ở từ morning."],
['down',"That's exactly what I meant.","Đó đúng là ý tôi.","Nhấn exactly, rồi xuống giọng ở meant."],
['down',"Where did you put the keys?","Bạn để chìa khóa ở đâu?","Câu hỏi có từ để hỏi vẫn xuống giọng ở cuối."],
['down',"I've never thought about it that way.","Tôi chưa từng nghĩ như vậy.","Nhấn never, xuống giọng ở way."],
['up',"Have you finished already?","Bạn xong rồi à?","Câu hỏi có hoặc không: lên giọng ở already."],
['up',"Would you mind opening the window?","Bạn mở cửa sổ giúp tôi được không?","Lên giọng nhẹ ở window để nghe lịch sự."],
['up',"You're not leaving, are you?","Bạn chưa về đâu nhỉ?","Lên giọng ở are you khi bạn chưa chắc."],
['up',"Sorry, could you say that again?","Xin lỗi, bạn nói lại được không?","Lên giọng ở again."],
['stress',"I didn't say he was wrong.","Tôi đâu có nói anh ấy sai.","Thử nhấn say, rồi thử nhấn he: nghĩa sẽ khác."],
['stress',"I ordered the soup, not the salad.","Tôi gọi súp chứ không phải salad.","Nhấn mạnh soup và salad để so sánh."],
['stress',"It's not expensive, it's just unusual.","Nó không đắt, chỉ là lạ thôi.","Nhấn expensive và unusual."],
['stress',"This is by far the best option we have.","Đây là phương án tốt nhất mà ta có.","Nhấn far và best; các từ nhỏ đọc lướt."],
['link',"Pick it up and put it on the table.","Nhặt nó lên rồi đặt lên bàn.","Nối: pi-ki-tup, pu-ti-ton."],
['link',"I'd like a bit of advice about it.","Tôi muốn xin một chút lời khuyên về việc này.","Nối: bi-to-vadvice, abou-tit."],
['link',"What are you going to do about it?","Bạn định làm gì với chuyện đó?","Going to đọc nhanh, nối about it."],
['link',"She's been working on it for ages.","Cô ấy làm việc này lâu lắm rồi.","Nối: working-on-it, for-ages."],
['list',"We need milk, eggs, bread and a little patience.","Ta cần sữa, trứng, bánh mì và chút kiên nhẫn.","Lên giọng ở mỗi món, xuống ở món cuối."],
['list',"First we listen, then we think, and only then do we speak.","Đầu tiên ta nghe, rồi nghĩ, sau đó mới nói.","Dừng nhẹ sau mỗi phần, đừng đọc liền một hơi."],
['list',"If you ask me, the whole plan needs more time.","Theo tôi, cả kế hoạch cần thêm thời gian.","Dừng sau me, giọng hơi lên rồi mới nói tiếp."],
['list',"On the one hand it's cheaper, but on the other it's risky.","Một mặt thì rẻ hơn, mặt khác lại rủi ro.","Lên ở cheaper, xuống ở risky."],
['mood',"Oh, that's such good news!","Ôi, tin vui quá!","Giọng mở rộng, lên cao ở good."],
['mood',"I'm really sorry to hear that.","Tôi rất tiếc khi nghe chuyện đó.","Nói chậm, giọng thấp và mềm."],
['mood',"Honestly, I couldn't agree more.","Thật lòng, tôi hoàn toàn đồng ý.","Nhấn agree hoặc more, nghe chắc chắn."],
['mood',"Well, it could have been worse.","Ừ thì, cũng còn may.","Kéo dài well một chút, giọng nhẹ."]
];
/* Read one of these at the start of each month: the same text makes old and new recordings easy to compare. */
window.VOICE_TEXTS=[
{id:'t1',t:['Đoạn mốc 1: Chuyến tàu sớm','Milestone text 1: The early train'],p:"I used to hate getting up early. Then my office moved, and I had to catch a train at six in the morning. At first I slept all the way. After a few weeks, though, I started to notice things. There was an old man who fed the birds, and a girl who always ran for the last carriage. Now I would miss them if I took a later train. Isn't it strange how a dull routine can turn into something you look forward to?"},
{id:'t2',t:['Đoạn mốc 2: Lời khuyên tốt nhất','Milestone text 2: The best advice'],p:"What is the best advice you have ever been given? For me, it came from my grandmother. She told me never to answer an angry message on the same day. It sounds simple, but it has saved me more than once. When I wait until the next morning, half of my anger has gone, and I can see what the other person was trying to say. I don't always manage it, of course. But when I do, I am always glad."}
];
window.MOCK_SAY={hi:"Hello. In this first part, I would like to ask you some questions about yourself.",more:"Let's move on to another topic.",card:"Now I am going to give you a topic. You have one minute to prepare, and then you should talk for one to two minutes.",begin:"Please begin speaking now.",p3:"Thank you. Now let's discuss some more general questions.",end:"Thank you. That is the end of the speaking test."};

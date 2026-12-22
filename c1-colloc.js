/* Bloom English: "Cụm từ, diễn đạt" tab inside the Lên C1 view.
   Three drills aimed at the gap between B2 and C1, all items written for this site:
   - col: choose the word that completes a C1 collocation (60 items, rounds of 10);
   - kwt: key word transformation, typed and checked (30 items, rounds of 6);
   - formal: rewrite an informal sentence in a formal register, compare with two model versions (20 items).
   Wrong answers go to the mistake notebook (window.BLOOM_MIST); collocations can be added to Review (S.words).
   Saved in S.c1.cp = {best:{col,kwt}, seen:{id:1}, log:{'YYYY-MM-DD':{col,kwt,formal}}}: objects and numbers only,
   so cloud sync keeps the union and the higher number. c1-plus.js calls window.C1_EXT.col.render(box, ctx) and .leave(). */
(function(){
const B=window.BLOOM;if(!B)return;
const {L,esc,toast,celebrate,shake,spk}=B;
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

/* [id, sentence with ___, options, answer index, phrase, Vietnamese meaning, English note] */
const COL=[
['c01','Councils that ignore flood warnings ___ the risk of losing their insurance cover.',['run','walk','make','do'],0,'run the risk of (doing) sth','có nguy cơ, liều mình gặp','We say "run a risk", not "make" or "do" a risk.'],
['c02','Small firms will ___ the brunt of the new tax, while large ones barely notice it.',['bear','hold','keep','carry'],0,'bear the brunt of sth','hứng chịu phần nặng nề nhất','"Bear the brunt" means suffer the worst part of something.'],
['c03','In her essay, the author ___ a sharp distinction between privacy and secrecy.',['draws','puts','sets','gives'],0,'draw a distinction between A and B','phân biệt rõ A với B','"Draw" (or "make") a distinction; never "put" or "give" one.'],
['c04','The leaked emails ___ doubt on the official explanation.',['cast','dropped','sent','laid'],0,'cast doubt on sth','làm dấy lên nghi ngờ về','"Cast doubt on" is the fixed verb; the past tense is also "cast".'],
['c05','Years of broken promises have ___ public trust in the police.',['eroded','melted','sanded','wasted'],0,'erode trust','làm xói mòn niềm tin','Trust, confidence and support "erode": they wear away slowly.'],
['c06','The plan to close the library ___ fierce opposition from local residents.',['met with','came to','ran by','fell on'],0,'meet with opposition','vấp phải sự phản đối','A plan "meets with" opposition, criticism or approval.'],
['c07','The pilot scheme has ___ the way for similar projects across the region.',['paved','laid','poured','tiled'],0,'pave the way for sth','mở đường cho','"Pave the way" means make something possible later.'],
['c08','We need to ___ the root causes of youth unemployment, not just its symptoms.',['address','speak','answer','talk'],0,'address the root causes','giải quyết tận gốc','In formal English you "address" a problem, issue or cause.'],
['c09','The government has come under ___ criticism for its handling of the crisis.',['mounting','stacking','piling','heaping'],0,'mounting criticism / pressure','chỉ trích ngày càng tăng','"Mounting" means steadily growing; it goes with criticism, pressure, evidence and concern.'],
['c10','There is ___ evidence that poor sleep affects long-term memory.',['compelling','forcing','pushing','pressing'],0,'compelling evidence','bằng chứng thuyết phục','"Compelling" evidence is strong enough to convince you.'],
['c11','The study has ___ implications for how schools teach reading.',['far-reaching','far-going','long-reaching','wide-going'],0,'far-reaching implications','tác động sâu rộng','"Far-reaching" means affecting many people or things.'],
['c12','Experts warn that a second dry summer could have ___ consequences for farmers.',['dire','dim','dull','dread'],0,'dire consequences','hậu quả nghiêm trọng','"Dire" means extremely serious; common with consequences, need and warning.'],
['c13','After weeks of talks, the union finally ___ a deal with management.',['struck','hit','beat','knocked'],0,'strike a deal','đạt được thỏa thuận','You "strike" (or "reach") a deal or an agreement.'],
['c14','Her comments on the radio ___ a heated debate about free speech.',['sparked','lit','fired','burned'],0,'spark a debate','châm ngòi cuộc tranh luận','"Spark" means cause something to start suddenly: a debate, protest or row.'],
['c15','The museum ___ great importance to making its collection accessible to everyone.',['attaches','sticks','fixes','glues'],0,'attach importance to sth','coi trọng','"Attach importance / significance to" means consider something important.'],
['c16','I would like to ___ your attention to an error on page four.',['draw','pull','drag','take'],0,'draw sb\'s attention to sth','lưu ý ai về điều gì','In formal letters: "I would like to draw your attention to…".'],
['c17','Since the leak, the company\'s accounts have been ___ to close scrutiny.',['subjected','submitted','subdued','suffered'],0,'be subjected to scrutiny','bị xem xét kỹ lưỡng','"Be subjected to" is used for unpleasant things done to you: scrutiny, criticism, abuse.'],
['c18','Doctors have ___ concerns about the long-term safety of the new drug.',['raised','lifted','risen','grown'],0,'raise concerns','nêu lên lo ngại','"Raise" takes an object (raise concerns); "rise" does not.'],
['c19','The minister ___ full responsibility for the failure and resigned the next day.',['assumed','presumed','consumed','resumed'],0,'assume responsibility','nhận trách nhiệm','"Assume" here means take on: responsibility, control, a role.'],
['c20','The findings ___ light on why some patients recover faster than others.',['shed','dropped','poured','spilled'],0,'shed light on sth','làm sáng tỏ','"Shed (or throw) light on" means help to explain.'],
['c21','In all the excitement, we must not ___ sight of our original goal.',['lose','miss','drop','forget'],0,'lose sight of sth','quên mất, không còn chú ý đến','"Lose sight of" means forget what is really important.'],
['c22','The report ___ the alarm about falling literacy rates among teenagers.',['sounds','plays','blows','calls'],0,'sound the alarm','cảnh báo, gióng hồi chuông','"Sound the alarm" means warn people about a danger.'],
['c23','Families in the valley ___ out a living from tiny plots of land.',['eke','ink','ache','ease'],0,'eke out a living','kiếm sống chật vật','"Eke out" means make a small amount last or earn it with difficulty.'],
['c24','The economy is finally showing ___ signs of recovery.',['tentative','tedious','tenacious','temporal'],0,'tentative signs','dấu hiệu ban đầu, còn dè dặt','"Tentative" means not certain or confident yet.'],
['c25','The proposal has ___ widespread support among teachers.',['garnered','garbled','gargled','garnished'],0,'garner support','thu hút, giành được sự ủng hộ','"Garner" is a formal verb for gathering support, praise or attention.'],
['c26','After a long hearing, the court ___ a ruling in favour of the residents.',['handed down','handed over','handed out','handed in'],0,'hand down a ruling','đưa ra phán quyết','Courts and judges "hand down" rulings, sentences and decisions.'],
['c27','The result was a ___ conclusion: everyone knew the bill would pass.',['foregone','forthcoming','foreground','forefront'],0,'a foregone conclusion','kết quả đã biết trước','A "foregone conclusion" is a result that is certain before it happens.'],
['c28','The film received ___ reviews from critics and became a surprise hit.',['rave','rage','rash','rare'],0,'rave reviews','lời khen nhiệt liệt','"Rave reviews" are extremely enthusiastic ones.'],
['c29','Her argument does not ___ up to close examination.',['stand','sit','lie','put'],0,'stand up to scrutiny / examination','đứng vững khi bị xem xét kỹ','"Stand up to" means remain valid when tested.'],
['c30','The two reports stand in ___ contrast: one is hopeful, the other bleak.',['stark','steep','stiff','stern'],0,'stark contrast','tương phản rõ rệt','"Stark" means very obvious and harsh.'],
['c31','There has been a ___ increase in online fraud since the pandemic.',['marked','signed','labelled','noted'],0,'a marked increase','sự gia tăng rõ rệt','"Marked" means clear and noticeable.'],
['c32','The rent controls had the ___ effect of reducing the number of flats for rent.',['unintended','unattended','uninterested','unmeant'],0,'unintended effect / consequences','tác dụng ngoài ý muốn','"Unintended" means not planned. "Unattended" means left alone.'],
['c33','Under pressure from parents, the council ___ and reversed its decision.',['buckled','buttoned','bucketed','bundled'],0,'buckle under pressure','khuất phục trước áp lực','"Buckle" means give way, like metal bending under weight.'],
['c34','Lobby groups ___ considerable influence over the final wording of the bill.',['exert','exempt','exact','expel'],0,'exert influence / pressure','gây ảnh hưởng','"Exert" is used with influence, pressure and control.'],
['c35','The new scholarships are aimed at ___ the gap between rich and poor students.',['bridging','binding','bridling','breeding'],0,'bridge the gap','thu hẹp khoảng cách','"Bridge" (or "close") the gap between two groups.'],
['c36','The dispute ___ to a head when the workers walked out.',['came','went','got','ran'],0,'come to a head','lên đến đỉnh điểm','A problem "comes to a head" when it reaches a crisis point.'],
['c37','Before planning next year, we should ___ stock of what we have achieved.',['take','make','have','keep'],0,'take stock (of sth)','nhìn lại, đánh giá tình hình','"Take stock" means stop and think carefully about a situation.'],
['c38','The new head teacher quickly ___ her mark on the school.',['left','kept','gave','held'],0,'leave your mark on sth','để lại dấu ấn','"Leave your mark" means have a lasting effect.'],
['c39','Critics say the fund is a ___ in the ocean compared with the scale of the problem.',['drop','grain','spot','dash'],0,'a drop in the ocean','muối bỏ biển','A very small amount compared with what is needed.'],
['c40','His speech about rising rents ___ a chord with young voters.',['struck','beat','rang','tapped'],0,'strike a chord with sb','chạm đến cảm xúc, gây đồng cảm','Something that "strikes a chord" makes people feel sympathy or agreement.'],
['c41','The trial was conducted under strictly ___ conditions.',['controlled','contained','conducted','concealed'],0,'controlled conditions','điều kiện được kiểm soát','In research, experiments happen "under controlled conditions".'],
['c42','Their friendship was put to the ___ during the long crisis.',['test','trial','exam','check'],0,'put sth to the test','thử thách','"Put to the test" means find out how good or strong something is.'],
['c43','Opinion is sharply ___ on whether the tax should rise.',['divided','departed','diverted','devoted'],0,'opinion is divided','ý kiến còn chia rẽ','"Opinion is divided" means people disagree.'],
['c44','By refusing to apologise, the singer has once again ___ controversy.',['courted','coursed','coated','counted'],0,'court controversy','chuốc lấy tranh cãi','"Court" here means behave in a way that invites it: court controversy, court disaster.'],
['c45','With two weeks left, the team ___ its efforts to meet the target.',['redoubled','rebuilt','rewound','retold'],0,'redouble your efforts','nỗ lực gấp bội','"Redouble" means greatly increase.'],
['c46','The two countries have ___ diplomatic ties after the incident.',['severed','served','sewn','sealed'],0,'sever ties','cắt đứt quan hệ','"Sever" means cut completely; used with ties, links and relations.'],
['c47','The scandal ___ irreparable damage on the brand.',['inflicted','inflated','infected','inferred'],0,'inflict damage on sth','gây thiệt hại cho','"Inflict" damage, harm or a defeat "on" someone or something.'],
['c48','The report, which shows profits have halved, makes ___ reading for shareholders.',['sobering','sleeping','soaring','soothing'],0,'make sobering reading','đọc mà giật mình, phải suy nghĩ','Bad news "makes sobering (or grim) reading".'],
['c49','We cannot accept every request; we have to ___ the line somewhere.',['draw','cut','put','mark'],0,'draw the line','đặt ra giới hạn','"Draw the line" means set a limit you will not go beyond.'],
['c50','Inflation has ___ a ten-year high.',['hit','kicked','knocked','punched'],0,'hit a high / low','chạm mức cao (thấp) nhất','Figures "hit" or "reach" a high or a low.'],
['c51','The new rules came into ___ on 1 January.',['force','strength','energy','power'],0,'come into force','có hiệu lực','Laws and rules "come into force" (or "come into effect").'],
['c52','The opposition has ___ a motion of no confidence in the government.',['tabled','chaired','benched','desked'],0,'table a motion','đưa ra kiến nghị (để biểu quyết)','In British English, "table" means formally present for discussion.'],
['c53','Figures from the company\'s own survey should be taken with a ___ of salt.',['pinch','spoon','drop','bag'],0,'take sth with a pinch of salt','nghe nhưng không tin hẳn','A "pinch" (or "grain") of salt: do not believe it completely.'],
['c54','Her first novel was met with ___ acclaim and won two prizes.',['critical','criticising','critic','criticised'],0,'critical acclaim','được giới phê bình khen ngợi','"Critical acclaim" is praise from critics.'],
['c55','The plan to move the factory abroad is ___ with risk.',['fraught','fried','frail','frank'],0,'fraught with risk / difficulty','đầy rủi ro, khó khăn','"Fraught with" means full of something bad.'],
['c56','There is a ___ need for affordable housing in the city centre.',['pressing','pushing','pressured','pressed'],0,'a pressing need','nhu cầu cấp bách','"Pressing" means urgent.'],
['c57','Her former manager wrote her a ___ reference.',['glowing','glaring','gleaming','glinting'],0,'a glowing reference / report','thư giới thiệu đầy lời khen','"Glowing" means full of praise.'],
['c58','Rumours are ___ that the company is about to be sold.',['rife','ripe','rive','rift'],0,'rumours are rife','tin đồn lan tràn','"Rife" means very common, usually of something unpleasant.'],
['c59','The storm ___ havoc on the island\'s roads and power lines.',['wreaked','wrecked','reeked','rocked'],0,'wreak havoc on sth','tàn phá, gây hỗn loạn','"Wreak havoc", past "wreaked". "Wrecked havoc" is a common mistake.'],
['c60','The charity is struggling to ___ demand for its services this winter.',['keep pace with','keep step to','hold pace at','take pace with'],0,'keep pace with demand','đáp ứng kịp nhu cầu','"Keep pace with" means move or develop as fast as something else.']
];

/* [id, sentence 1, KEY WORD, start of sentence 2, end of sentence 2, accepted answers, Vietnamese tip] */
const KWT=[
['k01','It wasn\'t necessary for you to bring a gift.','NEED','You','a gift.',['need not have brought','needn\'t have brought','did not need to bring','didn\'t need to bring'],'needn\'t have + V3: đã làm nhưng không cần thiết.'],
['k02','I regret not taking the job in Singapore.','WISH','I','the job in Singapore.',['wish i had taken','wish that i had taken','wish i\'d taken'],'wish + had V3 để tiếc điều đã qua.'],
['k03','As soon as she arrived, the meeting started.','SOONER','No','than the meeting started.',['sooner had she arrived'],'Đảo ngữ: No sooner had S V3 … than …'],
['k04','People say that the castle is haunted.','SAID','The castle','haunted.',['is said to be'],'Bị động tường thuật: S is said to be …'],
['k05','We couldn\'t have finished on time without your help.','FOR','If it','your help, we couldn\'t have finished on time.',['had not been for','hadn\'t been for'],'If it hadn\'t been for … = nếu không nhờ có …'],
['k06','I\'d prefer you not to smoke in the kitchen.','RATHER','I\'d','in the kitchen.',['rather you did not smoke','rather you didn\'t smoke'],'would rather + S + quá khứ đơn khi nói về người khác.'],
['k07','It\'s possible that he missed the last train.','MAY','He','the last train.',['may have missed'],'may have + V3: phỏng đoán về quá khứ.'],
['k08','The film was so boring that we left early.','SUCH','It was','that we left early.',['such a boring film'],'such + a + tính từ + danh từ + that …'],
['k09','They postponed the match because of the rain.','PUT','The match','because of the rain.',['was put off'],'put off = hoãn; dạng bị động was put off.'],
['k10','I\'ve never seen such a beautiful sunset.','EVER','It\'s the most beautiful sunset','seen.',['i have ever','i\'ve ever'],'So sánh nhất + S have ever V3.'],
['k11','It was a mistake for me to trust him.','SHOULD','I','him.',['should not have trusted','shouldn\'t have trusted'],'shouldn\'t have + V3: tiếc vì đã làm.'],
['k12','Nobody told me about the change of plan.','INFORMED','I','about the change of plan.',['was not informed','wasn\'t informed'],'Bị động: S was (not) informed about …'],
['k13','She didn\'t realise how serious the problem was until later.','ONLY','It was','she realised how serious the problem was.',['only later that'],'Câu chẻ nhấn mạnh thời gian: It was only later that …'],
['k14','He is very unlikely to win the election.','CHANCE','There is','that he will win the election.',['little chance','very little chance','hardly any chance','almost no chance','not much chance'],'There is little chance that … = khả năng thấp.'],
['k15','Despite the rain, the concert went ahead.','EVEN','The concert went ahead','raining.',['even though it was'],'even though + mệnh đề (khác despite + danh từ).'],
['k16','The new law will affect everyone in the country.','EFFECT','The new law will','everyone in the country.',['have an effect on','have an effect upon'],'affect (động từ) = have an effect on (danh từ).'],
['k17','I don\'t mind whether we eat in or go out.','DIFFERENCE','It','to me whether we eat in or go out.',['makes no difference','does not make any difference','doesn\'t make any difference','makes little difference'],'It makes no difference to me = với tôi thế nào cũng được.'],
['k18','The success of the festival depends on the weather.','DEPENDENT','The success of the festival','the weather.',['is dependent on','is dependent upon','is entirely dependent on'],'depend on = be dependent on.'],
['k19','I\'m sure she didn\'t mean to offend you.','CAN\'T','She','to offend you.',['can\'t have meant','cannot have meant','can not have meant'],'can\'t have + V3: chắc chắn đã không …'],
['k20','The company\'s profits fell sharply last year.','SHARP','There was','the company\'s profits last year.',['a sharp fall in','a sharp drop in','a sharp decline in','a sharp decrease in'],'Danh từ hóa: fell sharply → a sharp fall in.'],
['k21','They say the minister is planning to resign.','REPORTED','The minister','planning to resign.',['is reported to be'],'S is reported to be + V-ing.'],
['k22','I haven\'t been to the cinema for months.','SINCE','It\'s months','to the cinema.',['since i last went','since i went','since i have been','since i\'ve been'],'It\'s + thời gian + since S last V2.'],
['k23','You can borrow my car as long as you\'re careful.','PROVIDED','You can borrow my car','careful.',['provided you are','provided that you are','provided you\'re','provided that you\'re'],'provided (that) = miễn là.'],
['k24','It was wrong of you to leave without saying goodbye.','OUGHT','You','without saying goodbye.',['ought not to have left','oughtn\'t to have left'],'ought not to have + V3 = lẽ ra không nên.'],
['k25','Under no circumstances should you open this door.','MUST','You','this door under any circumstances.',['must not open','mustn\'t open'],'must not = tuyệt đối không được.'],
['k26','I find it hard to get used to the cold winters here.','ACCUSTOMED','I\'m finding it hard to','the cold winters here.',['become accustomed to','get accustomed to','grow accustomed to'],'get/become accustomed to + danh từ/V-ing.'],
['k27','He took no notice of my advice.','ATTENTION','He','my advice.',['paid no attention to','did not pay any attention to','didn\'t pay any attention to','paid little attention to'],'take no notice of = pay no attention to.'],
['k28','We\'ll have to cancel the trip if the weather doesn\'t improve.','UNLESS','We\'ll have to cancel the trip','improves.',['unless the weather'],'unless = if … not.'],
['k29','Hardly anyone came to the meeting.','TURNED','Very few people','the meeting.',['turned up to','turned up at','turned out for'],'turn up = đến, xuất hiện.'],
['k30','It is believed that the painting was stolen in 1990.','THOUGHT','The painting','stolen in 1990.',['is thought to have been'],'S is thought to have been + V3: việc trong quá khứ.']
];

/* [id, informal sentence, [model 1, model 2], Vietnamese tip, English tip] */
const FORMAL=[
['f01','The government needs to do something about air pollution right now.',['Urgent action is required to tackle air pollution.','It is imperative that the government take immediate steps to address air pollution.'],'Thay "do something about" bằng "tackle / address"; dùng bị động hoặc "It is imperative that…".','Replace "do something about" with "tackle" or "address"; try a passive or "It is imperative that…".'],
['f02','Loads of people think the new rules are unfair.',['A considerable number of people regard the new rules as unfair.','The new rules are widely perceived as unjust.'],'"Loads of" quá thân mật; dùng "a considerable number of" hoặc "widely".','"Loads of" is too casual; use "a considerable number of" or "widely".'],
['f03','We\'re really sorry about the mess-up with your order.',['We sincerely apologise for the error regarding your order.','Please accept our apologies for the problem with your order.'],'Bỏ viết tắt, thay "really sorry" bằng "sincerely apologise", "mess-up" bằng "error".','No contractions; "sincerely apologise" for "really sorry"; "error" for "mess-up".'],
['f04','Lots of kids don\'t get enough exercise these days.',['A significant proportion of children do not take sufficient exercise nowadays.','Many young people today lead insufficiently active lives.'],'"kids" → "children / young people", "enough" → "sufficient".','"kids" becomes "children" or "young people"; "enough" becomes "sufficient".'],
['f05','Prices went up a lot, so people bought less.',['As a result of a sharp rise in prices, consumer spending declined.','Steep price increases led to a fall in demand.'],'Danh từ hóa: "prices went up" → "a sharp rise in prices"; dùng "led to / as a result of".','Turn verbs into nouns ("a sharp rise in prices") and link with "led to" or "as a result of".'],
['f06','Can you get back to me as soon as you can?',['I would appreciate a prompt reply.','I look forward to hearing from you at your earliest convenience.'],'Câu hỏi trực tiếp thành câu lịch sự gián tiếp: "I would appreciate…".','Turn the direct question into a polite statement: "I would appreciate…".'],
['f07','It\'s not clear if the plan will actually work.',['It remains unclear whether the plan will prove effective.','The effectiveness of the plan has yet to be established.'],'"if" → "whether", "work" → "prove effective"; "has yet to be" rất trang trọng.','"whether" for "if", "prove effective" for "work"; "has yet to be" sounds formal.'],
['f08','They got rid of the old system because nobody liked it.',['The old system was abolished owing to widespread dissatisfaction.','The previous system was phased out following considerable criticism.'],'"got rid of" → "abolished / phased out"; "because" → "owing to".','"abolished" or "phased out" for "got rid of"; "owing to" for "because".'],
['f09','Basically, the main problem is there isn\'t enough money.',['The principal obstacle is a lack of funding.','Fundamentally, the issue stems from insufficient funding.'],'Bỏ "basically"; "not enough money" → "a lack of funding".','Drop "basically"; "a lack of funding" for "not enough money".'],
['f10','We think you should hire more staff.',['We would recommend recruiting additional staff.','It is recommended that more staff be recruited.'],'"think you should" → "would recommend"; "hire" → "recruit".','"would recommend" for "think you should"; "recruit" for "hire".'],
['f11','Tourism has good and bad sides for the town.',['Tourism brings both benefits and drawbacks to the town.','The impact of tourism on the town is mixed.'],'"good and bad sides" → "benefits and drawbacks".','"benefits and drawbacks" for "good and bad sides".'],
['f12','I was really disappointed with the hotel.',['I wish to express my considerable dissatisfaction with the hotel.','The hotel fell far short of my expectations.'],'Trong thư phàn nàn: "I wish to express…", "fell short of my expectations".','In a complaint: "I wish to express…" or "fell short of my expectations".'],
['f13','Nobody knows exactly why bees are dying.',['The precise cause of the decline in bee populations remains unknown.','Why bee numbers are falling is not yet fully understood.'],'Danh từ hóa: "why bees are dying" → "the cause of the decline in bee populations".','Nominalise: "the cause of the decline in bee populations".'],
['f14','The town\'s got way more traffic than it used to.',['Traffic in the town has increased considerably.','The town now experiences significantly heavier traffic than in the past.'],'"way more" là văn nói; dùng "considerably / significantly".','"way more" is spoken English; use "considerably" or "significantly".'],
['f15','If we don\'t act now, things will get much worse.',['Failure to act now will result in a serious deterioration of the situation.','Unless immediate action is taken, the situation will deteriorate significantly.'],'"things will get worse" → "the situation will deteriorate"; thử "Failure to…".','"the situation will deteriorate" for "things will get worse"; try "Failure to…".'],
['f16','Lots of young people are moving to cities to find jobs.',['Increasing numbers of young people are relocating to cities in search of employment.','There is a growing trend for young people to migrate to urban areas in pursuit of work.'],'"find jobs" → "in search of employment"; "moving" → "relocating".','"in search of employment" for "to find jobs"; "relocating" for "moving".'],
['f17','The survey shows most staff are happy with the new hours.',['The survey indicates that the majority of employees are satisfied with the revised working hours.','According to the survey, most staff view the new schedule favourably.'],'"shows" → "indicates", "most" → "the majority of", "happy" → "satisfied".','"indicates" for "shows", "the majority of" for "most", "satisfied" for "happy".'],
['f18','It\'s a really big deal for the local economy.',['This is of considerable significance to the local economy.','This has major implications for the local economy.'],'"a big deal" → "of considerable significance".','"of considerable significance" for "a big deal".'],
['f19','People should stop using so much plastic.',['Plastic consumption ought to be reduced substantially.','It is essential that individuals cut down on their use of plastic.'],'Dùng danh từ "plastic consumption" và bị động.','Use the noun "plastic consumption" and a passive.'],
['f20','We can\'t say for sure that the drug works.',['There is insufficient evidence to conclude that the drug is effective.','The drug\'s efficacy cannot yet be confirmed.'],'Văn học thuật thận trọng: "insufficient evidence to conclude", "efficacy".','Cautious academic style: "insufficient evidence to conclude", "efficacy".']
];

const MODES={col:{t:['Cụm từ đi kèm','Collocations'],d:['Chọn từ đúng để tạo cụm từ C1 tự nhiên. 10 câu mỗi vòng, có giải thích và nghĩa tiếng Việt.','Choose the word that makes a natural C1 collocation. 10 questions a round, with explanations and Vietnamese meanings.'],n:COL.length,ic:'🧩'},
  kwt:{t:['Biến đổi câu với từ khóa','Key word transformation'],d:['Viết lại câu cho cùng nghĩa, dùng từ khóa in hoa, từ 2 đến 5 từ, như phần 4 đề C1 Advanced. 6 câu mỗi vòng, máy tự chấm.','Rewrite the sentence with the same meaning using the key word, 2 to 5 words, as in C1 Advanced Part 4. 6 a round, checked automatically.'],n:KWT.length,ic:'🔁'},
  formal:{t:['Viết lại trang trọng hơn','Make it formal'],d:['Đổi câu thân mật sang văn viết trang trọng, rồi so với 2 bản mẫu. Máy chỉ ra từ còn thân mật; bạn tự đánh giá.','Rewrite a casual sentence in a formal register, then compare it with two models. The app points out informal words; you judge the rest.'],n:FORMAL.length,ic:'🎩'}};

const st=()=>{const S=B.getS();if(!S.c1||typeof S.c1!=='object')S.c1={done:{},ans:{}};const c=S.c1.cp=S.c1.cp&&typeof S.c1.cp==='object'?S.c1.cp:{};if(!c.best||typeof c.best!=='object')c.best={};if(!c.seen||typeof c.seen!=='object')c.seen={};if(!c.log||typeof c.log!=='object')c.log={};return S};
const cp=()=>st().c1.cp;
function logDone(mode,n){const c=cp(),d=today();const o=c.log[d]=c.log[d]&&typeof c.log[d]==='object'?c.log[d]:{};o[mode]=(o[mode]||0)+(n||1);B.save()}
const todayLog=()=>{const o=cp().log[today()];return o&&typeof o==='object'?o:{}};

/* answer checking for typed answers */
const deacc=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const contr=s=>s.replace(/can't|cannot/g,'can not').replace(/won't/g,'will not').replace(/n't/g,' not').replace(/'re\b/g,' are').replace(/'ve\b/g,' have').replace(/'ll\b/g,' will').replace(/'m\b/g,' am');
const nrm=s=>contr(deacc(String(s).toLowerCase().replace(/[’‘`]/g,"'")).replace(/[.,!?;:"()“”]/g,' ').replace(/\s+/g,' ').trim());
const okTyped=(got,arr)=>{const g=nrm(got);return !!g&&arr.some(a=>nrm(a)===g)};
const wcount=s=>(String(s).trim().match(/\S+/g)||[]).length;

/* informal markers for the formal rewrite */
const INF=[[/\b\w+'(?:s|re|ve|ll|d|m|t)\b|\b\w+n't\b/gi,['viết tắt','contraction']],[/\bloads? of\b|\blots of\b|\ba lot\b/gi,['"lots of / a lot" thân mật','"lots of / a lot" is casual']],[/\bkids?\b/gi,['"kids" thân mật','"kids" is casual']],[/\breally\b|\bway more\b|\bsuper\b|\bpretty\b/gi,['từ nhấn mạnh văn nói','spoken intensifier']],[/\bbasically\b|\bactually\b|\banyway\b/gi,['từ đệm văn nói','spoken filler']],[/\bget(?:s|ting)?\b|\bgot\b/gi,['"get" thường có từ trang trọng hơn','"get" usually has a more formal option']],[/\bthings?\b|\bstuff\b/gi,['"thing / stuff" mơ hồ','"thing / stuff" is vague']],[/\bbig deal\b|\bmess-up\b|\bgot rid of\b/gi,['cụm văn nói','spoken phrase']],[/!/g,['dấu chấm than','exclamation mark']]];
function informal(text){const hits=[];INF.forEach(([re,lab])=>{const m=String(text).match(re);if(m)hits.push(L(lab[0],lab[1])+': '+[...new Set(m.map(x=>x.toLowerCase()))].slice(0,4).join(', '))});return hits}
const FSELF=[['Không còn viết tắt hay từ văn nói','No contractions or spoken words'],['Có ít nhất một cấu trúc trang trọng (bị động, danh từ hóa, "It is…that")','At least one formal structure (passive, noun phrase, "It is…that")'],['Giữ đúng nghĩa câu gốc, không thêm ý mới','Same meaning as the original, nothing added'],['Ngữ pháp và chính tả đúng','Grammar and spelling are correct']];

const C={mode:null,qs:[],i:0,sc:0,pick:null,typed:'',ok:null,wrong:[],done:false,added:false,fi:null,ftxt:'',fshow:false,fself:{}};
let box=null;
const q=s=>box&&box.querySelector(s);

function pickItems(list,n){const seen=cp().seen;const fresh=shuffle(list.filter(x=>!seen[x[0]])),old=shuffle(list.filter(x=>seen[x[0]]));return fresh.concat(old).slice(0,n)}
function start(mode){C.mode=mode;C.i=0;C.sc=0;C.pick=null;C.typed='';C.ok=null;C.wrong=[];C.done=false;C.added=false;
  if(mode==='col')C.qs=pickItems(COL,10).map(x=>({x,o:shuffle(x[2].map((_,k)=>k))}));
  else if(mode==='kwt')C.qs=pickItems(KWT,6).map(x=>({x}));
  else{const seen=cp().seen;const f=FORMAL.filter(x=>!seen[x[0]]);C.fi=(f.length?f[Math.floor(Math.random()*f.length)]:FORMAL[Math.floor(Math.random()*FORMAL.length)])[0];C.ftxt='';C.fshow=false;C.fself={}}
  draw()}

function homeHTML(){const c=cp(),lg=todayLog();
  return `<div class="card"><div class="row" style="justify-content:space-between;gap:8px"><h3 style="margin:0">${L('Cụm từ đi kèm và diễn đạt lại','Collocations and paraphrasing')}</h3><span class="badge">${Object.keys(c.seen).length}/${COL.length+KWT.length+FORMAL.length} ${L('câu đã gặp','items seen')}</span></div>
  <p class="muted" style="margin-top:6px">${L('Giám khảo C1 chấm rất nhiều vào việc dùng từ tự nhiên (cụm từ đi kèm) và khả năng nói một ý theo nhiều cách. Ba bài luyện dưới đây nhắm đúng hai điểm đó. Câu sai được đưa vào Sổ lỗi sai; cụm từ có thể thêm vào Ôn tập.','C1 examiners give a lot of weight to natural word choice (collocations) and saying one idea in several ways. These three drills target exactly that. Wrong answers go to the Mistake notebook; collocations can be added to Review.')}</p>
  <div class="rgrid">${Object.entries(MODES).map(([k,m])=>`<button data-cpmode="${k}"><span class="rtop"><span>${m.ic} ${m.n} ${L('câu','items')}</span><span>${k==='formal'?(lg.formal?'✓ '+L('hôm nay','today'):''):c.best[k]!=null?L('tốt nhất ','best ')+c.best[k]+'/'+(k==='col'?10:6):''}</span></span><b>${L(...m.t)}</b><small>${L(...m.d)}</small>${lg[k]?`<span class="rdone">✓ ${L('Đã luyện hôm nay','Done today')}</span>`:''}</button>`).join('')}</div></div>`}

function colHTML(){const it=C.qs[C.i],x=it.x,a=C.pick;
  return `<div class="q"><p style="font-size:19px">${C.i+1}. ${esc(x[1]).replace('___','<b style="letter-spacing:2px">_____</b>')}</p><div class="opts">${it.o.map(oi=>{const cls=a==null?'':oi===x[3]?'right':oi===a?'wrong':'';return `<button data-cpans="${oi}" class="${cls}" ${a!=null?'disabled':''}>${esc(x[2][oi])}</button>`}).join('')}</div>
  ${a!=null?`<div class="c1ex" style="margin-top:10px;padding:10px 14px;border-radius:14px;background:var(--bg)"><p style="margin:0">${a===x[3]?'✓':'✗'} <b>${esc(x[4])}</b> · ${esc(x[5])} ${spk(x[4].replace(/\s*\([^)]*\)/g,'').replace(/\bsb('s)?\b|\bsth\b/g,'').replace(/\s+/g,' ').trim(),1)}</p><p class="muted" style="margin:4px 0 0">${esc(x[6])}</p><div class="row" style="margin-top:8px;gap:8px"><button class="ghost" data-cpaddone="${x[0]}">+ ${L('Ôn tập','Review')}</button><button id="cpNext">${C.i+1<C.qs.length?L('Câu tiếp','Next'):L('Xem kết quả','See results')}</button></div></div>`:''}</div>`}

function kwtHTML(){const x=C.qs[C.i].x;
  return `<div class="q"><p style="font-size:19px;margin-bottom:4px">${C.i+1}. ${esc(x[1])}</p><p style="margin:6px 0"><span class="badge" style="font-size:16px;letter-spacing:1px">${esc(x[2])}</span></p>
  <p style="font-size:19px">${esc(x[3])} <input id="cpIn" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(C.typed)}" ${C.ok!=null?'disabled':''} style="display:inline-block;width:min(100%,19em);margin:4px 0" aria-label="${L('Phần còn thiếu','Missing part')}"> ${esc(x[4])}</p>
  <p class="muted" id="cpWc" style="margin:0">${L('Dùng từ khóa, không đổi dạng. Viết 2 đến 5 từ.','Use the key word without changing it. Write 2 to 5 words.')}</p>
  ${C.ok==null?`<div class="row" style="margin-top:10px;gap:8px"><button id="cpCheck">${L('Kiểm tra','Check')}</button><button class="ghost" id="cpShow">${L('Không biết, xem đáp án','Show the answer')}</button></div>`
  :`<div style="margin-top:10px;padding:10px 14px;border-radius:14px;background:var(--bg)"><p style="margin:0"><b style="color:${C.ok?'var(--ok)':'var(--bad)'}">${C.ok?'✓ '+L('Đúng','Correct'):'✗ '+L('Chưa đúng','Not quite')}</b> · ${L('Đáp án','Answer')}: <b>${esc(x[3])} ${esc(x[5][0])} ${esc(x[4])}</b></p>${x[5].length>1?`<p class="muted" style="margin:4px 0 0">${L('Cũng đúng','Also accepted')}: ${x[5].slice(1).map(esc).join(' · ')}</p>`:''}<p class="muted" style="margin:4px 0 0">${esc(x[6])}</p><div class="row" style="margin-top:8px"><button id="cpNext">${C.i+1<C.qs.length?L('Câu tiếp','Next'):L('Xem kết quả','See results')}</button></div></div>`}</div>`}

function endHTML(){const tot=C.qs.length,best=cp().best[C.mode];
  return `<div class="card" id="cpEnd"><h3 style="margin-top:0">${L('Bạn đúng ','You got ')}${C.sc}/${tot}</h3><p class="muted">${best!=null?L('Điểm tốt nhất: ','Best score: ')+best+'/'+tot:''}</p>
  ${C.wrong.length?`<p>${L('Các câu sai đã vào Sổ lỗi sai và sẽ quay lại sau 1 ngày.','The ones you missed are in the Mistake notebook and come back tomorrow.')}</p>${C.mode==='col'?`<div class="vlist">${C.wrong.map(x=>`<div style="padding:4px 0;border-bottom:1px solid var(--line)"><b>${esc(x[4])}</b> · ${esc(x[5])}</div>`).join('')}</div>`:''}`:`<p>${L('Không sai câu nào. Tuyệt vời!','No mistakes at all. Brilliant!')}</p>`}
  <div class="row" style="margin-top:12px;gap:8px"><button id="cpAgain">${L('Vòng mới','New round')}</button>${C.mode==='col'&&C.wrong.length?`<button class="soft" id="cpAddW" ${C.added?'disabled':''}>${C.added?L('Đã thêm vào Ôn tập','Added to Review'):L('Thêm cụm đã sai vào Ôn tập','Add missed phrases to Review')}</button>`:''}<button class="ghost" id="cpHome">${L('Chọn bài khác','Choose another drill')}</button></div></div>`}

function formalHTML(){const x=FORMAL.find(f=>f[0]===C.fi)||FORMAL[0],hits=C.fshow?informal(C.ftxt):[];
  return `<div class="card"><div class="row" style="justify-content:space-between;gap:8px"><h3 style="margin:0">🎩 ${L('Viết lại trang trọng hơn','Make it formal')}</h3><span class="badge">${FORMAL.findIndex(f=>f[0]===x[0])+1}/${FORMAL.length}</span></div>
  <p class="muted" style="margin-top:6px">${L('Câu thân mật, kiểu nói chuyện:','Casual, spoken sentence:')}</p><p style="font-size:20px;font-weight:600;margin:0 0 10px">“${esc(x[1])}”</p>
  <label class="muted" for="cpFt">${L('Bản trang trọng của bạn (như trong bài luận, báo cáo hay thư công việc):','Your formal version (as in an essay, report or work letter):')}</label>
  <textarea id="cpFt" rows="3" style="width:100%;margin-top:6px" ${C.fshow?'readonly':''}>${esc(C.ftxt)}</textarea>
  ${!C.fshow?`<div class="row" style="margin-top:10px;gap:8px"><button id="cpFCheck">${L('So với bản mẫu','Compare with models')}</button><button class="ghost" id="cpFSkip">${L('Câu khác','Another sentence')}</button></div><p class="muted" style="margin:8px 0 0">${L('Gợi ý: ','Hint: ')}${esc(L(x[3],x[4]))}</p>`
  :`<div style="margin-top:12px;padding:10px 14px;border-radius:14px;background:var(--bg)">${hits.length?`<p style="margin:0 0 6px"><b style="color:var(--bad)">${L('Còn dấu hiệu thân mật','Still sounds casual')}</b>: ${hits.map(esc).join(' · ')}</p>`:wcount(C.ftxt)?`<p style="margin:0 0 6px"><b style="color:var(--ok)">${L('Không thấy từ văn nói quen thuộc','No common spoken words found')}</b></p>`:''}
  <p style="margin:0"><b>${L('Bản mẫu','Model versions')}</b></p>${x[2].map(m=>`<p style="margin:4px 0">• ${esc(m)} ${spk(m,1)}</p>`).join('')}<p class="muted" style="margin:6px 0 0">${esc(L(x[3],x[4]))}</p></div>
  <p style="margin:12px 0 4px"><b>${L('Tự đánh giá','Check it yourself')}</b></p>${FSELF.map((r,i)=>`<label class="row" style="gap:8px;align-items:flex-start;margin:4px 0"><input type="checkbox" data-cpself="${i}" ${C.fself[i]?'checked':''} style="width:auto;margin-top:5px"> <span>${L(r[0],r[1])}</span></label>`).join('')}
  <div class="row" style="margin-top:10px;gap:8px"><button id="cpFNext">${L('Câu tiếp','Next sentence')}</button><button class="ghost" id="cpFRedo">${L('Viết lại câu này','Rewrite this one')}</button><button class="ghost" id="cpHome">${L('Chọn bài khác','Choose another drill')}</button></div>`}</div>`}

function draw(){if(!box)return;const y=scrollY;
  if(!C.mode){box.innerHTML=homeHTML();return}
  if(C.mode==='formal'){box.innerHTML=homeHTML()+`<div style="margin-top:18px">${formalHTML()}</div>`;return}
  box.innerHTML=homeHTML()+`<div class="card" style="margin-top:18px" id="cpPlay">${C.done?'':`<div class="row" style="justify-content:space-between;gap:8px"><h3 style="margin:0">${MODES[C.mode].ic} ${L(...MODES[C.mode].t)}</h3><span class="badge">${C.i+1}/${C.qs.length} · ✓ ${C.sc}</span></div><div class="prog" style="margin:10px 0 14px"><i style="width:${C.i/C.qs.length*100}%"></i></div>`}${C.done?endHTML():C.mode==='col'?colHTML():kwtHTML()}</div>`;
  scrollTo(0,y)}

function finishRound(){C.done=true;const c=cp(),tot=C.qs.length;c.best[C.mode]=Math.max(c.best[C.mode]||0,C.sc);logDone(C.mode,1);
  if(C.sc>=Math.ceil(tot/2))B.awardOnce('c1cp'+C.mode,6+C.sc,C.mode==='col'?'vocab':'grammar');B.save();draw();const e=q('#cpEnd');if(e){e.scrollIntoView({block:'center'});if(C.sc>=tot-1)celebrate(e)}}
function addWords(items){const S=st();S.words=S.words||[];let n=0;items.forEach(x=>{const w=x[4];if(S.words.some(v=>v&&v.w&&v.w.toLowerCase()===w.toLowerCase()))return;S.words.push({w,m:x[5],e:x[6],x:x[1].replace('___',x[2][x[3]])});n++});B.save();
  toast(n?L('Đã thêm '+n+' cụm vào Ôn tập','Added '+n+' phrases to Review'):L('Các cụm này đã có trong Ôn tập','These phrases are already in Review'))}
function mist(sn){if(window.BLOOM_MIST)try{window.BLOOM_MIST.add(Object.assign({cat:'c1'},sn))}catch(e){}}
function checkKwt(show){const x=C.qs[C.i].x;const inp=q('#cpIn');C.typed=inp?inp.value:C.typed;
  if(!show){if(!C.typed.trim())return toast(L('Hãy viết phần còn thiếu trước','Write the missing part first'));if(!nrm(C.typed).split(' ').includes(nrm(x[2]))&&!nrm(C.typed).includes(nrm(x[2])))return toast(L('Câu trả lời phải có từ khóa ','Your answer must include the key word ')+x[2])}
  C.ok=!show&&okTyped(C.typed,x[5]);cp().seen[x[0]]=1;if(C.ok)C.sc++;else{C.wrong.push(x);mist({src:L('Biến đổi câu C1','C1 key word transformation'),t:'gap',q:x[1]+'\n'+x[2]+'\n'+x[3]+' ____ '+x[4],a:x[5],e:x[6],y:show?'':C.typed})}
  B.save();draw();const r=q('#cpPlay .q');if(C.ok)celebrate(r);else shake(r);setTimeout(()=>{const n=q('#cpNext');if(n)n.focus()},30)}

function onClick(e){const t=e.target.closest('button');if(!t||!box||!box.contains(t))return;
  if(t.dataset.cpmode){start(t.dataset.cpmode);const p=q('#cpPlay')||q('#cpFt');if(p)p.scrollIntoView({behavior:'smooth',block:'center'});return}
  if(t.dataset.cpans!==undefined&&!t.disabled){const it=C.qs[C.i],x=it.x,oi=+t.dataset.cpans;C.pick=oi;cp().seen[x[0]]=1;const ok=oi===x[3];if(ok)C.sc++;else{C.wrong.push(x);mist({src:L('Cụm từ C1','C1 collocations'),t:'mc',q:x[1],o:x[2],a:x[3],e:x[4]+': '+x[5]+'. '+x[6],y:x[2][oi]})}
    B.save();draw();const nb=q(`button[data-cpans="${oi}"]`);if(ok)celebrate(nb);else shake(nb);return}
  if(t.dataset.cpaddone){const x=COL.find(c=>c[0]===t.dataset.cpaddone);if(x)addWords([x]);t.disabled=true;return}
  if(t.id==='cpNext'){if(C.i+1>=C.qs.length)return finishRound();C.i++;C.pick=null;C.typed='';C.ok=null;draw();const i=q('#cpIn');if(i)i.focus();return}
  if(t.id==='cpCheck')return checkKwt(false);
  if(t.id==='cpShow')return checkKwt(true);
  if(t.id==='cpAgain')return start(C.mode);
  if(t.id==='cpHome'){C.mode=null;draw();return}
  if(t.id==='cpAddW'){addWords(C.wrong);C.added=true;draw();return}
  if(t.id==='cpFCheck'){const ta=q('#cpFt');C.ftxt=ta?ta.value:'';if(wcount(C.ftxt)<4)return toast(L('Hãy viết câu của bạn trước','Write your sentence first'));C.fshow=true;cp().seen[C.fi]=1;logDone('formal',1);if((todayLog().formal||0)>=3)B.awardOnce('c1cpformal',10,'write');B.save();draw();return}
  if(t.id==='cpFSkip'||t.id==='cpFNext'){const seen=cp().seen;const rest=FORMAL.filter(f=>f[0]!==C.fi&&!seen[f[0]]);const pool=rest.length?rest:FORMAL.filter(f=>f[0]!==C.fi);C.fi=pool[Math.floor(Math.random()*pool.length)][0];C.ftxt='';C.fshow=false;C.fself={};draw();const ta=q('#cpFt');if(ta)ta.focus();return}
  if(t.id==='cpFRedo'){C.fshow=false;C.fself={};draw();return}
}
function onKey(e){if(e.key==='Enter'&&e.target&&e.target.id==='cpIn'){e.preventDefault();checkKwt(false)}}
function onChange(e){const t=e.target;if(t&&t.dataset&&t.dataset.cpself!==undefined)C.fself[+t.dataset.cpself]=t.checked}
function onInput(e){const t=e.target;if(!t)return;if(t.id==='cpFt')C.ftxt=t.value;if(t.id==='cpIn'){C.typed=t.value;const w=q('#cpWc');if(w){const n=wcount(t.value);w.textContent=n+' '+L('từ','words')+(n>5?L(' · quá 5 từ',' · more than 5'):'')}}}
let bound=null;
function render(b){if(bound&&bound!==b){bound.removeEventListener('click',onClick);bound.removeEventListener('keydown',onKey);bound.removeEventListener('change',onChange);bound.removeEventListener('input',onInput)}box=b;if(bound!==b){b.addEventListener('click',onClick);b.addEventListener('keydown',onKey);b.addEventListener('change',onChange);b.addEventListener('input',onInput);bound=b}draw()}
function leave(){box=null}
function mode(m){if(MODES[m]&&C.mode!==m)C.mode=m,start(m)}
window.C1_EXT=window.C1_EXT||{};
window.C1_EXT.col={render,leave,mode,todayLog,counts:()=>({col:COL.length,kwt:KWT.length,formal:FORMAL.length})};
})();

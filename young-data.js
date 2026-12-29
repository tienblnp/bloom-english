/* Original Bloom English Young Learners practice. No Cambridge questions or artwork copied. */
(function(){
'use strict';
const q=(prompt,answer,options,extra={})=>({prompt,answer,...(options?{options}:{}),...extra});
const pic=(icon,label)=>({icon,label});
const part=(title,vi,instruction,questions,extra={})=>({title,vi,instruction,questions,...extra});
const spoken=(...lines)=>lines.map((t,i)=>({t,who:i%2}));
function listenScene(people,names,audio) {
  return part('Listen and match','Nghe và nối tên','Listen and match each name to a person in the picture.',
    names.map(([name,id])=>q(name,id,null,{kind:'person'})),{kind:'people',people,example:names.ex||null,audio,exampleText:'Example: Alex → A. Listen for the activity, clothes and location.'});
}
function listenForm(title,rows,audio){
  return part('Listen and write','Nghe và điền thông tin','Listen and write a word or a number on each line.',rows.map(([question,answer])=>q(question,answer)),{kind:'form',heading:title,audio,exampleText:'Example: Day: Saturday. Write one word or number in each gap.'});
}
function listenMatch(rows,images,audio){
  return part('Listen and match pictures','Nghe và ghép tranh','Listen and select a letter for each person or place.',rows.map(([name,icon,letter])=>q(name,letter,null,{kind:'match',icon})),{kind:'match',images,audio,exampleText:'Example: the first person, Alex, has picture A.'});
}
function listenChoices(rows){
  return part('Listen and choose a picture','Nghe và chọn tranh','Listen to each conversation. Choose A, B or C.',
    rows.map(([prompt,items,answer])=>q(prompt,answer,items.map(([icon,label],i)=>({value:'ABC'[i],icon,label})),{kind:'pictures'})),
    {audio:rows.flatMap((r,i)=>spoken('Question '+(i+1)+'. '+r[0],...r[3])),exampleText:'Example: Which animal is it? It is a cat. Choose the picture of the cat.'});
}
function listenColour(scene,questions,audio){
  return part('Listen, colour and write','Nghe, tô màu và viết','Listen to the instructions. Choose the object and its colour, or type a word on the picture.',
    questions.map(([prompt,answer,kind],i)=>q('Question '+(i+1),answer,null,{kind,target:prompt.split(' ').pop().toLowerCase()})),{kind:'colour',scene,audio,exampleText:'Example: Colour the sun yellow. In the test, listen for the exact object.'});
}
function definitions(cards,rows,illustrate){
  return part('Match words to definitions','Nối từ với định nghĩa','Read the definitions and copy the correct words.',rows.map(([p,a])=>q(p,a)),{kind:'words',cards:cards.map(([w,i])=>({word:w,icon:illustrate?i:''})),exampleText:'Example: You wear these on your feet. → shoes'});
}
function dialogueMov(rows){
 return part('Complete a conversation','Hoàn thành hội thoại','Read each question or statement. Choose the best response.',rows.map(([p,a,opts])=>q(p,a,opts)),{exampleText:'Example: How are you? → I’m fine, thanks.'});
}
function dialogueFly(choices,rows){
 return part('Complete a conversation','Hoàn thành hội thoại','Choose a letter A–H from the list to complete the conversation.',rows.map(([p,a])=>q(p,a,choices.map((_,i)=>'ABCDEFGH'[i]))),{kind:'dialogue',choices,exampleText:'Example: Hello, Mia! → A. Hi, Ben!'});
}
function storyGap(story,bank,answers,titles,titleAnswer,illustrate){
 return part('Read and complete a story','Điền từ vào truyện','Read the story. Copy one word into each gap, then choose the best title.',
 answers.map(([p,a])=>q(p,a)).concat(q('Choose the best title for the story.',titleAnswer,titles)),
 {kind:'gapstory',story,bank:bank.map(([word,icon])=>({word,icon:illustrate?icon:''})),exampleText:'Example: “Mia put on her shoes.” The missing word was shoes.'});
}
function grammar(text,rows){
 return part('Choose the missing words','Điền từ ngữ pháp','Read the text and choose one word for each gap.',rows.map(([p,a,options])=>q(p,a,options)),{kind:'grammar',story:text,exampleText:'Example: A cat has four legs. → has'});
}
function storySentences(sections,rows,max){
 return part('Read a story and complete sentences','Đọc truyện và hoàn thành câu','Complete each sentence with one to '+max+' words.',rows.map(([p,a])=>q(p,a)),{kind:'story',sections,exampleText:'Example: “Tom has a little dog.” → Tom has a little dog.'});
}
function open(prompt,model,check){return q(prompt,model,null,{kind:'open',check});}
function sp(title,vi,instruction,questions,extra={}){
 return part(title,vi,instruction,questions.map(([p,model,check])=>open(p,model,check)),{kind:'speaking',...extra});
}
const peopleM=[
 ['A','👦🏽','🎈','#f2be41','playground'],
 ['B','👧🏻','📖','#d15469','bench'],
 ['C','👦🏼','⚽','#286cc6','grass'],
 ['D','👧🏽','🍎','#8c57c5','picnic'],
 ['E','👨🏻','🚲','#34a77e','path'],
 ['F','👧🏼','🐕','#ed9452','tree'],
 ['G','👩🏾','📷','#329bc4','flowers']
];
const peopleF=[
 ['A','👧🏼','🗺️','#efbc45','entrance'],
 ['B','👨🏽','🎸','#844aa5','stage'],
 ['C','👧🏻','🥤','#2b84c9','café'],
 ['D','👦🏾','🪁','#eb7950','hill'],
 ['E','👩🏻','🖌️','#68a65c','art tent'],
 ['F','👦🏻','🎟️','#e25782','gate'],
 ['G','👩🏽','🔭','#247a8b','tower']
];
const Mlisten=[
 listenScene(peopleM,[['Lucy','B'],['Ben','C'],['Anna','F'],['Paul','E'],['Grace','D']],
 spoken('Look at the park. Can you see Alex?','Yes. He is holding a balloon.','Now question one. Where is Lucy?','She is sitting on the bench with a book. She is wearing a red shirt.','Two. Which boy is Ben?','He is playing football on the grass.','Three. Is that Anna with the apple?','No, Anna is next to the tree with her dog.','Four. Can you find Paul?','Yes. He is riding his bike on the path.','Five. Where is Grace?','She is having a picnic. She has an apple and a purple shirt.')),
 listenForm('Sports club form',[['Name','Daisy'],['Age','9'],['Sport','tennis'],['Start time','10'],['Bring a bottle of','water']],
 spoken('Welcome to our sports club! What day is good for you?','Saturday, please.','What is your name?','Daisy. D A I S Y.','How old are you?','I am nine.','What sport do you want to play?','Tennis, please.','Come at ten o’clock. Is that OK?','Yes, ten is fine.','And bring a bottle of water.','OK, thank you!')),
 listenMatch([['Jim','👦🏻','D'],['Ella','👧🏽','F'],['Sam','👦🏽','C'],['May','👧🏼','G'],['Tom','👦🏼','B']],
 [pic('📚','books'),pic('🧦','socks'),pic('🛴','scooter'),pic('🧩','puzzle'),pic('🎨','paint'),pic('🦋','butterfly'),pic('🧸','teddy'),pic('🏀','basketball')],
 spoken('Alex bought some books. What did your other friends buy?','Jim bought a big puzzle.','What about Ella?','She got a picture of a butterfly.','Did Sam buy a bike?','No, he bought a scooter.','And May?','She wanted a teddy bear.','What did Tom buy?','He needed some warm socks.')),
 listenChoices([
 ['What does Kim want for lunch?',[['🍕','pizza'],['🥪','sandwich'],['🍚','rice']],'B',['Would you like pizza, Kim?','No, thanks. I want a sandwich.']],
 ['Where is the cat?',[['🛋️🐈','on the sofa'],['🪑🐈','by a chair'],['🛏️🐈','on the bed']],'C',['Is the cat on the sofa?','No. It is sleeping on my bed.']],
 ['Which bag is Peter’s?',[['🎒','backpack'],['👜','handbag'],['💼','briefcase']],'A',['Is this your dad’s bag?','Yes. My bag is the school backpack.']],
 ['How is the weather today?',[['🌧️','rainy'],['☀️','sunny'],['🌨️','snowy']],'B',['It rained yesterday.','But look! The sun is shining now.']],
 ['What will Jo do after school?',[['🏊','swim'],['🏀','basketball'],['🎹','play piano']],'C',['Are you going swimming, Jo?','Not today. I have a piano lesson.']]
 ]),
 listenColour([['sun','☀️','top'],['kite','🪁','sky'],['ball','⚽','grass'],['hat','👒','bench'],['bag','🎒','path'],['sign','▭','gate']],
 [['1. The kite','blue','colour'],['2. The ball','red','colour'],['3. The hat','green','colour'],['4. The bag','pink','colour'],['5. The sign','park','write']],
 spoken('Look at the picture. Colour the sun yellow.','OK.','Now colour the kite. Make it blue.','Blue. All right.','Find the ball on the grass. Colour it red.','A red ball.','Can you see the hat on the bench? Colour it green.','Yes, green.','Now the bag near the path. Colour it pink.','I like pink.','Finally, write the word PARK on the sign at the gate.','P A R K. There!'))
];
const Flisten=[
 listenScene(peopleF,[['Emma','E'],['Robert','B'],['Sophie','C'],['William','D'],['Helen','G']],
 spoken('Welcome to the festival. Alex is at the entrance, looking at a map.','Oh yes, I see her.','Question one. Can you find Emma?','She is painting at the art tent. Her shirt is green.','Two. Robert is here too.','Is he the man playing the guitar on the stage?','That is right. Three. Where is Sophie?','She is drinking juice near the café.','Four. What about William?','Look at the boy flying a kite on the hill. That is him.','Five. Can you see Helen?','She is looking through a telescope near the tower.')),
 listenForm('Adventure camp registration',[['Family name','Miller'],['Age','11'],['Village','Hilltop'],['Activity','climbing'],['Meeting time (a.m.)','8:30']],
 spoken('Are you coming to adventure camp on Saturday?','Yes, I am.','What is your family name?','Miller. M I L L E R.','And how old are you?','I turned eleven last week.','Which village do you live in?','Hilltop. H I L L T O P.','What activity would you like to try?','Climbing. I have never tried it.','Meet us at half past eight in the morning.','Eight thirty. Great!')),
 listenMatch([['Museum','🏛️','G'],['Library','📚','C'],['Station','🚉','D'],['Café','☕','F'],['Theatre','🎭','B']],
 [pic('🌻','flowers'),pic('🎻','violin'),pic('🕰️','clock'),pic('🚂','train model'),pic('🪁','kite'),pic('🍰','cake'),pic('🦖','dinosaur'),pic('🔭','telescope')],
 spoken('The garden has flowers. What did you see in the museum?','An enormous dinosaur.','And in the library?','An old clock above the door.','Was there anything special at the station?','There was a model train.','At the café I saw a cake shaped like a boat.','That sounds lovely. What about the theatre?','A musician was practising the violin.')),
 listenChoices([
 ['What did Holly forget to pack?',[['🪥','toothbrush'],['🧥','coat'],['🧴','shampoo']],'A',['Have you got your coat and shampoo?','Yes. Oh no, I left my toothbrush at home!']],
 ['How did the family travel to the island?',[['✈️','plane'],['⛴️','ferry'],['🚁','helicopter']],'B',['Did you fly to the island?','We wanted to, but the tickets were expensive, so we took the ferry.']],
 ['Which instrument will Jack learn?',[['🎸','guitar'],['🎹','piano'],['🎺','trumpet']],'C',['My sister plays piano and Dad plays guitar.','Which will you learn?','Neither. I am starting trumpet lessons.']],
 ['Where are the tickets?',[['📖','book'],['👖','trousers'],['🎒','backpack']],'A',['I have looked in my backpack.','Check inside your book. I put the tickets between the pages.']],
 ['What will they do tomorrow if it rains?',[['🏖️','beach'],['🏛️','museum'],['⛺','camping']],'B',['Shall we go camping tomorrow?','We could if it is sunny. If it rains, let us visit the museum instead.']]
 ].map(r=>[r[0],r[1],r[2],r[3]])),
 listenColour([['sun','☀️','sky'],['umbrella','☂️','café'],['boat','⛵','lake'],['scarf','🧣','bench'],['sign','▭','shop'],['flag','⚑','tower']],
 [['1. The umbrella','purple','colour'],['2. The boat','orange','colour'],['3. The scarf','blue','colour'],['4. The shop sign','books','write'],['5. The tower flag','west','write']],
 spoken('Colour the sun yellow.','OK.','Look at the umbrella by the café. Make it purple.','Purple it is.','Now colour the boat on the lake orange.','The boat? OK.','Find the scarf on the bench. It should be blue.','I have coloured it blue.','Write BOOKS on the sign above the shop.','B O O K S.','Write WEST on the flag near the tower.','W E S T. Done!'))
];
const Mread=[
 definitions([['a toothbrush','🪥'],['a library','📚'],['a kite','🪁'],['a fridge','🧊'],['a doctor','🩺'],['a scarf','🧣'],['a cinema','🎬'],['a kangaroo','🦘']],
 [['You use this to clean your teeth.','a toothbrush'],['You can borrow books here.','a library'],['This animal jumps and has a pocket for its baby.','a kangaroo'],['You put food in this to keep it cold.','a fridge'],['This person helps people who are ill.','a doctor']],true),
 dialogueMov([
 ['What did you do on Sunday?','I went to the zoo.',['I go every day.','I went to the zoo.','It is red.']],
 ['Who went with you?','My uncle.',['At nine.','Yes, I do.','My uncle.']],
 ['Which animal did you like best?','The monkeys.',['In the garden.','The monkeys.','It was hot.']],
 ['Did you take any photos?','Yes, I did.',['Yes, I did.','No, I am not.','Yes, it is.']],
 ['How did you get home?','By bus.',['At my house.','By bus.','Because I was tired.']],
 ['Shall we go together next time?','Great idea!',['I am ten.','It is on Monday.','Great idea!']]
 ]),
 storyGap('On Saturday, Lily and Dad went to the beach. Dad put their (1) ___ in a bag. Lily found a beautiful (2) ___ near the water. Then they (3) ___ in the sea. It was very (4) ___, so they sat under an umbrella. Before going home, they bought some (5) ___.',
 [['towels','🧻'],['shell','🐚'],['swam','🏊'],['hot','☀️'],['ice cream','🍦'],['keys','🔑'],['snowy','🌨️'],['slept','😴']],
 [['Dad put their (1) ___ in a bag.','towels'],['Lily found a beautiful (2) ___.','shell'],['Then they (3) ___ in the sea.','swam'],['It was very (4) ___.','hot'],['They bought some (5) ___.','ice cream']],
 ['Lily’s day at the beach','A snowy day','A trip to school'],'Lily’s day at the beach',true),
 grammar('Penguins are birds, but they (1) ___ fly. They (2) ___ very good at swimming. Most penguins live (3) ___ cold places. They eat fish (4) ___ other small sea animals. A baby penguin stays with (5) ___ parents.',
 [['(1)','cannot',['cannot','does not','is not']],['(2)','are',['is','am','are']],['(3)','in',['on','in','to']],['(4)','and',['and','but','because']],['(5)','its',['it','its','them']]]),
 storySentences([
 ['🏡🐶','A little dog','Max lived with his grandmother. One morning he heard a noise outside. A small brown dog was sitting by the door.'],
 ['🥣🐶','Helping the dog','Max gave the dog some water and looked at its collar. There was a phone number on it. Grandma called the number.'],
 ['👩🐕','A happy ending','A woman arrived at twelve o’clock. She was very happy to see her dog, Pip. She gave Max a thank-you card.']
 ],[['Max lived with his ___.','grandmother'],['Max heard a noise in the ___.','morning'],['The dog was sitting by the ___.','door'],['Max gave the dog some ___.','water'],['The collar had a ___ on it.','phone number'],['The woman came at ___.','twelve o’clock'],['Pip was the name of the ___.','dog']],3),
 part('Look and write','Quan sát tranh và viết','Look at the picture. Complete the sentences, answer the questions, then write two sentences.',
 [q('The boy is playing ___.','football'),q('There are two ___ on the table.','apples'),q('What colour is the girl’s shirt?','red'),q('Where is the dog?','under the tree',null,{accept:['by the tree','next to the tree']}),open('Write a sentence about the woman.','The woman is next to a bicycle.','Describe the woman accurately; use a complete sentence.'),open('Write another sentence about the picture.','The girl is reading a book.','Write a different true sentence with a subject and a verb.')],
 {kind:'writingpicture',scene:'park',exampleText:'Example: The sun is shining.'})
];
const Fread=[
 definitions([['an astronaut',''],['a bridge',''],['a compass',''],['a desert',''],['an envelope',''],['a journalist',''],['a keyboard',''],['a museum',''],['a necklace',''],['a passenger',''],['a thermometer',''],['a waterfall',''],['a theatre',''],['an umbrella',''],['a chef','']],
 [['This person travels in space.','an astronaut'],['This helps you find north, south, east and west.','a compass'],['You put a letter inside this.','an envelope'],['A person who travels on a train or plane.','a passenger'],['This measures how hot or cold something is.','a thermometer'],['This person writes news stories.','a journalist'],['A large dry area with very little rain.','a desert'],['You can type on a computer with this.','a keyboard'],['This carries people over a river.','a bridge'],['Water falls from a high place here.','a waterfall']],false),
 dialogueFly(['Hi, Ben!','At the science museum.','I’d love to. What time?','No, it closes at six.','The robot that could dance.','My cousin gave it to me.','Yes, we took the underground.','Let’s meet at the entrance.'],
 [['Where did you spend yesterday afternoon?','B'],['What was the most interesting thing there?','E'],['Did you go there by train?','G'],['Would you like to go back with me?','C'],['How about ten o’clock?','H']]),
 storyGap('Last summer, Noah joined a school trip to a forest. His teacher gave everyone a (1) ___ so they wouldn’t get lost. After a while, they (2) ___ a wooden bridge. Noah noticed some unusual (3) ___ in the mud. He took a photograph and showed his teacher, who was very (4) ___. Back at school, the children (5) ___ a poster about their discoveries.',
 [['map',''],['crossed',''],['footprints',''],['surprised',''],['made',''],['whispered',''],['clouds',''],['heavy','']],
 [['(1) a ___','map'],['(2) they ___ a bridge','crossed'],['(3) some unusual ___','footprints'],['(4) was very ___','surprised'],['(5) ___ a poster','made']],
 ['A surprising forest trip','A new computer','The school concert'],'A surprising forest trip',false),
 grammar('The moon (1) ___ around the Earth. It is much smaller (2) ___ our planet. People first walked (3) ___ the moon in 1969. They (4) ___ special clothes because there (5) ___ no air to breathe there. From Earth, we can (6) ___ see the moon during the day. Its shape seems (7) ___ change, but the moon itself stays round. Scientists (8) ___ studied it for many years. They hope (9) ___ learn even more about it (10) ___ the future.',
 [['(1)','moves',['move','moves','moving']],['(2)','than',['that','than','then']],['(3)','on',['on','under','into']],['(4)','wore',['wear','wore','worn']],['(5)','is',['are','is','be']],['(6)','sometimes',['some','sometimes','something']],['(7)','to',['at','to','of']],['(8)','have',['has','had','have']],['(9)','to',['to','by','for']],['(10)','in',['in','at','on']]]),
 storySentences([['🚲🌧️🎒','A very wet Saturday','Last Saturday, Ruby was cycling to her friend Oliver’s house when it suddenly began to rain. She stopped under a big tree and took a raincoat out of her backpack. Then she noticed a small bird with a hurt wing beside the path. She put the bird carefully in an empty cardboard box from a nearby shop and carried it to the animal centre. A vet called Mrs Green examined the bird and told Ruby it would be fine after a few days. Ruby finally arrived at Oliver’s house at four o’clock, much later than she had planned. Oliver made her a cup of hot chocolate and listened to her story.']],[['Ruby was travelling by ___ when it started raining.','bike'],['She waited under a ___.','big tree'],['The raincoat was inside her ___.','backpack'],['A small bird had a hurt ___.','wing'],['Ruby carried the bird in a ___.','cardboard box'],['The vet’s name was ___.','Mrs Green'],['Oliver gave Ruby some ___.','hot chocolate']],4),
 part('Complete a letter','Hoàn thành bức thư','Read the letter and write one word in each gap.',
 [q('(1) ___','for'),q('(2) ___','to'),q('(3) ___','so'),q('(4) ___','than'),q('(5) ___','you')],
 {kind:'grammar',story:'Dear Lily, Thank you (1) ___ your birthday card. I went (2) ___ a new swimming pool yesterday. It was (3) ___ warm that we stayed there for two hours! The pool was bigger (4) ___ the one at our school. Would (5) ___ like to come with me next Sunday? Love, Zoe',exampleText:'Example: Dear Lily, I hope you are well.'}),
 part('Write a picture story','Viết truyện theo tranh','Look at the three pictures. Write a story of 20 words or more.',
 [open('Write your story.','Ella found a lost puppy in the park. She read its collar and called the owner. The owner came and took the puppy home. Ella was very happy.','At least 20 words; include all three pictures, a clear sequence and mostly understandable sentences.')],
 {kind:'writingstory',pictures:[['👧🌳🐶','1'],['👧📱🐶','2'],['👩🐶👧😊','3']],exampleText:'Use words such as first, then, finally.'})
];
const Mspeak=[
 sp('Find the differences','Tìm 4 điểm khác nhau','Look at the two pictures. Tell the examiner four differences.',[
 ['Tell me four differences between the pictures.','In picture A the girl’s shirt is red, but in B it is blue. A has two apples, B has one. A has a dog, B has a cat. In A the boy plays football, in B he flies a kite.','Name four different things in complete or short clear sentences.']
 ],{visual:'difference'}),
 sp('Tell a picture story','Kể chuyện 4 tranh','Look at the pictures. Listen to the beginning and continue the story.',[
 ['Picture 2: What happens next?','Mia sees a little cat in a tree.','Describe the action in picture 2.'],['Picture 3: And now?','Mia gets a ladder and helps the cat.','Describe the action in picture 3.'],['Picture 4: What happens at the end?','The cat is safe and Mia is happy.','Finish the story clearly.']
 ],{pictures:[['👧🏡','Mia comes home.'],['👧🌳🐈','2'],['🪜👧🐈','3'],['👧🐈😊','4']],intro:'Mia comes home from school. She is walking in her garden.'}),
 sp('Odd one out','Tìm tranh khác nhóm','In each group, say which picture is different and why.',[
 ['Group 1','The carrot is different because it is a vegetable.','Name the different picture and explain why.'],['Group 2','The shoe is different because the others are animals.','Name it and give a reason.'],['Group 3','The bus is different because the others are fruit.','Name it and give a reason.'],['Group 4','The book is different because the others are clothes.','Name it and give a reason.']
 ],{groups:[['🍎','🍌','🥕','🍇'],['🐶','🐱','🐰','👟'],['🍓','🚌','🍊','🍐'],['👕','👗','📖','🧥']]}),
 sp('Personal questions','Hỏi đáp cá nhân','Answer the questions aloud.',[
 ['What do you like doing after school?','I like playing badminton.','Give a relevant answer.'],['Tell me about your best friend.','My best friend is kind. We play together.','Give one or two details.'],['What did you do last weekend?','I went to the park with my family.','Describe a past activity.'],['What is your favourite food? Why?','I like noodles because they are delicious.','Give a food and a reason.']
 ])
];
const Fspeak=[
 sp('Find the differences','Tìm 4 điểm khác nhau','Look at both pictures. Describe four differences.',[
 ['Tell me four differences between the pictures.','In A the girl is wearing a red shirt, whereas in B it is blue. There are two apples in A but one in B. There is a dog under the tree in A and a cat in B. The boy is playing football in A but flying a kite in B.','Describe four differences using clear comparisons.']
 ],{visual:'difference'}),
 sp('Exchange information','Trao đổi thông tin','First answer the examiner’s questions about your picture. Then ask similar questions about the examiner’s picture.',[
 ['Where is Oliver’s class going?','To the science museum.','Answer from Oliver’s information.'],['When are they going?','On Tuesday.','Answer with the correct day.'],['How will they travel?','By coach.','Answer with the transport.'],['Ask where Emma’s class is going.','Where is Emma’s class going?','Form a correct question.'],['Ask when Emma’s class is going.','When are they going?','Form a correct question.'],['Ask how Emma’s class will travel.','How will they travel?','Form a correct question.']
 ],{exchange:true}),
 sp('Tell a picture story','Kể chuyện theo 4 tranh','Listen to the beginning and tell the rest of the story.',[
 ['Picture 2: What happens next?','The children are surprised when it starts raining.','Describe the action and connect to the beginning.'],['Picture 3: What do they decide to do?','They go into a café to wait for the rain to stop.','Explain what happens.'],['Picture 4: How does the story end?','The rain stops, a rainbow appears, and the children have their picnic.','Finish the story in order.']
 ],{pictures:[['👧👦🧺🌳','The picnic'],['👧👦🌧️','2'],['👧👦☕🏠','3'],['🌈👧👦🧺','4']],intro:'It is Saturday. Ella and Dan have brought a picnic to the park.'}),
 sp('Personal questions','Hỏi đáp cá nhân','Answer the examiner’s questions in English.',[
 ['What are you going to do next holiday?','I am going to visit my grandparents.','Use a future form and a detail.'],['What subject do you enjoy most, and why?','I enjoy science because I like doing experiments.','Give a reason.'],['Tell me about a special day you remember.','Last year we celebrated my birthday at the beach.','Use past tense and describe a memory.'],['What would you like to learn in the future?','I would like to learn how to play the guitar.','Explain an interest.']
 ])
];
const vocabM=[
 ['apple','🍎','quả táo'],['kite','🪁','diều'],['scarf','🧣','khăn quàng'],['toothbrush','🪥','bàn chải đánh răng'],['library','📚','thư viện'],['fridge','🧊','tủ lạnh'],['doctor','🩺','bác sĩ'],['kangaroo','🦘','chuột túi'],['cinema','🎬','rạp phim'],['shell','🐚','vỏ sò'],['towel','🧻','khăn tắm'],['umbrella','☂️','ô'],['scooter','🛴','xe trượt'],['puzzle','🧩','trò ghép hình'],['butterfly','🦋','bướm'],['football','⚽','bóng đá'],['bench','🪑','ghế dài'],['collar','🐕','vòng cổ'],['penguin','🐧','chim cánh cụt'],['grandmother','👵','bà'],['sandwich','🥪','bánh mì kẹp'],['water','💧','nước'],['tennis','🎾','quần vợt'],['swim','🏊','bơi']
];
const vocabF=[
 ['astronaut','🧑‍🚀','phi hành gia'],['compass','🧭','la bàn'],['bridge','🌉','cây cầu'],['desert','🏜️','sa mạc'],['envelope','✉️','phong bì'],['journalist','📰','nhà báo'],['keyboard','⌨️','bàn phím'],['museum','🏛️','bảo tàng'],['passenger','🚌','hành khách'],['thermometer','🌡️','nhiệt kế'],['waterfall','💦','thác nước'],['telescope','🔭','kính thiên văn'],['festival','🎪','lễ hội'],['ferry','⛴️','phà'],['trumpet','🎺','kèn trumpet'],['footprint','👣','dấu chân'],['forest','🌳','rừng'],['poster','🖼️','áp phích'],['raincoat','🧥','áo mưa'],['wing','🪽','cánh'],['cardboard box','📦','hộp giấy'],['coach','🚌','xe khách'],['rainbow','🌈','cầu vồng'],['experiment','🧪','thí nghiệm']
];
Mlisten[1].questions[3].accept=['10:00','ten','ten o’clock'];
Flisten[1].questions[4].accept=['8.30','eight thirty','half past eight'];
Fread[4].questions[0].accept=['bicycle'];
Mread[4].questions[5].accept=['12:00','12 o’clock','twelve'];
window.BLOOM_YLE_DATA={
 movers:{name:'A1 Movers',level:'A1',listen:Mlisten,read:Mread,speak:Mspeak,vocab:vocabM,times:{listen:25,read:30,speak:7},official:'https://www.cambridgeenglish.org/exams-and-tests/qualifications/young-learners/paper/movers/format/'},
 flyers:{name:'A2 Flyers',level:'A2',listen:Flisten,read:Fread,speak:Fspeak,vocab:vocabF,times:{listen:25,read:40,speak:9},official:'https://www.cambridgeenglish.org/exams-and-tests/qualifications/young-learners/paper/flyers/format/'}
};
})();

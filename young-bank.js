/* Bloom English YLE: original, deterministic themed papers 2–20.
   Each set builds new reading passages, dialogues, picture arrangements and scripts from authored topic records.
   Cambridge paper-based task counts and question types are preserved; these are practice papers, not official tests. */
(function(){
'use strict';
const BASE=window.BLOOM_YLE_DATA;if(!BASE)return;
const q=(prompt,answer,options,extra={})=>({prompt,answer,...(options?{options}:{}),...extra});
const open=(prompt,answer,check,extra={})=>q(prompt,answer,null,{kind:'open',check,...extra});
const part=(title,vi,instruction,questions,extra={})=>({title,vi,instruction,questions,...extra});
const pic=(icon,label)=>({icon,label});
const audio=(lines)=>lines.map((line,i)=>typeof line==='string'?{t:line,who:i%2}:line);
const seq=(...lines)=>audio(lines);
const item=(word,icon,vi,definition,cat)=>({word,icon,vi,definition,cat});
const dict={};
function add(cat,entries){for(const [w,icon,vi,def] of entries)dict[w]=item(w,icon,vi,def,cat)}
add('food',[
 ['apple','🍎','quả táo','A round fruit which can be red or green.'],['banana','🍌','quả chuối','A long yellow fruit.'],['sandwich','🥪','bánh mì kẹp','Two pieces of bread with something between them.'],['carrot','🥕','cà rốt','An orange vegetable which grows under the ground.'],['cake','🍰','bánh ngọt','A sweet food often eaten at birthday parties.'],['cheese','🧀','phô mai','A food made from milk, often used in sandwiches.'],['grapes','🍇','nho','Small fruit that grow together in a bunch.'],['lemon','🍋','chanh vàng','A yellow fruit which tastes very sour.'],['bread','🍞','bánh mì','Food made with flour which people often eat for breakfast.'],['soup','🥣','súp','A hot liquid food which you eat with a spoon.'],['rice','🍚','cơm','Small white grains that people cook and eat.'],['ice cream','🍦','kem','A cold sweet food which can melt in the sun.'],['milk','🥛','sữa','A white drink that comes from cows.'],['juice','🧃','nước ép','A drink made from fruit.'],['orange','🍊','cam','A round fruit with a thick orange skin.'],['strawberry','🍓','dâu tây','A small red fruit with seeds on its outside.']
]);
add('animal',[
 ['rabbit','🐇','thỏ','A small animal with long ears.'],['duck','🦆','vịt','A bird which swims and makes a quacking sound.'],['horse','🐴','ngựa','A large animal that people can ride.'],['butterfly','🦋','bướm','An insect with large colourful wings.'],['turtle','🐢','rùa','An animal with a hard shell which can swim.'],['monkey','🐒','khỉ','An animal with a long tail that often climbs trees.'],['elephant','🐘','voi','A very large animal with a long trunk.'],['dolphin','🐬','cá heo','A clever sea animal which breathes air and jumps out of water.'],['owl','🦉','cú','A bird with large eyes which often flies at night.'],['penguin','🐧','chim cánh cụt','A bird which cannot fly but is a good swimmer.'],['giraffe','🦒','hươu cao cổ','A tall animal with a very long neck.'],['frog','🐸','ếch','A small animal that jumps and lives near water.'],['puppy','🐶','chó con','A young dog.'],['kitten','🐱','mèo con','A young cat.'],['fish','🐟','cá','An animal that lives and breathes in water.']
]);
add('objects',[
 ['backpack','🎒','ba lô','A bag that you carry on your back.'],['umbrella','☂️','ô','You hold this over your head when it rains.'],['towel','🧺','khăn tắm','You use this to dry your body after swimming.'],['bottle','🧴','chai','A container for liquids, with a narrow top.'],['camera','📷','máy ảnh','You use this to take photographs.'],['scissors','✂️','kéo','A tool used to cut paper.'],['pencil','✏️','bút chì','You write or draw with this and can erase the marks.'],['brush','🖌️','cọ','You use this to paint a picture.'],['blanket','🛏️','chăn','A warm cover for a bed or a picnic.'],['clock','🕰️','đồng hồ','This shows what time it is.'],['balloon','🎈','bóng bay','A thin bag filled with air, often used at parties.'],['kite','🪁','diều','You fly this in the air on a string.'],['basket','🧺','giỏ','An open container you can carry things in.'],['map','🗺️','bản đồ','A drawing that shows where places are.'],['ticket','🎟️','vé','A small paper or card that lets you enter or travel.'],['key','🔑','chìa khóa','You use this to open a lock.'],['envelope','✉️','phong bì','You put a letter in this before sending it.'],['passport','🛂','hộ chiếu','An official book you need when travelling to some countries.'],['compass','🧭','la bàn','A tool which shows directions such as north.'],['flashlight','🔦','đèn pin','A small light you can carry in your hand.'],['binoculars','🔭','ống nhòm','You look through these to see faraway things more clearly.'],['dictionary','📖','từ điển','A book that explains the meanings of words.'],['calendar','📅','lịch','This shows the days, weeks and months of a year.'],['keyboard','⌨️','bàn phím','You press its keys to type on a computer.'],['thermometer','🌡️','nhiệt kế','An instrument which measures temperature.'],['violin','🎻','đàn vĩ cầm','A wooden instrument with four strings played with a bow.'],['guitar','🎸','đàn ghi-ta','A musical instrument with strings that you play with your fingers.'],['drum','🥁','trống','An instrument that you play by hitting it.'],['trumpet','🎺','kèn trumpet','An instrument made of metal which you blow into.'],['puzzle','🧩','trò ghép hình','A game where you put pieces together to make a picture.'],['notebook','📓','sổ tay','A book with blank or lined pages for writing notes.'],['stamp','📮','tem','A small piece of paper you put on a letter before posting it.'],['suitcase','🧳','va-li','A case for carrying clothes when travelling.'],['helmet','⛑️','mũ bảo hiểm','A hard hat which protects your head.'],['telescope','🔭','kính thiên văn','An instrument for looking at distant stars and planets.'],['mirror','🪞','gương','Glass in which you can see your own face.']
]);
add('places',[
 ['library','📚','thư viện','A place where people can borrow books.'],['cinema','🎬','rạp phim','A place where people watch films on a big screen.'],['museum','🏛️','bảo tàng','A building where interesting or historic objects are displayed.'],['station','🚉','nhà ga','A place where trains stop for passengers.'],['hospital','🏥','bệnh viện','A place where doctors and nurses care for sick people.'],['market','🛍️','chợ','An area where people sell fruit, vegetables and other goods.'],['restaurant','🍽️','nhà hàng','A place where you can buy and eat a meal.'],['bridge','🌉','cầu','A structure used to cross a river or road.'],['waterfall','💦','thác nước','A place where water flows down from a high rock.'],['forest','🌲','rừng','A large area with many trees.'],['desert','🏜️','sa mạc','A dry area where very little rain falls.'],['island','🏝️','đảo','Land with water all around it.'],['theatre','🎭','nhà hát','A building where people watch plays or concerts.'],['factory','🏭','nhà máy','A building where machines make products.'],['playground','🛝','sân chơi','An outdoor area where children can play on equipment.'],['airport','🛫','sân bay','A place where aeroplanes arrive and leave.'],['aquarium','🐠','thủy cung','A building or tank where people can see water animals.'],['post office','🏤','bưu điện','A place where you can send letters and parcels.'],['castle','🏰','lâu đài','A large old building with strong walls and towers.'],['pharmacy','💊','hiệu thuốc','A shop where people can get medicines.']
]);
add('clothes',[
 ['scarf','🧣','khăn quàng','You wear this around your neck when it is cold.'],['gloves','🧤','găng tay','You put these on your hands in cold weather.'],['boots','🥾','ủng','Strong shoes that cover your feet and ankles.'],['jacket','🧥','áo khoác','You wear this over a shirt to keep warm.'],['sunglasses','🕶️','kính râm','Glasses which protect your eyes from bright sunshine.'],['hat','👒','mũ','You wear this on your head.'],['belt','🩳','thắt lưng','You wear this around your waist to hold up trousers.'],['uniform','👔','đồng phục','Special clothes worn by pupils or workers in a group.'],['swimsuit','🩱','đồ bơi','Clothes you wear for swimming.'],['raincoat','🧥','áo mưa','A coat that keeps you dry when it rains.'],['necklace','📿','vòng cổ','Jewellery worn around the neck.'],['trainers','👟','giày thể thao','Light comfortable shoes used for running or sport.']
]);
add('transport',[
 ['bus','🚌','xe buýt','A large vehicle which carries many people along roads.'],['train','🚆','tàu hỏa','A vehicle that travels on railway tracks.'],['bicycle','🚲','xe đạp','A vehicle with two wheels that you move by pedalling.'],['boat','⛵','thuyền','A vehicle that travels on water.'],['helicopter','🚁','trực thăng','An aircraft with long blades that turn above it.'],['ferry','⛴️','phà','A boat that regularly carries passengers or vehicles across water.'],['coach','🚌','xe khách','A comfortable bus used for long journeys.'],['motorbike','🏍️','xe máy','A two-wheeled vehicle with a motor.'],['scooter','🛴','xe trượt','A small vehicle with wheels that you stand on.'],['underground','🚇','tàu điện ngầm','A railway which travels below a city.']
]);
add('people',[
 ['doctor','🩺','bác sĩ','A person who helps people when they are ill.'],['teacher','🧑‍🏫','giáo viên','A person who helps pupils learn at school.'],['farmer','🧑‍🌾','nông dân','A person who grows food or keeps animals.'],['dentist','🦷','nha sĩ','A person who looks after people’s teeth.'],['pilot','🧑‍✈️','phi công','Someone trained to fly an aeroplane.'],['journalist','📰','nhà báo','Someone who finds information and writes news stories.'],['mechanic','🔧','thợ máy','A person who repairs machines or vehicles.'],['astronaut','🧑‍🚀','phi hành gia','A person trained to travel into space.'],['photographer','📷','nhiếp ảnh gia','A person who takes photographs as a job.'],['chef','🧑‍🍳','đầu bếp','A person who cooks meals as a job.']
]);
const easy=Object.values(dict).filter(x=>!['passport','compass','binoculars','thermometer','journalist','mechanic','astronaut','underground','pharmacy'].includes(x.word));
const advanced=Object.values(dict);
const choose=(arr,i)=>arr[((i%arr.length)+arr.length)%arr.length];
const unique=a=>[...new Set(a)];
function rng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
function shuffle(a,seed){let x=[...a],r=rng(seed);for(let i=x.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x}
function sample(a,n,seed){return shuffle(a,seed).slice(0,n)}
const names=['Mia','Ben','Lucy','Tom','Anna','Sam','Ella','Jack','Ruby','Oliver','Sophie','Leo','Grace','William','Emma','Noah','Daisy','Daniel','Holly','George','Lily','Oscar','Zoe','Harry','Kim','Paul','May','Alex'];
const colors=['red','blue','green','yellow','pink','purple','orange','brown'];
const hex={red:'#d34e55',blue:'#3278d0',green:'#409966',yellow:'#e8b936',pink:'#e781b4',purple:'#8e61c4',orange:'#e48237',brown:'#946341'};
const scenePeople=['👧🏻','👦🏽','👧🏽','👦🏼','👩🏻','👨🏾','👧🏼'];
const activities=[
 ['reading a book','📖','a seat'],['playing with a ball','⚽','an open space'],['taking a photo','📷','the entrance'],['holding a kite','🪁','the path'],['carrying a bag','🎒','the gate'],['drinking juice','🧃','a table'],['drawing a picture','🎨','a bench'],['looking at a map','🗺️','the sign'],['buying a ticket','🎟️','a small shop'],['riding a bicycle','🚲','the path'],['holding flowers','💐','the garden'],['playing the guitar','🎸','the stage'],['eating a sandwich','🥪','the picnic table'],['holding an umbrella','☂️','the door'],['writing in a notebook','📓','a desk'],['holding a basket','🧺','the stall'],['feeding a bird','🐦','a tree'],['looking through binoculars','🔭','the fence'],['painting a sign','🖌️','a wall'],['holding a balloon','🎈','the tent'],['looking at a clock','🕰️','a wall'],['carrying a suitcase','🧳','the platform'],['wearing a hat','👒','the entrance'],['playing a drum','🥁','the stage']
];
// Each topic record has a distinctive location, activity, transport, narrative details, visual items and a factual subject.
const THEMES=[
 ['Market morning','Buổi sáng ở chợ','market','market square','Saturday','buy fruit','bus','basket','a small coin purse','a fruit seller','gave it back','a piece of cake','apple banana carrot cheese grapes lemon bread basket market bottle coin', 'markets','🛍️'],
 ['School science day','Ngày khoa học ở trường','school','school hall','Tuesday','make a model','bicycle','notebook','a pencil case','a teacher','found it on a desk','some juice','pencil scissors notebook brush clock keyboard teacher dictionary balloon helmet thermometer', 'schools','🔬'],
 ['At the animal centre','Trung tâm động vật','farm','animal centre','Sunday','feed animals','bus','bottle','a little kitten','a vet','helped the kitten','a sandwich','rabbit duck puppy kitten horse bottle farmer basket turtle frog doctor','animals','🐾'],
 ['Sports afternoon','Buổi chiều thể thao','sports','sports field','Friday','play tennis','bicycle','helmet','a blue water bottle','a coach','found it by the gate','an orange','trainers helmet bottle bicycle towel clock jacket coach ball apple sandwich','sports','🏅'],
 ['Library adventure','Khám phá thư viện','library','library','Wednesday','choose a story','bus','notebook','a library card','a librarian','looked under a chair','a glass of milk','library dictionary notebook pencil clock envelope calendar glasses book camera', 'libraries','📚'],
 ['Cooking with Grandpa','Nấu ăn với ông','kitchen','cookery club','Monday','make lunch','bus','basket','a spoon','a chef','found another spoon','some soup','chef carrot bread soup rice cheese milk banana apple cake basket bottle','cooking','🍲'],
 ['A day by the sea','Một ngày bên biển','beach','beach','Sunday','collect shells','coach','towel','a striped beach bag','a lifeguard','found it beside a chair','an ice cream','towel sunglasses hat swimsuit bottle umbrella boat fish dolphin camera basket','beaches','🐚'],
 ['Museum surprise','Bất ngờ ở bảo tàng','museum','museum','Thursday','see old objects','train','camera','a museum ticket','a guide','showed it at the desk','a sandwich','museum camera ticket clock telescope astronaut compass necklace envelope thermometer photographer','museums','🏛️'],
 ['A visit to the farm','Thăm nông trại','farm','farm','Saturday','pick vegetables','coach','boots','a red glove','a farmer','found it by a basket','some apple juice','farmer horse duck rabbit carrot boots gloves basket apple milk butterfly frog','farms','🚜'],
 ['Mountain walk','Đi dạo trên núi','mountain','mountain path','Sunday','go hiking','coach','flashlight','a map','a park ranger','showed the way','a banana','map compass flashlight jacket boots waterfall forest backpack owl binoculars bottle','mountains','⛰️'],
 ['Train journey','Chuyến đi bằng tàu','station','station','Monday','visit cousins','train','suitcase','a train ticket','a station worker','found it under a seat','some juice','station train ticket suitcase calendar clock map passport coach bicycle sandwich','trains','🚆'],
 ['Birthday picnic','Tiệc sinh nhật dã ngoại','park','picnic area','Saturday','have a party','bicycle','balloon','a birthday card','a friend','found it inside a bag','a slice of cake','balloon cake juice apple puzzle kite picnic basket camera necklace grapes blanket','birthdays','🎂'],
 ['The flower garden','Khu vườn hoa','garden','botanical garden','Wednesday','plant flowers','bus','brush','a packet of seeds','a gardener','found it next to a pot','a glass of juice','butterfly basket brush bottle frog duck rabbit hat gloves camera apple','gardens','🌷'],
 ['Rainy city afternoon','Chiều mưa trong thành phố','city','city centre','Friday','visit a café','underground','umbrella','a wet scarf','a café worker','hung it up to dry','some hot soup','umbrella raincoat boots scarf restaurant bridge station clock gloves milk envelope','rain','🌧️'],
 ['Zoo discovery','Khám phá sở thú','zoo','zoo','Tuesday','watch animals','coach','binoculars','a camera','a zookeeper','found it near a bench','an ice cream','elephant giraffe monkey penguin owl dolphin turtle camera binoculars hat sandwich','zoos','🦒'],
 ['Camping under the stars','Cắm trại dưới sao','camp','campsite','Saturday','look at stars','coach','flashlight','a small torch','a camp leader','lent a torch','a bowl of soup','flashlight telescope blanket forest compass map jacket boots backpack owl bottle','camping','⛺'],
 ['Art exhibition','Triển lãm mỹ thuật','art','art studio','Thursday','paint a picture','bus','brush','a painting','an art teacher','helped carry it','a strawberry cake','brush pencil scissors notebook camera mirror museum envelope necklace calendar puzzle','art','🎨'],
 ['Music festival','Lễ hội âm nhạc','music','concert hall','Sunday','hear music','train','ticket','a guitar pick','a musician','lent a new one','a sandwich','guitar violin drum trumpet ticket theatre clock microphone jacket camera piano','music','🎵'],
 ['Winter fair','Hội chợ mùa đông','winter','winter fair','Saturday','choose presents','bus','gloves','a woollen hat','a shop worker','found it by a stall','a cup of hot milk','gloves scarf boots jacket hat balloon cake market basket camera puzzle lemon','winter','❄️']
].map((a,i)=>({index:i,title:a[0],vi:a[1],scene:a[2],place:a[3],day:a[4],activity:a[5],transport:a[6],bring:a[7],lost:a[8],helper:a[9],solution:a[10],treat:a[11],words:a[12].split(' ').filter(w=>dict[w]),topic:a[13],icon:a[14]}));
const factTexts=[
 ['Markets','A market is a place where people buy and sell things. Many markets open in the morning. Sellers put fruit and vegetables on tables so shoppers can see them. Some markets are indoors, but others are outside. People bring bags to carry their shopping.'],
 ['Schools','Children go to school to learn and meet friends. A science room often has special equipment. Pupils must listen carefully when a teacher explains an experiment. Working in pairs helps children share ideas. At the end, they write down what they discovered.'],
 ['Animals','Animals need food, water and a safe place to live. Young animals often need help from their parents. Rabbits eat plants and can run quickly. Birds have feathers, and many of them can fly. People who care for animals should be gentle.'],
 ['Sports','Exercise helps people keep fit. In team games, players need to work together. Before running, it is a good idea to warm up. Water is important when people are active. Many children enjoy playing sports with their friends.'],
 ['Libraries','Libraries lend books to people. Some libraries have computers and quiet places to read. Books are often arranged by subject or by the writer’s name. Readers should return borrowed books on time. A librarian can help people find information.'],
 ['Cooking','People cook food in many different ways. Some vegetables are eaten raw, while others are cooked. A recipe explains which ingredients you need and what to do. It is important to wash your hands before preparing food. Measuring ingredients carefully can help a recipe work well.'],
 ['Beaches','Beaches are places where land meets the sea. Waves can move sand and small stones. Many animals live in rock pools near beaches. Visitors should keep rubbish away from the water. On a sunny day, people often wear hats to protect their faces.'],
 ['Museums','Museums collect and look after interesting objects. Some displays tell stories about people who lived long ago. Other displays show discoveries in science. Visitors can learn by reading information next to the objects. Museums help protect important things for the future.'],
 ['Farms','Farmers grow plants or keep animals. Different crops need different weather and soil. Some farmers use machines to collect food. Animals need clean water and places to rest. Food from farms can travel to shops and markets.'],
 ['Mountains','Mountains are high areas of land. The air is often colder near their tops. Paths can be steep, so walkers should wear strong shoes. Some animals live in rocky mountain places. Rain and snow from mountains can feed rivers.'],
 ['Trains','Trains travel along railway lines and stop at stations. Some carry passengers, while others carry goods. People usually check the timetable before travelling. A platform is where passengers wait for a train. Railways connect towns and cities.'],
 ['Birthdays','People celebrate birthdays in different ways. Some families share a special meal or give presents. Friends sometimes write cards with kind messages. At a party, people may play games and eat cake. A birthday can be a chance to spend time together.'],
 ['Gardens','Plants need light, water and suitable soil to grow. Bees and butterflies often visit flowers. Some flowers produce seeds which can become new plants. Gardeners water plants when the soil is dry. Different plants grow well in different seasons.'],
 ['Rain','Rain forms when water drops in clouds become heavy enough to fall. Rain fills rivers and helps plants grow. Some people carry umbrellas or wear raincoats when they go outside. After a shower, a rainbow can appear if sunshine passes through drops of water.'],
 ['Zoos','Some zoos care for animals from different parts of the world. Keepers learn about what each animal needs. Animals must have suitable food and clean water. Visitors can discover how animals behave. Some zoos help protect threatened species.'],
 ['Camping','Campers often sleep in tents outdoors. They need equipment that keeps them warm and dry. Before a trip, people should check the weather. A torch can help campers see after dark. Campers should leave the area clean when they go home.'],
 ['Art','Artists use many materials to make pictures and sculptures. Paint can be mixed to create new colours. A drawing may show something real or imagined. Museums and galleries often display art. Looking closely at a picture can help viewers notice small details.'],
 ['Music','Musicians make sounds with their voices or instruments. Strings vibrate when someone plays a guitar. A drum makes a sound when its surface is struck. Musicians in a group listen to each other. Practising regularly helps people learn new music.'],
 ['Winter','Winter is the coldest season in many places. In some regions, water freezes and snow can fall. People wear warm clothes when they go outside. Some animals grow thick fur or move to warmer areas. Days are often shorter in winter.']
];
const locWords={market:'stall',school:'desk',farm:'fence',sports:'court',library:'shelf',kitchen:'counter',beach:'sand',museum:'display',mountain:'rock',station:'platform',park:'blanket',garden:'flowers',city:'café',zoo:'gate',camp:'tent',art:'easel',music:'stage',winter:'shop'};
const pairs=['Ava','Liam','Maya','Ethan','Ivy','Theo','Isla','Lucas','Chloe','Finn','Alice','Hugo','Nina','Max','Evie','Adam','Freya','Oscar','Amelia','Charlie','Sofia','Ryan','Lola','Henry','Rose','James'];
const pluralWords=new Set(['gloves','boots','trainers','sunglasses','binoculars','grapes','scissors']);
const articles=(v)=>pluralWords.has(v)?'some '+v:/^[aeiou]/i.test(v)?'an '+v:'a '+v;
const artOnly=v=>pluralWords.has(v)?'some':/^[aeiou]/i.test(v)?'an':'a';
const wordList=t=>unique(t.words.concat(sample(easy.map(x=>x.word),20,t.index+600))).filter(w=>dict[w]);
const activityPast={'buy fruit':'bought fruit','make a model':'made a model','feed animals':'fed animals','play tennis':'played tennis','choose a story':'chose a story','make lunch':'made lunch','collect shells':'collected shells','see old objects':'saw old objects','pick vegetables':'picked vegetables','go hiking':'went hiking','visit cousins':'visited cousins','have a party':'had a party','plant flowers':'planted flowers','visit a café':'visited a café','watch animals':'watched animals','look at stars':'looked at stars','paint a picture':'painted a picture','hear music':'heard music','choose presents':'chose presents'};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const stripped=s=>s.replace(/^(a |an |the |some )/i,'');
const shortTreat=s=>stripped(s).replace(/^(glass|cup|piece|bowl|slice) of /i,'');
const colouredShapes=['kite','ball','hat','bag','umbrella','boat','scarf','balloon','cup','book','flower','basket','bottle','fish','leaf','chair','box','flag','sign'];
const shapePlaces={kite:'sky',ball:'ground',hat:'seat',bag:'path',umbrella:'door',boat:'water',scarf:'bench',balloon:'stall',cup:'table',book:'shelf',flower:'garden',basket:'floor',bottle:'table',fish:'pond',leaf:'tree',chair:'corner',box:'entrance',flag:'tower',sign:'gate'};
const shapeIcons={kite:'🪁',ball:'⚽',hat:'👒',bag:'🎒',umbrella:'☂️',boat:'⛵',scarf:'🧣',balloon:'🎈',cup:'☕',book:'📖',flower:'🌷',basket:'🧺',bottle:'🧴',fish:'🐟',leaf:'🍃',chair:'🪑',box:'📦',flag:'⚑',sign:'▭'};
const times=['9:15','10:30','11:00','8:45','2:15','3:30','9:00','10:45','11:30','8:30','2:45','3:00','10:15','9:30','1:15','4:00','11:45','2:30','9:45'];
const spokenTime=s=>{let [h,m]=s.split(':').map(Number);const ns=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];return m===0?ns[h]+' o’clock':m===30?'half past '+ns[h]:m===15?'a quarter past '+ns[h]:'a quarter to '+ns[h%12+1]};
const spell=s=>s.toUpperCase().split('').join(', ');
function makeListening(t,f,seed,words){
 const rnd=seed+100,actors=sample(activities,7,rnd),people=actors.map(([act,icon,where],i)=>['ABCDEFG'[i],scenePeople[i],icon,hex[choose(colors,i+t.index)],i===0?locWords[t.scene]||where:where,act]);
 const n=sample(names,7,seed+11),matches=sample([1,2,3,4,5,6],5,seed+7);
 const l1=part('Listen and match','Nghe và nối tên','Look at the picture. Listen and match each name to a person.',matches.map((a,i)=>q(n[i+1],people[a][0],null,{kind:'person'})),{
 kind:'people',people,sceneTheme:t.scene,exampleText:'Example: '+n[0]+' → A. Listen for what each person is doing.',
 audio:audio(['Look at the picture at the '+t.place+'. Can you see '+n[0]+'?', 'Yes, that person is '+actors[0][0]+'.', ...matches.flatMap((a,i)=>[
 {t:'Question '+(i+1)+'. '+(i%2?'What about ':'Can you find ')+n[i+1]+'?',who:0,pause:250},
 {t:(i%2?'Look near '+people[a][4]+'. That person is ':'Yes. '+n[i+1]+' is ')+actors[a][0]+'.'+(f?' Look for the '+choose(colors,a+t.index)+' top.':''),who:1,pause:2200}])])
 });
 const age=(f?10:8)+t.index%3,tm=choose(times,t.index+Number(f)*3),name=choose(pairs,t.index+Number(f)*5),family=['Wilson','Taylor','Brown','Green','Hill','Clark','Miller','Lewis','Baker','Scott'][t.index%10],idName=f?family:name;
 const placeWords=t.place.split(' '),activityWords=t.activity.split(' ');
 const formRows=f?[['Family name',family],['Age',String(age)],['Meeting place: the '+placeWords.slice(0,-1).join(' ')+' ___',placeWords.at(-1)],['Activity: '+activityWords.slice(0,-1).join(' ')+' ___',activityWords.at(-1)],['Meeting time',tm]]:[['Name',name],['Age',String(age)],['Day',t.day],['Bring',t.bring],['Meeting time',tm]];
 const l2=part('Listen and write','Nghe và điền thông tin','Listen and write a word, short name or number on each line.',formRows.map(([p,a],i)=>q(p,a,null,i===4?{accept:[tm.replace(':','.'),spokenTime(tm)]}:{})),{
 kind:'form',heading:t.title+' — '+(f?'Booking form':'Activity form'),exampleText:'Example: Group: Blue. Listen carefully to the spelling and numbers.',
 audio:audio(['Hello! Are you with the Blue group?','Yes, I am.',{t:'What is your '+(f?'family name':'name')+'?',who:0},{t:idName+'. '+spell(idName)+'.',who:1,pause:2300},{t:'How old are you?',who:0},{t:'I am '+age+' years old.',who:1,pause:2300},...(f?[{t:'Where are you meeting us?',who:0},{t:'At the '+t.place+'.',who:1,pause:2300},{t:'What would you like to do?',who:0},{t:'I would like to '+t.activity+'.',who:1,pause:2300}]:[{t:'Which day are you coming?',who:0},{t:'On '+t.day+'.',who:1,pause:2300},{t:'Please remember to bring '+articles(t.bring)+'.',who:0},{t:pluralWords.has(t.bring)?'All right, I will bring them.':'All right, I will bring it.',who:1,pause:2300}]),{t:'Meet at '+spokenTime(tm)+'.',who:0},{t:'Wonderful, thank you!',who:1,pause:2100}])
 });
 const pool=sample([...new Map(words.map(w=>[dict[w].icon,w])).values()],8,seed+130),imgs=shuffle(pool,seed+131).map(w=>pic(dict[w].icon,w)),mapIds=sample([1,2,3,4,5,6,7],5,seed+133),mapNames=sample(names,6,seed+134);
 const l3=part('Listen and match pictures','Nghe và ghép tranh','Listen and choose the letter of the correct picture for each person.',mapIds.map((k,i)=>q(mapNames[i+1],'ABCDEFGH'[k],null,{kind:'match',icon:scenePeople[i]})),{
 kind:'match',images:imgs,exampleText:'Example: '+mapNames[0]+' → A.',
 audio:audio(['What did your friends see at the '+t.place+'? ',mapNames[0]+' saw '+articles(imgs[0].label)+'.',...mapIds.flatMap((k,i)=>[{t:'Question '+(i+1)+'. '+(i%2?'And '+mapNames[i+1]+'?':'What about '+mapNames[i+1]+'?'),who:0},{t:mapNames[i+1]+' '+(f?'was interested in':'liked')+' the '+imgs[k].label+'.',who:1,pause:2200}])])
 });
 const types=['objects','food','transport','clothes','animal','places'],cats=sample(types,5,seed+500);
 const qs4=[],au4=[{t:'Listen to five short conversations. There is one question for each conversation.',who:0,pause:500}];
 cats.forEach((cat,i)=>{
  const pool2=f?advanced:easy,opts=sample([...new Map(pool2.filter(v=>v.cat===cat).map(x=>[x.icon,x])).values()],3,seed+i*47),ans=(seed+i*7+Math.floor(seed/3))%3,letter='ABC'[ans],a=opts[ans].word,b=opts[(ans+1)%3].word,c=opts[(ans+2)%3].word,nm=choose(names,t.index+i*4+Number(f));
  const prompts={food:'What does '+nm+' want to eat or drink?',transport:'How will '+nm+' travel?',clothes:'What is '+nm+' going to wear?',animal:'Which animal did '+nm+' see?',places:'Where are they going?',objects:'What did '+nm+' choose?'};
  const dialog={food:['Would you like '+b+' or '+c+'?','No, thanks. I would like '+a+', please.'],transport:['Shall we go by '+b+'?','No. We can take the '+a+' instead.'],clothes:['Are you going to wear the '+b+'?','No, I have decided to wear my '+a+'.'],animal:['Did you see '+articles(b)+'?','I was looking for one, but I saw '+articles(a)+'.'],places:['Shall we visit the '+b+'?','It is closed today, so let’s go to the '+a+'.'],objects:['Did you choose the '+b+'?','I nearly did, but I chose the '+a+'.']};
  qs4.push(q(prompts[cat],letter,opts.map((o,k)=>({value:'ABC'[k],icon:o.icon,label:o.word})),{kind:'pictures'}));
  au4.push({t:'Question '+(i+1)+'. '+prompts[cat],who:0,pause:350},{t:dialog[cat][0],who:0,pause:280},{t:f&&i%2===0?'At first I wasn’t sure. '+dialog[cat][1]:dialog[cat][1],who:1,pause:2500});
 });
 const l4=part('Listen and choose a picture','Nghe và chọn tranh','Choose the picture A, B or C that answers each question.',qs4,{audio:au4,exampleText:'Example: Which animal? A cat. Choose the cat picture.'});
 const targetColors=sample(colouredShapes.filter(x=>!['flag','sign','book','box'].includes(x)),f?3:4,seed+612),writes=f?sample(['sign','flag','book','box'],2,seed+613):sample(['sign','flag','book','box'],1,seed+613),
 targets=targetColors.concat(writes),extraShapes=sample(colouredShapes.filter(x=>!targets.includes(x)),2,seed+615),shapes=shuffle(targets.concat(extraShapes),seed+616);
 const paintQuestions=targetColors.map((x,i)=>q('Question '+(i+1),choose(colors,seed+i*3),null,{kind:'colour',target:x})).concat(writes.map((x,i)=>q('Question '+(i+1+targetColors.length),choose(['STOP','PLAY','OPEN','PARK','SHOP','WEST','BOOK','BLUE','STAR','GATE'],t.index+i*3+Number(f)).toLowerCase(),null,{kind:'write',target:x})));
 const l5=part('Listen, colour and write','Nghe, tô màu và viết','Listen to the instructions. Find the object and colour it, or write one word on it.',paintQuestions,{kind:'colour',sceneTheme:t.scene,scene:[['sun','☀️','sky'],...shapes.map(x=>[x,shapeIcons[x],shapePlaces[x]])],exampleText:'Example: Colour the sun yellow.',audio:audio(['Look at the picture. Colour the sun yellow.','All right.',...paintQuestions.flatMap((q,i)=>[{t:'Question '+(i+1)+'. '+(q.kind==='colour'?'Can you see the '+q.target+'? Colour it '+q.answer+'.':'Write the word '+q.answer.toUpperCase()+' on the '+q.target+'.'),who:0},{t:q.kind==='colour'?'The '+q.target+'? OK.':spell(q.answer)+'. Done.',who:1,pause:2300}])])});
 return [l1,l2,l3,l4,l5];
}
const activitiesInfo=[
 ['coin purse','👛','a small coin purse fell under a stall.','The fruit seller picked it up and gave it back.'],
 ['pencil case','✏️','a pencil case was missing.','The teacher found it on a desk.'],
 ['kitten','🐱','a little kitten looked hungry.','A vet gave the kitten food and checked it.'],
 ['water bottle','🧴','a blue water bottle was missing.','A coach found it by the gate.'],
 ['library card','💳','a library card slipped out of a bag.','The librarian found it under a chair.'],
 ['spoon','🥄','a spoon fell onto the floor.','The chef found a clean spoon to use.'],
 ['beach bag','👜','a striped beach bag went missing.','The lifeguard found it beside a chair.'],
 ['museum ticket','🎟️','a museum ticket was hard to find.','A guide found it at the desk.'],
 ['glove','🧤','a red glove fell from a pocket.','The farmer found it by a basket.'],
 ['map','🗺️','a map was missing.','The park ranger showed the right way.'],
 ['train ticket','🎟️','a train ticket fell out of a pocket.','A station worker found it under a seat.'],
 ['birthday card','💌','a birthday card went missing.','A friend found it inside a bag.'],
 ['seeds','🌱','a packet of seeds fell out of a bag.','The gardener found it next to a pot.'],
 ['scarf','🧣','a scarf got very wet in the rain.','The café worker hung it up to dry.'],
 ['camera','📷','a camera was missing.','The zookeeper found it near a bench.'],
 ['torch','🔦','a small torch stopped working.','The camp leader lent another torch.'],
 ['painting','🖼️','a large painting was too heavy to carry.','The art teacher helped carry it.'],
 ['guitar pick','🎸','a guitar pick fell on the ground.','A friendly musician lent a new one.'],
 ['woollen hat','🧢','a woollen hat went missing.','The shop worker found it by a stall.']
];
const grammarOptions={
 is:['is','are','be'],are:['is','are','am'],was:['was','were','be'],were:['was','were','is'],have:['have','has','having'],has:['has','have','had'],can:['can','cans','can to'],must:['must','musts','must to'],should:['should','shoulds','should to'],may:['may','mays','may to'],need:['need','needs','needing'],needs:['need','needs','needing'],go:['go','goes','going'],goes:['go','goes','going'],grow:['grow','grows','growing'],grows:['grow','grows','growing'],live:['live','lives','living'],lives:['live','lives','living'],eat:['eat','eats','eating'],eats:['eat','eats','eating'],use:['use','uses','using'],uses:['use','uses','using'],make:['make','makes','making'],makes:['make','makes','making'],help:['help','helps','helping'],helps:['help','helps','helping'],keep:['keep','keeps','keeping'],keeps:['keep','keeps','keeping'],learn:['learn','learns','learning'],learns:['learn','learns','learning'],work:['work','works','working'],works:['work','works','working'],show:['show','shows','showing'],shows:['show','shows','showing'],take:['take','takes','taking'],takes:['take','takes','taking'],wear:['wear','wears','wearing'],wears:['wear','wears','wearing'],travel:['travel','travels','travelling'],travels:['travel','travels','travelling'],open:['open','opens','opening'],opens:['open','opens','opening'],look:['look','looks','looking'],looks:['look','looks','looking'],listen:['listen','listens','listening'],listens:['listen','listens','listening'],carry:['carry','carries','carrying'],carries:['carry','carries','carrying'],children:['children','child','childs'],people:['people','person','peoples'],them:['them','they','their'],their:['their','them','they'],they:['they','them','their'],it:['it','its','they'],its:['its','it','them'],you:['you','your','yours'],your:['your','you','yours'],who:['who','where','when'],which:['which','where','when'],where:['where','who','whose'],before:['before','beforing','before to'],and:['and','ands','adding'],many:['many','much','any'],much:['much','many','a few'],some:['some','somethings','someone'],often:['often','oftens','oftening'],usually:['usually','usual','usuals'],carefully:['carefully','careful','care'],well:['well','good','betters'],quickly:['quickly','quick','quickness'],different:['different','differently','difference'],important:['important','importantly','importance'],long:['long','length','longly'],small:['small','smally','smalls'],high:['high','height','highly'],cold:['cold','coldly','colds'],warm:['warm','warms','warmly'],new:['new','newly','news'],better:['better','bestly','betters'],with:['with','without to','withing'],to:['to','too','two'],of:['of','off','ov'],in:['in','into to','inning'],for:['for','four','forever'],on:['on','one','onto to'],at:['at','add','ating'],by:['by','buy','bye']
};
const extraFacts=[
 'Visitors can learn a lot if they ask questions and look carefully. They should bring a notebook to write their ideas in.',
 'Children often enjoy finding out how things work. They can ask an adult to explain something they do not understand.',
 'People use their eyes and ears to notice what is happening. They can write about what they have learned.',
 'It is fun to learn about new things with friends. A teacher can help when children have a difficult question.'
];
function grammarPart(t,f,seed){
 const title=factTexts[t.index][0],text=factTexts[t.index][1]+' '+extraFacts[(t.index+Number(f))%extraFacts.length];
 const list=[...text.matchAll(/\b[A-Za-z]+\b/g)].filter(m=>grammarOptions[m[0].toLowerCase()]);
 const important=list.filter(m=>!['in','on','at','by','of','for','to','with','and','before','some','often','new','small','cold','warm','high'].includes(m[0].toLowerCase()));
 const count=f?10:5,sel=sample(important.length>=count?important:list,count,seed+51).sort((a,b)=>a.index-b.index);
 let out='',last=0,rows=[];
 for(let i=0;i<sel.length;i++){const m=sel[i],word=m[0],opts=grammarOptions[word.toLowerCase()].map(s=>word[0]===word[0].toUpperCase()?cap(s):s);
 out+=text.slice(last,m.index)+'('+(i+1)+') ___';last=m.index+word.length;rows.push(q('('+(i+1)+')',word,shuffle(opts,seed+i*17+11)))}
 out+=text.slice(last);
 return part('Choose the missing words','Điền từ ngữ pháp','Read the text and choose the correct word for each gap.',rows,{kind:'grammar',story:out,heading:title,exampleText:'Example: A cat (has / have / having) four legs. → has'});
}
function makeStory(t,f,seed){
 const [problemWord,problemIcon,event,resolution]=activitiesInfo[t.index],name=choose(pairs,t.index+Number(f)*7),friend=choose(names,t.index*3+4+Number(f)),time=choose(times,t.index+7),bring=t.bring;
 const activity=activityPast[t.activity],place=t.place,transport=t.transport;
 const text1=f?'Last '+t.day+', '+name+' was going to the '+place+' with '+friend+'. They had decided to travel by '+transport+' because it was easy to get there. They left home at '+spokenTime(time)+'. '+name+ ' put '+articles(bring)+' into a bag before leaving.':'On '+t.day+', '+name+' and '+friend+' went to the '+place+' by '+transport+'. They left at '+spokenTime(time)+'. '+name+ ' took '+articles(bring)+' in a bag.';
 const text2=f?'When they arrived, they '+activity+'. They were having a wonderful time when '+event+' '+resolution+' They were both very grateful for the help.':'They '+activity+'. Then '+event+' '+resolution;
 const text3=f?'Afterwards, they stopped to have '+t.treat+'. '+name+' wrote about the day in a notebook. Although something unexpected had happened, both friends agreed that they would like to go back again.':'After that, they had '+t.treat+'. '+name+' wrote about the day in a notebook. They wanted to go back again.';
 let rows=[q(name+' went with ___.',friend),q('They travelled by ___.',transport),q('They left home at ___.',spokenTime(time),null,{accept:[time,time.replace(':','.')]}),q(name+' took '+artOnly(bring)+' ___ in a bag.',bring),
 q('Something happened to the ___.',problemWord),q('After that, they had ___.',shortTreat(t.treat),null,{accept:[stripped(t.treat),t.treat]}),q(name+' wrote about the day in a ___.','notebook')];
 if(!f){rows[2]=q('They went on ___.',t.day);rows[5]=q('Afterwards, they had ___.',shortTreat(t.treat),null,{accept:[stripped(t.treat),t.treat]})}
 const sections=f?[[t.icon,t.title,text1+' '+text2+' '+text3]]:[['🚶'+t.icon,'Going out',text1],[problemIcon+t.icon,'A surprise',text2],['😊📓','A happy ending',text3]];
 return {name,friend,problemWord,problemIcon,sections,rows};
}
function makeSpec(t,f,seed){
 const animal=choose(['dog','cat','rabbit','duck'],t.index+Number(f)),other=choose(['cat','rabbit','duck','dog'],t.index+Number(f)),
 shirt=choose(colors,t.index+Number(f)),shirt2=choose(colors,t.index+3+Number(f)),count=2+t.index%3,count2=count===4?1:count+1;
 const acts=[['playing football','⚽'],['flying a kite','🪁'],['taking a photograph','📷'],['holding a balloon','🎈'],['reading a book','📖'],['playing the guitar','🎸'],['drawing a picture','🎨'],['riding a bicycle','🚲']];
 const a=choose(acts,t.index+Number(f)),b=choose(acts,t.index+3+Number(f));
 return [{theme:t.scene,label:t.title,shirt,shirtHex:hex[shirt],count,animal,action:a[0],actionIcon:a[1]},{theme:t.scene,label:t.title,shirt:shirt2,shirtHex:hex[shirt2],count:count2,animal:other,action:b[0],actionIcon:b[1]}];
}
function makeReading(t,f,seed,words,st,spec){
 const n=f?15:8,num=f?10:5,bank=sample(words,n,seed+200),targets=sample(bank,num,seed+201);
 const defs=targets.map(w=>q(dict[w].definition,w));
 const p1=part('Match words to definitions','Nối từ với định nghĩa','Read each definition. Copy the correct word from the box.',defs,{kind:'words',cards:bank.map(w=>({word:w,icon:f?'':dict[w].icon})),exampleText:'Example: You write with it. → pencil'});
 const nm=st.name,day=t.day,place=t.place,transport=t.transport,activity=activityPast[t.activity],bring=t.bring;
 const conversation=[
 ['Where did you go '+day+'?', 'I went to the '+place+'.', ['I am at home.','It is blue.']],
 ['Who went with you?','My friend '+st.friend+'.',['At three o’clock.','In the morning.']],
 ['How did you get there?','By '+transport+'.',['With my sister.','It took a day.']],
 ['What did you do there?','We '+activity+'.',['Yes, it was.','It is on a table.']],
 ['What did you take with you?',cap(articles(bring))+'.',['It was cloudy.','No, I didn’t.']],
 ['Would you like to go again?','Yes, I would!',['No, it isn’t.','I was tired yesterday.']]
 ];
 let p2;
 if(f){
  const relevant=conversation.slice(0,5),responses=shuffle(relevant.map(x=>x[1]).concat(['That is my favourite colour.','No, she hasn’t.','Hello, '+nm+'!']),seed+230);
  p2=part('Complete a conversation','Hoàn thành hội thoại','Choose a letter A–H to complete each reply.',relevant.map(([p,a])=>q(p,'ABCDEFGH'[responses.indexOf(a)],'ABCDEFGH'.split(''))),{kind:'dialogue',choices:responses,exampleText:'Example: Hi! → '+'ABCDEFGH'[responses.indexOf('Hello, '+nm+'!')]+'. Hello, '+nm+'!'});
 } else p2=part('Complete a conversation','Hoàn thành hội thoại','Choose A, B or C to complete each reply.',conversation.map(([p,a,d],i)=>q(p,a,shuffle([a,...d],seed+239+i))),{exampleText:'Example: Are you ready? → Yes, I am.'});
 // Five exact words from a meaningful account. Distractors are different words of similar type.
 const adj=choose(['warm','cold','sunny','windy','cloudy','busy','quiet','bright'],t.index+Number(f)),adjClue={warm:'we did not need warm coats',cold:'we wore thick coats',sunny:'the sun was shining',windy:'the trees were moving',cloudy:'grey clouds filled the sky',busy:'many people were there',quiet:'there was almost no noise',bright:'there was a lot of light'}[adj];
 const past=choose(['smiled','laughed','waited','looked','walked','stopped','talked','helped'],t.index+Number(f)*3),pastClue={smiled:'with a happy face',laughed:'at a funny joke',waited:'until the doors opened',looked:'at the picture carefully',walked:'slowly along the path',stopped:'because they were tired',talked:'about their plans',helped:'a friend with a heavy bag'}[past];
 const noun2=choose(words.filter(w=>w!==bring&&dict[w].cat==='food'&&!['milk','juice','soup','grapes'].includes(w)).concat(['apple','banana','cake','cheese']),t.index+Number(f)),timeWord=choose(['morning','afternoon','evening'],t.index+Number(f));
 const gapNoun=choose(words.filter(w=>dict[w].cat==='objects'&&w!==bring).concat(['camera','notebook','pencil','basket']),t.index+Number(f));
 const finalWords=unique([bring,adj,past,noun2,timeWord]);
 // Topic-specific nouns are deliberately linked to descriptions in the text.
 const t1=nm+' went to the '+place+' on '+day+'. Before leaving, '+nm+' packed '+artOnly(bring)+' (1) ___ '+(dict[bring]?'('+dict[bring].definition.replace(/[.!?]$/,'').toLowerCase()+')':'to use during the trip')+'. ';
 const t2='It was '+(f?'rather ':'very ')+'(2) ___; '+adjClue+'. At the '+place+', '+nm+' (3) ___ '+pastClue+'. ';
 const t3=nm+' ate some (4) ___ at the break. '+(dict[noun2]?'It was '+dict[noun2].definition.replace(/[.!?]$/,'').toLowerCase()+'. ':'')+'They stayed until the (5) ___ ('+({morning:'before lunch',afternoon:'after lunch',evening:'after sunset'}[timeWord])+') and then went home.';
 const spurious=unique([gapNoun,...sample(['heavy','angry','slept','jumped','midnight','holiday','broken','floor'],3,seed+270)]).filter(w=>!finalWords.includes(w)).slice(0,3);
 const gapBank=shuffle(finalWords.concat(spurious),seed+271).map(w=>({word:w,icon:f?'':dict[w]?.icon||({warm:'🌤️',cold:'❄️',sunny:'☀️',windy:'💨',cloudy:'☁️',busy:'👥',quiet:'🤫',bright:'🌞',smiled:'😊',laughed:'😄',waited:'⌛',looked:'👀',walked:'🚶',stopped:'✋',talked:'💬',helped:'🤝',morning:'🌅',afternoon:'🌤️',evening:'🌇',heavy:'🏋️',angry:'😠',slept:'😴',jumped:'🤸',midnight:'🌙',holiday:'🏖️'}[w]||'')}));
 const title=t.title,titles=shuffle([title,'A surprise at home','A new school bag'],seed+275);
 const p3=part('Read and complete a story','Điền từ vào truyện','Copy one word in each gap. Choose the best title at the end.',finalWords.map((w,i)=>q('('+(i+1)+')',w)).concat(q('Choose the best title.',title,titles)),{kind:'gapstory',story:t1+t2+t3,bank:gapBank,exampleText:'Example: She wrote with a pencil. → pencil'});
 const p4=grammarPart(t,f,seed);
 const p5=part('Read a story and complete sentences','Đọc truyện và hoàn thành câu','Complete each sentence with one to '+(f?4:3)+' words.',st.rows,{kind:'story',sections:st.sections,exampleText:'Example: Tom went to the lake. → the lake'});
 const a=spec[0],numbers=['zero','one','two','three','four','five'];
 let p6,p7;
 if(!f){
  p6=part('Look and write','Quan sát tranh và viết','Look at the picture. Complete the sentences, answer the questions and write two more sentences.',[
    q('The girl is wearing a ___ shirt.',a.shirt),q('There are ___ apples.',numbers[a.count],null,{accept:[String(a.count)]}),q('Which animal is next to the seat?',a.animal),q('What is the boy doing?',a.action),open('Write a sentence about the girl.','The girl is reading a book.','Write a complete sentence about the picture.'),open('Write another sentence about this picture.','There are '+numbers[a.count]+' apples on the table.','Write a different true sentence.')
  ],{kind:'writingpicture',sceneSpec:a,exampleText:'Example: There is a seat in the picture.'});
 }else{
  const letters=[
   ['Dear '+st.friend+', Thank you (1) ___ your message. We went (2) ___ the '+place+' last '+day+'. I (3) ___ never been there before. It was more interesting (4) ___ I expected. Would (5) ___ like to go with me next time? Love, '+nm,['for','to','had','than','you']],
   ['Hi '+st.friend+', I (1) ___ writing to tell you about our trip. We travelled (2) ___ '+transport+' to the '+place+'. There (3) ___ many things to see. We had (4) ___ much fun that we stayed for hours. See you (5) ___ Saturday! '+nm,['am','by','were','so','on']],
   ['Hello '+st.friend+'! Yesterday was (1) ___ best day of my holiday. We went to the '+place+' (2) ___ the morning. My friend wanted (3) ___ '+t.activity+'. We spent two hours there (4) ___ then went home. I hope (5) ___ can come with us next time. '+nm,['the','in','to','and','you']],
   ['Dear '+st.friend+', How (1) ___ you? I have just come back (2) ___ the '+place+'. We saw lots (3) ___ interesting things there. I would love (4) ___ show you my photos. Let me know (5) ___ you are free. '+nm,['are','from','of','to','when']]
  ];
  const [letter,ans]=choose(letters,t.index);p6=part('Complete a letter','Hoàn thành bức thư','Write one word in each gap. No word bank.',ans.map((w,i)=>q('('+(i+1)+') ___',w)),{kind:'grammar',story:letter,exampleText:'Example: Dear Anna, I hope you are well.'});
  const pictures=[['👧👦'+t.icon,'1'],[st.problemIcon+'😟'+t.icon,'2'],['😊🤝'+st.problemIcon,'3']];
  p7=part('Write a picture story','Viết truyện theo tranh','Write a story of 20 words or more using the three pictures.',[open('Write your story.',nm+' and '+st.friend+' went to the '+place+'. '+cap(activitiesInfo[t.index][2])+' '+activitiesInfo[t.index][3]+' They felt happy and thanked the helper.','Write at least 20 words, mention all three pictures, use a clear sequence and understandable sentences.')],{kind:'writingstory',pictures,sceneTheme:t.scene,exampleText:'You can use first, then and finally.'});
 }
 return [p1,p2,p3,p4,p5,p6,...(f?[p7]:[])];
}
function makeSpeaking(t,f,seed,st,spec){
 const a=spec[0],b=spec[1],numbers=['zero','one','two','three','four','five'];
 const p1=part('Find the differences','Tìm 4 điểm khác nhau','Look at pictures A and B. Tell the examiner four differences.',[open('Tell me four differences.', 'In A the girl is wearing a '+a.shirt+' shirt, but in B her shirt is '+b.shirt+'. In A there are '+numbers[a.count]+' apples; in B there are '+numbers[b.count]+'. There is a '+a.animal+' in A and a '+b.animal+' in B. The boy is '+a.action+' in A, but '+b.action+' in B.','Describe four differences: shirt colour, number of apples, animal, and activity.')],{kind:'speaking',visual:'difference',sceneSpecs:spec});
 const title=t.title,pictures=[['👧👦'+t.icon,'1'],[st.problemIcon+'😟','2'],['🤝'+st.problemIcon,'3'],['😊'+t.icon,'4']];
 const pStory=part('Tell a picture story','Kể chuyện theo 4 tranh','Listen to the beginning and continue the story using pictures 2, 3 and 4.',[
  open('Picture 2: What happens next?',cap(activitiesInfo[t.index][2]),'Describe the problem in picture 2.'),
  open('Picture 3: What happens now?',activitiesInfo[t.index][3],'Explain how someone helps.'),
  open('Picture 4: What happens at the end?',st.name+' and '+st.friend+' are happy. They enjoy the rest of the day.','Finish the story in a clear sentence.')
 ],{kind:'speaking',pictures,intro:st.name+' and '+st.friend+' are at the '+t.place+'. They are looking forward to their day.',sceneTheme:t.scene});
 const groupCats=sample(['animal','food','clothes','transport','objects','places'],4,seed+311);
 const groups=[],odd=[];
 groupCats.forEach((cat,i)=>{const same=sample(easy.filter(x=>x.cat===cat),3,seed+i*55+71),different=sample(easy.filter(x=>x.cat!==cat),1,seed+i*29+12)[0],all=shuffle(same.concat(different),seed+i*11+7);
 const category={animal:'animals',food:'food and drinks',clothes:'clothes',transport:'ways to travel',objects:'things',places:'places'}[cat];
 groups.push(all.map(x=>x.icon));odd.push(open('Group '+(i+1),'The '+different.word+' is different because the others are '+category+'.','Name the different item and explain why. Other reasonable groupings are possible.'))
 });
 const pOdd=part('Odd one out','Tìm tranh khác nhóm','For each set of four pictures, choose the one that is different and explain why.',odd,{kind:'speaking',groups});
 const pOther=part('Personal questions','Hỏi đáp cá nhân','Answer the questions aloud in English.',[
  open('Do you enjoy visiting '+articles(t.place)+'? Why?', 'Yes, I do. It is interesting and fun.','Give your own answer and a reason.'),
  open('What do you usually do on '+t.day+'?', 'I usually spend time with my family.','Describe your routine.'),
  open(f?'Tell me about a time you travelled by '+t.transport+'.':'What do you like doing with your friends?',f?'Last week I travelled with my family. It was a nice journey.':'I like playing games with my friends.','Give a relevant detail in a clear sentence.'),
  open(f?'What would you like to do next weekend? Why?':'What is your favourite thing to eat?',f?'I would like to '+t.activity+' because it is fun.':'I like '+stripped(t.treat)+'.','Give your own answer.')
 ],{kind:'speaking'});
 const other=choose(THEMES,t.index+6),x1={name:st.name,place:t.place,day:t.day,transport:t.transport},x2={name:st.friend,place:other.place,day:other.day,transport:other.transport};
 const ex=part('Exchange information','Trao đổi thông tin','Answer questions about your trip. Then ask the examiner questions about the other trip.',[
 open('Where is '+x1.name+' going?','To the '+x1.place+'.','Answer from your card.'),open('When is '+x1.name+' going?','On '+x1.day+'.','Answer with the correct day.'),open('How will '+x1.name+' travel?','By '+x1.transport+'.','Answer with the correct transport.'),
 open('Ask where '+x2.name+' is going.','Where is '+x2.name+' going?','Ask a correct question.',{examiner:'To the '+x2.place+'.'}),
 open('Ask when '+x2.name+' is going.','When is '+x2.name+' going?','Ask a correct question.',{examiner:'On '+x2.day+'.'}),
 open('Ask how '+x2.name+' will travel.','How will '+x2.name+' travel?','Ask a correct question.',{examiner:'By '+x2.transport+'.'})
 ],{kind:'speaking',exchange:true,exchangeData:[x1,x2]});
 return f?[p1,ex,pStory,pOther]:[p1,pStory,pOdd,pOther];
}
function makeSet(t,level){
 const f=level==='flyers',seed=31417+(t.index+1)*173+(f?9238:0),base=BASE[level];
 const themed=t.words.filter(Boolean),pool=f?advanced:easy,words=unique(themed.concat(sample(pool.map(x=>x.word).filter(w=>!themed.includes(w)),30,seed))).filter(w=>f||easy.some(x=>x.word===w));
 const st=makeStory(t,f,seed),spec=makeSpec(t,f,seed);
 return {...base,id:t.index+2,title:t.title,titleVi:t.vi,listen:makeListening(t,f,seed,words),read:makeReading(t,f,seed,words,st,spec),speak:makeSpeaking(t,f,seed,st,spec),vocab:sample(words,24,seed+999).map(w=>[w,dict[w].icon,dict[w].vi])};
}
window.BLOOM_YLE_SETS={};
for(const level of ['movers','flyers'])window.BLOOM_YLE_SETS[level]=[{...BASE[level],id:1,title:'First adventure',titleVi:'Chuyến phiêu lưu đầu tiên'},...THEMES.map(t=>makeSet(t,level))];
// Original, narrated listening scripts. Preserve all question objects and answer keys.
const numberWords=['one','two','three','four','five'];
const listenIntro=[
 'Look at the picture and the names. Match each name to the correct person.',
 'Look at the form. Write one word or number in each gap.',
 'Look at the pictures. Match each person or place to the correct picture.',
 'Listen to five short conversations. Choose the picture that answers each question.',
 'Look at the picture. Listen and colour the objects or write words as instructed.'
];
function ennarrate(p,index,setId){
 const source=p.audio, out=[];
 const row=(t,who,pause,extra={})=>({t,who,pause,...extra});
 const narrator=(t,pause=700,extra={})=>out.push(row(t,2,pause,extra));
 const clean=t=>t.trim().replace(/^That is right\. Three\.\s*/,'').replace(/^Question\s+(?:one|two|three|four|five|[1-5])\.\s*/i,'').replace(/^(?:Now question one|Two|Three|Four|Five)\.\s*/,'');
 const gap=[5200,6500,5500,5200,7500][index];
 function dialogue(rows,lastPause){
  rows.forEach((r,i)=>out.push(row(clean(r.t),i%2,i===rows.length-1?lastPause:450)));
 }
 narrator('Part '+numberWords[index]+'. '+listenIntro[index]+' Take a moment to look.',6500);
 narrator('Here is an example.',650);
 let groups=[];
 if(index===3){
  for(const r of source){
   if(/^Question\s+[1-5]\./i.test(r.t))groups.push([r]);
   else if(groups.length)groups.at(-1).push(r);
  }
  // This example is intentionally original and not a scored question.
  narrator('Which animal is it?',550);
  dialogue([{t:'Is it a dog?'},{t:"No, it is a cat."}],500);
  narrator('Choose the picture of the cat.',5000);
 }else if(index===2&&setId===1){
  // The first original set embeds its worked example in the first exchange.
  const first=source[0].t, split=first.indexOf('. ')+1;
  if(split<1)throw Error('Missing example sentence');
  dialogue([{t:first.slice(0,split)},{t:source.length===9?'Yes, I can see the flowers.':'Right, I can see the books.'}],5000);
  const amended=source.length===9?[...source.slice(0,6),{t:'What did you see at the café?'},source[6],...source.slice(7)]:source;
  groups=Array.from({length:5},(_,i)=>amended.slice(i*2,i*2+2).map((r,j)=>i===0&&j===0?{...r,t:first.slice(split+1)}:r));
 }else{
  dialogue(source.slice(0,2),5000);
  groups=Array.from({length:5},(_,i)=>source.slice(2+i*2,4+i*2));
 }
 if(index===0&&setId===1&&source[5]?.t.includes('playing the guitar'))groups[1].push({t:"That's right."});
 if(index===3&&setId===1&&groups[2]?.[0].t.includes('Peter')){
  groups[2][1]={t:'Is this handbag yours, Peter?'};
  groups[2][2]={t:'No. My bag is the school backpack.'};
 }
 if(groups.length!==5||groups.some(g=>g.length<2))throw Error('Five complete listening exchanges required: '+setId+' Part '+(index+1)+' '+groups.map(g=>g.length).join(','));
 narrator('Now the questions.',1000,{repeatStart:true});
 groups.forEach((g,i)=>{
  // Narrator reads the numbered question, while the two characters have a conversation.
  if(index===3){
   narrator('Number '+numberWords[i]+'. '+clean(g[0].t),650);
   dialogue(g.slice(1),gap);
  }else{
   narrator('Number '+numberWords[i]+'.',450);
   dialogue(g,gap);
  }
 });
 narrator('That is the end of Part '+numberWords[index]+'.',1200);
 return {...p,audio:out};
}
for(const sets of Object.values(window.BLOOM_YLE_SETS))for(const set of sets)set.listen=set.listen.map((p,i)=>ennarrate(p,i,set.id));
window.BLOOM_YLE_ART_THEME=Object.fromEntries(THEMES.map(t=>[t.scene,{title:t.title,icon:t.icon,place:t.place}]));
})();

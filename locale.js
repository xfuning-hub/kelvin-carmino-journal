(() => {
  'use strict';
  const dictionary = {...(window.CAMINO_EN || {}), ...(window.CAMINO_DAY5?.translations || {})};
  const normalize = s => s.replace(/\s+/g, ' ').trim();
  const originals = new WeakMap();
  const attributes = new WeakMap();
  const attrs = ['alt','title','placeholder','aria-label'];
  const chinese = /[\u3400-\u9fff]/;
  const reflectionTranslations = {"九天的路，遇见了风雪、善意、孤独与牵挂。有些问题还没有答案，就让我们带着它们继续走。":"Nine days on the road brought snow, kindness, solitude and attachment. Some questions remain unanswered. Let us carry them as we walk on.","Day 1 · 风雪中遇见援手":"Day 1 · Help in the snow","狼狈却幸运":"Stranded, yet fortunate","当一切不如意时，你还看得见幸运吗？":"When everything goes wrong, can you still see the good fortune?","Day 5 · 旅伴分享热食":"Day 5 · A shared meal","接受与给予":"Receiving and giving","你更擅长帮助别人，还是接受别人的帮助？":"Are you better at offering help or accepting it?","Day 5 · 不在意朝圣证书":"Day 5 · Beyond the certificate","走过的痕迹":"The traces of the walk","如果没有掌声和证书，你还愿意走这条路吗？":"Would you still walk this path without applause or a certificate?","Day 5 · 老歌与妈妈的叮嘱":"Day 5 · Old songs and Mum’s advice","牵挂与自由":"Attachment and freedom","那些让你放不下的牵挂，也给了你什么？":"What have the attachments you find hard to release given you?","Day 7 · 与 Jin 道别":"Day 7 · Saying goodbye to Jin","相遇与告别":"Meeting and parting","有些相遇很短暂，为什么仍值得珍惜？":"Why are even brief encounters worth cherishing?","Day 4、7 · 节日与独行":"Days 4, 7 · Holidays and solitude","孤独与善意":"Solitude and kindness","当你感到孤独时，是否愿意向陌生人敞开心扉？":"When you feel lonely, are you willing to open your heart to a stranger?","Day 8 · 背着行李独行":"Day 8 · Walking with a heavy pack","一心一步":"One step at a time","当生活负重前行，你能否专注眼前的一步？":"When life feels heavy, can you focus on the step in front of you?","Day 9 · 独自拍照与相遇":"Day 9 · Self-portraits and encounters","重新认识自己":"Rediscovering yourself","独处时，你发现了自己哪些新的可能？":"What new possibilities do you discover about yourself when alone?"};
  const overrides = {
    '冬日朝圣，':'Winter pilgrimage,',
    '走向自己。':'a journey within.',
    '每日旅程':'Daily journeys',
    '全程地图':'Full route map',
    '实际地图':'Geographic map',
    '法国之路':'Camino Francés',
    '查看路线':'Explore the route',
    '全程示意':'Entire journey',
    '阅读当日旅记 →':'Read the journal →',
    '閱讀當天旅記 →':'Read the journal →',
    '当日天气':'Weather',
    '當日天氣':'Weather',
    '旅途照片集':'Travel photo archive',
    '待补充':'To be added',
    '待補':'To be added',
    '徒步':'Walking',
    '休息':'Rest',
    '交通':'Transport',
    '照片':'Photo',
    '上一张':'Previous',
    '下一张':'Next'
    ,'路線與交通':'Route and transport'
    ,'出發與遇人':'Departure and encounters'
    ,'平原插曲':'An encounter on the plain'
    ,'平安夜與心境':'Christmas Eve reflections'
    ,'路線':'Route'
    ,'住宿':'Accommodation'
    ,'感悟':'Reflection'
    ,'道別':'Farewell'
    ,'心境':'State of mind'
    ,'朝食與交流':'Breakfast and conversation'
    ,'地形阴影由 Mapzen Terrain Tiles 高程数据生成。欧洲地形使用欧盟资助的 Copernicus 数据及信息（EU-DEM）。边界与河流来自 Natural Earth。地标为原创示意插画。':'Terrain shading uses elevation data from Mapzen Terrain Tiles. European terrain uses EU-funded Copernicus data and information (EU-DEM). Boundaries and rivers are from Natural Earth. Landmark illustrations are original interpretations.'
    ,'约 20 km':'Approx. 20 km'
    ,'约 10 km':'Approx. 10 km'
  };
  Object.assign(overrides, {"地图与路线": "Maps and routes", "路线数据": "Route data", "海拔数据": "Elevation data", "网站说明": "Website information", "关于本站": "About this site", "数据来源与授权": "Sources and licenses", "隐私政策": "Privacy policy", "《冬日朝圣，走向自己》是 Kelvin 的 Camino Francés 冬季旅行手记，记录路上的风景、相遇与思考。": "Winter Pilgrimage, a Journey Within is Kelvin’s winter Camino Francés journal, recording landscapes, encounters and reflections.", "地图使用 OpenStreetMap，数据按 ODbL 许可提供。公开参考路线来自 Open Pilgrimages v1.13.0，并非作者的 GPS 轨迹。": "Maps use OpenStreetMap data under the ODbL. The public reference route from Open Pilgrimages v1.13.0 is not the author’s GPS track.", "下载路线与采样数据": "Download route and sample data", "海拔来自欧盟资助的 Copernicus EU-DEM，经 Open Topo Data 查询，约每 2 公里采样一次，数值仅供参考。地标与路线插画为艺术示意。": "Elevation is sampled approximately every 2 km from EU-funded Copernicus EU-DEM via Open Topo Data and is provided for reference. Landmark and route illustrations are artistic interpretations.", "Leaflet 许可证": "Leaflet license", "提交祝福时，昵称、文字和自愿上传的图片会保存并公开展示。点赞使用访客标识记录。网站使用必要的访客 Cookie，并在本地保存语言偏好和访问统计标识。": "Submitted nicknames, messages and optional images are saved and displayed publicly. Likes use a visitor identifier. The site uses a visitor cookie and stores language preferences and a visit statistics identifier locally.", "为限制滥用，提交时会处理 IP 地址的哈希值。网站由 Cloudflare 提供服务，地图瓦片请求也可能向地图服务方传送网络信息。你可以通过浏览器设置清除 Cookie 和本地存储。": "To limit abuse, a hash of the IP address is processed on submission. Cloudflare hosts the site, and map tile requests may send network information to the map provider. You can clear cookies and local storage in your browser settings."});
  Object.assign(overrides, {"Frómista → Ledigos · 大霧中的石頭路":"Frómista → Ledigos · The road through the fog","穿過高原的寒霧與強風，在漫長石頭路的盡頭，與新旅伴圍爐共餐。":"Through the cold plateau fog and wind, a long stone road ends in a shared dinner with new companions.","貝殼路標一次次出現，讓我知道自己還在路上。到了晚上，才發現我也可能是那個需要被救濟的朝聖者。":"Each reappearing shell marker reassured me that I was still on the path. By evening, I wondered if I was the pilgrim who needed help.","大霧 · 風雪寒冷":"Fog · Cold wind and snow","清晨零下，能見度不到 5 米。高原上強風與低溫伴隨前行。":"Below freezing at dawn, with visibility under 5 metres. Strong winds and cold followed the walk.","07:15 出發 · 徒步":"07:15 departure · Walking","早餐與路餐 7€ · 庇護所 15€ · 豬排晚餐 10€ · 已知合計 32€，午餐金額未記。":"Breakfast and trail food €7 · Albergue €15 · Pork chop dinner €10 · Known total €32; lunch price unrecorded.","Day 10 花費明細":"Day 10 expenses","查看完整旅記 · Day 10":"Read the full journal · Day 10","Day 10 路線：":"Day 10 route:","當日感悟":"Reflections","當天照片":"Daily photos","Day 1–10 旅費統計":"Day 1–10 expenses","依已知金額統計。Day 6 自由捐及部分餐飲補給金額未記。加號表示可能另有未記費用。":"Known expenses only. The Day 6 donation and some meals and supplies were not priced. A plus sign indicates possible unrecorded costs.","清晨":"Morning","與 Ed 一家吃早餐":"Breakfast with Ed’s family","六點被鬧鐘叫醒，咖啡店裡由 Ed 太太幫忙點咖啡。當地厚片 Tuna 搭配路餐，共 7 歐，7:15 出發。":"Up at six, I had coffee ordered with help from Ed’s wife. A local thick tuna pastry and trail food cost €7. I left at 07:15.","出發":"Departure","五米外的大霧":"Fog beyond five metres","雪往臉上飄，起初走錯路。重新看見貝殼路標，心裡才踏實一些，腳趾仍凍得發麻。":"Snow blew into my face and I took a wrong turn. Seeing the shell markers again brought relief, though my toes were still freezing.","上午":"Morning","公路旁的鼓勵":"Encouragement beside the road","沿 N120 前進，一位司機按喇叭比讚。蘋果凍得像冰棒，吃完花了十分鐘。":"Along the N120 a driver honked and gave a thumbs-up. My apple was frozen and took ten minutes to eat.","午間":"Midday","Carrión 的午餐":"Lunch in Carrión","原本跳過的小鎮意外熱鬧，簡單吃完午餐，繼續走向 Ledigos。":"The town I had planned to skip was lively. After a simple lunch I continued toward Ledigos.","午後":"Afternoon","十五公里的直路":"Fifteen kilometres of straight road","大霧、強風和低溫裡，石頭路彷彿沒有盡頭。直到最後兩百公尺下坡，才看見小鎮。":"Fog, wind and cold made the stone road seem endless. The village appeared only on the final 200-metre descent.","晚上":"Evening","El Palomar 的爐邊晚餐":"Dinner at El Palomar","住宿 15 歐，豬排晚餐 10 歐。與 Juliet、Kat 和兩位俄羅斯旅伴共餐，發現大家都遇過那位護照被偷的老人。":"The bed cost €15 and pork chop dinner €10. Juliet, Kat and two Russian companions joined me. We had all met the elderly man whose passport was stolen.","斷斷續續睡了7小時，四點還起來發信息，最終六點被鬧鐘吵醒。這個庇護所蠻暖和的，就是廁所的門太大聲。害我半夜不太敢用。今天早上溫度非常低，零下，外頭起大霧。跟Ed他們家族一起到咖啡店來吃早餐，店員不會講英文Ed太太還幫我點了咖啡。他介紹了一種當地的美食像餅一樣的厚片Tuna, 我花了7歐吃了早餐跟路餐。第一次不用自己做早餐，時間節省不少。準時7:15出發。 能見度不到5米大霧雪往臉上飄來，臉頰凍到不行。一開始就走錯路到了一個三叉路口發現沒有指標。一個人走在大霧的荒野裡，貝殼指標一次次的出現加強了自己的信心，彌撒時牆上那聖母像似乎溫暖了你的內心，感覺有人在陪著。穿著四千米 smart wool 的襪子腳趾頭還是覺得凍。 這個地區的海拔是900米，一個高原地形，一早溫度都在1度，一台賓士的休旅車朝我按喇叭，我抬頭看到裡面的司機跟我比個讚。還不到11點肚子就餓了，可是這裡太冷不敢停下來，可能是昨天晚上吃的太多，食量變大。拿出一顆蘋果，沒想到吃了10分鐘，硬的跟冰棒一樣，每一口咬下去都怕門牙斷了。昨天Ed說了一件事情是有道理的，他說在帕倫西亞區域基本上沒有什麼樹，所以夏天會非常的熱，這是他們家冬天出來徒步的原因。今天一直沿著N120公路走，雖然大霧，但是覺得安心隨時可以招手求救。 被我跳過的小鎮C A R R I O N還不錯耶，蠻熱鬧的，在這邊簡單吃了個午餐繼續上路。 Carrion - Ledigos 惡夢一場，大霧強風低溫一望無際…整整15公里筆直的石頭路，什麼都沒有，走到懷疑人生，耳機沒電也不想充，餓了也不想脱背包拿吃的。最後3公里，居然都看不到小鎮，我一度以為GPS有問題，直到最後200公尺下坡途中才見到。 晚上住在El palomar 15歐，豬排晚餐10歐，我有四位室友：德國Juliet，韓國Kat 以及兩位俄羅斯來的，都是美女。晚上我們一起圍爐晚餐，大家都遇過那位被偷護照的老先生，我覺得我才是應該被救濟的朝聖者。":"I slept on and off for seven hours, even getting up at four to send messages before the alarm woke me at six. The albergue was warm, though the noisy bathroom door kept me from using it at night. It was below freezing and foggy outside. I had breakfast at the café with Ed’s family. His wife helped me order coffee since the staff spoke no English. A local thick tuna pastry and trail food cost €7. Having breakfast out saved time. I set off at 07:15.\n\nVisibility was under five metres and snow drifted into my face. I took a wrong turn and found no marker at a junction. Alone in the fog, I felt reassured whenever a shell marker appeared, much like the Virgin Mary on the wall at Mass had comforted me. Even my Smartwool socks could not keep my toes warm.\n\nThe plateau is around 900 metres high. The morning temperature was around 1°C. A driver in a Mercedes SUV honked and gave me a thumbs-up. Before eleven I was hungry but too cold to stop. My apple was frozen hard, and it took ten minutes to eat without risking a tooth. Ed had explained that the lack of trees makes this region very hot in summer, one reason his family walks in winter. Following the N120 made me feel I could flag down help if needed.\n\nCarrión, a town I had planned to skip, was lively. I ate a simple lunch and continued. The fifteen kilometres to Ledigos were a nightmare of straight stone road, fog, wind and cold. My headphones ran out of power and I could not face taking off my pack for food. Even three kilometres away I could not see the village and doubted my GPS. It appeared only on the final 200-metre descent.\n\nAt El Palomar, a bed cost €15 and pork chop dinner €10. My four roommates were Juliet from Germany, Kat from Korea and two women from Russia. We gathered for dinner and found that everyone had met the elderly man whose passport was stolen. Perhaps I was the pilgrim who needed help after all."});
  Object.assign(overrides, {"Ledigos → El Burgo Ranero · 寒夜跨年":"Ledigos → El Burgo Ranero · New Year’s Eve in the cold","晴天走過薩阿貢，在沒有供暖的庇護所尋找跨年晚餐，伴著遠處的煙火迎接新年。":"A sunny walk through Sahagún leads to a cold, unheated albergue and distant New Year’s fireworks.","跨年的煙火聲提醒我，寒冷的夜裡還有人在附近。2027，還是許個願吧。":"The fireworks reminded me that others were nearby on a cold night. Time to make a wish for 2027.","晴朗 · 夜間寒冷":"Sunny · Cold at night","白天好天氣令人感到幸福，夜裡沒有供暖，格外寒冷。":"Good weather made the walk a pleasure. Without heating, the night was bitterly cold.","Sahagún 午餐 5€ · 跨年補給 10€ · 住宿自由樂捐（金額未記）· 已知合計 15€+":"Sahagún lunch €5 · New Year supplies €10 · Donation-based lodging (amount unrecorded) · Known total €15+","Day 11 花費明細":"Day 11 expenses","查看完整旅記 · Day 11":"Read the full journal · Day 11","Day 1–11 旅費統計":"Day 1–11 expenses","依已知金額統計。Day 6、11 自由捐及部分餐飲補給金額未記。加號表示可能另有未記費用。":"Known expenses only. Donations on Days 6 and 11 and some other costs are unrecorded. A plus sign indicates possible additional costs.","凌晨":"Dawn","為新年安排旅程":"Planning the new year","4:30 起來找機位。選了經馬德里轉機 22 小時的航班，746 人民幣，還能順道看馬德里。下一站也想看看高第的聖家堂。":"At 04:30 I looked for flights. A 22-hour stopover in Madrid cost CNY 746 and lets me visit the city before Barcelona and Gaudí’s Sagrada Família.","上午":"Morning","泥印紀念章":"A handmade stamp","走了約六公里，停在 Lio 的 Bar 欣賞手作泥印章。昨晚沒睡好，今天走得有些昏沉。":"Six kilometres in, I stopped at Lio’s bar to admire the clay stamps. After a poor night’s sleep I felt drowsy on the road.","中午":"Noon","Sahagún 的跨年氣氛":"New Year in Sahagún","三明治和橙汁花了 5 歐。居民漸漸聚到咖啡店準備跨年，我繼續走向小鎮。":"A sandwich and orange juice cost €5. Locals gathered in cafés for New Year while I continued toward the village.","17:00":"17:00","沒有暖氣的庇護所":"An unheated albergue","El Burgo Ranero 的店都關了。幸好加油站開到 18:30，兩個三明治、兩瓶飲料和四顆蛋共 10 歐。住宿自由樂捐。":"The shops were closed. The petrol station stayed open until 18:30. Two sandwiches, two drinks and four eggs cost €10. Lodging was donation-based.","夜晚":"Night","煙火與新年心願":"Fireworks and wishes","睡袋原本按零下 10 度準備，仍冷得睡不著。煮雞蛋、查往 Sarria 的天氣和住宿，聽見零星煙火，感到附近還有人。":"Even with a sleeping bag rated to −10°C I was too cold to sleep. I boiled eggs, checked weather and lodging toward Sarria, and heard fireworks nearby."});
  Object.assign(overrides, {"昨晚德國大妹Juliet說她從八月份就從柏林一路走到這裡，我聽到實在感到不可思議，他說他小孩已經30了，不需要去操心她女兒的未來，聽到這個我更感到詫異，我說你看起來才像30。也許是因為喝可樂的關係，昨天一開始有點入睡困難。今天要走33公里，估計要8小時，不過今天天氣很好，相比昨天真是一大幸福。今天4:30起來找機位。在馬德里跟巴塞隆納之間猶豫從哪轉機，後來還是決定了去巴塞隆納，因為我想去看高第的聖家堂。後來在訂聖地牙哥到巴塞隆納的行程時發現，有一班飛機在馬德里轉機22小時，這樣我也能到馬德里逛一天，而且才746人民幣，實在是太好的安排。 走了6公里之後有一家Bar很出名，Lio他專門在做泥印的紀念章。花了一點時間享受一下西班牙人的藝術。今天走路有點飄。大概是昨晚沒睡好，今天格外的睏邊走邊打瞌睡，也沒什麼興致照相。中午進城市S A H A G U N簡單吃了一個三明治跟喝了一杯橙汁花了五歐，很多居門開始往咖啡店集中準備跨年只有我還在趕往一個不知名的小城市。我想就算讓我待在大城市跨年，可能我也就是去酒吧點一杯酒，喝完就回去睡覺，還不如讓我早點上床睡覺感覺要簡單一點，反正每天還有很長的路要走。 5pm到了庇護所，是一個沒有人管理的庇護所，這小鎮所有的店全部關了，我失望的走了一圈。2006年12月31我在一個叫E L PURGO RANERO 的小鎮裡尋找今天的跨年晚餐，我這個朝聖者也過得太狼狽了。幸好加油站開到6:30我買了兩個三文治兩瓶飲料，還跟他們的餐廳買了四顆蛋，總共花了10歐，今晚我可以活下來了。晚霞還蠻漂亮的。沒有供暖的庇護所冷到爆，還好我睡袋是按-10準備的。明早打算早早去這階段的大城Leon! 太冷了！睡不著起來走走，煮雞蛋，查下一段到Sarria狀況，鐵十字山暴雨加低溫，沒有庇護所，我看得膽戰心驚，外頭零星煙火聲，嘿！有人類在附近的感覺還不錯。2027還是許個願吧～":"Last night Juliet told me she had walked all the way from Berlin since August. I was amazed. Then she said her child was already thirty and she no longer had to worry about her daughter’s future. I told her she looked thirty herself. Perhaps the cola kept me awake at first. Today’s 33 kilometres would take about eight hours, but the lovely weather felt like a gift after yesterday. At 04:30 I got up to look for flights. I debated Madrid and Barcelona, then chose Barcelona to see Gaudí’s Sagrada Família. When booking from Santiago, I found a flight with a 22-hour stop in Madrid for CNY 746. I could explore Madrid for a day too. What a good arrangement.\n\nSix kilometres in, I stopped at a famous bar where Lio makes clay stamp souvenirs. I took time to enjoy the Spanish craft. I felt unsteady and sleepy, probably from the poor night’s sleep, and had little interest in taking photos. At noon in Sahagún I spent €5 on a sandwich and orange juice. Locals were gathering in cafés for New Year’s Eve while I pressed on toward a little town. Even in a big city I would probably just have a drink at a bar and go to bed. An early night seemed simpler when there was so much walking ahead.\n\nAt 5 p.m. I reached the unattended albergue. Every shop in town was closed. On December 31, 2026, there I was in El Burgo Ranero looking for New Year’s dinner, a rather bedraggled pilgrim. Luckily the petrol station stayed open until 18:30. Two sandwiches, two drinks and four eggs cost €10. I could survive the night! The evening sky was beautiful. The unheated albergue was freezing, but thankfully I had packed a sleeping bag rated to −10°C. Tomorrow I hoped to leave early for León.\n\nToo cold to sleep, I got up, walked around, boiled the eggs and checked conditions toward Sarria. Heavy rain and low temperatures around Cruz de Ferro, with no shelter available, worried me. A few fireworks sounded outside. It was nice to know people were nearby. For 2027, I might as well make a wish.","Sahagún 午餐 5€ · 跨年補給 10€ · Domenico Laffi 庇護所自由樂捐（金額未記）· 已知合計 15€+":"Sahagún lunch €5 · New Year supplies €10 · Domenico Laffi albergue (donation unrecorded) · Known total €15+"});
  Object.assign(overrides, {"El Burgo Ranero → León · 我是被派來拍照的":"El Burgo Ranero → León · Sent to take photographs","新年第一天，在高原強風中走向 León。日出與路人的祝福，伴著對下一段人生的思考。":"On New Year’s Day, I walked through strong winds toward León, reflecting on what might inspire the next chapter of my life.","走完朝聖之路和 Mt Manaslu 之後，還有什麼能讓心中燃起熱情？也許今天，我是被派來拍照的。":"After the Camino and Mt Manaslu, what will set my heart alight? Perhaps today I was sent here to take photographs.","零度 · 強風":"Freezing · Strong winds","清晨零度，日出很美，午後風速據報達 75–90 km/h。":"It was freezing at dawn with a beautiful sunrise. Afternoon winds were reported at 75–90 km/h.","午餐 2.5€ · La Posada Regia 37€ · 早餐 8€ · 晚餐 6€ · 合計 53.5€":"Lunch €2.50 · La Posada Regia €37 · Breakfast €8 · Dinner €6 · Total €53.50","Day 12 花費明細":"Day 12 expenses","查看完整旅記 · Day 12":"Read the full journal · Day 12","Day 1–12 旅費統計":"Day 1–12 expenses","依已知金額統計。Day 6、11 自由樂捐及部分餐飲補給金額未記。加號表示可能另有未記費用。":"Known expenses only. Donations on Days 6 and 11 and some other costs were unrecorded.","08:00":"08:00","零度的高原日出":"Sunrise on the freezing plateau","第一次穿上 L3 羽絨出門。日出很美，拍照時忽然覺得自己是被派來拍照的。":"I wore my L3 down jacket for the first time. The sunrise was beautiful, and taking a photo made me feel I had been sent here to photograph.","上午":"Morning","路上的 Buen Camino":"A Buen Camino along the road","車停在紅燈前，副駕的女生搖下窗戶揮手祝福。想到走完 Camino 和 Mt Manaslu 之後，下一件點燃熱情的事會是什麼？":"A passenger waved from a car at the lights. I wondered what would inspire me after the Camino and Mt Manaslu.","午間":"Midday","Mansilla de las Mulas":"Mansilla de las Mulas","走了五個小時才找到咖啡店，咖啡和麵包共 2.5 歐。":"After five hours I found a café. Coffee and bread cost €2.50.","午後":"Afternoon","迎著強風走向 León":"Walking into the wind","據報風速 75–90 km/h，雨衣幾乎被吹壞。幸好一路沒下雨，梧桐山的訓練派上用場。":"Reported winds of 75–90 km/h nearly tore my raincoat. There was no rain, and my Wutong Mountain training paid off.","17:30":"17:30","León 的木地板酒店":"A wooden floor in León","La Posada Regia 住宿 37 歐，木地板很有風格。遇到三位從巴塞隆納來的徒步者，預訂明早早餐 8 歐。":"La Posada Regia cost €37. I met three hikers from Barcelona and booked breakfast for €8.","晚上":"Evening","簡單晚餐與心安":"A simple dinner and a reassuring call","沙威瑪和青菜 6 歐。想起 2004 年川藏公路磕長頭的心願與梧桐山的三百多次訓練，跟妹妹通話後知道她玩得開心，心安。":"Shawarma and vegetables cost €6. I thought about my old pilgrimage vow and 300-plus climbs of Wutong Mountain. A call with my daughter put my mind at ease.","今天8點摸黑出門，日出很美，走了這麼多天，我第一次把L3羽絨穿上，高原凌晨零度風很大，我在思考走完朝聖之路和Mt Manaslu 之後要做什麼，有什麼可以讓我心中燃起熱情的新事業嗎？我來吃朝聖之路的目的是什麼？今天早上在拍一張照片之後突然有種感覺，我是被派來拍照的。 走了五個小時終於在小鎮MANSILLA de LAS MULAS找到了一家Cafe簡單解決了個一樣午餐：咖啡加上麵包2.5歐。 下午路上風非常大，據報75-90公里的風速，我的雨衣都快吹壞了，不過還好順利到達沒有遇到雨。後天上1500米鐵十字山，預報說沒這麼幸運，我梧桐山的訓練，在這個時候得到了很好的回報。 5:30到達大城Leon，老城區人很多，住一間很有風格的木地板酒店，跟庇護所比起來屬於五星級的，遇到三位從巴塞來的徒步者他們是要去北邊的山區。今天在路上遇到一輛車停下來等紅燈副駕的女生搖下窗戶揮手：Buen Camino。把明早早餐也定了8歐。晚餐捨棄豪華餐廳，去了巴基斯坦人開的店吃沙威瑪跟青菜6歐，這家我在Burgos吃過，沒拉肚子。朝聖期間還是一切從簡。 2004年川藏公路磕長頭的願望，我用了300多次梧桐山，外加一次Camino France來替代，雖然盡力了，但還願似乎依然遙遠，沒做到的遺憾，永遠是遺憾。今天走了37公里。晚上跟妹電話，知道她玩得很開心，心安。":"At 8 a.m. I set out in the dark. The sunrise was beautiful. For the first time on this journey I wore my L3 down jacket. It was zero degrees and windy on the plateau. I wondered what I would do after the Camino and Mt Manaslu, and what new venture might kindle my passion. Why had I come on the Camino? After taking a photograph this morning, I suddenly felt I had been sent here to take photos.\n\nAfter five hours I finally found a café in Mansilla de las Mulas. Coffee and bread for lunch cost €2.50.\n\nThe afternoon wind was fierce, reportedly 75–90 km/h, and nearly tore my raincoat. I arrived safely without rain. The forecast for the 1,500-metre Cruz de Ferro in two days looked less favourable. My training on Wutong Mountain was paying off.\n\nAt 5:30 p.m. I reached León. The old town was busy. My stylish hotel had wooden floors and felt five-star compared with an albergue. I met three hikers from Barcelona heading to the mountains in the north. Earlier a passenger waved from a car waiting at a red light and called Buen Camino. I booked breakfast for €8. For dinner I had shawarma and vegetables for €6 at a Pakistani-run shop I knew from Burgos. Simple meals suit this pilgrimage.\n\nI had tried to fulfil my 2004 wish to make a prostration pilgrimage along the Sichuan–Tibet highway with over 300 climbs of Wutong Mountain and this Camino. I had done my best, yet fulfilling the vow still felt far away. What remains undone remains a regret. I walked 37 km today. In the evening I spoke to my daughter and felt relieved to hear she was enjoying herself."});
  const translations = {...dictionary, ...overrides, ...reflectionTranslations, '已记录':'Recorded', '日':'days', '已知里程':'Known distance', '已知爬升':'Known ascent', '已知花费':'Known spending'};
  function translate(value) {
    const key = normalize(value);
    if (!chinese.test(key)) return value;
    let result = translations[key];
    if (!result) {
      // Labels assembled by the journal after a day or photo is selected.
      result = key.replace(/[\u3400-\u9fff]+/g,
        part => translations[part] || part);
    }
    const leading = value.match(/^\s*/)[0], trailing = value.match(/\s*$/)[0];
    return leading + result + trailing;
  }
  let lang = 'zh-Hant';
  const observer = new MutationObserver(records => {
    if (lang !== 'en') return;
    observer.disconnect();
    for (const record of records) {
      if (record.type === 'childList') record.addedNodes.forEach(process);
      else if (record.type === 'characterData') process(record.target);
      else if (record.type === 'attributes') process(record.target);
    }
    observe();
  });
  function observe() {
    observer.observe(document.body, {subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
  }
  function process(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.parentElement?.closest('script,style,textarea,select[data-no-translate],[contenteditable],.language-switch')) return;
      if (node.parentElement?.closest('#wish-list') && !node.parentElement.closest('button') && !node.parentElement.matches('#wish-list > p')) return;
      const old = originals.get(node);
      if (!old || node.nodeValue !== old.output) {
        const source = node.nodeValue;
        const output = lang === 'en' ? translate(source) : source;
        originals.set(node, {source, output});
        node.nodeValue = output;
      } else {
        node.nodeValue = lang === 'en' ? translate(old.source) : old.source;
        old.output = node.nodeValue;
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches('script,style,textarea,.language-switch')) return;
    let saved = attributes.get(node);
    if (!saved) { saved = {}; attributes.set(node, saved); }
    for (const attr of attrs) {
      if (!node.hasAttribute(attr)) continue;
      const value = node.getAttribute(attr);
      if (!(attr in saved) || value !== saved[attr].output) saved[attr] = {source:value, output:value};
      const entry = saved[attr];
      entry.output = lang === 'en' ? translate(entry.source) : entry.source;
      if (value !== entry.output) node.setAttribute(attr, entry.output);
    }
    [...node.childNodes].forEach(process);
  }
  function apply(next, persist) {
    observer.disconnect();
    lang = next;
    document.documentElement.lang = lang;
    process(document.body);
    document.title = lang === 'en' ? 'Winter Pilgrimage: 25 Days, A Journey Within · WINTER CAMINO' : '冬日朝圣：25天，走向自己 · WINTER CAMINO';
    document.querySelectorAll('.language-switch button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    if (persist) {
      try { localStorage.setItem('camino-language', lang); } catch {}
      const url = new URL(location.href);
      url.searchParams.set('lang', lang === 'en' ? 'en' : 'zh');
      history.replaceState(null, '', url);
    }
    observe();
  }
  const switcher = document.createElement('div');
  switcher.className = 'language-switch';
  switcher.setAttribute('role','group');
  switcher.setAttribute('aria-label','Language / 語言');
  for (const [code,label] of [['zh-Hant','中文'],['en','English']]) {
    const button = document.createElement('button');
    button.type = 'button'; button.lang = code; button.dataset.lang = code; button.textContent = label;
    button.addEventListener('click', () => apply(code, true)); switcher.append(button);
  }
  document.querySelector('.film-nav-inner')?.append(switcher);
  let preference;
  try { preference = localStorage.getItem('camino-language'); } catch {}
  const query = new URL(location.href).searchParams.get('lang');
  apply(query === 'en' ? 'en' : query === 'zh' ? 'zh-Hant' : preference === 'en' ? 'en' : 'zh-Hant', false);
})();

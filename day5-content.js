(() => {
  const translations={};
  const pair=(zh,en)=>{translations[zh.replace(/\s+/g,' ').trim()]=en;return zh;};
  const paragraphs=[
    [`昨晚 11:00 睡不著去老城區照相，我以為會見到人山人海平安夜，原來都回家了。傍晚時扶老攜幼全家出動應該就只是去教堂周圍拍照感受氣氛。年輕人似乎都很開心，給朋友擁抱，三五成群，酒吧喝酒，裝扮入時。拍了幾張夜景準備回去，路上還是有些人群，有人跟我比了個幫我拍照的手勢，我大聲回 Merry Christmas，他一笑一笑也揮手離開。可能我還沒放下心防，其實人們都很和善，也樂於助人。`,
     `At 11 p.m. last night I couldn't sleep, so I went into the old town to take photos. I expected Christmas Eve crowds, but most people had gone home. Earlier, families with children and grandparents had probably gathered around the church for photos and the festive atmosphere. Young people hugged friends, walked in groups and drank in bars, dressed for the occasion. As I headed back after a few night shots, someone gestured that they could take my photo. I called out “Merry Christmas!” They smiled and waved goodbye. Perhaps I still haven't let my guard down. People here are kind and happy to help.`],
    [`昨我媽說都去西班牙了就不用著急回來，公司有正常在運作就行，到處多走看看，機會難得。其實我很想還能陪她出國，如果當年沒去巴厘島跟日本，現在應該會很後悔。昨天我聽了一路的 Spotify，許多老歌，我年輕時的老歌手，時間一下子拉回到青蔥歲月，那些愛過的錯過的，擁有的失去的，好像老歌都離不開感情的斜葛，人生似乎就是這樣，因為愛所以愛，明天你是否依然愛我。過了一個階段，剩下的是牽掛是責任，如果沒有牽掛的事，估計人生會很無聊。但又是因為牽掛，很容易讓你陷入內心折磨。宗教想介入卻往往只是阿斯匹林。這是個沒解的難題，放下談何容易。`,
     `Yesterday Mum said that since I was already in Spain, I needn't hurry home. As long as the company was running normally, I should take the rare chance to see more. I wish I could still travel abroad with her. If we hadn't visited Bali and Japan back then, I would regret it now. I listened to old songs on Spotify along the way, singers from my youth bringing those years rushing back: the people I loved and missed, what I had and what I lost. Old songs seem full of tangled feelings. Perhaps life is like that too. After a certain stage, what remains is care and responsibility. Without anyone to care about, life might be dull, yet those very attachments can cause inner turmoil. Religion can offer relief, like aspirin. Letting go is an unresolved and difficult question.`],
    [`昨天 Maria 問我為何來走 Camino，我沒有答案。她說有兩個原因：天主教徒，想走走冬季版。也問過斯洛維尼亞的帥哥，只有兩週為何不走 Sarria 到 Santiago 最後 100 公里，有證書可拿。他們並不在意證書。我熊野古道也沒去申請證書，因為缺了幾個要搭車過去的章，我沒興趣幹這事，我在意的是走過的痕跡，不是那一張紙。雖然雙語的金貝殼我還蠻喜歡的。我沒仔細想過為何來走 Camino，原本是明年夏季的行程為何變成冬季，我想我會在路上找到答案。`,
     `Yesterday Maria asked why I was walking the Camino. I had no answer. She had two reasons: she is Catholic and wanted to try the winter route. I asked the Slovenian walkers why, with only two weeks, they didn't walk the final 100 km from Sarria to Santiago for the certificate. They didn't care about the certificate. I never applied for the Kumano Kodo certificate either. I was missing stamps that would have required a ride to collect, and I had no interest in doing that. The traces of the walk matter to me more than a piece of paper, though I rather like the bilingual golden shell. This trip was originally planned for next summer. Why did it become a winter journey? I hope to find the answer along the way.`],
    [`早上酒店的免費自助餐實在太豐盛了，吃完我忍不住想帶一點當午餐，當時覺得這個想法很糟糕。以前的苦行僧在接受主人的招待之後，應該也不會跟主人說我能不能順點午餐走吧，每一餐都有感謝得來不易的安排。`,
     `The hotel's complimentary breakfast was so generous that I thought of taking a little along for lunch. I felt uneasy about the idea. A pilgrim accepting a host's hospitality in earlier times probably wouldn't ask to take lunch away too. Each meal is something to be grateful for.`],
    [`每天都會有人過來幫忙，要不提醒你走錯路，要不提醒你前面的橋已經封閉了要改道，朝聖者似乎彌補了他心中某一個缺憾一個沒有辦法或者來不及實現的夢想。或者我們的工作就是接受別人幫助，同時也在幫助別人。`,
     `Every day someone comes to help, warning me that I'm on the wrong path or that a bridge ahead is closed and I need a detour. Perhaps seeing a pilgrim makes up for a dream they couldn't fulfil in time. Perhaps our task is to accept help and also help others.`],
    [`今天 Albergue Najera 人一下子多了起來，77 歲 Kathleen 大姐人很好，請我雞蛋煮泡麵。有一個 6 人的韓國團，美女 Jin 帥哥 Pierre 煮了洋蔥 Pasta 分享了一下，還有 Albergue 免費紅酒茶跟餅乾。我分到了一個靠門口的 section 有四個床位，不受干擾。明天改去住 Granon，但是往後就沒了住宿店，下載了一個 BlaBlaCar 準備週日直接前進 Burgos. 冬季 Albergue（發音 Albertgay）實在狀況不佳，搞得很被動。就當週日是休息日好了。`,
     `The Nájera albergue suddenly filled with people today. Kathleen, 77, kindly offered me eggs for my instant noodles. There was a group of six Koreans; Jin and Pierre cooked onion pasta and shared some. The hostel also offered free red wine, tea and biscuits. I had a quiet four-bed section near the entrance. Tomorrow I'll stay in Grañón, but accommodation beyond it is scarce. I downloaded BlaBlaCar to head straight to Burgos on Sunday. Winter albergues make planning difficult. I'll treat Sunday as a rest day.`],
    [`妹預約了畢業走冬季葡萄牙之路`,`My younger daughter has reserved a winter Portuguese Camino for her graduation.`],
    [`Kathleen: 77 歲 孫女在台北，50 年前 Milwaukee 馬凱大學畢業，離我學校不遠。我們相遇在西班牙 Najera 小鎮。`,
     `Kathleen is 77. Her granddaughter is in Taipei, and she graduated from Marquette University in Milwaukee 50 years ago, not far from my own school. We met in the little Spanish town of Nájera.`]
  ];
  const story=paragraphs.map(([z,e])=>pair(z,e)).join('\n\n');
  pair(story,paragraphs.map(p=>p[1]).join('\n\n'));
  const entry={
    day:'date-12-25',kind:'徒步',title:pair('Logroño → Nájera · 聖誕日的牽掛','Logroño → Nájera · Christmas Day reflections'),
    start:'Logroño',end:'Nájera',distance:null,climb:null,minutes:null,
    summary:pair('在聖誕日走向 Nájera，聽著老歌思念家人，在庇護所與旅伴分享熱食。','A Christmas Day walk to Nájera, with old songs, thoughts of family and a shared meal at the albergue.'),
    story,reflection:pair('我在意的是走過的痕跡，不是那一張紙。或者我們的工作就是接受別人幫助，同時也在幫助別人。','What matters to me is the trace of the walk, more than the certificate. Perhaps our task is to accept help while also helping others.')
  };
  const events=[
    ['前夜','Logroño · 夜街上的祝福','昨晚 11:00 睡不著，出門拍聖誕夜景。有人比手勢要幫我拍照，我喊 Merry Christmas，他笑著揮手離開。'],
    ['途中','老歌 · 家人的牽掛','媽媽說既然到了西班牙就多走走。聽著 Spotify 的老歌，想起陪她去巴厘島和日本的日子，也想到愛、責任與放不下的牽掛。'],
    ['回想','為何走 Camino？','Maria 說她是天主教徒，也想走冬季路線。斯洛維尼亞旅伴不在意證書。我也更珍惜走過的痕跡，想在路上找答案。'],
    ['早晨','豐盛早餐與感謝','酒店的免費自助早餐很豐盛。想到帶些食物作午餐，又想起接受招待時應有的感謝。'],
    ['路上','陌生人的善意','有人提醒走錯路，有人告知前方的橋封閉要改道。也許朝聖的意義就在於接受與給予幫助。'],
    ['抵達','Nájera · 庇護所熱鬧起來','Albergue peregrinos Najera 住宿 7 歐。Kathleen 分享雞蛋，Jin 和 Pierre 分享洋蔥 Pasta，還有免費紅酒、茶和餅乾。四床區靠近門口，安靜自在。'],
    ['晚上','Kathleen 與明日計劃','77 歲的 Kathleen 在 Milwaukee 的馬凱大學畢業，孫女在台北。明天去 Grañón，之後的住宿不易，準備週日搭 BlaBlaCar 到 Burgos。']
  ];
  const enEvents=[
    ['Previous night','Logroño · A Christmas greeting','Unable to sleep at 11 p.m., I went out for Christmas night photos. Someone offered to take mine. I called out Merry Christmas and they waved goodbye.'],
    ['On the way','Old songs · Thinking of family','Mum said I should take time to see Spain. Spotify’s old songs brought back our trips to Bali and Japan, and thoughts of love, responsibility and attachment.'],
    ['Reflection','Why walk the Camino?','Maria is Catholic and wanted to try the winter route. The Slovenian walkers cared little for certificates. I value the traces of the walk and hope to find my answer along the way.'],
    ['Morning','A generous breakfast','The complimentary hotel buffet was plentiful. I thought of taking lunch along, then reflected on being grateful for the hospitality.'],
    ['On the road','The kindness of strangers','People warn me when I take a wrong turn or a bridge is closed. Perhaps the task is to accept help and give it in return.'],
    ['Arrival','Nájera · A lively albergue','The bed cost €7. Kathleen shared eggs, Jin and Pierre shared onion pasta, and the hostel offered wine, tea and biscuits. My four-bed section was quiet.'],
    ['Evening','Kathleen and tomorrow’s plans','Kathleen, 77, graduated from Marquette in Milwaukee and has a granddaughter in Taipei. Tomorrow I head to Grañón, then plan a Sunday BlaBlaCar to Burgos.']
  ];
  events.forEach((row,i)=>row.forEach((v,j)=>pair(v,enEvents[i][j])));
  const highlights=[
    ['路線','Logroño 徒步至 Nájera，聖誕日繼續上路。','Route','Walked from Logroño to Nájera on Christmas Day.'],
    ['住宿','Albergue peregrinos Najera，住宿 7 歐。','Accommodation','Albergue peregrinos Najera, €7.'],
    ['相遇','Kathleen 分享雞蛋，Jin 和 Pierre 分享洋蔥 Pasta。','Encounters','Kathleen shared eggs, and Jin and Pierre shared onion pasta.'],
    ['感悟','老歌帶回回憶，在路上思考愛、責任與互助。','Reflection','Old songs brought back memories and thoughts of love, responsibility and mutual help.']
  ].map(([a,b,c,d])=>[pair(a,c),pair(b,d)]);
  [
    ['DAY 5 · 12/25','DAY 5 · 12/25'],['徒步 · 聖誕日','Walking · Christmas Day'],
    ['🎨 每日插畫 · Day 5','🎨 Daily illustration · Day 5'],['🌡️ 當日天氣','🌡️ Weather'],
    ['聖誕日 · 冬日','Christmas Day · Winter'],['示意圖標注約 6°C，晴轉微陰。','The illustration notes around 6°C, fair turning overcast.'],
    ['老歌 · 家人 · 庇護所','Old songs · Family · Albergue'],['Day 5 路線：','Day 5 route: '],
    ['Logroño → Nájera（徒步）','Logroño → Nájera (walking)'],['🧾 Day 5 花費明細','🧾 Day 5 expenses'],
    ['Nájera 庇護所','Nájera albergue'],['酒店自助早餐','Hotel buffet breakfast'],['免費','Complimentary'],
    ['查看完整旅記 · Day 5','Read the full diary · Day 5'],['Day 5 · 12/25 每日插畫','Day 5 · 12/25 illustration'],
    ['Day 5 · 12/25 線路地圖','Day 5 · 12/25 route map']
  ].forEach(([a,b])=>pair(a,b));
  window.CAMINO_DAY5={entry,events,highlights,translations};
})();

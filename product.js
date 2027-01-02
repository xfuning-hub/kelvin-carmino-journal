(() => {
  const $ = id => document.getElementById(id);
  const api = '/api/journal/';
  if (location.protocol === 'file:') {
    const notice = document.createElement('aside');
    notice.className = 'file-mode-notice';
    notice.setAttribute('role', 'note');
    const text = document.createElement('span');
    text.textContent = '当前通过本地文件打开。留言需要网站服务。请先复制未寄出的文字，再通过服务地址打开。';
    const link = document.createElement('a');
    link.href = 'http://127.0.0.1:3178/#wishes';
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = '打开本地服务';
    notice.append(text, link);
    document.querySelector('.film-nav').after(notice);
    const style = document.createElement('style');
    style.textContent = '.file-mode-notice{padding:.8rem 1rem;background:#fff1cf;color:#493a27;display:flex;gap:.8rem;align-items:center;flex-wrap:wrap;font-size:.9rem}.file-mode-notice a{color:#43533b;text-decoration:underline;font-weight:700}';
    document.head.append(style);
  }

  const dayLabels = { 'day-1':'12/21 · Day 1', 'day-2':'12/22 · Day 2', 'day-3':'12/23 · Day 3' };
  const dates = [...Array.from({length:11}, (_,i) => '12/' + (21+i)), ...Array.from({length:15}, (_,i) => '1/' + (i+1))];
  const dateKey = date => 'date-' + date.replace('/', '-');
  dates.slice(3).forEach(d => { dayLabels[dateKey(d)] = d + ' · 待补充'; });
  const chapters = [
    ['第一章 · 冬日启程','12/21 — 12/24','告别日常，踏上旅程。',0,4],
    ['第二章 · 穿越岁末','12/25 — 12/31','在圣诞与岁末的静谧中，回顾过去。',4,11],
    ['第三章 · 走进新年','1/1 — 1/15','带着新的感悟，走向圣地与新的开始。',11,26]
  ];
  function openDay(day) {
    const card = document.querySelector('.journey-card[data-day="' + day.replace('-', '') + '"]');
    if (card) card.click();
  }
  function make(tag, text, cls) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }
  chapters.forEach(([title, range, description, start, end]) => {
    const chapter = make('article', undefined, 'chapter');
    chapter.append(make('h3', title), make('p', range), make('p', description));
    const list = make('div', undefined, 'chapter-days');
    dates.slice(start, end).forEach((date, offset) => {
      const n = start + offset;
      const el = make(n < 3 ? 'button' : 'span', date + (n < 3 ? '' : ' · 待补'));
      if (n < 3) { el.type = 'button'; el.addEventListener('click', () => openDay('day-' + (n+1))); }
      else el.dataset.dateKey = dateKey(date);
      list.append(el);
    });
    chapter.append(list); $('chapter-list').append(chapter);
  });
  dates.slice(3).forEach(d => {
    const option = make('option', d + ' · 待补充'); option.value = dateKey(d); $('import-day').append(option);
    const entryOption = make('option', d); entryOption.value = dateKey(d); $('entry-date').append(entryOption);
    const photoOption = make('option', d); photoOption.value = dateKey(d); $('photo-day').append(photoOption);
  });
  const select = $('route-select'), visual = $('route-visual'), note = $('route-note');
  const shared = new Map(), preview = new Map(), entries = new Map();
  // Published editorial entry. Saved administrator edits take precedence.
  const dec24 = {
    day:'date-12-24', kind:'徒步', title:'Estella → Los Arcos · 平安夜的 Logroño',
    start:'Estella（Stella）', end:'Los Arcos → Logroño（巴士）',
    distance:null, climb:null, minutes:null,
    summary:'穿过阳光下的绿色丘陵，搭上差点错过的巴士，在洛格罗尼奥度过平安夜。',
    story:'收拾好廚房，東西歸位，不想給 Sister 留下不好的印象。早上 7:45 準時出發。正想去一家 Albergue 蓋章，遇到先前來自斯洛維尼亞的兩位帥哥，自拍合影，互道珍重。\n\n走著走著，有人喊我「Camino」。一位在三樓陽台的老太太比手畫腳，告訴我走錯了路。我揮手道謝，真是好人。日出太美，我竟沒仔細看路標。\n\n大太陽下翻過一座又一座丘陵，綠草芬芳。在寬闊的平原上，一輛車停在路上，三個穿橙色衣服的人帶著一整拖車的狗。他們一直在我身邊兜圈子，荒無人煙，我開始警惕，想起《權力遊戲》裡的拉姆斯·波頓。後來看見另外三輛車和一群穿橙衣的人，地上躺著一頭鹿。心想，用不著這麼多人對付我吧……然後一聲槍響。\n\n下午 2:00 到了 Los Arcos，果然又是空城。我在 Hotel Monaco 喝咖啡，等 2:52 的巴士。Google Maps 說車站在酒店對面，我 2:30 就過去等。眼看還有兩分鐘，咖啡店老闆突然跑出來，指著他身旁的候車亭。巴士離站不到 50 米！問了一聲「Logrono?」得到肯定答覆，車票 3.8 歐。差點就要再等五個小時。上車第一件事，訂酒店。\n\nLogroño 老城擠滿歡度聖誕的人潮。我穿著黃色羽絨服，覺得自己這個唯一的亞洲人格外孤單。晚上住 Sercotel Murrieta，48 歐含早餐。外帶雞肉炒飯 13.9 歐，還挺好吃。先把這個節日的困境給過了！\n\n晚上 11:00 睡不著，去老城區照相。原以為平安夜會人山人海，原來大家都回家了。傍晚扶老攜幼的人們，大概只是到教堂周圍拍照、感受氣氛。年輕人三五成群，擁抱朋友、在酒吧喝酒，打扮入時。拍了幾張夜景準備回去，路上還有些人群。有人比了個幫我拍照的手勢，我大聲回「Merry Christmas！」他笑一笑，也揮揮手離開。',
    reflection:'可能我還沒放下心防。其實人們都很和善，也樂於助人。'
  };
  entries.set(dec24.day, dec24);
  const dec25=window.CAMINO_DAY5.entry;
  entries.set(dec25.day,dec25);
  const dec26 = {
    day:'date-12-26', kind:'徒步', title:'Nájera → Grañón · 教堂裡的平安',
    start:'Nájera', end:'Grañón', distance:null, climb:null, minutes:null,
    summary:'穿過 Santa Domingo，走進教堂旁的庇護所，在祝福與共餐中感受朝聖的溫暖。',
    story:"睡得還不錯，第一次睡團房，不過我也沒有上鋪跟鄰居的獨立空間。早餐吃前天買的麵包，外加 2 顆 Kathleen 提供的雞蛋，albergue 咖啡，完美。Jin 問我為何來 Camino，我依然沒有答案，我分享了 pilgrim 使命的體會，關於 love, give and given.\n\n路上的留言：\n沒有人應該告訴你要怎麼安排每一天，每天都該有你自己的驚喜。\n冬天的 Camino 就像人生一樣，不是所有的庇護所都會為你開著。\n如果我都不能誠實面對自己，那我要如何享受人生。\n\n今天 8 點出門沒想到 3:30 就到了。中間遇到一個 Dia 超市，趕緊進去補麵包，果汁跟香蕉，花了 2.5 歐。這樣明天就不用擔心了。途中經過 Santa Domingo 已經有兩三家店開門了，進去找一家庇護所蓋章，他知道我要去 Granon 還勸我說那的庇護所沒有床只有睡墊。\n\nGranon 的管理員 Raigon 不會英文但人很棒！連蓋章方式都很特別！貝殼項鍊加滴油封印，立體版的！還提供晚餐（7:00 彌撒之後，整個小鎮大概 20 人都來做彌撒，我們一群七個人被叫到前面去祈福，感覺像是在上珠峰被喇嘛給祝福了。吃完飯後我們還有一個聖經班舞台的巡禮活動，每個人許願相互擁抱互祝朝聖順利，真的還蠻溫馨的），房費自由樂捐！庇護所是在一座教堂側棟，要爬樓梯上來。再次遇到韓國六人團。早早先洗澡，坐在火爐前吃點心喝咖啡～ 我覺得住庇護所也不錯，明天 Burgos 都不想去酒店了。所內只備有韓日文翻譯，看來國人來得少。\n\n晚餐吃好飽，有肉有菜有酒有麵包，這週來吃最豐盛一餐。等會要出去走走，現在 3 度還算涼快。",
    reflection:'沒有人應該告訴你要怎麼安排每一天，每天都該有你自己的驚喜。冬天的 Camino 就像人生，不是所有的庇護所都會為你開著。如果不能誠實面對自己，又如何享受人生？'
  };
  entries.set(dec26.day,dec26);
  const dec27={
    day:'date-12-27',kind:'徒步 · 搭車',title:'Grañón → Villafranca → Burgos',
    start:'Grañón',end:'Burgos',distance:null,climb:null,minutes:null,
    summary:'走到 Villafranca 搭車前往 Burgos，在道別與陰雨夜色中，重新面對獨行的心情。',
    story:"昨晚生平第一次大通鋪睡著，真是值得慶祝，這也是我此行想要的修煉。睡前 Jin 說明天要脫韓團跟我走，一起去 Burgos，搞得我有點緊張。6:00 起床燒水動靜太大把房東吵醒了，他要求大家七點之前不准動，原來也包含燒水。最後連同兩個紀念章我 donate 了 25 歐，相較於其他的庇護所我付得更多。自由捐看似省錢其實不然。\n\n沒有選擇，Villafranca 沒有住宿地方，我選擇走到 Villafranca 直接用 BlaBlaCar（西班牙 Uber）搭去 Burgos，5.3 歐。Jin 半路給我打了個電話，說她忘了朝聖護照又走錯路，趕不上車去 Burgos 了，說我是 attractive person。後來我在等車點碰到她，相互擁抱道別，她說後面再見不到了，眼眶有點紅。朝聖之路嘛，點到為止，關係不要搞得太複雜。\n\n我讓車子在剛進城的路邊放我下來，我走一個小時到庇護所，我跟年輕司機說這樣我比較不會內疚。他給我比了一個讚。\n\n跟庇護所的人聊了下後面行程，看來跟上一段差不多，每 20 km 有開，30+ km 基本沒戲，所以我明天準備直接走到 Castrojeriz 41 km，溫度不到 9 有點挑戰，先預約了市立庇護所。第二階段為期 6 天，終點是大城 Leon。\n\nBurgos 庇護所很棒，設施很新，在老城區，10 歐一晚，今晚只有 4 人。我繼續獨佔一個 section，這是冬季 Camino 唯一好處。下午老城區小逛了一下，就回來洗衣服，五點出去買晚餐跟明天一整天的路餐。很多超市都沒開，後來去一家華人周超市買了點東西。廣場正在舉行聖誕節跳舞，不過我沒啥興趣，晚餐也吃不下，大概是因為中午吃太好，BEHER 伊比利豬排配可樂（22 歐）。有點累想早點睡，離開 Granon，我又回到一個人，沒關係我還會認識新朋友。明天打算 6:30 開走，確保 5pm 天黑前能進到 albergue。我想我只是感到有點孤單。\n\n明天用餐規劃：早餐是今晚買的加了好多青菜的漢堡、橙子、牛奶（目前都在陽台待著吹風），午餐是昨天剩的兩麵包跟蘋果，晚餐是今晚買的康師父紅燒牛肉麵。\n\n我開始在想放著好日子不過，為何來走朝聖之路，還選冬天！真是身心折磨。覺得最近記憶力退化，有些英文字開始一次記不起來。晴了幾天，今天又開始陰雨。晚上關燈所門前出去拍了張夜景，Burgos 教堂夜景真美。",reflection:'我想我只是感到有點孤單。Burgos 教堂的夜景真美。'
  };
  entries.set(dec27.day,dec27);
  const jan1={"day":"date-1-1","kind":"徒步","title":"El Burgo Ranero → León · 我是被派來拍照的","start":"El Burgo Ranero","end":"León","distance":37,"climb":null,"minutes":null,"summary":"新年第一天，在高原強風中走向 León。日出與路人的祝福，伴著對下一段人生的思考。","story":"今天8點摸黑出門，日出很美，走了這麼多天，我第一次把L3羽絨穿上，高原凌晨零度風很大，我在思考走完朝聖之路和Mt Manaslu 之後要做什麼，有什麼可以讓我心中燃起熱情的新事業嗎？我來吃朝聖之路的目的是什麼？今天早上在拍一張照片之後突然有種感覺，我是被派來拍照的。\n\n走了五個小時終於在小鎮MANSILLA de LAS MULAS找到了一家Cafe簡單解決了個一樣午餐：咖啡加上麵包2.5歐。\n\n下午路上風非常大，據報75-90公里的風速，我的雨衣都快吹壞了，不過還好順利到達沒有遇到雨。後天上1500米鐵十字山，預報說沒這麼幸運，我梧桐山的訓練，在這個時候得到了很好的回報。\n\n5:30到達大城Leon，老城區人很多，住一間很有風格的木地板酒店，跟庇護所比起來屬於五星級的，遇到三位從巴塞來的徒步者他們是要去北邊的山區。今天在路上遇到一輛車停下來等紅燈副駕的女生搖下窗戶揮手：Buen Camino。把明早早餐也定了8歐。晚餐捨棄豪華餐廳，去了巴基斯坦人開的店吃沙威瑪跟青菜6歐，這家我在Burgos吃過，沒拉肚子。朝聖期間還是一切從簡。\n\n2004年川藏公路磕長頭的願望，我用了300多次梧桐山，外加一次Camino France來替代，雖然盡力了，但還願似乎依然遙遠，沒做到的遺憾，永遠是遺憾。今天走了37公里。晚上跟妹電話，知道她玩得很開心，心安。","reflection":"走完朝聖之路和 Mt Manaslu 之後，還有什麼能讓心中燃起熱情？也許今天，我是被派來拍照的。"};
  entries.set(jan1.day,jan1);
  const dec31={"day":"date-12-31","kind":"徒步","title":"Ledigos → El Burgo Ranero · 寒夜跨年","start":"Ledigos","end":"El Burgo Ranero","distance":33,"climb":null,"minutes":null,"summary":"晴天走過薩阿貢，在沒有供暖的庇護所尋找跨年晚餐，伴著遠處的煙火迎接新年。","story":"昨晚德國大妹Juliet說她從八月份就從柏林一路走到這裡，我聽到實在感到不可思議，他說他小孩已經30了，不需要去操心她女兒的未來，聽到這個我更感到詫異，我說你看起來才像30。也許是因為喝可樂的關係，昨天一開始有點入睡困難。今天要走33公里，估計要8小時，不過今天天氣很好，相比昨天真是一大幸福。今天4:30起來找機位。在馬德里跟巴塞隆納之間猶豫從哪轉機，後來還是決定了去巴塞隆納，因為我想去看高第的聖家堂。後來在訂聖地牙哥到巴塞隆納的行程時發現，有一班飛機在馬德里轉機22小時，這樣我也能到馬德里逛一天，而且才746人民幣，實在是太好的安排。\n\n走了6公里之後有一家Bar很出名，Lio他專門在做泥印的紀念章。花了一點時間享受一下西班牙人的藝術。今天走路有點飄。大概是昨晚沒睡好，今天格外的睏邊走邊打瞌睡，也沒什麼興致照相。中午進城市S A H A G U N簡單吃了一個三明治跟喝了一杯橙汁花了五歐，很多居門開始往咖啡店集中準備跨年只有我還在趕往一個不知名的小城市。我想就算讓我待在大城市跨年，可能我也就是去酒吧點一杯酒，喝完就回去睡覺，還不如讓我早點上床睡覺感覺要簡單一點，反正每天還有很長的路要走。\n\n5pm到了庇護所，是一個沒有人管理的庇護所，這小鎮所有的店全部關了，我失望的走了一圈。2026年12月31我在一個叫E L PURGO RANERO 的小鎮裡尋找今天的跨年晚餐，我這個朝聖者也過得太狼狽了。幸好加油站開到6:30我買了兩個三文治兩瓶飲料，還跟他們的餐廳買了四顆蛋，總共花了10歐，今晚我可以活下來了。晚霞還蠻漂亮的。沒有供暖的庇護所冷到爆，還好我睡袋是按-10準備的。明早打算早早去這階段的大城Leon!\n\n太冷了！睡不著起來走走，煮雞蛋，查下一段到Sarria狀況，鐵十字山暴雨加低溫，沒有庇護所，我看得膽戰心驚，外頭零星煙火聲，嘿！有人類在附近的感覺還不錯。2027還是許個願吧～","reflection":"跨年的煙火聲提醒我，寒冷的夜裡還有人在附近。2027，還是許個願吧。"};
  entries.set(dec31.day,dec31);
  const dec30={"day":"date-12-30","kind":"徒步","title":"Frómista → Ledigos · 大霧中的石頭路","start":"Frómista","end":"Ledigos","distance":null,"climb":null,"minutes":null,"summary":"穿過高原的寒霧與強風，在漫長石頭路的盡頭，與新旅伴圍爐共餐。","story":"斷斷續續睡了7小時，四點還起來發信息，最終六點被鬧鐘吵醒。這個庇護所蠻暖和的，就是廁所的門太大聲。害我半夜不太敢用。今天早上溫度非常低，零下，外頭起大霧。跟Ed他們家族一起到咖啡店來吃早餐，店員不會講英文Ed太太還幫我點了咖啡。他介紹了一種當地的美食像餅一樣的厚片Tuna, 我花了7歐吃了早餐跟路餐。第一次不用自己做早餐，時間節省不少。準時7:15出發。\n\n能見度不到5米大霧雪往臉上飄來，臉頰凍到不行。一開始就走錯路到了一個三叉路口發現沒有指標。一個人走在大霧的荒野裡，貝殼指標一次次的出現加強了自己的信心，彌撒時牆上那聖母像似乎溫暖了你的內心，感覺有人在陪著。穿著四千米 smart wool 的襪子腳趾頭還是覺得凍。\n\n這個地區的海拔是900米，一個高原地形，一早溫度都在1度，一台賓士的休旅車朝我按喇叭，我抬頭看到裡面的司機跟我比個讚。還不到11點肚子就餓了，可是這裡太冷不敢停下來，可能是昨天晚上吃的太多，食量變大。拿出一顆蘋果，沒想到吃了10分鐘，硬的跟冰棒一樣，每一口咬下去都怕門牙斷了。昨天Ed說了一件事情是有道理的，他說在帕倫西亞區域基本上沒有什麼樹，所以夏天會非常的熱，這是他們家冬天出來徒步的原因。今天一直沿著N120公路走，雖然大霧，但是覺得安心隨時可以招手求救。\n\n被我跳過的小鎮C A R R I O N還不錯耶，蠻熱鬧的，在這邊簡單吃了個午餐繼續上路。 Carrion - Ledigos 惡夢一場，大霧強風低溫一望無際…整整15公里筆直的石頭路，什麼都沒有，走到懷疑人生，耳機沒電也不想充，餓了也不想脱背包拿吃的。最後3公里，居然都看不到小鎮，我一度以為GPS有問題，直到最後200公尺下坡途中才見到。\n\n晚上住在El palomar 15歐，豬排晚餐10歐，我有四位室友：德國Juliet，韓國Kat 以及兩位俄羅斯來的，都是美女。晚上我們一起圍爐晚餐，大家都遇過那位被偷護照的老先生，我覺得我才是應該被救濟的朝聖者。","reflection":"貝殼路標一次次出現，讓我知道自己還在路上。到了晚上，才發現我也可能是那個需要被救濟的朝聖者。"};
  entries.set(dec30.day,dec30);
  const dec29={"day":"date-12-29","kind":"徒步","title":"Castrojeriz → Frómista","start":"Castrojeriz","end":"Frómista","distance":25,"climb":null,"minutes":null,"summary":"沿著運河走進 Frómista，從孤獨的高原到與 Ed 一家共進晚餐。","story":"昨晚一個人睡有點緊張外加走長路，不過還是睡了 6 小時。因為有供暖，把底褲也洗了，想說扇葉很快可以烘乾，沒想 10 點過後供暖停了就拿到外頭去，一早發現毛巾領巾底褲差點沒變成冰棒，又不好用吹風機怕把一小鎮的人給吵醒了。冬天 8:40 才日出，居民區安靜得連走路都嫌大聲。我又得到下一站去處理。今天恢復性距離，25 km 到 Fromista. 我把行程重新看了下，到 Leon 之前我再走兩次 40+ 應該此後全程都不用再搭車。過了 Sarria，最後 100 km 就全程有補給跟住宿了。早上吃了水煮青菜雞蛋牛奶麵包，帶了兩顆水煮蛋當路餐。\n\n路上只有我一個人，所以我必須學會給自己拍照。昨天我還在抱怨帶錯鏡頭，這時候發現廣角的選擇是正確的。所以有些時候不能過於自信。\n\n今天其實也很忙，處理了一點公事，姐打電話來諮詢如何處理一個雙主修的人際關係問題，順便要了一張明年暑假去荷蘭的機票，妹從馬德里發來她的美麗照片，也給自己賺了 300 歐的伙食費。我這兩女兒很懂得怎麼對付老爸。\n\n晴天的西班牙下午非常熱，我頂著太陽經常無法思考，這時候只能帶起耳機聽音樂低著頭默默前進。非常難得我今天在路上看到有六個人走在我前頭，不知道他們是幹嘛的，但這是我這陣子以來見到最多人的一次。花了一個小時趕上小團隊，原來是家庭郊遊空歡喜一場。\n\n到了私營 albergue 才發現那一家六口今晚也住這，晚餐就給餐廳包了 16 歐套餐，蠻貴的，猶豫了一下還是訂了，明天要走 42 公里。再次準備享用伊比利豬排。明早 6:30 對面 cafe 說就開門了，明天的路餐明天再準備。剛到 Fromista 之前要走一條很長的運河，風景非常漂亮，拍了很多照片。晚餐跟巴塞來的 Ed 一家人愉快晚餐聊到快 9 點，Ed 在 Fujifilm 工作 32 年，比我大一歲。加了 WhatsApp 約好亞洲見！明天我將繼續前進 Ledigos，今晚份量很大吃太飽不知道能否入睡，除了主食還有甜點紅酒當地某水果佳釀，老闆明早 7:00 要出門，所以我們得去對面 cafe 吃早餐。跟 Ed 全家人握手晚安明早 Cafe 集合。","reflection":""};entries.set(dec29.day,dec29);
  const dec28={"day":"date-12-28","kind":"徒步","title":"Burgos → Castrojeriz","start":"Burgos","end":"Castrojeriz","distance":42,"climb":null,"minutes":null,"summary":"雨中走出 Burgos，穿过高原，在 Hontanas 之后把唯一的巧克力送给陌生人。","story":"一早跟美國來的騎單車美女聊攝影，她倒是挺專業的，她車胎磨平了要送修，在 Burgos 準備多混一天。還有只有一個禮拜的西班牙紳士 Brave，昨晚單車美女跟朋友在寢室聊天很吵，我下來餐廳吃夜宵，看到 Brave 也下來，一個人靜靜看手機，沒有抱怨。他說因為工作，他只能每次一週分段走，人很文雅，給人感覺很舒服。\n\n簡單吃個早餐就出發了。時間 7:15 外面下著雨，今天要走 42 公里，連趕兩個 20 公里。Burgos 城市大岔路多，烏漆麻黑一早都在找 Camino 的指標，一不留意就會錯過路口。\n\n原本擔心今天 40 公里都在荒郊野外，有些路段高速公路就在我旁邊，走起來心安不少。走了兩小時已經離開城市範圍，享受一個人的徒步。每天背著 12 公斤的行李，避免受傷的方法就是不要同一時間做兩件事。11 點過後就進入高原區，再也見不到人類。\n\n過了 Hontanas 之後在路上遇到一個背大紅背包的老先生，他問離 Hontanas 還多遠？差不多一小時。他說錢包護照在超市被偷了。我說請他住庇護所，我出錢。他說要住帳篷。我只好把唯一的巧克力給了他。\n\n5:30 到達庇護所，今天完成得不錯。打算後天再來一次 40。今晚整棟別墅只有我一個人，無法形容的爽。去超市採購花了 11 歐，今晚方便麵有肉，青菜跟蛋，會不會太豐盛了點。回程剛好遇到夕陽，非常的純淨絢麗，可惜只帶了手機。","reflection":""};entries.set(dec28.day,dec28);


  let zoom=1, center=[410,115], drag=null, mapHeight=230;
  function applyView(){
    const svg=visual.querySelector('svg');if(!svg||$('map-zoom').hidden)return;
    visual.classList.toggle('map-pannable',zoom>1);
    const w=820/zoom,h=mapHeight/zoom;
    center[0]=Math.max(w/2,Math.min(820-w/2,center[0]));
    center[1]=Math.max(h/2,Math.min(mapHeight-h/2,center[1]));
    svg.setAttribute('viewBox',[center[0]-w/2,center[1]-h/2,w,h].join(' '));
    atlasOverlay();
  }
  document.querySelectorAll('[data-zoom]').forEach(b=>b.addEventListener('click',()=>{
    if(b.dataset.zoom==='reset'){zoom=1;center=[410,mapHeight/2];}
    else zoom=Math.max(1,Math.min(8,zoom*(b.dataset.zoom==='in'?1.5:1/1.5)));
    applyView();
  }));
  visual.addEventListener('pointerdown',e=>{
    if($('map-zoom').hidden||zoom===1)return;
    drag={x:e.clientX,y:e.clientY,center:[...center]};visual.setPointerCapture(e.pointerId);
  });
  visual.addEventListener('pointermove',e=>{
    if(!drag)return;
    const rect=visual.getBoundingClientRect(),scale=Math.max(820/rect.width,mapHeight/rect.height)/zoom;
    center=[drag.center[0]-(e.clientX-drag.x)*scale,drag.center[1]-(e.clientY-drag.y)*scale];applyView();
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>visual.addEventListener(type,()=>{drag=null;}));
  const schematic = {
    all:['Saint-Jean-Pied-de-Port','庇里牛斯山','Burguete','Pamplona','Puente la Reina','Estella','Santiago · 计划终点'],
    'day-1':['Saint-Jean-Pied-de-Port','庇里牛斯山','Roncesvalles','Burguete','Pamplona · 搭车'],
    'day-2':['Pamplona','Alto del Perdón','Puente la Reina'],
    'day-3':['Puente la Reina','Lorca','Estella']
  };
  entries.set(dec28.day,dec28);entries.set(dec29.day,dec29);
  const routeImages = {
    'day-1':{src:'assets/route_day1.jpeg',title:'Day 1 · 12/21 路線圖',note:'Saint-Jean-Pied-de-Port → Burguete 徒步，隨後搭車至 Pamplona。'},
    'day-2':{src:'assets/route_day2.jpeg',title:'Day 2 · 12/22 路線圖',note:'Pamplona → Alto del Perdón → Puente la Reina。'},
    'day-3':{src:'assets/route_day3.jpg',title:'Day 3 · 12/23 路線圖',note:'Puente la Reina → Lorca → Estella。'},
    'date-12-28':{src:'assets/route_day8.jpeg',title:'Day 8 · 12/28 路線圖',note:"Burgos → Castrojeriz 徒步。"},
    'date-12-28':{src:'assets/route_day8.jpeg',title:'Day 8 路線圖',note:"Burgos → Castrojeriz"},
    'date-1-1':{src:'assets/route_day12.jpeg',title:'Day 12 路線圖',note:'El Burgo Ranero → Mansilla de las Mulas → León'},
    'date-12-31':{src:'assets/route_day11.jpeg',title:'Day 11 路線圖',note:'Ledigos → Sahagún → El Burgo Ranero'},
    'date-12-30':{src:'assets/route_day10.jpeg',title:'Day 10 路線圖',note:'Frómista → Carrión de los Condes → Ledigos'},
    'date-12-29':{src:'assets/route_day9.jpeg',title:'Day 9 · 12/29 路線圖',note:"Castrojeriz → Frómista 徒步。"},
    'date-12-29':{src:'assets/route_day9.jpeg',title:'Day 9 路線圖',note:"Castrojeriz → Frómista"},
    'date-12-27':{src:'assets/route_day7.jpeg',title:'Day 7 · 12/27 路線圖',note:'Grañón → Villafranca 徒步，搭車至 Burgos。'},
    'date-12-25':{src:'assets/route_day5.jpeg',title:'Day 5 · 12/25 路線圖',note:'Logroño → Nájera 徒步。'},
    'date-12-26':{src:'assets/route_day6.jpeg',title:'Day 6 · 12/26 路線圖',note:'Nájera → Santa Domingo de la Calzada → Grañón 徒步。'},
    'date-12-24':{src:'assets/route_day4.jpeg',title:'Day 4 · 12/24 路線圖',note:'Estella → Los Arcos 徒步，隨後搭巴士至 Logroño。'}
  };
  let routeMode='terrain';
  function drawIllustratedRoute(key) {
    const image=routeImages[key];
    visual.innerHTML='<button type="button" class="day-route-image" data-route-image="'+key+'" aria-label="放大 '+image.title+'">'+
      '<img src="'+image.src+'" alt="'+image.title+'" loading="lazy" decoding="async"></button>';
    note.textContent=image.note+' 路線插畫僅作示意，非 GPS 軌跡。';
    atlasSupplementUpdate('',false);
  }
  const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const atlasPoints = {"sjp":[737.38,82.62],"pyrenees":[726.29,118.59],"ronces":[720.11,133.15],"burguete":[720.96,135.77],"pamplona":[650.89,184.91],"perdon":[634.7,208.41],"puente":[614.25,225.51],"lorca":[582.31,231.01],"estella":[568.25,225.8],"losarcos":[534.38,256.48],"logrono":[480.29,285.09],"najera":[418.73,298.94],"santodomingo":[371.88,293.17],"granon":[353.77,291.44],"villafranca":[287.32,311.63],"burgos":[212.14,320.42],"castrojeriz":[119.27,336.12],"fromista":[62.83,342.45]};
  const atlasPlaces = {
    sjp:{name:'Saint-Jean-Pied-de-Port',landmark:'尼夫河石桥与山城',day:'day-1'},
    pyrenees:{name:'庇里牛斯山',landmark:'雪山山脊',day:'day-1'},
    ronces:{name:'Roncesvalles',landmark:'皇家参事会教堂',day:'day-1'},
    burguete:{name:'Burguete',landmark:'庇里牛斯山村民居',day:'day-1'},
    pamplona:{name:'Pamplona',landmark:'双塔主教座堂',day:'day-2'},
    perdon:{name:'Alto del Perdón',landmark:'朝圣者剪影纪念碑',day:'day-2'},
    puente:{name:'Puente la Reina',landmark:'罗曼式石桥',day:'day-3'},
    lorca:{name:'Lorca',landmark:'San Salvador 教堂',day:'day-3'},
    estella:{name:'Estella',landmark:'San Pedro de la Rúa 教堂',day:'day-3'},
    losarcos:{name:'Los Arcos',landmark:'Santa María 教堂',day:'date-12-24'},
    logrono:{name:'Logroño',landmark:'埃布罗河石桥',day:'date-12-24'},
    najera:{name:'Nájera',landmark:'红岩与 Santa María 修道院',day:'date-12-26'},
    santodomingo:{name:'Santo Domingo',landmark:'主教座堂',day:'date-12-26'},
    granon:{name:'Grañón',landmark:'教堂旁的朝圣庇护所',day:'date-12-26'},
    villafranca:{name:'Villafranca Montes de Oca',landmark:'山间朝圣村镇',day:'date-12-27'},
    burgos:{name:'Burgos',landmark:'哥特式主教座堂',day:'date-12-27'},
    castrojeriz:{name:'Castrojeriz',landmark:'山城与古堡',day:'date-12-28'},
    fromista:{name:'Frómista',landmark:'聖馬丁教堂與運河',day:'date-12-29'},
    santiago:{name:'Santiago de Compostela',landmark:'主教座堂 · 计划终点'}
  };
  const atlasDays = {
    all:['sjp','pyrenees','ronces','burguete','pamplona','perdon','puente','lorca','estella','losarcos','logrono','najera','santodomingo','granon','villafranca','burgos','castrojeriz','fromista'],
    'day-1':['sjp','pyrenees','ronces','burguete','pamplona'],
    'day-2':['pamplona','perdon','puente'],
    'day-3':['puente','lorca','estella'],
    'date-12-24':['estella','losarcos','logrono'],
    'date-12-25':['logrono','najera'],
    'date-12-26':['najera','santodomingo','granon'],
    'date-12-27':['granon','villafranca','burgos'],
    'date-12-28':['burgos','castrojeriz'],
    'date-1-1':['burgo','mansilla','leon'],
    'date-12-31':['ledigos','sahagun','burgo'],
    'date-12-30':['fromista','carrion','ledigos'],
    'date-12-29':['castrojeriz','fromista']
  };

  const atlasSupplement=document.createElement('div');
  atlasSupplement.className='atlas-supplement';
  atlasSupplement.hidden=true;
  $('map-zoom').after(atlasSupplement);
  let atlasLabels=[];
  function atlasOverlay() {
    const svg=visual.querySelector('.atlas-map'), layer=svg?.querySelector('.atlas-labels');
    if(!layer)return;
    const [x0,y0,w]=svg.getAttribute('viewBox').split(' ').map(Number);
    const z=820/w, mobile=matchMedia('(max-width:600px)').matches;
    const font=mobile?23:13, pad=mobile?7:6, iw=mobile?50:44, ih=iw*.75, height=ih+pad*2;
    const priority=['fromista','castrojeriz','burgos','villafranca','granon','santodomingo','najera','logrono','losarcos'];
    const rank=id=>priority.includes(id)?priority.indexOf(id):priority.length;
    const spots=atlasLabels.map(p=>({...p,x:(p.x-x0)*z,y:(p.y-y0)*z}))
      .filter(p=>p.x>=0&&p.x<=820&&p.y>=0&&p.y<=400)
      .sort((a,b)=>rank(a.id)-rank(b.id));
    const occupied=[{x:8,y:8,w:48,h:65},{x:660,y:365,w:155,h:30}];
    const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
    spots.forEach(p=>occupied.push({x:p.x-7,y:p.y-7,w:14,h:14}));
    let labels='', leaders='';
    for(const p of spots) {
      const textWidth=[...p.name].reduce((n,c)=>n+(c.charCodeAt(0)>255?font:font*.57),0);
      const width=Math.min(390,textWidth+iw+pad*3);
      const choices=[];
      const nearY=Math.max(4,Math.min(396-height,p.y-height/2));
      choices.push({x:p.x+12,y:nearY},{x:p.x-width-12,y:nearY},
        {x:Math.max(4,Math.min(816-width,p.x-width/2)),y:p.y-height-12});
      for(const gap of [12,32,60,95]) {
        choices.push({x:p.x+gap,y:p.y-height-gap/2},{x:p.x-width-gap,y:p.y-height-gap/2},
          {x:p.x+gap,y:p.y+gap/2},{x:p.x-width-gap,y:p.y+gap/2},
          {x:p.x-width/2,y:p.y-height-gap},{x:p.x-width/2,y:p.y+gap});
      }
      const box=choices.find(b=>b.x>=4&&b.y>=4&&b.x+width<=816&&b.y+height<=396&&
        !occupied.some(o=>overlap({...b,w:width,h:height},o)));
      if(!box)continue;
      occupied.push({...box,w:width,h:height});
      leaders+='<path d="M'+p.x+' '+p.y+' L'+(box.x+width/2)+' '+(box.y+height/2)+'"/>';
      labels+='<g class="atlas-label atlas-picture-label" data-open-route="'+p.day+'" role="button" tabindex="0" aria-label="阅读 '+esc(p.name)+' 当日旅记">'+
        '<rect x="'+box.x+'" y="'+box.y+'" width="'+width+'" height="'+height+'" rx="5"/>'+
        '<image href="assets/landmark-'+p.id+'.svg" x="'+(box.x+pad/2)+'" y="'+(box.y+pad)+'" width="'+iw+'" height="'+ih+'"/>'+
        '<text x="'+(box.x+iw+pad*1.5)+'" y="'+(box.y+height/2+font*.34)+'" font-size="'+font+'">'+esc(p.name)+'</text></g>';
    }
    const km=z>=4?5:z>=2?10:20, length=km/394*820*z;
    layer.setAttribute('transform','translate('+x0+' '+y0+') scale('+(1/z)+')');
    layer.innerHTML='<g class="atlas-leaders" aria-hidden="true">'+leaders+'</g>'+labels+
      '<g class="atlas-compass" aria-hidden="true"><text x="31" y="20" text-anchor="middle" font-size="13">N</text><path d="M31 25 L23 51 L31 46 L39 51 Z"/></g>'+
      '<g class="atlas-scale" aria-hidden="true"><path d="M'+(802-length)+' 376 v6 h'+length+' v-6"/><text x="'+(802-length/2)+'" y="372" text-anchor="middle" font-size="11">约 '+km+' km</text></g>';
    svg.querySelectorAll('.atlas-marker').forEach(el=>{
      el.setAttribute('transform','translate('+el.dataset.x+' '+el.dataset.y+') scale('+(1/z)+')');
    });
  }
  function atlasBase() {
    return '<svg class="atlas-map" viewBox="0 0 820 400" role="group" aria-label="庇里牛斯山、纳瓦拉与里奥哈地形地图">'+
      '<image href="assets/camino-atlas-day9.svg" width="820" height="400"/>';
  }
  function atlasSupplementUpdate(key,visible) {
    atlasSupplement.hidden=!visible;
    if(!visible)return;
    const ids=[...(atlasDays[key]||[]),...(key==='all'?['santiago']:[])];
    const cards=ids.map(id=>{
      const p=atlasPlaces[id];
      const content='<img src="assets/landmark-'+id+'.svg" alt="" loading="lazy" decoding="async"/>'+
        '<span><strong>'+esc(p.name)+'</strong><small>'+esc(p.landmark)+'</small></span>';
      return id==='santiago'?'<div class="atlas-place-card planned">'+content+'</div>':
        '<button type="button" class="atlas-place-card" data-atlas-focus="'+id+'" aria-label="在地图定位 '+esc(p.name)+'">'+content+'</button>';
    }).join('');
    atlasSupplement.innerHTML='<div class="atlas-legend"><span><i class="atlas-key walk"></i>地点连线示意</span>'+
      '<span><i class="atlas-key ride"></i>搭车路段</span><span><i class="atlas-key pending"></i>旅记待补</span><span><i class="atlas-key dot"></i>旅程站点</span></div>'+
      '<div class="atlas-places"><div class="atlas-places-heading"><small>LANDMARKS</small><strong>沿途地标</strong></div>'+
      '<div class="atlas-place-grid">'+cards+'</div></div>'+
      (key==='all'?'<div class="atlas-locator"><img src="assets/camino-locator-day9.svg" alt="伊比利亚半岛位置图，标出记录区域与圣地亚哥"/>'+
        '<div><small>CAMINO FRANCÉS · 全程定位</small><strong>计划终点 · Santiago de Compostela</strong>'+
        '<p>绿色框为已记录及待补路段所在区域，赭色点为计划终点。其余路段待记录。</p></div></div>':'')+
      '<details class="atlas-credits"><summary>地图数据与说明</summary><p>地形阴影由 Mapzen Terrain Tiles 高程数据生成。欧洲地形使用欧盟资助的 Copernicus 数据及信息（EU-DEM）。边界与河流来自 Natural Earth。地标为原创示意插画。'+
      ' <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">地形数据</a> · '+
      '<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener">数据署名</a> · '+
      '<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a></p></details>';
  }
  atlasSupplement.addEventListener('click',e=>{
    const button=e.target.closest('[data-atlas-focus]');
    if(!button)return;
    const id=button.dataset.atlasFocus, p=atlasPlaces[id], xy=atlasPoints[id];
    if(!p?.day||!xy)return;
    select.value=p.day;routeMode='terrain';
    renderRoute();
    zoom=3;center=[...xy];applyView();
    visual.setAttribute('tabindex','-1');
    visual.focus({preventScroll:true});
    visual.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  });

  function drawScheme(key) {
    const ids=atlasDays[key]||[];
    if(!ids.length){visual.innerHTML='';atlasSupplementUpdate(key,false);note.textContent='此日期尚无路线记录。';return;}
    mapHeight=400;
    atlasLabels=[];
    let svg=atlasBase();
    const line=(keys,cls)=>'<polyline class="'+cls+'" points="'+keys.map(k=>atlasPoints[k].join(',')).join(' ')+'"/>';
    const walk1=['sjp','pyrenees','ronces'], walk2=['pamplona','perdon','puente'], walk3=['puente','lorca','estella'];
    walk1.push('burguete');
    const walk4=['estella','losarcos'], walk6=['najera','santodomingo','granon'], walk7=['granon','villafranca'], walk8=['burgos','castrojeriz'], walk9=['castrojeriz','fromista'];
    const paths=key==='date-12-25'?[['logrono','najera']]:key==='all'?[walk1,walk2,walk3,walk4,walk6,walk7,walk8,walk9]:key==='day-1'?[walk1]:key==='day-2'?[walk2]:key==='day-3'?[walk3]:key==='date-12-24'?[walk4]:key==='date-12-27'?[walk7]:key==='date-12-28'?[walk8]:key==='date-12-29'?[walk9]:[walk6];
    paths.forEach(p=>{svg+=line(p,'atlas-route-halo')+line(p,'atlas-route');});
    if(key==='all'||key==='day-1')svg+=line(['burguete','pamplona'],'atlas-ride');
    if(key==='all'||key==='date-12-24')svg+=line(['losarcos','logrono'],'atlas-ride');
    if(key==='all')svg+=line(['logrono','najera'],'atlas-route');
    if(key==='all'||key==='date-12-27')svg+=line(['villafranca','burgos'],'atlas-ride');
    for(const id of ids) {
      const p=atlasPlaces[id], [x,y]=atlasPoints[id];
      const day=key==='all'?p.day:key;
      atlasLabels.push({x,y,id,name:p.name,day});
      svg+='<g class="atlas-marker" data-x="'+x+'" data-y="'+y+'" data-open-route="'+day+'" role="button" tabindex="0" aria-label="阅读 '+esc(p.name)+' 当日旅记">'+
        '<circle r="10" class="atlas-hit"/><circle r="5" class="atlas-dot"/></g>';
    }
    svg+='<g class="atlas-labels"></g></svg>';
    visual.innerHTML=svg;
    atlasSupplementUpdate(key,true);
    note.textContent='地形图覆盖至 Frómista。地点连线仅作顺序示意，非实测 GPS 轨迹。Day 1、Day 4、Day 7 的交通用赭色虚线，Day 5 的 Logroño → Nájera 已记录。';
    atlasOverlay();
  }
  function drawAtlasGeo(geo) {
    const lines=linesOf(geo);
    const my=lat=>(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2;
    const top=my(42.76)-(3.85/360)*400/820/2, span=(3.85/360)*400/820;
    const project=([lon,lat])=>[(lon+4.7)/3.85*820,(my(lat)-top)/span*400];
    if(lines.flat().some(([lon,lat])=>lon< -4.7||lon>-.85||lat<42||lat>44))return false;
    const projected=lines.map(l=>l.map(project));
    if(projected.flat().some(([x,y])=>x<0||x>820||y<0||y>400))return false;
    mapHeight=400;atlasLabels=[];
    let svg=atlasBase();
    projected.forEach(p=>{
      svg+=p.length===1?'<circle class="atlas-dot" cx="'+p[0][0]+'" cy="'+p[0][1]+'" r="5"/>':
        '<polyline class="atlas-gps" points="'+p.map(v=>v.join(',')).join(' ')+'"/>';
    });
    visual.innerHTML=svg+'<g class="atlas-labels"></g></svg>';
    atlasSupplementUpdate('',false);
    note.textContent='已导入的 GPS 轨迹，叠加于地形底图。';
    atlasOverlay();
    return true;
  }

  function linesOf(geo) {
    if (!geo || geo.type !== 'FeatureCollection' || !Array.isArray(geo.features)) throw Error('需要 GeoJSON FeatureCollection');
    let count=0;
    const point=p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90&&++count<=50000;
    const lines=[];
    geo.features.forEach(f => {
      const g=f.geometry;
      if (g?.type==='Point' && point(g.coordinates)) lines.push([g.coordinates]);
      else if (g?.type==='LineString' && Array.isArray(g.coordinates) && g.coordinates.length>=2 && g.coordinates.every(point)) lines.push(g.coordinates);
      else if (g?.type==='MultiLineString' && Array.isArray(g.coordinates) && g.coordinates.every(l=>Array.isArray(l)&&l.length>=2&&l.every(point))) lines.push(...g.coordinates);
      else throw Error('仅支持有效的点和线轨迹');
    });
    if (!lines.length || geo.features.length>1000) throw Error('轨迹为空或数据过大');
    return lines;
  }
  function drawGeo(geo) {
    const lines=linesOf(geo), points=lines.flat();
    let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    points.forEach(([x,y])=>{minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);});
    const cos=Math.max(.1,Math.cos((minY+maxY)/2*Math.PI/180));
    const sx=(maxX-minX)*cos, sy=maxY-minY, scale=Math.min(740/(sx||.00001),190/(sy||.00001));
    const project=([x,y])=>[410+((x-(minX+maxX)/2)*cos)*scale,115-(y-(minY+maxY)/2)*scale];
    let svg='<svg viewBox="0 0 820 230" role="img" aria-label="导入的地理轨迹">';
    for(let x=30;x<820;x+=40) svg+='<path class="map-grid" d="M'+x+' 0 V230"/>';
    for(let y=20;y<230;y+=35) svg+='<path class="map-grid" d="M0 '+y+' H820"/>';
    lines.forEach(l=>{const p=l.map(project); svg+=p.length===1?'<circle class="route-dot" cx="'+p[0][0]+'" cy="'+p[0][1]+'" r="5"/>':'<polyline class="route-line" points="'+p.map(v=>v.join(',')).join(' ')+'"/>';});
    visual.innerHTML=svg+'</svg>';
    note.textContent='导入的地理坐标轨迹 · 经纬度投影示意，无底图。请核对轨迹来源与日期。';
  }
  function renderRoute() {
    window.disposeCaminoDayViewer?.();
    if(select.value!=='all' || preview.has('all') || shared.has('all')) window.disposeCaminoOverview?.();
    const key=select.value, geo=preview.get(key)||shared.get(key);
    const canExplore=!!geo||!!atlasDays[key];
    const canSwitch=!!routeImages[key]&&canExplore;
    if(!canSwitch)routeMode='terrain';
    const illustrated=!!routeImages[key]&&routeMode==='illustration';
    $('route-view-switch').hidden=!canSwitch;
    document.querySelectorAll('[data-route-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.routeView===routeMode)));
    zoom=1;mapHeight=230;center=[410,115];visual.classList.remove('map-pannable');
    document.querySelectorAll('[data-route-day]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.routeDay===key)));
    atlasSupplementUpdate('',false);
    if(key==='all' && !geo && window.renderCaminoOverview){
      $('map-zoom').hidden=true;
      $('route-open').hidden=true;
      atlasSupplementUpdate('',false);
      window.renderCaminoOverview(visual,note,atlasPlaces);
      return;
    }
    if(!illustrated && key!=='all' && atlasDays[key] && window.renderCaminoDayViewer){
      visual.replaceChildren();
      window.renderCaminoDayViewer(visual,key,geo?linesOf(geo):null);
      $('map-zoom').hidden=true;
      $('route-open').hidden=!/^day-[123]$/.test(key) && !entries.has(key);
      $('route-export').disabled=!preview.size && !shared.size;
      note.textContent='';
      return;
    }
    if (illustrated) drawIllustratedRoute(key);
    else if (geo) {
      if(!drawAtlasGeo(geo))drawGeo(geo);
    } else drawScheme(key);
    $('map-zoom').hidden=illustrated||!canExplore;
    if(mapHeight===400) {
      center=[410,200];
      if(!geo && key!=='all' && atlasLabels.length) {
        const xs=atlasLabels.map(p=>p.x),ys=atlasLabels.map(p=>p.y);
        const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
        zoom=Math.min(3.2,820/(maxX-minX+180),400/(maxY-minY+130));
        zoom=Math.max(1,zoom);center=[(minX+maxX)/2,(minY+maxY)/2];
      }
      applyView();
    }
    $('route-open').hidden = !/^day-[123]$/.test(key) && !entries.has(key);
    $('route-export').disabled = !preview.size && !shared.size;
  }
  const routeOrder=new Map(['all','day-1','day-2','day-3',...dates.slice(3).map(dateKey)].map((key,i)=>[key,i]));
  const routeNames={
    'day-1':'Saint-Jean-Pied-de-Port → Burguete / Pamplona',
    'day-2':'Pamplona → Puente la Reina',
    'day-3':'Puente la Reina → Estella',
    'date-12-24':'Estella → Los Arcos / Logroño',
    'date-12-25':'Logroño → Nájera',
    'date-12-26':'Nájera → Grañón',
    'date-12-27':'Grañón → Villafranca / Burgos',
    'date-12-28':'Burgos → Castrojeriz',
    'date-1-1':'El Burgo Ranero → León',
    'date-12-31':'Ledigos → El Burgo Ranero',
    'date-12-30':'Frómista → Carrión → Ledigos',
    'date-12-29':'Castrojeriz → Frómista'
  };
  function routeOptionLabel(key) {
    const day=routeOrder.get(key);
    return routeNames[key] && day ? dates[day-1]+' · Day '+day+' · '+routeNames[key] : dayLabels[key]||key;
  }
  [...select.options].forEach(o=>{if(routeNames[o.value])o.textContent=routeOptionLabel(o.value);});
  function ensureOption(key) {
    if (![...select.options].some(o=>o.value===key)) {
      const o=make('option',routeOptionLabel(key));o.value=key;select.append(o);
    }
    const selected=select.value;
    const option=[...select.options].find(o=>o.value===key);if(option && routeNames[key])option.textContent=routeOptionLabel(key);
    [...select.options].sort((a,b)=>(routeOrder.get(a.value)??Infinity)-(routeOrder.get(b.value)??Infinity))
      .forEach(o=>select.append(o));
    select.value=selected;
  }
  async function loadRoutes() {
    try {
      const r=await fetch(api+'routes'); if(!r.ok) throw Error();
      (await r.json()).forEach(row=>{ try {linesOf(row.geojson);shared.set(row.day,row.geojson);ensureOption(row.day);} catch {} });
      renderRoute();
    } catch { renderRoute(); }
  }
  select.addEventListener('change',()=>{routeMode='terrain';renderRoute();});
  document.querySelectorAll('[data-route-view]').forEach(b=>b.addEventListener('click',()=>{routeMode=b.dataset.routeView;renderRoute();}));
  visual.addEventListener('click',e=>{
    const imageButton=e.target.closest('[data-route-image]');
    if(imageButton){const image=routeImages[imageButton.dataset.routeImage];if(image)window.openLightbox(image.src,image.title,image.note);return;}
    const el=e.target.closest('[data-open-route]');if(el){const key=el.dataset.openRoute;entries.has(key)?showEntry(key):openDay(key);}
  });
  visual.addEventListener('keydown',e=>{const el=e.target.closest('[data-open-route]');if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const key=el.dataset.openRoute;entries.has(key)?showEntry(key):openDay(key);}});
  document.querySelectorAll('[data-route-day]').forEach(b=>b.addEventListener('click',()=>{select.value=b.dataset.routeDay;routeMode='terrain';renderRoute();}));
  $('route-open').addEventListener('click',()=>entries.has(select.value)?showEntry(select.value):openDay(select.value));
  function gpxToGeo(text) {
    const doc=new DOMParser().parseFromString(text,'application/xml');
    if(doc.querySelector('parsererror')||doc.documentElement.localName!=='gpx') throw Error('GPX 格式错误');
    const tags=(el,t)=>[...el.getElementsByTagNameNS('*',t)];
    const features=[];
    const coords=els=>els.map(e=>[Number(e.getAttribute('lon')),Number(e.getAttribute('lat'))]);
    [...tags(doc,'trkseg'),...tags(doc,'rte')].forEach(seg=>{
      const pts=coords(tags(seg,seg.localName==='trkseg'?'trkpt':'rtept'));
      if(pts.length>=2) features.push({type:'Feature',properties:{},geometry:{type:'LineString',coordinates:pts}});
    });
    tags(doc,'wpt').forEach(w=>features.push({type:'Feature',properties:{},geometry:{type:'Point',coordinates:coords([w])[0]}}));
    return {type:'FeatureCollection',features};
  }
  $('route-file').addEventListener('change',async e=>{
    const file=e.target.files[0]; if(!file)return;
    try {
      if(file.size>2*1024*1024)throw Error('轨迹文件须小于 2MB');
      const text=await file.text(); let geo=/\.gpx$/i.test(file.name)?gpxToGeo(text):JSON.parse(text);
      if(geo.type==='Feature')geo={type:'FeatureCollection',features:[geo]};
      linesOf(geo);
      const key=$('import-day').value; preview.set(key,geo);ensureOption(key);select.value=key;routeMode='terrain';
      $('route-save').disabled=false; $('route-status').textContent='轨迹已在本页预览。输入管理员令牌后可共享保存。';renderRoute();
    }catch(error){$('route-status').textContent=error.message||'导入失败';}
  });
  async function request(path,method='GET',body,token) {
    if (location.protocol === 'file:') throw Error('请通过本地服务地址打开网站，或双击启动网站.cmd。');

    const headers={}; if(body!==undefined)headers['Content-Type']='application/json';
    if(token)headers.Authorization='Bearer '+token;
    let response;
    try { response=await fetch(api+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)}); }
    catch { throw Error('无法连接网站服务。请双击启动网站.cmd 后重试，已填写的内容会保留。'); }
    const raw=await response.text();
    let data;
    try { data=raw ? JSON.parse(raw) : null; } catch {}
    if (!data || typeof data !== 'object') {
      throw Error('网站留言接口暂时不可用，请稍后重试。已填写的内容会保留。');
    }
    if(!response.ok)throw Error(data.error||'请求失败，请稍后重试');
    return data;
  }
  $('route-save').addEventListener('click',async()=>{
    const key=select.value, geo=preview.get(key);
    if(!geo)return $('route-status').textContent='请先导入并选择要保存的轨迹。';
    try {await request('routes','POST',{day:key,geojson:geo},$('route-token').value);shared.set(key,geo);preview.delete(key);$('route-status').textContent='已保存至共享服务。';$('route-token').value='';$('route-save').disabled=!preview.size;}
    catch(error){$('route-status').textContent=error.message;}
  });
  function download(name,value) {
    const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));
    const a=make('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  $('route-export').addEventListener('click',()=>{
    const geo=preview.get(select.value)||shared.get(select.value);
    if(geo)download(select.value+'.geojson',geo);else $('route-status').textContent='当前选择的是示意路线，没有可导出的 GPS 数据。';
  });
  loadRoutes();
  matchMedia('(max-width:600px)').addEventListener('change',renderRoute);
  async function renderWishes() {
    const list=$('wish-list');
    try {
      const rows=await request('messages'); list.replaceChildren();
      if(!rows.length){list.append(make('p','来信还在路上。写下第一张明信片，陪他走一段。'));return;}
      rows.forEach(row=>{
        const card=make('article',undefined,'wish-card'), head=make('header');
        head.append(make('strong',row.name+(row.featured?' · 精选':'')));
        const time=make('time',new Date(row.created).toLocaleString('zh-CN'));time.dateTime=row.created;head.append(time);
        card.append(head,make('small',row.topic),make('p',row.text));
        if(row.media_type){const img=make('img');img.src=api+'media/'+encodeURIComponent(row.id);img.alt='朋友附上的祝福图片';img.loading='lazy';card.append(img);}
        const like=make('button',(row.liked?'已点赞':'点赞')+' · '+row.likes);like.type='button';like.setAttribute('aria-pressed',String(!!row.liked));
        like.addEventListener('click',async()=>{like.disabled=true;try{const result=await request('like/'+row.id,'POST',{});like.textContent=(result.liked?'已点赞':'点赞')+' · '+result.likes;like.setAttribute('aria-pressed',String(result.liked));}catch(error){$('wish-status').textContent=error.message;}finally{like.disabled=false;}});
        card.append(like);
        if($('admin-token').value){
          const feature=make('button',row.featured?'取消精选':'设为精选');feature.type='button';
          feature.addEventListener('click',async()=>{try{await request('admin/message','POST',{id:row.id,action:'feature',featured:!row.featured},$('admin-token').value);await renderWishes();}catch(error){$('admin-status').textContent=error.message;}});
          card.append(feature);
        }
        list.append(card);
      });
    }catch{list.replaceChildren(make('p','共享服务暂时不可用，请通过本地 Node 服务访问或稍后重试。'));}
  }
  function imagePayload(file) {
    return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve({type:file.type,base64:String(reader.result).split(',')[1]});reader.onerror=reject;reader.readAsDataURL(file);});
  }
  $('wish-form').addEventListener('submit',async e=>{
    e.preventDefault();const form=e.currentTarget, fields=new FormData(form), button=form.querySelector('button[type=submit]'), file=fields.get('image');
    button.disabled=true;$('wish-status').textContent='正在寄出…';
    try{
      if(file?.size>2*1024*1024)throw Error('图片须小于 2MB');
      const body={name:fields.get('name'),text:fields.get('text'),topic:fields.get('topic'),website:fields.get('website')};
      if(file?.size)body.image=await imagePayload(file);
      await request('messages','POST',body);form.reset();$('wish-status').textContent='祝福已保存到共享服务。';await renderWishes();
    }catch(error){$('wish-status').textContent=error.message||'寄出失败';}finally{button.disabled=false;}
  });
  $('admin-token').addEventListener('change',renderWishes);
  $('admin-export').addEventListener('click',async()=>{try{const data=await request('admin/export','GET',undefined,$('admin-token').value);download('winter-camino-backup.json',data);$('admin-status').textContent='备份已导出，请妥善保管其中的留言与图片。';}catch(error){$('admin-status').textContent=error.message;}});
  $('admin-backup').addEventListener('click',async()=>{try{const result=await request('admin/backup','POST',{},$('admin-token').value);if(result.version===1)download('winter-camino-backup.json',result);$('admin-status').textContent=result.version===1?'备份已下载。':'服务器备份已创建。';}catch(error){$('admin-status').textContent=error.message;}});
  $('admin-import').addEventListener('click',async()=>{
    try{const file=$('admin-file').files[0];if(!file||file.size>20*1024*1024)throw Error('请选择 20MB 以内的备份 JSON');
      await request('admin/import','POST',JSON.parse(await file.text()),$('admin-token').value);
      $('admin-status').textContent='已合并备份，已有记录保持不变。';await loadRoutes();await renderWishes();await loadPhotos();
    }catch(error){$('admin-status').textContent=error.message;}
  });
  const photoAliases = {"\u5fae\u4fe1\u56fe\u7247_20261224115407_357_90.jpg": "day1-1.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224115407_358_90.jpg": "day1-2.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224115407_359_90.jpg": "day1-3.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224115407_360_90.jpg": "day1-4.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224115407_362_90.jpg": "day1-5.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224115407_363_90.jpg": "day1-6.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224115407_364_90.jpg": "day1-7.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224115407_365_90.jpg": "day1-8.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224115407_366_90.jpg": "day1-9.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224152632_386_90.jpg": "day2-1.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224153216_389_90.jpg": "day2-2.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224213057_399_90.jpg": "day3-1.jpg", "\u5fae\u4fe1\u56fe\u7247_20261224213256_400_90.jpg": "day3-2.jpg", "\u5fae\u4fe1\u56fe\u7247_20261225144113_407_90.jpg": "day3-3.jpg", "\u5fae\u4fe1\u56fe\u7247_20261225144227_408_90.jpg": "day3-4.jpg", "\u5fae\u4fe1\u56fe\u7247_20261225144230_409_90.jpg": "day3-5.jpg", "\u5fae\u4fe1\u56fe\u7247_20261225144232_410_90.jpg": "day3-6.jpg", "\u5fae\u4fe1\u56fe\u7247_20261225145504_414_90.jpg": "day3-7.jpg"};
  const bundledPhotos = ["day1-1.jpg", "day1-2.jpg", "day1-3.jpg", "day1-4.jpg", "day1-5.jpg", "day1-6.jpg", "day1-7.jpg", "day1-8.jpg", "day1-9.jpg", "day2-1.jpg", "day3-1.jpg", "day3-2.jpg", "day3-3.jpg", "day3-4.jpg", "day3-5.jpg", "day3-6.jpg", "day3-7.jpg", "day5-1.jpg", "day6-1.jpg", "day6-2.jpg", "day6-3.jpg", "day6-4.jpg", "day6-5.jpg", "day7-1.jpg", "day7-2.jpg", "day7-3.jpg", "day8-1.jpg", "day8-2.jpg", "day8-3.jpg", "day9-1.jpg", "day9-2.jpg", "day9-3.jpg", "day9-4.jpg","day10-1.jpg","day10-2.jpg","day10-3.jpg","day11-1.jpg","day11-2.jpg","day11-3.jpg","day11-4.jpg","day12-1.jpg","day12-2.jpg","day12-3.jpg","day12-4.jpg","day12-5.jpg"];
  let photoFiles=bundledPhotos, photoLinks=[];
  function resolvePhotoLinks(links,files) {
    const available=new Set(files);
    const resolved=links.map(l=>({day:l.day,file:photoAliases[l.file]||l.file})).filter(l=>available.has(l.file));
    for(const file of files) {
      const match=/^day(12|11|10|[1-9])-\d+\.jpg$/i.exec(file);
      if(!match)continue;
      const n=Number(match[1]);
      const day=n>=12?'date-1-'+(n-11):n>=4?'date-12-'+(20+n):'day-'+n;
      if(!resolved.some(l=>l.day===day) && !links.some(l=>l.day===day)) {
        resolved.push(...files.filter(f=>f.startsWith('day'+match[1]+'-')).map(f=>({day,file:f})));
      }
    }
    return resolved;
  }
  photoLinks=resolvePhotoLinks([],photoFiles);
  const photoSrc = file => 'photo/' + encodeURIComponent(file);
  function renderPhotoChoices() {
    const box=$('photo-choices'), day=$('photo-day').value;
    box.replaceChildren();
    photoFiles.forEach((file,i)=>{
      const label=make('label'), check=make('input');check.type='checkbox';check.value=file;
      check.checked=photoLinks.some(l=>l.day===day&&l.file===file);
      const img=make('img');img.src=photoSrc(file);img.alt='';img.loading='lazy';
      label.append(check,img,make('span','照片 '+String(i+1).padStart(2,'0')));box.append(label);
    });
  }
  function renderDayPhotos() {
    document.querySelectorAll('.day-photo-gallery').forEach(el=>el.remove());
    ['day-1','day-2','day-3'].forEach(day=>{
      const files=photoLinks.filter(l=>l.day===day).map(l=>l.file);
      const section=$(day), figure=section.querySelector('figure');
      const gallery=make('div',undefined,'day-photo-gallery');
      gallery.append(make('h3','当天照片'));
      if(!files.length) gallery.append(make('p','原始照片尚未关联到这一天，可在纪念册管理中核对并添加。'));
      else {
        const items=files.map((file,i)=>({src:photoSrc(file),title:day.replace('-',' ')+' · 照片 '+(i+1),caption:'原始旅途照片'}));
        const grid=make('div',undefined,'photo-grid');
        items.forEach((item,i)=>{
          const b=make('button');b.type='button';const img=make('img');img.src=item.src;img.alt=item.title;img.loading='lazy';b.append(img);
          b.addEventListener('click',()=>window.openPhotoGallery(items,i));grid.append(b);
        });
        gallery.append(grid);
      }
      figure.parentElement.after(gallery);
    });
  }
  async function loadPhotos() {
    try{const data=await request('photo-links');photoFiles=data.files;photoLinks=resolvePhotoLinks(data.links,data.files);renderPhotoChoices();renderDayPhotos();renderEntries();}
    catch{ /* The original illustrations remain available without the service. */ }
  }
  $('photo-day').addEventListener('change',renderPhotoChoices);
  $('photo-save').addEventListener('click',async()=>{
    const files=[...$('photo-choices').querySelectorAll('input:checked')].map(i=>i.value);
    try{await request('photo-links','POST',{day:$('photo-day').value,files},$('admin-token').value);
      $('admin-status').textContent='每日照片关联已保存。';await loadPhotos();}
    catch(error){$('admin-status').textContent=error.message;}
  });
  function buildDay4Layout(section,back,heading,entry,files) {
    section.classList.remove('film-section');section.classList.add('day4-layout','mb-20','scroll-mt-24');
    section.innerHTML=`
      <div class="journal-card rounded-3xl p-5 sm:p-6 mb-6 border-l-8 border-l-sage reveal day4-heading">
        <span class="inline-block px-3 py-1 rounded-full bg-sageLight text-sage text-xs font-bold tracking-wider mb-1.5">DAY 4 · 12/24</span>
        <div class="day4-title"></div>
        <div class="flex flex-wrap gap-2 text-xs font-medium mt-3"><span class="px-3 py-1 rounded-full bg-sageLight text-sage">徒步 · 巴士</span></div>
      </div>
      <div class="mb-6 reveal">
        <figure class="watercolor-frame rounded-3xl p-3 sm:p-4">
          <div class="flex items-center justify-between px-1 mb-2.5"><span class="text-xs font-bold tracking-wider text-sage uppercase">🎨 每日插畫 · Day 4</span><span class="text-xs text-inkLight">點擊放大檢視</span></div>
          <button type="button" class="day4-art" aria-label="放大 Day 4 每日插畫"><img src="assets/day4.jpeg" alt="Day 4 冬日丘陵與平安夜旅記插畫" loading="lazy" decoding="async"></button>
        </figure>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-12 gap-5 mb-8 reveal day4-weather-route">
        <div class="md:col-span-5 journal-card rounded-2xl p-5 bg-sageLight/55 border-sage/30 flex flex-col justify-between">
          <div><div class="flex items-center justify-between mb-3"><span class="inline-block px-2.5 py-1 rounded-full bg-sage/15 text-sage text-xs font-bold">🌤️ 當日天氣</span><span class="text-3xl">☀️</span></div>
          <div class="font-serif text-xl sm:text-2xl font-bold text-ink mb-2">晴朗 · 日照強</div>
          <p class="text-xs sm:text-sm text-inkLight leading-relaxed">清晨日出動人，白天在陽光下翻過一座又一座綠色丘陵。夜晚走進 Logroño 的聖誕街道。</p></div>
          <div class="mt-4 pt-3 border-t border-sage/20 flex flex-wrap gap-1.5 text-[11px] font-medium text-sage"><span class="px-2 py-0.5 rounded bg-parchment">冬日丘陵</span><span class="px-2 py-0.5 rounded bg-parchment">驚險搭車</span><span class="px-2 py-0.5 rounded bg-parchment">平安夜</span></div>
        </div>
        <div class="md:col-span-7 journal-card rounded-2xl p-4 flex flex-col">
          <div class="flex items-center justify-between mb-2.5"><span class="text-xs font-bold tracking-wider text-sage uppercase">🗺️ 線路地圖</span><span class="text-xs text-inkLight">點擊放大</span></div>
          <button type="button" class="day4-art" aria-label="放大 Day 4 路線圖"><img src="assets/route_day4.jpeg" alt="Estella 至 Los Arcos 步行，轉乘巴士到 Logroño 的路線示意" loading="lazy" decoding="async"></button>
          <p class="day4-route-caption"><strong>Day 4 路線：</strong>Estella → Los Arcos（徒步）→ Logroño（巴士）</p>
        </div>
      </div>
      <div class="mb-4 flex items-center gap-2 reveal"><span class="text-xs font-bold tracking-wider text-inkLight uppercase">📝 具體的細節與花費</span><div class="flex-1 h-px bg-ink/10"></div></div>
      <div class="day4-timeline relative pl-6 sm:pl-10 space-y-5"><div class="absolute left-[11px] sm:left-[19px] top-4 bottom-4 w-0.5 timeline-line"></div></div>
      <div class="day4-cost mt-8 journal-card rounded-2xl p-5 bg-sageLight/40 border-sage/20 reveal">
        <h4 class="font-serif font-bold text-ink mb-3.5 flex items-center justify-between"><span>🧾 Day 4 花費明細</span><span class="text-sage">65.70€+</span></h4>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
          <div class="bg-parchment rounded-xl p-3 border border-ink/5"><div class="text-inkLight text-xs">Los Arcos → Logroño 巴士</div><div class="font-bold text-ink mt-0.5">3.80€</div></div>
          <div class="bg-parchment rounded-xl p-3 border border-ink/5"><div class="text-inkLight text-xs">Sercotel Murrieta · 含早</div><div class="font-bold text-ink mt-0.5">48.00€</div></div>
          <div class="bg-parchment rounded-xl p-3 border border-ink/5"><div class="text-inkLight text-xs">外帶雞肉炒飯</div><div class="font-bold text-ink mt-0.5">13.90€</div></div>
          <div class="bg-parchment rounded-xl p-3 border border-ink/5"><div class="text-inkLight text-xs">Hotel Monaco 咖啡</div><div class="font-bold text-inkLight mt-0.5">未標價</div></div>
        </div>
      </div>`;
    heading.className='font-serif text-2xl sm:text-3xl font-bold text-ink';
    section.querySelector('.day4-title').replaceWith(heading);section.prepend(back);
    const highlights=make('div',undefined,'entry-highlights early-highlights');
    highlights.append(make('h3','當日重點'));const points=make('ul');
    [
      ['路線與交通','Estella 至 Los Arcos 徒步，約 14:00 抵達。咖啡店老闆指路，才趕上約 14:52 前往 Logroño 的巴士，免去再等 5 小時。'],
      ['出發與遇人','07:45 整理廚房後出發，與兩位斯洛維尼亞旅伴合影。沉迷日出走錯路，三樓陽台的老太太熱心指路。'],
      ['平原插曲','橙衣狩獵隊帶著狗與車輛在附近兜圈，令人想起拉姆斯·波頓。隨後看見倒地的鹿，聽見槍聲。'],
      ['平安夜與心境','23:00 夜遊老城，與路人互道 Merry Christmas，心防也鬆了一點。'],
      ['住宿與花費','Sercotel Murrieta 48 歐（含早）、巴士 3.8 歐、雞肉炒飯 13.9 歐。已知合計 65.7 歐。']
    ].forEach(([label,copy])=>{const li=make('li');li.append(make('strong',label+' · '),document.createTextNode(copy));points.append(li);});
    highlights.append(points);section.querySelector('.day4-heading')?.after(highlights);
    const art=section.querySelectorAll('.day4-art');
    art[0].addEventListener('click',()=>window.openLightbox('assets/day4.jpeg','Day 4 · 12/24 每日插畫','冬日丘陵與平安夜旅記插畫'));
    art[1].addEventListener('click',()=>window.openLightbox('assets/route_day4.jpeg','Day 4 · 12/24 線路地圖','Estella → Los Arcos → Logroño（巴士）'));
    const timeline=section.querySelector('.day4-timeline');
    const events=entry.story===dec24.story?[
      ['07:45','整理廚房 · 準時出發','把廚房和物品歸位，不想給修女留下壞印象。走到 Albergue 附近，碰見兩位先前認識的斯洛維尼亞旅伴，自拍合影，互道珍重。'],
      ['清晨','日出與陽台上的指路人','日出太美，沒留意路標走錯了路。三樓陽台的老太太喊著「Camino」，比手畫腳指路。我揮手道謝，真是好人。'],
      ['途中','平原上的橙衣隊伍','大太陽下翻過一座又一座丘陵，綠草芬芳。平原上有人帶著一拖車的狗，在我身邊兜圈。想起拉姆斯·波頓，心裡開始警惕。後來看見更多車輛、橙衣獵人和倒地的鹿，接著聽見一聲槍響。'],
      ['14:00','Los Arcos · 咖啡店的提醒','抵達冷清的小鎮，在 Hotel Monaco 喝咖啡等車。以為站點在酒店對面，眼看巴士快到，咖啡店老闆跑出來指向身旁的候車亭。'],
      ['14:52','趕上前往 Logroño 的巴士','巴士離站不到 50 米，車票 3.8 歐。差點要再等五小時。上車第一件事就是訂酒店。'],
      ['傍晚','平安夜的人潮與黃色羽絨服','Logroño 老城擠滿歡度聖誕的人，穿黃色羽絨服的自己在人潮裡感到孤單。入住 Sercotel Murrieta，外帶一份雞肉炒飯，味道還不錯。'],
      ['23:00','夜遊老城 · Merry Christmas','睡不著便出門拍照，原以為會人山人海，許多家庭卻已返家。年輕人三五成群，有人在酒吧小酌。路人比手勢示意幫忙拍照，我大聲回了 Merry Christmas，他微笑揮手離開。']
    ]:[['旅記','當天故事',entry.story]];
    events.forEach(([time,title,copy])=>{
      const row=make('div',undefined,'relative');
      row.innerHTML='<div class="day4-dot"></div><div class="journal-card rounded-2xl p-4 sm:p-5"><div class="flex items-center gap-2 mb-1.5"><span class="font-serif font-bold text-sage text-lg"></span><h3 class="font-bold text-ink"></h3></div><p class="text-inkLight text-sm sm:text-base leading-relaxed"></p></div>';
      row.querySelector('span').textContent=time;row.querySelector('h3').textContent=title;row.querySelector('p').textContent=copy;timeline.append(row);
    });
    if(files.length){
      const gallery=make('div',undefined,'day-photo-gallery');gallery.append(make('h3','當天照片'));
      const grid=make('div',undefined,'photo-grid'), items=files.map((f,i)=>({src:photoSrc(f),title:'Day 4 · 照片 '+(i+1),caption:'原始旅途照片'}));
      items.forEach((item,i)=>{const b=make('button');b.type='button';const img=make('img');img.src=item.src;img.alt=item.title;img.loading='lazy';b.append(img);b.addEventListener('click',()=>window.openPhotoGallery(items,i));grid.append(b);});
      gallery.append(grid);section.append(gallery);
    }
    const original=make('details',undefined,'original-notes');original.append(make('summary','查看完整旅記 · Day 4'),make('div',entry.story,'entry-story'));section.append(original);
    if(entry.reflection)section.append(make('h3','當天感悟'),make('p',entry.reflection,'entry-story'));
  }

  function buildDay6Layout(section,back,heading,entry,files) {
    section.classList.remove('film-section');section.classList.add('day4-layout','mb-20','scroll-mt-24');
    section.innerHTML=`
      <div class="journal-card rounded-3xl p-5 sm:p-6 mb-6 border-l-8 border-l-sage reveal day4-heading">
        <span class="inline-block px-3 py-1 rounded-full bg-sageLight text-sage text-xs font-bold tracking-wider mb-1.5">DAY 6 · 12/26</span>
        <div class="day4-title"></div>
        <div class="flex flex-wrap gap-2 text-xs font-medium mt-3"><span class="px-3 py-1 rounded-full bg-sageLight text-sage">徒步 · 自由捐庇護所</span></div>
      </div>
      <div class="mb-6 reveal">
        <figure class="watercolor-frame rounded-3xl p-3 sm:p-4">
          <div class="flex items-center justify-between px-1 mb-2.5"><span class="text-xs font-bold tracking-wider text-sage uppercase">🎨 每日插畫 · Day 6</span><span class="text-xs text-inkLight">點擊放大檢視</span></div>
          <button type="button" class="day4-art" aria-label="放大 Day 6 每日插畫"><img src="assets/day6.jpeg" alt="Day 6 冬日朝聖旅記插畫" loading="lazy" decoding="async"></button>
        </figure>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-12 gap-5 mb-8 reveal day4-weather-route">
        <div class="md:col-span-5 journal-card rounded-2xl p-5 bg-sageLight/55 border-sage/30 flex flex-col justify-between">
          <div><div class="flex items-center justify-between mb-3"><span class="text-xs font-bold text-sage">🌡️ 當日天氣</span></div>
          <div class="font-serif text-xl sm:text-2xl font-bold text-ink mb-2">3°C · 冬日</div>
          <p class="text-xs sm:text-sm text-inkLight leading-relaxed">晚間約 3°C，出門散步仍覺涼快。</p></div>
          <div class="mt-4 pt-3 border-t border-sage/20 flex flex-wrap gap-1.5 text-xs text-sage">自由捐 · 教堂庇護所 · 共餐</div>
        </div>
        <div class="md:col-span-7 journal-card rounded-2xl p-4 flex flex-col">
          <div class="flex items-center justify-between mb-2.5"><span class="text-xs font-bold tracking-wider text-sage uppercase">🗺️ 線路地圖</span><span class="text-xs text-inkLight">點擊放大</span></div>
          <button type="button" class="day4-art" aria-label="放大 Day 6 路線圖"><img src="assets/route_day6.jpeg" alt="Nájera 至 Grañón 徒步路線示意" loading="lazy" decoding="async"></button>
          <p class="day4-route-caption"><strong>Day 6 路線：</strong>Nájera → Santa Domingo → Grañón（徒步）</p>
        </div>
      </div>
      <div class="mb-4 flex items-center gap-2 reveal"><span class="text-xs font-bold tracking-wider text-inkLight uppercase">📝 具體的細節與花費</span><div class="flex-1 h-px bg-ink/10"></div></div>
      <div class="day4-timeline relative pl-6 sm:pl-10 space-y-5"><div class="absolute left-[11px] sm:left-[19px] top-4 bottom-4 w-0.5 timeline-line"></div></div>
      <div class="day4-cost mt-8 journal-card rounded-2xl p-5 bg-sageLight/40 border-sage/20 reveal">
        <h4 class="font-serif font-bold text-ink mb-3.5">🧾 Day 6 花費明細</h4>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
          <div class="bg-parchment rounded-xl p-3"><div>Dia 補給</div><strong>2.50€</strong></div>
          <div class="bg-parchment rounded-xl p-3"><div>庇護所</div><strong>自由捐 · 未記金額</strong></div>
        </div>
      </div>`;
    heading.className='font-serif text-2xl sm:text-3xl font-bold text-ink';
    section.querySelector('.day4-title').replaceWith(heading);section.prepend(back);
    const highlights=make('div',undefined,'entry-highlights early-highlights');
    highlights.append(make('h3','當日重點'));const points=make('ul');
    [
      ['路線','Nájera 徒步至 Grañón，途經 Santa Domingo。'],
      ['朝食與交流','Kathleen 分享雞蛋，與 Jin 聊起朝聖的使命。'],
      ['住宿','Albergue Parroquial San Juan Bautista 自由捐，晚間彌撒後共餐。'],
      ['感悟','冬日庇護所未必開門，旅途的驚喜也來自陌生人的善意。']
    ].forEach(([label,copy])=>{const li=make('li');li.append(make('strong',label+' · '),document.createTextNode(copy));points.append(li);});
    highlights.append(points);section.querySelector('.day4-heading')?.after(highlights);
    const art=section.querySelectorAll('.day4-art');
    art[0].addEventListener('click',()=>window.openLightbox('assets/day6.jpeg','Day 6 · 12/26 每日插畫','冬日朝聖旅記插畫'));
    art[1].addEventListener('click',()=>window.openLightbox('assets/route_day6.jpeg','Day 6 · 12/26 線路地圖','Nájera → Santa Domingo → Grañón'));
    const timeline=section.querySelector('.day4-timeline');
    const events=entry.story===dec26.story?[
      ['早餐','第一次住團房，睡得不錯','吃前天買的麵包、Kathleen 提供的兩顆雞蛋和庇護所咖啡。Jin 問我為何來 Camino，我仍沒有答案，聊起 love, give and given。'],
      ['08:00','出發 · 為明天補給','從 Nájera 出發，途中在 Dia 買麵包、果汁和香蕉，花了 2.5 歐。'],
      ['途中','Santa Domingo · 蓋章與提醒','小鎮已有兩三家店開門。庇護所的人提醒我，Grañón 的庇護所只有睡墊。'],
      ['15:30','Grañón · 教堂側棟的庇護所','管理員 Raigon 不會英文，卻很熱心。貝殼配上滴油封印的立體蓋章十分特別。再次遇見韓國六人團，洗澡後坐在火爐前喝咖啡。'],
      ['19:00','彌撒 · 七位朝聖者的祝福','小鎮約二十人來做彌撒，我們七人被請到前面接受祝福，像在珠峰得到喇嘛祝福一樣。'],
      ['晚餐','共餐與相互祝福','有肉、有菜、有酒、有麵包，是這週最豐盛的一餐。飯後許願、擁抱，互祝朝聖順利。庇護所自由捐，讓我開始期待下一晚也住庇護所。']
    ]:[['旅記','當天故事',entry.story]];
    events.forEach(([time,title,copy])=>{
      const row=make('div',undefined,'relative');
      row.innerHTML='<div class="day4-dot"></div><div class="journal-card rounded-2xl p-4 sm:p-5"><div class="flex items-center gap-2 mb-1.5"><span class="font-serif font-bold text-sage text-lg"></span><h3 class="font-bold text-ink"></h3></div><p class="text-inkLight text-sm sm:text-base leading-relaxed"></p></div>';
      row.querySelector('span').textContent=time;row.querySelector('h3').textContent=title;row.querySelector('p').textContent=copy;timeline.append(row);
    });
    if(files.length){
      const gallery=make('div',undefined,'day-photo-gallery');gallery.append(make('h3','當天照片'));
      const grid=make('div',undefined,'photo-grid'), items=files.map((f,i)=>({src:photoSrc(f),title:'Day 6 · 照片 '+(i+1),caption:'原始旅途照片'}));
      items.forEach((item,i)=>{const b=make('button');b.type='button';const img=make('img');img.src=item.src;img.alt=item.title;img.loading='lazy';b.append(img);b.addEventListener('click',()=>window.openPhotoGallery(items,i));grid.append(b);});
      gallery.append(grid);section.append(gallery);
    }
    const original=make('details',undefined,'original-notes');original.append(make('summary','查看完整旅記 · Day 6'),make('div',entry.story,'entry-story'));section.append(original);
    if(entry.reflection)section.append(make('h3','當天感悟'),make('p',entry.reflection,'entry-story'));
  }

  function buildDay5Layout(section,back,heading,entry,files) {
    section.classList.remove('film-section');section.classList.add('day4-layout','mb-20','scroll-mt-24');
    section.innerHTML=`
      <div class="journal-card rounded-3xl p-5 sm:p-6 mb-6 border-l-8 border-l-sage reveal day4-heading">
        <span class="inline-block px-3 py-1 rounded-full bg-sageLight text-sage text-xs font-bold tracking-wider mb-1.5">DAY 5 · 12/25</span>
        <div class="day4-title"></div>
        <div class="flex flex-wrap gap-2 text-xs font-medium mt-3"><span class="px-3 py-1 rounded-full bg-sageLight text-sage">徒步 · 聖誕日</span></div>
      </div>
      <div class="mb-6 reveal">
        <figure class="watercolor-frame rounded-3xl p-3 sm:p-4">
          <div class="flex items-center justify-between px-1 mb-2.5"><span class="text-xs font-bold tracking-wider text-sage uppercase">🎨 每日插畫 · Day 5</span><span class="text-xs text-inkLight">點擊放大檢視</span></div>
          <button type="button" class="day4-art" aria-label="放大 Day 5 每日插畫"><img src="assets/day5.jpeg" alt="Day 5 冬日朝聖旅記插畫" loading="lazy" decoding="async"></button>
        </figure>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-12 gap-5 mb-8 reveal day4-weather-route">
        <div class="md:col-span-5 journal-card rounded-2xl p-5 bg-sageLight/55 border-sage/30 flex flex-col justify-between">
          <div><div class="flex items-center justify-between mb-3"><span class="text-xs font-bold text-sage">🌡️ 當日天氣</span></div>
          <div class="font-serif text-xl sm:text-2xl font-bold text-ink mb-2">聖誕日 · 冬日</div>
          <p class="text-xs sm:text-sm text-inkLight leading-relaxed">示意圖標注約 6°C，晴轉微陰。</p></div>
          <div class="mt-4 pt-3 border-t border-sage/20 flex flex-wrap gap-1.5 text-xs text-sage">老歌 · 家人 · 庇護所</div>
        </div>
        <div class="md:col-span-7 journal-card rounded-2xl p-4 flex flex-col">
          <div class="flex items-center justify-between mb-2.5"><span class="text-xs font-bold tracking-wider text-sage uppercase">🗺️ 線路地圖</span><span class="text-xs text-inkLight">點擊放大</span></div>
          <button type="button" class="day4-art" aria-label="放大 Day 5 路線圖"><img src="assets/route_day5.jpeg" alt="Logroño 至 Nájera 徒步路線示意" loading="lazy" decoding="async"></button>
          <p class="day4-route-caption"><strong>Day 5 路線：</strong>Logroño → Nájera（徒步）</p>
        </div>
      </div>
      <div class="mb-4 flex items-center gap-2 reveal"><span class="text-xs font-bold tracking-wider text-inkLight uppercase">📝 具體的細節與花費</span><div class="flex-1 h-px bg-ink/10"></div></div>
      <div class="day4-timeline relative pl-6 sm:pl-10 space-y-5"><div class="absolute left-[11px] sm:left-[19px] top-4 bottom-4 w-0.5 timeline-line"></div></div>
      <div class="day4-cost mt-8 journal-card rounded-2xl p-5 bg-sageLight/40 border-sage/20 reveal">
        <h4 class="font-serif font-bold text-ink mb-3.5">🧾 Day 5 花費明細</h4>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
          <div class="bg-parchment rounded-xl p-3"><div>Nájera 庇護所</div><strong>7.00€</strong></div>
          <div class="bg-parchment rounded-xl p-3"><div>酒店自助早餐</div><strong>免費</strong></div>
        </div>
      </div>`;
    heading.className='font-serif text-2xl sm:text-3xl font-bold text-ink';
    section.querySelector('.day4-title').replaceWith(heading);section.prepend(back);
    const highlights=make('div',undefined,'entry-highlights early-highlights');
    highlights.append(make('h3','當日重點'));const points=make('ul');
    window.CAMINO_DAY5.highlights.forEach(([label,copy])=>{const li=make('li');li.append(make('strong',label+' · '),document.createTextNode(copy));points.append(li);});
    highlights.append(points);section.querySelector('.day4-heading')?.after(highlights);
    const art=section.querySelectorAll('.day4-art');
    art[0].addEventListener('click',()=>window.openLightbox('assets/day5.jpeg','Day 5 · 12/25 每日插畫','Logroño → Nájera'));
    art[1].addEventListener('click',()=>window.openLightbox('assets/route_day5.jpeg','Day 5 · 12/25 線路地圖','Logroño → Nájera'));
    const timeline=section.querySelector('.day4-timeline');
    const events=entry.story===dec25.story?window.CAMINO_DAY5.events:[['旅記','當天故事',entry.story]];
    events.forEach(([time,title,copy])=>{
      const row=make('div',undefined,'relative');
      row.innerHTML='<div class="day4-dot"></div><div class="journal-card rounded-2xl p-4 sm:p-5"><div class="flex items-center gap-2 mb-1.5"><span class="font-serif font-bold text-sage text-lg"></span><h3 class="font-bold text-ink"></h3></div><p class="text-inkLight text-sm sm:text-base leading-relaxed"></p></div>';
      row.querySelector('span').textContent=time;row.querySelector('h3').textContent=title;row.querySelector('p').textContent=copy;timeline.append(row);
    });
    if(files.length){
      const gallery=make('div',undefined,'day-photo-gallery');gallery.append(make('h3','當天照片'));
      const grid=make('div',undefined,'photo-grid'), items=files.map((f,i)=>({src:photoSrc(f),title:'Day 5 · 照片 '+(i+1),caption:'原始旅途照片'}));
      items.forEach((item,i)=>{const b=make('button');b.type='button';const img=make('img');img.src=item.src;img.alt=item.title;img.loading='lazy';b.append(img);b.addEventListener('click',()=>window.openPhotoGallery(items,i));grid.append(b);});
      gallery.append(grid);section.append(gallery);
    }
    const original=make('details',undefined,'original-notes');original.append(make('summary','查看完整旅記 · Day 5'),make('div',entry.story,'entry-story'));section.append(original);
    if(entry.reflection)section.append(make('h3','當天感悟'),make('p',entry.reflection,'entry-story'));
  }

  function buildDay7Layout(section,back,heading,entry,files) {
    section.classList.remove('film-section');section.classList.add('day4-layout','mb-20','scroll-mt-24');
    section.innerHTML=`
      <div class="journal-card rounded-3xl p-5 sm:p-6 mb-6 border-l-8 border-l-sage reveal day4-heading">
        <span class="inline-block px-3 py-1 rounded-full bg-sageLight text-sage text-xs font-bold tracking-wider mb-1.5">DAY 7 · 12/27</span>
        <div class="day4-title"></div>
        <div class="flex flex-wrap gap-2 text-xs font-medium mt-3"><span class="px-3 py-1 rounded-full bg-sageLight text-sage">徒步 · 搭車</span></div>
      </div>
      <div class="mb-6 reveal">
        <figure class="watercolor-frame rounded-3xl p-3 sm:p-4">
          <div class="flex items-center justify-between px-1 mb-2.5"><span class="text-xs font-bold tracking-wider text-sage uppercase">🎨 每日插畫 · Day 7</span><span class="text-xs text-inkLight">點擊放大檢視</span></div>
          <button type="button" class="day4-art" aria-label="放大 Day 7 每日插畫"><img src="assets/day7.jpeg" alt="Day 7 Burgos 冬日旅記插畫" loading="lazy" decoding="async"></button>
        </figure>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-12 gap-5 mb-8 reveal day4-weather-route">
        <div class="md:col-span-5 journal-card rounded-2xl p-5 bg-sageLight/55 border-sage/30 flex flex-col justify-between">
          <div><span class="text-xs font-bold text-sage">🌧️ 當日天氣</span>
          <div class="font-serif text-xl sm:text-2xl font-bold text-ink mb-2">陰雨 · 冬日</div>
          <p class="text-xs sm:text-sm text-inkLight">晴了幾天，今天又開始陰雨。</p></div>
          <div class="mt-4 pt-3 border-t border-sage/20 text-xs text-sage">獨行 · 搭車 · Burgos 夜景</div>
        </div>
        <div class="md:col-span-7 journal-card rounded-2xl p-4 flex flex-col">
          <div class="flex items-center justify-between mb-2.5"><span class="text-xs font-bold tracking-wider text-sage uppercase">🗺️ 線路地圖</span><span class="text-xs text-inkLight">點擊放大</span></div>
          <button type="button" class="day4-art" aria-label="放大 Day 7 路線圖"><img src="assets/route_day7.jpeg" alt="Grañón 至 Villafranca 徒步，轉乘至 Burgos" loading="lazy" decoding="async"></button>
          <p class="day4-route-caption"><strong>Day 7 路線：</strong>Grañón → Villafranca（徒步）→ Burgos（搭車）</p>
        </div>
      </div>
      <div class="mb-4 flex items-center gap-2 reveal"><span class="text-xs font-bold tracking-wider text-inkLight uppercase">📝 具體的細節與花費</span><div class="flex-1 h-px bg-ink/10"></div></div>
      <div class="day4-timeline relative pl-6 sm:pl-10 space-y-5"><div class="absolute left-[11px] sm:left-[19px] top-4 bottom-4 w-0.5 timeline-line"></div></div>
      <div class="day4-cost mt-8 journal-card rounded-2xl p-5 bg-sageLight/40 border-sage/20 reveal">
        <h4 class="font-serif font-bold text-ink mb-3.5">🧾 Day 7 花費明細 · 62.30€+</h4>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
          <div class="bg-parchment rounded-xl p-3">Grañón 自由捐含紀念章 · 25€</div>
          <div class="bg-parchment rounded-xl p-3">BlaBlaCar · 5.30€</div>
          <div class="bg-parchment rounded-xl p-3">Burgos 庇護所 · 10€</div>
          <div class="bg-parchment rounded-xl p-3">BEHER 餐飲 · 22€</div>
        </div>
      </div>`;
    heading.className='font-serif text-2xl sm:text-3xl font-bold text-ink';
    section.querySelector('.day4-title').replaceWith(heading);section.prepend(back);
    const highlights=make('div',undefined,'entry-highlights early-highlights');
    highlights.append(make('h3','當日重點'));const points=make('ul');
    [
      ['路線','Grañón 徒步至 Villafranca，再搭 BlaBlaCar 前往 Burgos。'],
      ['道別','與 Jin 在候車點擁抱道別，回到獨行的節奏。'],
      ['住宿','Burgos 老城庇護所 10 歐，當晚只有四人。'],
      ['心境','為下一段補給，也為冬日獨行的孤單留下一點空間。']
    ].forEach(([label,copy])=>{const li=make('li');li.append(make('strong',label+' · '),document.createTextNode(copy));points.append(li);});
    highlights.append(points);section.querySelector('.day4-heading')?.after(highlights);
    const art=section.querySelectorAll('.day4-art');
    art[0].addEventListener('click',()=>window.openLightbox('assets/day7.jpeg','Day 7 · 12/27 每日插畫','Burgos 冬日旅記插畫'));
    art[1].addEventListener('click',()=>window.openLightbox('assets/route_day7.jpeg','Day 7 · 12/27 線路地圖','Grañón → Villafranca → Burgos'));
    const timeline=section.querySelector('.day4-timeline');
    const events=entry.story===dec27.story?[
      ['06:00','大通鋪醒來','第一次在大通鋪睡著，值得慶祝。起床燒水吵醒房東，才知道七點之前也不能燒水。自由捐連同兩個紀念章付了 25 歐。'],
      ['途中','Jin 的電話與道別','Jin 忘了朝聖護照又走錯路。後來在候車點碰面，互相擁抱道別，她的眼眶有點紅。'],
      ['搭車','Villafranca → Burgos','找不到住宿，搭 BlaBlaCar 花 5.3 歐。我在城邊下車，走了一小時到庇護所，司機給我比了個讚。'],
      ['下午','Burgos 的冬日庇護所','老城庇護所設施很新，10 歐一晚，當晚只有四人。聊過後續補給，預計明天走 41 km 到 Castrojeriz，已預約市立庇護所。'],
      ['17:00','補給與明日餐食','許多超市沒開，最後在華人超市補給。明早吃蔬菜漢堡、橙子和牛奶，午餐吃麵包與蘋果，晚餐準備紅燒牛肉麵。BEHER 伊比利豬排配可樂花了 22 歐。'],
      ['夜晚','教堂夜景與一點孤單','廣場有聖誕舞蹈。想到明天 6:30 出發，趕在天黑前抵達。雨又來了，出門拍下 Burgos 教堂的夜景，想著為何選冬天走 Camino。']
    ]:[['旅記','當天故事',entry.story]];
    events.forEach(([time,title,copy])=>{
      const row=make('div',undefined,'relative');
      row.innerHTML='<div class="day4-dot"></div><div class="journal-card rounded-2xl p-4 sm:p-5"><div class="flex items-center gap-2 mb-1.5"><span class="font-serif font-bold text-sage text-lg"></span><h3 class="font-bold text-ink"></h3></div><p class="text-inkLight text-sm sm:text-base leading-relaxed"></p></div>';
      row.querySelector('span').textContent=time;row.querySelector('h3').textContent=title;row.querySelector('p').textContent=copy;timeline.append(row);
    });
    if(files.length){
      const gallery=make('div',undefined,'day-photo-gallery');gallery.append(make('h3','當天照片'));
      const grid=make('div',undefined,'photo-grid'), items=files.map((f,i)=>({src:photoSrc(f),title:'Day 7 · 照片 '+(i+1),caption:'原始旅途照片'}));
      items.forEach((item,i)=>{const b=make('button');b.type='button';const img=make('img');img.src=item.src;img.alt=item.title;img.loading='lazy';b.append(img);b.addEventListener('click',()=>window.openPhotoGallery(items,i));grid.append(b);});
      gallery.append(grid);section.append(gallery);
    }
    const original=make('details',undefined,'original-notes');original.append(make('summary','查看完整旅記 · Day 7'),make('div',entry.story,'entry-story'));section.append(original);
    if(entry.reflection)section.append(make('h3','當天感悟'),make('p',entry.reflection,'entry-story'));
  }

  function buildDay8Layout(section,back,heading,entry,files) {
    section.classList.remove('film-section');section.classList.add('day4-layout','mb-20','scroll-mt-24');
    section.innerHTML=`
      <div class="journal-card rounded-3xl p-5 sm:p-6 mb-6 border-l-8 border-l-sage reveal day4-heading">
        <span class="inline-block px-3 py-1 rounded-full bg-sageLight text-sage text-xs font-bold tracking-wider mb-1.5">DAY 8 · 12/28</span>
        <div class="day4-title"></div>
        <div class="flex flex-wrap gap-2 text-xs font-medium mt-3"><span class="px-3 py-1 rounded-full bg-sageLight text-sage">徒步</span></div>
      </div>
      <div class="mb-6 reveal">
        <figure class="watercolor-frame rounded-3xl p-3 sm:p-4">
          <div class="flex items-center justify-between px-1 mb-2.5"><span class="text-xs font-bold tracking-wider text-sage uppercase">🎨 每日插畫 · Day 8</span><span class="text-xs text-inkLight">點擊放大檢視</span></div>
          <button type="button" class="day4-art" aria-label="放大 Day 8 每日插畫"><img src="assets/day8.jpeg" alt="Day 8 冬日旅記插畫" loading="lazy" decoding="async"></button>
        </figure>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-12 gap-5 mb-8 reveal day4-weather-route">
        <div class="md:col-span-5 journal-card rounded-2xl p-5 bg-sageLight/55 border-sage/30 flex flex-col justify-between">
          <div><span class="text-xs font-bold text-sage">當日天氣</span><div class="font-serif text-xl sm:text-2xl font-bold text-ink mb-2">清晨雨天 · 傍晚夕陽</div><p class="text-xs sm:text-sm text-inkLight">雨中出城，回程遇見純淨絢麗的夕陽。</p></div>
          <div class="mt-4 pt-3 border-t border-sage/20 text-xs text-sage">42 km · 徒步</div>
        </div>
        <div class="md:col-span-7 journal-card rounded-2xl p-4 flex flex-col">
          <div class="flex items-center justify-between mb-2.5"><span class="text-xs font-bold tracking-wider text-sage uppercase">🗺️ 線路地圖</span><span class="text-xs text-inkLight">點擊放大</span></div>
          <button type="button" class="day4-art" aria-label="放大 Day 8 路線圖"><img src="assets/route_day8.jpeg" alt="Burgos → Castrojeriz" loading="lazy" decoding="async"></button>
          <p class="day4-route-caption"><strong>Day 8 路線：</strong>Burgos → Castrojeriz</p>
        </div>
      </div>
      <div class="mb-4 flex items-center gap-2 reveal"><span class="text-xs font-bold tracking-wider text-inkLight uppercase">📝 具體的細節與花費</span><div class="flex-1 h-px bg-ink/10"></div></div>
      <div class="day4-timeline relative pl-6 sm:pl-10 space-y-5"><div class="absolute left-[11px] sm:left-[19px] top-4 bottom-4 w-0.5 timeline-line"></div></div>
      <div class="day4-cost mt-8 journal-card rounded-2xl p-5 bg-sageLight/40 border-sage/20 reveal">
        <h4 class="font-serif font-bold text-ink mb-3.5">🧾 Day 8 花費明細</h4><p>庇護所 9€ · 超市補給 11€ · 已知合計 20€</p>
      </div>`;
    heading.className='font-serif text-2xl sm:text-3xl font-bold text-ink';
    section.querySelector('.day4-title').replaceWith(heading);section.prepend(back);
    const highlights=make('div',undefined,'entry-highlights early-highlights');
    highlights.append(make('h3','當日重點'));const points=make('ul');
    [["路線","Burgos → Castrojeriz · 42 km"],["旅記","雨中走出 Burgos，穿过高原，在 Hontanas 之后把唯一的巧克力送给陌生人。"]].forEach(([label,copy])=>{const li=make('li');li.append(make('strong',label+' · '),document.createTextNode(copy));points.append(li);});
    highlights.append(points);section.querySelector('.day4-heading')?.after(highlights);
    const art=section.querySelectorAll('.day4-art');
    art[0].addEventListener('click',()=>window.openLightbox('assets/day8.jpeg','Day 8 · 12/28 每日插畫','冬日旅記插畫'));
    art[1].addEventListener('click',()=>window.openLightbox('assets/route_day8.jpeg','Day 8 · 12/28 線路地圖','Burgos → Castrojeriz'));
    const timeline=section.querySelector('.day4-timeline');
    const events=entry.story===dec28.story?[["清晨","攝影與紳士 Brave","與美國單車旅伴聊攝影。Brave 因工作每次走一週，安靜又有禮。"],["07:15","雨中離開 Burgos","城市岔路多，摸黑尋找 Camino 路標。今天預計走 42 公里。"],["11:00 後","高原上的獨行","離城兩小時後享受獨行。背著 12 公斤行李，專心走路避免受傷。"],["途中","Hontanas 之後的相遇","老人說錢包和護照在超市被偷。提出替他付庇護所費用，他選擇帳篷，我把唯一的巧克力給了他。"],["17:30","Castrojeriz 的夕陽","整棟庇護所只有自己。超市補給 11 歐，方便麵加肉、青菜和蛋。回程遇見絢麗夕陽。"]]:[['旅記','當天故事',entry.story]];
    events.forEach(([time,title,copy])=>{
      const row=make('div',undefined,'relative');
      row.innerHTML='<div class="day4-dot"></div><div class="journal-card rounded-2xl p-4 sm:p-5"><div class="flex items-center gap-2 mb-1.5"><span class="font-serif font-bold text-sage text-lg"></span><h3 class="font-bold text-ink"></h3></div><p class="text-inkLight text-sm sm:text-base leading-relaxed"></p></div>';
      row.querySelector('span').textContent=time;row.querySelector('h3').textContent=title;row.querySelector('p').textContent=copy;timeline.append(row);
    });
    if(files.length){
      const gallery=make('div',undefined,'day-photo-gallery');gallery.append(make('h3','當天照片'));
      const grid=make('div',undefined,'photo-grid'), items=files.map((f,i)=>({src:photoSrc(f),title:'Day 8 · 照片 '+(i+1),caption:'原始旅途照片'}));
      items.forEach((item,i)=>{const b=make('button');b.type='button';const img=make('img');img.src=item.src;img.alt=item.title;img.loading='lazy';b.append(img);b.addEventListener('click',()=>window.openPhotoGallery(items,i));grid.append(b);});
      gallery.append(grid);section.append(gallery);
    }
    const original=make('details',undefined,'original-notes');original.append(make('summary','查看完整旅記 · Day 8'),make('div',entry.story,'entry-story'));section.append(original);
    if(entry.reflection)section.append(make('h3','當天感悟'),make('p',entry.reflection,'entry-story'));
  }

  function buildDay11Layout(section,back,heading,entry,files) {
    section.classList.remove('film-section');section.classList.add('day4-layout','mb-20','scroll-mt-24');
    section.innerHTML='<div class="journal-card rounded-3xl p-5 sm:p-6 mb-6 border-l-8 border-l-sage reveal day4-heading"><span class="inline-block px-3 py-1 rounded-full bg-sageLight text-sage text-xs font-bold tracking-wider mb-1.5">DAY 11 · 12/31</span><div class="day4-title"></div><div class="text-xs text-sage mt-3">33 km · 徒步</div></div>'+
      '<div class="mb-6 reveal"><figure class="watercolor-frame rounded-3xl p-3 sm:p-4"><div class="text-xs font-bold text-sage mb-2">🎨 每日插畫 · Day 11</div><button type="button" class="day4-art"><img src="assets/day11.jpeg" alt="Day 11 冬日旅記插畫" loading="lazy"></button></figure></div>'+
      '<div class="grid grid-cols-1 md:grid-cols-12 gap-5 mb-8 day4-weather-route"><div class="md:col-span-5 journal-card rounded-2xl p-5 bg-sageLight/55 border-sage/30"><span class="text-xs font-bold text-sage">當日天氣</span><div class="font-serif text-xl font-bold text-ink mb-2">晴朗 · 夜間寒冷</div><p class="text-sm text-inkLight">白天好天氣令人感到幸福，夜裡沒有供暖，格外寒冷。</p></div><div class="md:col-span-7 journal-card rounded-2xl p-4"><div class="text-xs font-bold text-sage mb-2">🗺️ 線路地圖</div><div class="day11-map"><button type="button" class="day4-art"><img src="assets/route_day11.jpeg" alt="Ledigos → Sahagún → El Burgo Ranero" loading="lazy"></button></div></div></div>'+
      '<div class="mb-4 text-xs font-bold text-inkLight">📝 具體的細節與花費</div><div class="day4-timeline relative pl-6 sm:pl-10 space-y-5"><div class="absolute left-[11px] sm:left-[19px] top-4 bottom-4 w-0.5 timeline-line"></div></div>'+
      '<div class="day4-cost mt-8 journal-card rounded-2xl p-5 bg-sageLight/40 border-sage/20"><h4 class="font-serif font-bold text-ink mb-3.5">🧾 Day 11 花費明細</h4><p>Sahagún 午餐 5€ · 跨年補給 10€ · Domenico Laffi 庇護所自由樂捐（金額未記）· 已知合計 15€+</p></div>';
    heading.className='font-serif text-2xl sm:text-3xl font-bold text-ink';
    section.querySelector('.day4-title').replaceWith(heading);section.prepend(back);
    section.querySelector('.day4-art').addEventListener('click',()=>window.openLightbox('assets/day11.jpeg','Day 11 · 12/31 每日插畫','冬日旅記插畫'));
    section.querySelector('.day11-map .day4-art').addEventListener('click',()=>window.openLightbox('assets/route_day11.jpeg','Day 11 · 12/31 路線圖','Ledigos → El Burgo Ranero'));
    const timeline=section.querySelector('.day4-timeline');
    const events=entry.story===dec31.story?[["凌晨","為新年安排旅程","4:30 起來找機位。選了經馬德里轉機 22 小時的航班，746 人民幣，還能順道看馬德里。下一站也想看看高第的聖家堂。"],["上午","泥印紀念章","走了約六公里，停在 Lio 的 Bar 欣賞手作泥印章。昨晚沒睡好，今天走得有些昏沉。"],["中午","Sahagún 的跨年氣氛","三明治和橙汁花了 5 歐。居民漸漸聚到咖啡店準備跨年，我繼續走向小鎮。"],["17:00","沒有暖氣的庇護所","El Burgo Ranero 的店都關了。幸好加油站開到 18:30，兩個三明治、兩瓶飲料和四顆蛋共 10 歐。住宿自由樂捐。"],["夜晚","煙火與新年心願","睡袋原本按零下 10 度準備，仍冷得睡不著。煮雞蛋、查往 Sarria 的天氣和住宿，聽見零星煙火，感到附近還有人。"]]:[['旅記','當天故事',entry.story]];
    events.forEach(([time,title,copy])=>{
      const row=make('div',undefined,'relative');
      row.innerHTML='<div class="day4-dot"></div><div class="journal-card rounded-2xl p-4 sm:p-5"><div class="flex items-center gap-2 mb-1.5"><span class="font-serif font-bold text-sage text-lg"></span><h3 class="font-bold text-ink"></h3></div><p class="text-inkLight text-sm sm:text-base leading-relaxed"></p></div>';
      row.querySelector('span').textContent=time;row.querySelector('h3').textContent=title;row.querySelector('p').textContent=copy;timeline.append(row);
    });
    if(files.length){
      const gallery=make('div',undefined,'day-photo-gallery');gallery.append(make('h3','當天照片'));
      const grid=make('div',undefined,'photo-grid'),items=files.map((f,i)=>({src:photoSrc(f),title:'Day 11 · 照片 '+(i+1),caption:'原始旅途照片'}));
      items.forEach((item,i)=>{const b=make('button');b.type='button';const img=make('img');img.src=item.src;img.alt=item.title;img.loading='lazy';b.append(img);b.addEventListener('click',()=>window.openPhotoGallery(items,i));grid.append(b);});
      gallery.append(grid);section.append(gallery);
    }
    const original=make('details',undefined,'original-notes');original.append(make('summary','查看完整旅記 · Day 11'),make('div',entry.story,'entry-story'));section.append(original);
    if(entry.reflection)section.append(make('h3','當天感悟'),make('p',entry.reflection,'entry-story'));
  }

  function buildDay12Layout(section,back,heading,entry,files) {
    section.classList.remove('film-section');section.classList.add('day4-layout','mb-20','scroll-mt-24');
    section.innerHTML='<div class="journal-card rounded-3xl p-5 sm:p-6 mb-6 border-l-8 border-l-sage reveal day4-heading"><span class="inline-block px-3 py-1 rounded-full bg-sageLight text-sage text-xs font-bold tracking-wider mb-1.5">DAY 12 · 1/1</span><div class="day4-title"></div><div class="text-xs text-sage mt-3">37 km · 徒步</div></div>'+
      '<div class="mb-6 reveal"><figure class="watercolor-frame rounded-3xl p-3 sm:p-4"><div class="text-xs font-bold text-sage mb-2">🎨 每日插畫 · Day 12</div><button type="button" class="day4-art"><img src="assets/day12.jpeg" alt="Day 12 冬日旅記插畫" loading="lazy"></button></figure></div>'+
      '<div class="grid grid-cols-1 md:grid-cols-12 gap-5 mb-8 day4-weather-route"><div class="md:col-span-5 journal-card rounded-2xl p-5 bg-sageLight/55 border-sage/30"><span class="text-xs font-bold text-sage">當日天氣</span><div class="font-serif text-xl font-bold text-ink mb-2">零度 · 強風</div><p class="text-sm text-inkLight">清晨零度，日出很美，午後風速據報達 75–90 km/h。</p></div><div class="md:col-span-7 journal-card rounded-2xl p-4"><div class="text-xs font-bold text-sage mb-2">🗺️ 線路地圖</div><div class="day12-map"><button type="button" class="day4-art"><img src="assets/route_day12.jpeg" alt="El Burgo Ranero → Mansilla de las Mulas → León" loading="lazy"></button></div></div></div>'+
      '<div class="mb-4 text-xs font-bold text-inkLight">📝 具體的細節與花費</div><div class="day4-timeline relative pl-6 sm:pl-10 space-y-5"><div class="absolute left-[11px] sm:left-[19px] top-4 bottom-4 w-0.5 timeline-line"></div></div>'+
      '<div class="day4-cost mt-8 journal-card rounded-2xl p-5 bg-sageLight/40 border-sage/20"><h4 class="font-serif font-bold text-ink mb-3.5">🧾 Day 12 花費明細</h4><p>午餐 2.5€ · La Posada Regia 37€ · 早餐 8€ · 晚餐 6€ · 合計 53.5€</p></div>';
    heading.className='font-serif text-2xl sm:text-3xl font-bold text-ink';
    section.querySelector('.day4-title').replaceWith(heading);section.prepend(back);
    section.querySelector('.day4-art').addEventListener('click',()=>window.openLightbox('assets/day12.jpeg','Day 12 · 1/1 每日插畫','冬日旅記插畫'));
    section.querySelector('.day12-map .day4-art').addEventListener('click',()=>window.openLightbox('assets/route_day12.jpeg','Day 12 · 1/1 路線圖','El Burgo Ranero → León'));
    const timeline=section.querySelector('.day4-timeline');
    const events=entry.story===jan1.story?[["08:00","零度的高原日出","第一次穿上 L3 羽絨出門。日出很美，拍照時忽然覺得自己是被派來拍照的。"],["上午","路上的 Buen Camino","車停在紅燈前，副駕的女生搖下窗戶揮手祝福。想到走完 Camino 和 Mt Manaslu 之後，下一件點燃熱情的事會是什麼？"],["午間","Mansilla de las Mulas","走了五個小時才找到咖啡店，咖啡和麵包共 2.5 歐。"],["午後","迎著強風走向 León","據報風速 75–90 km/h，雨衣幾乎被吹壞。幸好一路沒下雨，梧桐山的訓練派上用場。"],["17:30","León 的木地板酒店","La Posada Regia 住宿 37 歐，木地板很有風格。遇到三位從巴塞隆納來的徒步者，預訂明早早餐 8 歐。"],["晚上","簡單晚餐與心安","沙威瑪和青菜 6 歐。想起 2004 年川藏公路磕長頭的心願與梧桐山的三百多次訓練，跟妹妹通話後知道她玩得開心，心安。"]]:[['旅記','當天故事',entry.story]];
    events.forEach(([time,title,copy])=>{
      const row=make('div',undefined,'relative');
      row.innerHTML='<div class="day4-dot"></div><div class="journal-card rounded-2xl p-4 sm:p-5"><div class="flex items-center gap-2 mb-1.5"><span class="font-serif font-bold text-sage text-lg"></span><h3 class="font-bold text-ink"></h3></div><p class="text-inkLight text-sm sm:text-base leading-relaxed"></p></div>';
      row.querySelector('span').textContent=time;row.querySelector('h3').textContent=title;row.querySelector('p').textContent=copy;timeline.append(row);
    });
    if(files.length){
      const gallery=make('div',undefined,'day-photo-gallery');gallery.append(make('h3','當天照片'));
      const grid=make('div',undefined,'photo-grid'),items=files.map((f,i)=>({src:photoSrc(f),title:'Day 12 · 照片 '+(i+1),caption:'原始旅途照片'}));
      items.forEach((item,i)=>{const b=make('button');b.type='button';const img=make('img');img.src=item.src;img.alt=item.title;img.loading='lazy';b.append(img);b.addEventListener('click',()=>window.openPhotoGallery(items,i));grid.append(b);});
      gallery.append(grid);section.append(gallery);
    }
    const original=make('details',undefined,'original-notes');original.append(make('summary','查看完整旅記 · Day 12'),make('div',entry.story,'entry-story'));section.append(original);
    if(entry.reflection)section.append(make('h3','當天感悟'),make('p',entry.reflection,'entry-story'));
  }


  function buildDay10Layout(section,back,heading,entry,files) {
    section.classList.remove('film-section');section.classList.add('day4-layout','mb-20','scroll-mt-24');
    section.innerHTML=
      '<div class="journal-card rounded-3xl p-5 sm:p-6 mb-6 border-l-8 border-l-sage reveal day4-heading"><span class="inline-block px-3 py-1 rounded-full bg-sageLight text-sage text-xs font-bold tracking-wider mb-1.5">DAY 10 · 12/30</span><div class="day4-title"></div><div class="text-xs text-sage mt-3">徒步</div></div>'+
      '<div class="mb-6 reveal"><figure class="watercolor-frame rounded-3xl p-3 sm:p-4"><div class="flex items-center justify-between px-1 mb-2.5"><span class="text-xs font-bold text-sage">🎨 每日插畫 · Day 10</span><span class="text-xs text-inkLight">點擊放大檢視</span></div><button type="button" class="day4-art"><img src="assets/day10.jpeg" alt="Day 10 冬日旅記插畫" loading="lazy"></button></figure></div>'+
      '<div class="grid grid-cols-1 md:grid-cols-12 gap-5 mb-8 reveal day4-weather-route"><div class="md:col-span-5 journal-card rounded-2xl p-5 bg-sageLight/55 border-sage/30 flex flex-col justify-between"><div><span class="text-xs font-bold text-sage">當日天氣</span><div class="font-serif text-xl sm:text-2xl font-bold text-ink mb-2">大霧 · 風雪寒冷</div><p class="text-xs sm:text-sm text-inkLight">清晨零下，能見度不到 5 米。高原上強風與低溫伴隨前行。</p></div><div class="mt-4 pt-3 border-t border-sage/20 text-xs text-sage">07:15 出發 · 徒步</div></div>'+
      '<div class="md:col-span-7 journal-card rounded-2xl p-4 flex flex-col"><div class="flex items-center justify-between mb-2.5"><span class="text-xs font-bold text-sage">🗺️ 線路地圖</span><span class="text-xs text-inkLight">點擊放大</span></div><button type="button" class="day4-art"><img src="assets/route_day10.jpeg" alt="Frómista → Carrión de los Condes → Ledigos" loading="lazy"></button><p class="day4-route-caption"><strong>Day 10 路線：</strong>Frómista → Carrión de los Condes → Ledigos</p></div></div>'+
      '<div class="mb-4 flex items-center gap-2 reveal"><span class="text-xs font-bold text-inkLight">📝 具體的細節與花費</span><div class="flex-1 h-px bg-ink/10"></div></div>'+
      '<div class="day4-timeline relative pl-6 sm:pl-10 space-y-5"><div class="absolute left-[11px] sm:left-[19px] top-4 bottom-4 w-0.5 timeline-line"></div></div>'+
      '<div class="day4-cost mt-8 journal-card rounded-2xl p-5 bg-sageLight/40 border-sage/20 reveal"><h4 class="font-serif font-bold text-ink mb-3.5">🧾 Day 10 花費明細</h4><p>早餐與路餐 7€ · 庇護所 15€ · 豬排晚餐 10€ · 已知合計 32€，午餐金額未記。</p></div>';
    heading.className='font-serif text-2xl sm:text-3xl font-bold text-ink';
    section.querySelector('.day4-title').replaceWith(heading);section.prepend(back);
    const art=section.querySelectorAll('.day4-art');
    art[0].addEventListener('click',()=>window.openLightbox('assets/day10.jpeg','Day 10 · 12/30 每日插畫','冬日旅記插畫'));
    art[1].addEventListener('click',()=>window.openLightbox('assets/route_day10.jpeg','Day 10 · 12/30 線路地圖','Frómista → Ledigos'));
    const events=entry.story===dec30.story?[["清晨","與 Ed 一家吃早餐","六點被鬧鐘叫醒，咖啡店裡由 Ed 太太幫忙點咖啡。當地厚片 Tuna 搭配路餐，共 7 歐，7:15 出發。"],["出發","五米外的大霧","雪往臉上飄，起初走錯路。重新看見貝殼路標，心裡才踏實一些，腳趾仍凍得發麻。"],["上午","公路旁的鼓勵","沿 N120 前進，一位司機按喇叭比讚。蘋果凍得像冰棒，吃完花了十分鐘。"],["午間","Carrión 的午餐","原本跳過的小鎮意外熱鬧，簡單吃完午餐，繼續走向 Ledigos。"],["午後","十五公里的直路","大霧、強風和低溫裡，石頭路彷彿沒有盡頭。直到最後兩百公尺下坡，才看見小鎮。"],["晚上","El Palomar 的爐邊晚餐","住宿 15 歐，豬排晚餐 10 歐。與 Juliet、Kat 和兩位俄羅斯旅伴共餐，發現大家都遇過那位護照被偷的老人。"]]:[['旅記','當天故事',entry.story]];
    const timeline=section.querySelector('.day4-timeline');
    events.forEach(([time,title,copy])=>{
      const row=make('div',undefined,'relative');
      row.innerHTML='<div class="day4-dot"></div><div class="journal-card rounded-2xl p-4 sm:p-5"><div class="flex items-center gap-2 mb-1.5"><span class="font-serif font-bold text-sage text-lg"></span><h3 class="font-bold text-ink"></h3></div><p class="text-inkLight text-sm sm:text-base leading-relaxed"></p></div>';
      row.querySelector('span').textContent=time;row.querySelector('h3').textContent=title;row.querySelector('p').textContent=copy;timeline.append(row);
    });
    if(files.length){
      const gallery=make('div',undefined,'day-photo-gallery');gallery.append(make('h3','當天照片'));
      const grid=make('div',undefined,'photo-grid'), items=files.map((f,i)=>({src:photoSrc(f),title:'Day 10 · 照片 '+(i+1),caption:'原始旅途照片'}));
      items.forEach((item,i)=>{const b=make('button');b.type='button';const img=make('img');img.src=item.src;img.alt=item.title;img.loading='lazy';b.append(img);b.addEventListener('click',()=>window.openPhotoGallery(items,i));grid.append(b);});
      gallery.append(grid);section.append(gallery);
    }
    const original=make('details',undefined,'original-notes');original.append(make('summary','查看完整旅記 · Day 10'),make('div',entry.story,'entry-story'));section.append(original);
    if(entry.reflection)section.append(make('h3','當天感悟'),make('p',entry.reflection,'entry-story'));
  }

  function buildDay9Layout(section,back,heading,entry,files) {
    section.classList.remove('film-section');section.classList.add('day4-layout','mb-20','scroll-mt-24');
    section.innerHTML=`
      <div class="journal-card rounded-3xl p-5 sm:p-6 mb-6 border-l-8 border-l-sage reveal day4-heading">
        <span class="inline-block px-3 py-1 rounded-full bg-sageLight text-sage text-xs font-bold tracking-wider mb-1.5">DAY 9 · 12/29</span>
        <div class="day4-title"></div>
        <div class="flex flex-wrap gap-2 text-xs font-medium mt-3"><span class="px-3 py-1 rounded-full bg-sageLight text-sage">徒步</span></div>
      </div>
      <div class="mb-6 reveal">
        <figure class="watercolor-frame rounded-3xl p-3 sm:p-4">
          <div class="flex items-center justify-between px-1 mb-2.5"><span class="text-xs font-bold tracking-wider text-sage uppercase">🎨 每日插畫 · Day 9</span><span class="text-xs text-inkLight">點擊放大檢視</span></div>
          <button type="button" class="day4-art" aria-label="放大 Day 9 每日插畫"><img src="assets/day9.jpeg" alt="Day 9 冬日旅記插畫" loading="lazy" decoding="async"></button>
        </figure>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-12 gap-5 mb-8 reveal day4-weather-route">
        <div class="md:col-span-5 journal-card rounded-2xl p-5 bg-sageLight/55 border-sage/30 flex flex-col justify-between">
          <div><span class="text-xs font-bold text-sage">當日天氣</span><div class="font-serif text-xl sm:text-2xl font-bold text-ink mb-2">晴朗 · 午後炎熱</div><p class="text-xs sm:text-sm text-inkLight">晴天午後炎熱，沿運河走進 Frómista。</p></div>
          <div class="mt-4 pt-3 border-t border-sage/20 text-xs text-sage">25 km · 徒步</div>
        </div>
        <div class="md:col-span-7 journal-card rounded-2xl p-4 flex flex-col">
          <div class="flex items-center justify-between mb-2.5"><span class="text-xs font-bold tracking-wider text-sage uppercase">🗺️ 線路地圖</span><span class="text-xs text-inkLight">點擊放大</span></div>
          <button type="button" class="day4-art" aria-label="放大 Day 9 路線圖"><img src="assets/route_day9.jpeg" alt="Castrojeriz → Frómista" loading="lazy" decoding="async"></button>
          <p class="day4-route-caption"><strong>Day 9 路線：</strong>Castrojeriz → Frómista</p>
        </div>
      </div>
      <div class="mb-4 flex items-center gap-2 reveal"><span class="text-xs font-bold tracking-wider text-inkLight uppercase">📝 具體的細節與花費</span><div class="flex-1 h-px bg-ink/10"></div></div>
      <div class="day4-timeline relative pl-6 sm:pl-10 space-y-5"><div class="absolute left-[11px] sm:left-[19px] top-4 bottom-4 w-0.5 timeline-line"></div></div>
      <div class="day4-cost mt-8 journal-card rounded-2xl p-5 bg-sageLight/40 border-sage/20 reveal">
        <h4 class="font-serif font-bold text-ink mb-3.5">🧾 Day 9 花費明細</h4><p>庇護所 16€ · 晚餐套餐 16€ · 已知合計 32€</p>
      </div>`;
    heading.className='font-serif text-2xl sm:text-3xl font-bold text-ink';
    section.querySelector('.day4-title').replaceWith(heading);section.prepend(back);
    const highlights=make('div',undefined,'entry-highlights early-highlights');
    highlights.append(make('h3','當日重點'));const points=make('ul');
    [["路線","Castrojeriz → Frómista · 25 km"],["旅記","沿著運河走進 Frómista，從孤獨的高原到與 Ed 一家共進晚餐。"]].forEach(([label,copy])=>{const li=make('li');li.append(make('strong',label+' · '),document.createTextNode(copy));points.append(li);});
    highlights.append(points);section.querySelector('.day4-heading')?.after(highlights);
    const art=section.querySelectorAll('.day4-art');
    art[0].addEventListener('click',()=>window.openLightbox('assets/day9.jpeg','Day 9 · 12/29 每日插畫','冬日旅記插畫'));
    art[1].addEventListener('click',()=>window.openLightbox('assets/route_day9.jpeg','Day 9 · 12/29 線路地圖','Castrojeriz → Frómista'));
    const timeline=section.querySelector('.day4-timeline');
    const events=entry.story===dec29.story?[["清晨","冰棒般的衣物","供暖停後，毛巾和衣物幾乎凍住。吃青菜、雞蛋、牛奶和麵包，帶兩顆蛋上路。"],["途中","廣角與自拍","獨行時學會自拍，廣角鏡頭意外合適。處理公事，也接到女兒們的電話。"],["午後","追上六人小隊","頂著烈日聽音樂前進，花一小時追上才知道是一家人出遊。"],["抵達前","Frómista 運河","沿長長的運河前行，風景漂亮，拍了很多照片。"],["晚餐","與 Ed 一家相聚","16 歐套餐有伊比利豬排、甜點與酒。聊到快九點，交換 WhatsApp，約好亞洲見。"]]:[['旅記','當天故事',entry.story]];
    events.forEach(([time,title,copy])=>{
      const row=make('div',undefined,'relative');
      row.innerHTML='<div class="day4-dot"></div><div class="journal-card rounded-2xl p-4 sm:p-5"><div class="flex items-center gap-2 mb-1.5"><span class="font-serif font-bold text-sage text-lg"></span><h3 class="font-bold text-ink"></h3></div><p class="text-inkLight text-sm sm:text-base leading-relaxed"></p></div>';
      row.querySelector('span').textContent=time;row.querySelector('h3').textContent=title;row.querySelector('p').textContent=copy;timeline.append(row);
    });
    if(files.length){
      const gallery=make('div',undefined,'day-photo-gallery');gallery.append(make('h3','當天照片'));
      const grid=make('div',undefined,'photo-grid'), items=files.map((f,i)=>({src:photoSrc(f),title:'Day 9 · 照片 '+(i+1),caption:'原始旅途照片'}));
      items.forEach((item,i)=>{const b=make('button');b.type='button';const img=make('img');img.src=item.src;img.alt=item.title;img.loading='lazy';b.append(img);b.addEventListener('click',()=>window.openPhotoGallery(items,i));grid.append(b);});
      gallery.append(grid);section.append(gallery);
    }
    const original=make('details',undefined,'original-notes');original.append(make('summary','查看完整旅記 · Day 9'),make('div',entry.story,'entry-story'));section.append(original);
    if(entry.reflection)section.append(make('h3','當天感悟'),make('p',entry.reflection,'entry-story'));
  }

  function updatePrologueStats() {
    const target=$('prologue-record-stats');if(!target)return;
    const known=new Map([
      ['day-1',{distance:30,climb:1500}],
      ['day-2',{distance:24,climb:600}],
      ['day-3',{distance:22,climb:500}]
    ]);
    for(const [key,entry] of entries) {
      const first=['date-12-21','date-12-22','date-12-23'].indexOf(key);
      const normalized=first>=0?'day-'+(first+1):key;
      if(dates.slice(3).some(d=>dateKey(d)===normalized)||known.has(normalized))
        known.set(normalized,entry);
    }
    const sum=field=>[...known.values()].reduce((n,e)=>n+(typeof e[field]==='number'&&Number.isFinite(e[field])&&e[field]>=0?e[field]:0),0);
    const euros=[...document.querySelectorAll('#budget [data-known-euros]')].reduce((n,e)=>n+Math.round(Number(e.dataset.knownEuros)*100),0)/100;
    const format=n=>n.toLocaleString('en-US',{maximumFractionDigits:1});
    target.textContent='已记录 '+known.size+' 日 · 已知里程 '+format(sum('distance'))+' km+ · 已知爬升 '+format(sum('climb'))+' m+ · 已知花费 '+euros.toFixed(2)+'€+';
  }
  function renderEntries() {
    updatePrologueStats();
    const day5Route=document.querySelector('[data-route-day="date-12-25"]');
    if(day5Route && entries.has('date-12-25')){
      day5Route.disabled=false;day5Route.textContent='05 · Logroño · Nájera';day5Route.removeAttribute('title');
    }
    document.querySelectorAll('.dynamic-entry,.dynamic-card').forEach(el=>el.remove());
    const grid=document.querySelector('.journey-grid');
    dates.slice(3).forEach(date=>{
      const key=dateKey(date), entry=entries.get(key);
      let marker=document.querySelector('[data-date-key="'+key+'"]');
      if(marker){
        const replacement=make(entry?'button':'span',date+(entry?'':' · 待补'));
        replacement.dataset.dateKey=key;
        if(entry){replacement.type='button';replacement.addEventListener('click',()=>showEntry(key));}
        marker.replaceWith(replacement);
      }
      if(!entry && key==='date-12-25'){
        const placeholder=make('div',undefined,'journey-card dynamic-card day-placeholder');
        placeholder.setAttribute('aria-label','Day 5 · 12/25 · 旅記待補');
        const frame=make('span',undefined,'journey-image');
        frame.append(make('span','旅記待補','image-placeholder'));
        const body=make('span',undefined,'journey-card-body');
        body.append(make('span','DAY 5 · 12/25','journey-date'),
          make('span','暫無旅記','journey-route'));
        placeholder.append(frame,body);grid.append(placeholder);
      }
      if(!entry)return;
      const files=photoLinks.filter(l=>l.day===key).map(l=>l.file);
      const card=make('a',undefined,'journey-card dynamic-card');card.href='#entry-'+key;
      const frame=make('span',undefined,'journey-image');
      if(key===jan1.day || key===dec31.day || key===dec30.day || files.length || key===dec24.day || key===dec25.day || key===dec26.day || key===dec27.day || key===dec28.day || key===dec29.day){const img=make('img');img.src=key===jan1.day?'assets/day12.jpeg':key===dec31.day?'assets/day11.jpeg':key===dec30.day?'assets/day10.jpeg':key===dec28.day?'assets/day8.jpeg':key===dec29.day?'assets/day9.jpeg':key===dec27.day?'assets/day7.jpeg':key===dec25.day?'assets/day5.jpeg':key===dec26.day?'assets/day6.jpeg':key===dec24.day?'assets/day4.jpeg':photoSrc(files[0]);img.alt=key===dec24.day?'12月24日旅記插畫':entry.title;img.loading='lazy';frame.append(img);}
      else frame.append(make('span','照片待关联','image-placeholder'));
      const body=make('span',undefined,'journey-card-body');
      const dayNumber=dates.indexOf(date)+1;
      card.dataset.day='day'+dayNumber;
      const routeTitle=entry.title;
      body.append(make('span','DAY '+dayNumber+' · '+date,'journey-date'),make('span',routeTitle,'journey-route'));
      if(entry.distance!==null)body.append(make('span',entry.distance+' km','journey-distance'));
      body.append(make('span',entry.story===jan1.story?jan1.summary:entry.story===dec31.story?dec31.summary:entry.story===dec30.story?dec30.summary:entry.story===dec28.story?dec28.summary:entry.story===dec29.story?dec29.summary:entry.story===dec27.story?dec27.summary:entry.story===dec25.story?dec25.summary:entry.story===dec26.story?dec26.summary:entry.story===dec24.story?dec24.summary:[entry.start,entry.end].filter(Boolean).join(' → '),'journey-summary'),make('span','閱讀當天旅記 →','journey-action'));
      card.append(frame,body);
      card.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();showEntry(key);});
      grid.append(card);
      const section=make('section',undefined,'day-section dynamic-entry film-section');section.id='entry-'+key;section.hidden=true;
      const back=make('button','← 返回每日旅程','journey-back');back.type='button';back.addEventListener('click',()=>window.navigateJournalDay(null));
      const heading=make('h2',entry.title,'film-title');heading.tabIndex=-1;
      if(key===dec28.day){buildDay8Layout(section,back,heading,entry,files);document.getElementById('day-1').before(section);return;}
      if(key===jan1.day){document.getElementById('day-1').before(section);buildDay12Layout(section,back,heading,entry,files);return;}
      if(key===dec31.day){document.getElementById('day-1').before(section);buildDay11Layout(section,back,heading,entry,files);return;}
      if(key===dec30.day){buildDay10Layout(section,back,heading,entry,files);document.getElementById('day-1').before(section);return;}
      if(key===dec29.day){buildDay9Layout(section,back,heading,entry,files);document.getElementById('day-1').before(section);return;}
      if(key===dec27.day){buildDay7Layout(section,back,heading,entry,files);document.getElementById('day-1').before(section);return;}
      if(key===dec25.day){buildDay5Layout(section,back,heading,entry,files);document.getElementById('day-1').before(section);return;}
      if(key===dec26.day){buildDay6Layout(section,back,heading,entry,files);document.getElementById('day-1').before(section);return;}
      if(key===dec24.day){
        buildDay4Layout(section,back,heading,entry,files);
        document.getElementById('day-1').before(section);return;
      }
      section.append(back,make('div',date+' · '+entry.kind,'film-eyebrow'),heading);
      section.append(make('p',[entry.start,entry.end].filter(Boolean).join(' → '),'film-lead'));
      const metrics=[];
      if(entry.distance!==null)metrics.push(entry.distance+' km');
      if(entry.climb!==null)metrics.push('爬升 '+entry.climb+' m');
      if(entry.minutes!==null)metrics.push('行走 '+entry.minutes+' 分钟');
      if(metrics.length)section.append(make('p',metrics.join(' · '),'record-stats'));
      const mapButton=make('button','查看当天路线 →','journey-back');mapButton.type='button';
      mapButton.addEventListener('click',()=>{ensureOption(key);select.value=key;schematic[key]=[entry.start,entry.end].filter(Boolean);renderRoute();location.hash='route';});
      section.append(mapButton);
      if(files.length){
        const items=files.map((file,i)=>({src:photoSrc(file),title:date+' · 照片 '+(i+1),caption:'原始旅途照片'}));
        const gallery=make('div',undefined,'photo-grid');
        items.forEach((item,i)=>{const b=make('button');b.type='button';const img=make('img');img.src=item.src;img.alt=item.title;img.loading='lazy';b.append(img);b.addEventListener('click',()=>window.openPhotoGallery(items,i));gallery.append(b);});
        section.append(make('h3','当天照片'),gallery);
      }else section.append(make('p','当天照片待关联。','film-lead'));
      section.append(make('h3','当天旅记'),make('p',entry.story,'entry-story'));
      if(entry.reflection)section.append(make('h3','当天感悟'),make('p',entry.reflection,'entry-story'));
      document.getElementById('day-1').before(section);
    });
    syncEntryHash(false);
  }
  function showEntry(key, update=true, scroll=true) {
    const section=$('entry-'+key);if(!section)return;
    window.showJournalIndex();
    document.querySelectorAll('.dynamic-entry').forEach(el=>{el.hidden=el!==section;});
    if(update&&location.hash!=='#entry-'+key)history.pushState(null,'','#entry-'+key);
    if(scroll){section.scrollIntoView({behavior:'instant',block:'start'});section.querySelector('h2').focus({preventScroll:true});}
  }
  function syncEntryHash(scroll=true) {
    const hash=location.hash.slice(1);
    if(hash.startsWith('entry-'))showEntry(hash.slice(6),false,scroll);
    else document.querySelectorAll('.dynamic-entry').forEach(el=>{el.hidden=true;});
  }
  window.addEventListener('journey:change',()=>document.querySelectorAll('.dynamic-entry').forEach(el=>{el.hidden=true;}));
  window.addEventListener('hashchange',()=>syncEntryHash());
  function fillEntry() {
    const entry=entries.get($('entry-date').value);
    ['kind','title','start','end','distance','climb','minutes','story','reflection'].forEach(key=>{
      $('entry-'+key).value=entry?.[key] ?? (key==='kind'?'徒步':'');
    });
  }
  async function loadEntries() {
    try{
      const rows=await request('entries');entries.clear();entries.set(jan1.day,jan1);entries.set(dec31.day,dec31);entries.set(dec30.day,dec30);entries.set(dec24.day,dec24);entries.set(dec25.day,dec25);entries.set(dec26.day,dec26);entries.set(dec27.day,dec27);entries.set(dec28.day,dec28);entries.set(dec29.day,dec29);
      rows.forEach(e=>{entries.set(e.day,e);schematic[e.day]=[e.start,e.end].filter(Boolean);
        dayLabels[e.day]=e.day===dec25.day?'12/25 · Day 5 · Logroño → Nájera':e.day.slice(5).replace('-', '/')+' · '+e.kind;ensureOption(e.day);
        [...select.options].filter(o=>o.value===e.day).forEach(o=>{o.textContent=routeOptionLabel(e.day);});
      });
      renderEntries();fillEntry();
    }catch{/* Published entries remain available without the service. */}
  }
  $('entry-date').addEventListener('change',fillEntry);
  $('entry-form').addEventListener('submit',async e=>{
    e.preventDefault();
    const entry={day:$('entry-date').value};
    ['kind','title','start','end','story','reflection'].forEach(key=>{entry[key]=$('entry-'+key).value.trim();});
    ['distance','climb','minutes'].forEach(key=>{const value=$('entry-'+key).value;entry[key]=value===''?null:Number(value);});
    try{await request('admin/entry','POST',entry,$('admin-token').value);$('admin-status').textContent='旅记已保存，原记录已备份。';await loadEntries();}
    catch(error){$('admin-status').textContent=error.message;}
  });
  dayLabels[dec25.day]='12/25 · Day 5 · Logroño → Nájera';ensureOption(dec25.day);schematic[dec25.day]=[dec25.start,dec25.end];
  dayLabels[dec24.day]='12/24 · Day 4';
  ensureOption(dec24.day);
  dayLabels[dec26.day]='12/26 · Day 6';ensureOption(dec26.day);
  schematic[dec26.day]=[dec26.start,dec26.end];
  dayLabels[dec27.day]='12/27 · Day 7';ensureOption(dec27.day);schematic[dec27.day]=[dec27.start,dec27.end];
  dayLabels[jan1.day]='1/1 · Day 12';ensureOption(jan1.day);schematic[jan1.day]=[jan1.start,'Mansilla de las Mulas',jan1.end];
  dayLabels[dec31.day]='12/31 · Day 11';ensureOption(dec31.day);schematic[dec31.day]=[dec31.start,'Sahagún',dec31.end];
  dayLabels[dec30.day]='12/30 · Day 10';ensureOption(dec30.day);schematic[dec30.day]=[dec30.start,'Carrión de los Condes',dec30.end];
  dayLabels[dec29.day]="12/29 · Day 9";ensureOption(dec29.day);schematic[dec29.day]=[dec29.start,dec29.end];
  dayLabels[dec28.day]="12/28 · Day 8";ensureOption(dec28.day);schematic[dec28.day]=[dec28.start,dec28.end];
  schematic[dec24.day]=[dec24.start,dec24.end];
  renderEntries();fillEntry();
  loadEntries();
  renderDayPhotos();
  loadPhotos();
  renderWishes();
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  document.querySelectorAll('.film-nav a,.hero-link').forEach(link=>link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const target=document.getElementById(link.hash.slice(1));if(!target)return;
    event.preventDefault();
    if(location.hash!==link.hash){
      const oldURL=location.href;history.pushState(null,'',link.hash);
      window.dispatchEvent(new HashChangeEvent('hashchange',{oldURL,newURL:location.href}));
    }
    target.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
  }));
  if('IntersectionObserver' in window&&!reduced.matches){
    const observer=new IntersectionObserver(items=>items.forEach(item=>{
      if(item.isIntersecting){item.target.classList.add('film-enter');observer.unobserve(item.target);}
    }),{threshold:.06});
    document.querySelectorAll('.film-section').forEach(el=>observer.observe(el));
  }
})();

// Hiragana data: character sets grouped by category
const HIRAGANA_BASIC = [
  ["あ","a"],["い","i"],["う","u"],["え","e"],["お","o"],
  ["か","ka"],["き","ki"],["く","ku"],["け","ke"],["こ","ko"],
  ["さ","sa"],["し","shi"],["す","su"],["せ","se"],["そ","so"],
  ["た","ta"],["ち","chi"],["つ","tsu"],["て","te"],["と","to"],
  ["な","na"],["に","ni"],["ぬ","nu"],["ね","ne"],["の","no"],
  ["は","ha"],["ひ","hi"],["ふ","fu"],["へ","he"],["ほ","ho"],
  ["ま","ma"],["み","mi"],["む","mu"],["め","me"],["も","mo"],
  ["や","ya"],["ゆ","yu"],["よ","yo"],
  ["ら","ra"],["り","ri"],["る","ru"],["れ","re"],["ろ","ro"],
  ["わ","wa"],["を","wo"],["ん","n"],
];

const HIRAGANA_DAKUTEN = [
  ["が","ga"],["ぎ","gi"],["ぐ","gu"],["げ","ge"],["ご","go"],
  ["ざ","za"],["じ","ji"],["ず","zu"],["ぜ","ze"],["ぞ","zo"],
  ["だ","da"],["ぢ","ji"],["づ","zu"],["で","de"],["ど","do"],
  ["ば","ba"],["び","bi"],["ぶ","bu"],["べ","be"],["ぼ","bo"],
  ["ぱ","pa"],["ぴ","pi"],["ぷ","pu"],["ぺ","pe"],["ぽ","po"],
];

const HIRAGANA_YOON = [
  ["きゃ","kya"],["きゅ","kyu"],["きょ","kyo"],
  ["しゃ","sha"],["しゅ","shu"],["しょ","sho"],
  ["ちゃ","cha"],["ちゅ","chu"],["ちょ","cho"],
  ["にゃ","nya"],["にゅ","nyu"],["にょ","nyo"],
  ["ひゃ","hya"],["ひゅ","hyu"],["ひょ","hyo"],
  ["みゃ","mya"],["みゅ","myu"],["みょ","myo"],
  ["りゃ","rya"],["りゅ","ryu"],["りょ","ryo"],
  ["ぎゃ","gya"],["ぎゅ","gyu"],["ぎょ","gyo"],
  ["じゃ","ja"],["じゅ","ju"],["じょ","jo"],
  ["びゃ","bya"],["びゅ","byu"],["びょ","byo"],
  ["ぴゃ","pya"],["ぴゅ","pyu"],["ぴょ","pyo"],
];

// Rows for the reading chart (basic gojuon layout, column-first order aeiou)
const BASIC_ROWS = [
  { label: "a-row", items: HIRAGANA_BASIC.slice(0,5) },
  { label: "ka", items: HIRAGANA_BASIC.slice(5,10) },
  { label: "sa", items: HIRAGANA_BASIC.slice(10,15) },
  { label: "ta", items: HIRAGANA_BASIC.slice(15,20) },
  { label: "na", items: HIRAGANA_BASIC.slice(20,25) },
  { label: "ha", items: HIRAGANA_BASIC.slice(25,30) },
  { label: "ma", items: HIRAGANA_BASIC.slice(30,35) },
  { label: "ya", items: [HIRAGANA_BASIC[35], null, HIRAGANA_BASIC[36], null, HIRAGANA_BASIC[37]] },
  { label: "ra", items: HIRAGANA_BASIC.slice(38,43) },
  { label: "wa", items: [HIRAGANA_BASIC[43], null, null, null, HIRAGANA_BASIC[44]] },
  { label: "n", items: [HIRAGANA_BASIC[45], null, null, null, null] },
];

const DAKUTEN_ROWS = [
  { label: "ga", items: HIRAGANA_DAKUTEN.slice(0,5) },
  { label: "za", items: HIRAGANA_DAKUTEN.slice(5,10) },
  { label: "da", items: HIRAGANA_DAKUTEN.slice(10,15) },
  { label: "ba", items: HIRAGANA_DAKUTEN.slice(15,20) },
  { label: "pa", items: HIRAGANA_DAKUTEN.slice(20,25) },
];

const YOON_ROWS = [
  { label: "kya", items: HIRAGANA_YOON.slice(0,3) },
  { label: "sha", items: HIRAGANA_YOON.slice(3,6) },
  { label: "cha", items: HIRAGANA_YOON.slice(6,9) },
  { label: "nya", items: HIRAGANA_YOON.slice(9,12) },
  { label: "hya", items: HIRAGANA_YOON.slice(12,15) },
  { label: "mya", items: HIRAGANA_YOON.slice(15,18) },
  { label: "rya", items: HIRAGANA_YOON.slice(18,21) },
  { label: "gya", items: HIRAGANA_YOON.slice(21,24) },
  { label: "ja", items: HIRAGANA_YOON.slice(24,27) },
  { label: "bya", items: HIRAGANA_YOON.slice(27,30) },
  { label: "pya", items: HIRAGANA_YOON.slice(30,33) },
];

// Katakana: same sounds as hiragana, used mainly for foreign loanwords.
const KATAKANA_BASIC = [
  ["ア","a"],["イ","i"],["ウ","u"],["エ","e"],["オ","o"],
  ["カ","ka"],["キ","ki"],["ク","ku"],["ケ","ke"],["コ","ko"],
  ["サ","sa"],["シ","shi"],["ス","su"],["セ","se"],["ソ","so"],
  ["タ","ta"],["チ","chi"],["ツ","tsu"],["テ","te"],["ト","to"],
  ["ナ","na"],["ニ","ni"],["ヌ","nu"],["ネ","ne"],["ノ","no"],
  ["ハ","ha"],["ヒ","hi"],["フ","fu"],["ヘ","he"],["ホ","ho"],
  ["マ","ma"],["ミ","mi"],["ム","mu"],["メ","me"],["モ","mo"],
  ["ヤ","ya"],["ユ","yu"],["ヨ","yo"],
  ["ラ","ra"],["リ","ri"],["ル","ru"],["レ","re"],["ロ","ro"],
  ["ワ","wa"],["ヲ","wo"],["ン","n"],
];

const KATAKANA_DAKUTEN = [
  ["ガ","ga"],["ギ","gi"],["グ","gu"],["ゲ","ge"],["ゴ","go"],
  ["ザ","za"],["ジ","ji"],["ズ","zu"],["ゼ","ze"],["ゾ","zo"],
  ["ダ","da"],["ヂ","ji"],["ヅ","zu"],["デ","de"],["ド","do"],
  ["バ","ba"],["ビ","bi"],["ブ","bu"],["ベ","be"],["ボ","bo"],
  ["パ","pa"],["ピ","pi"],["プ","pu"],["ペ","pe"],["ポ","po"],
];

const KATAKANA_YOON = [
  ["キャ","kya"],["キュ","kyu"],["キョ","kyo"],
  ["シャ","sha"],["シュ","shu"],["ショ","sho"],
  ["チャ","cha"],["チュ","chu"],["チョ","cho"],
  ["ニャ","nya"],["ニュ","nyu"],["ニョ","nyo"],
  ["ヒャ","hya"],["ヒュ","hyu"],["ヒョ","hyo"],
  ["ミャ","mya"],["ミュ","myu"],["ミョ","myo"],
  ["リャ","rya"],["リュ","ryu"],["リョ","ryo"],
  ["ギャ","gya"],["ギュ","gyu"],["ギョ","gyo"],
  ["ジャ","ja"],["ジュ","ju"],["ジョ","jo"],
  ["ビャ","bya"],["ビュ","byu"],["ビョ","byo"],
  ["ピャ","pya"],["ピュ","pyu"],["ピョ","pyo"],
];

const KATAKANA_ALL = KATAKANA_BASIC.concat(KATAKANA_DAKUTEN, KATAKANA_YOON);

const KATAKANA_BASIC_ROWS = [
  { label: "a-row", items: KATAKANA_BASIC.slice(0,5) },
  { label: "ka", items: KATAKANA_BASIC.slice(5,10) },
  { label: "sa", items: KATAKANA_BASIC.slice(10,15) },
  { label: "ta", items: KATAKANA_BASIC.slice(15,20) },
  { label: "na", items: KATAKANA_BASIC.slice(20,25) },
  { label: "ha", items: KATAKANA_BASIC.slice(25,30) },
  { label: "ma", items: KATAKANA_BASIC.slice(30,35) },
  { label: "ya", items: [KATAKANA_BASIC[35], null, KATAKANA_BASIC[36], null, KATAKANA_BASIC[37]] },
  { label: "ra", items: KATAKANA_BASIC.slice(38,43) },
  { label: "wa", items: [KATAKANA_BASIC[43], null, null, null, KATAKANA_BASIC[44]] },
  { label: "n", items: [KATAKANA_BASIC[45], null, null, null, null] },
];

const KATAKANA_DAKUTEN_ROWS = [
  { label: "ga", items: KATAKANA_DAKUTEN.slice(0,5) },
  { label: "za", items: KATAKANA_DAKUTEN.slice(5,10) },
  { label: "da", items: KATAKANA_DAKUTEN.slice(10,15) },
  { label: "ba", items: KATAKANA_DAKUTEN.slice(15,20) },
  { label: "pa", items: KATAKANA_DAKUTEN.slice(20,25) },
];

const KATAKANA_YOON_ROWS = [
  { label: "kya", items: KATAKANA_YOON.slice(0,3) },
  { label: "sha", items: KATAKANA_YOON.slice(3,6) },
  { label: "cha", items: KATAKANA_YOON.slice(6,9) },
  { label: "nya", items: KATAKANA_YOON.slice(9,12) },
  { label: "hya", items: KATAKANA_YOON.slice(12,15) },
  { label: "mya", items: KATAKANA_YOON.slice(15,18) },
  { label: "rya", items: KATAKANA_YOON.slice(18,21) },
  { label: "gya", items: KATAKANA_YOON.slice(21,24) },
  { label: "ja", items: KATAKANA_YOON.slice(24,27) },
  { label: "bya", items: KATAKANA_YOON.slice(27,30) },
  { label: "pya", items: KATAKANA_YOON.slice(30,33) },
];

// Sentences using real kanji, with furigana (hiragana reading) attached to each
// kanji segment so the reading shows above the kanji as ruby text.
// Each entry: { segments: [{t: text, f?: furigana}], romaji, english }
// A segment without `f` is plain kana/punctuation and is rendered as-is.
const SENTENCES = [
  { segments: [{ t: "こんにちは" }], romaji: "konnichiwa", english: "Hello. / Good afternoon." },
  { segments: [{ t: "おはよう" }], romaji: "ohayou", english: "Good morning." },
  { segments: [{ t: "ありがとう" }], romaji: "arigatou", english: "Thank you." },
  { segments: [{ t: "私", f: "わたし" }, { t: "は" }, { t: "学生", f: "がくせい" }, { t: "です" }],
    romaji: "watashi wa gakusei desu", english: "I am a student." },
  { segments: [{ t: "これは" }, { t: "本", f: "ほん" }, { t: "です" }],
    romaji: "kore wa hon desu", english: "This is a book." },
  { segments: [{ t: "あれは" }, { t: "猫", f: "ねこ" }, { t: "です" }],
    romaji: "are wa neko desu", english: "That is a cat." },
  { segments: [{ t: "今日", f: "きょう" }, { t: "は" }, { t: "暑", f: "あつ" }, { t: "いです" }],
    romaji: "kyou wa atsui desu", english: "Today is hot." },
  { segments: [{ t: "私", f: "わたし" }, { t: "は" }, { t: "日本語", f: "にほんご" }, { t: "を" }, { t: "勉強", f: "べんきょう" }, { t: "します" }],
    romaji: "watashi wa nihongo o benkyou shimasu", english: "I study Japanese." },
  { segments: [{ t: "毎日", f: "まいにち" }, { t: "コーヒーを" }, { t: "飲", f: "の" }, { t: "みます" }],
    romaji: "mainichi koohii o nomimasu", english: "I drink coffee every day." },
  { segments: [{ t: "学校", f: "がっこう" }, { t: "は" }, { t: "遠", f: "とお" }, { t: "いです" }],
    romaji: "gakkou wa tooi desu", english: "The school is far." },
  { segments: [{ t: "犬", f: "いぬ" }, { t: "が" }, { t: "好", f: "す" }, { t: "きです" }],
    romaji: "inu ga suki desu", english: "I like dogs." },
  { segments: [{ t: "今", f: "いま" }, { t: "何時", f: "なんじ" }, { t: "ですか" }],
    romaji: "ima nanji desu ka", english: "What time is it now?" },
  { segments: [{ t: "これはいくらですか" }],
    romaji: "kore wa ikura desu ka", english: "How much is this?" },
  { segments: [{ t: "明日", f: "あした" }, { t: "は" }, { t: "雨", f: "あめ" }, { t: "です" }],
    romaji: "ashita wa ame desu", english: "Tomorrow it will rain." },
  { segments: [{ t: "私", f: "わたし" }, { t: "の" }, { t: "名前", f: "なまえ" }, { t: "は" }, { t: "田中", f: "たなか" }, { t: "です" }],
    romaji: "watashi no namae wa tanaka desu", english: "My name is Tanaka." },
  { segments: [{ t: "寿司", f: "すし" }, { t: "が" }, { t: "食", f: "た" }, { t: "べたいです" }],
    romaji: "sushi ga tabetai desu", english: "I want to eat sushi." },
  { segments: [{ t: "ここに" }, { t: "座", f: "すわ" }, { t: "ってもいいですか" }],
    romaji: "koko ni suwattemo ii desu ka", english: "May I sit here?" },
  { segments: [{ t: "図書館", f: "としょかん" }, { t: "はどこですか" }],
    romaji: "toshokan wa doko desu ka", english: "Where is the library?" },
  { segments: [{ t: "音楽", f: "おんがく" }, { t: "を" }, { t: "聞", f: "き" }, { t: "きます" }],
    romaji: "ongaku o kikimasu", english: "I listen to music." },
  { segments: [{ t: "日本", f: "にほん" }, { t: "へ" }, { t: "行", f: "い" }, { t: "きたいです" }],
    romaji: "nihon e ikitai desu", english: "I want to go to Japan." },
];

// Short two-person dialogues for conversation practice.
// Each conversation: { title, lines: [{ speaker: "A"|"B", segments, romaji, english }] }
const CONVERSATIONS = [
  {
    title: "Pozdrav", titleEn: "Greeting",
    lines: [
      { speaker: "A", segments: [{ t: "こんにちは。" }],
        romaji: "konnichiwa.", english: "Hello." },
      { speaker: "B", segments: [{ t: "こんにちは。" }, { t: "元気", f: "げんき" }, { t: "ですか。" }],
        romaji: "konnichiwa. genki desu ka.", english: "Hello. How are you?" },
      { speaker: "A", segments: [{ t: "元気", f: "げんき" }, { t: "です。あなたは？" }],
        romaji: "genki desu. anata wa?", english: "I'm fine. And you?" },
      { speaker: "B", segments: [{ t: "私", f: "わたし" }, { t: "も" }, { t: "元気", f: "げんき" }, { t: "です。" }],
        romaji: "watashi mo genki desu.", english: "I'm fine too." },
    ],
  },
  {
    title: "Seznámení", titleEn: "Introductions",
    lines: [
      { speaker: "A", segments: [{ t: "初", f: "はじ" }, { t: "めまして。" }, { t: "私", f: "わたし" }, { t: "は" }, { t: "田中", f: "たなか" }, { t: "です。" }],
        romaji: "hajimemashite. watashi wa tanaka desu.", english: "Nice to meet you. I'm Tanaka." },
      { speaker: "B", segments: [{ t: "初", f: "はじ" }, { t: "めまして。" }, { t: "私", f: "わたし" }, { t: "は" }, { t: "スミスです。よろしくお" }, { t: "願", f: "ねが" }, { t: "いします。" }],
        romaji: "hajimemashite. watashi wa sumisu desu. yoroshiku onegai shimasu.", english: "Nice to meet you. I'm Smith. Pleased to meet you." },
      { speaker: "A", segments: [{ t: "こちらこそ、よろしくお" }, { t: "願", f: "ねが" }, { t: "いします。" }],
        romaji: "kochira koso, yoroshiku onegai shimasu.", english: "Likewise, pleased to meet you." },
    ],
  },
  {
    title: "V kavárně", titleEn: "At the coffee shop",
    lines: [
      { speaker: "A", segments: [{ t: "いらっしゃいませ。" }, { t: "何", f: "なに" }, { t: "にしますか。" }],
        romaji: "irasshaimase. nani ni shimasu ka.", english: "Welcome! What would you like?" },
      { speaker: "B", segments: [{ t: "コーヒーをお" }, { t: "願", f: "ねが" }, { t: "いします。" }],
        romaji: "koohii o onegai shimasu.", english: "Coffee, please." },
      { speaker: "A", segments: [{ t: "かしこまりました。" }, { t: "三百円", f: "さんびゃくえん" }, { t: "です。" }],
        romaji: "kashikomarimashita. sanbyaku en desu.", english: "Certainly. That's 300 yen." },
      { speaker: "B", segments: [{ t: "ありがとうございます。" }],
        romaji: "arigatou gozaimasu.", english: "Thank you." },
    ],
  },
  {
    title: "Cesta do knihovny", titleEn: "The way to the library",
    lines: [
      { speaker: "A", segments: [{ t: "すみません、" }, { t: "図書館", f: "としょかん" }, { t: "はどこですか。" }],
        romaji: "sumimasen, toshokan wa doko desu ka.", english: "Excuse me, where is the library?" },
      { speaker: "B", segments: [{ t: "あそこです。まっすぐ" }, { t: "行", f: "い" }, { t: "ってください。" }],
        romaji: "asoko desu. massugu itte kudasai.", english: "It's over there. Please go straight." },
      { speaker: "A", segments: [{ t: "ありがとうございます。" }],
        romaji: "arigatou gozaimasu.", english: "Thank you." },
      { speaker: "B", segments: [{ t: "どういたしまして。" }],
        romaji: "dou itashimashite.", english: "You're welcome." },
    ],
  },
  {
    title: "Plány na víkend", titleEn: "Weekend plans",
    lines: [
      { speaker: "A", segments: [{ t: "週末", f: "しゅうまつ" }, { t: "、" }, { t: "何", f: "なに" }, { t: "をしますか。" }],
        romaji: "shuumatsu, nani o shimasu ka.", english: "What are you doing this weekend?" },
      { speaker: "B", segments: [{ t: "友達", f: "ともだち" }, { t: "と" }, { t: "映画", f: "えいが" }, { t: "を" }, { t: "見", f: "み" }, { t: "ます。" }],
        romaji: "tomodachi to eiga o mimasu.", english: "I'm watching a movie with a friend." },
      { speaker: "A", segments: [{ t: "いいですね。" }, { t: "何", f: "なん" }, { t: "の" }, { t: "映画", f: "えいが" }, { t: "ですか。" }],
        romaji: "ii desu ne. nan no eiga desu ka.", english: "Nice. What movie?" },
      { speaker: "B", segments: [{ t: "まだわかりません。" }],
        romaji: "mada wakarimasen.", english: "I don't know yet." },
      { speaker: "A", segments: [{ t: "楽", f: "たの" }, { t: "しんでください。" }],
        romaji: "tanoshinde kudasai.", english: "Have fun." },
      { speaker: "B", segments: [{ t: "ありがとうございます。" }],
        romaji: "arigatou gozaimasu.", english: "Thank you." },
    ],
  },
  {
    title: "Nákup oblečení", titleEn: "Buying clothes",
    lines: [
      { speaker: "A", segments: [{ t: "何", f: "なに" }, { t: "をさがしていますか。" }],
        romaji: "nani o sagashite imasu ka.", english: "What are you looking for?" },
      { speaker: "B", segments: [{ t: "シャツをさがしています。" }],
        romaji: "shatsu o sagashite imasu.", english: "I'm looking for a shirt." },
      { speaker: "A", segments: [{ t: "こちらはいかがですか。" }],
        romaji: "kochira wa ikaga desu ka.", english: "How about this one?" },
      { speaker: "B", segments: [{ t: "いいですね。" }, { t: "試着", f: "しちゃく" }, { t: "してもいいですか。" }],
        romaji: "ii desu ne. shichaku shitemo ii desu ka.", english: "Nice. Can I try it on?" },
      { speaker: "A", segments: [{ t: "もちろんです。" }],
        romaji: "mochiron desu.", english: "Of course." },
    ],
  },
  {
    title: "Telefonát", titleEn: "A phone call",
    lines: [
      { speaker: "A", segments: [{ t: "もしもし、" }, { t: "田中", f: "たなか" }, { t: "です。" }, { t: "今", f: "いま" }, { t: "、" }, { t: "大丈夫", f: "だいじょうぶ" }, { t: "ですか。" }],
        romaji: "moshi moshi, tanaka desu. ima, daijoubu desu ka.", english: "Hello, this is Tanaka. Is now a good time?" },
      { speaker: "B", segments: [{ t: "はい、" }, { t: "大丈夫", f: "だいじょうぶ" }, { t: "です。" }],
        romaji: "hai, daijoubu desu.", english: "Yes, it's fine." },
      { speaker: "A", segments: [{ t: "すみません、" }, { t: "明日", f: "あした" }, { t: "は" }, { t: "忙", f: "いそが" }, { t: "しいです。" }],
        romaji: "sumimasen, ashita wa isogashii desu.", english: "Sorry, I'm busy tomorrow." },
      { speaker: "B", segments: [{ t: "わかりました。また" }, { t: "今度", f: "こんど" }, { t: "。" }],
        romaji: "wakarimashita. mata kondo.", english: "Understood. Some other time." },
    ],
  },
  {
    title: "V restauraci", titleEn: "At the restaurant",
    lines: [
      { speaker: "A", segments: [{ t: "何", f: "なに" }, { t: "を" }, { t: "注文", f: "ちゅうもん" }, { t: "しますか。" }],
        romaji: "nani o chuumon shimasu ka.", english: "What will you order?" },
      { speaker: "B", segments: [{ t: "すみません、" }, { t: "メニューを" }, { t: "見", f: "み" }, { t: "せてください。" }],
        romaji: "sumimasen, menyuu o misete kudasai.", english: "Excuse me, please show me the menu." },
      { speaker: "A", segments: [{ t: "どうぞ。" }],
        romaji: "douzo.", english: "Here you go." },
      { speaker: "B", segments: [{ t: "ラーメンをください。" }],
        romaji: "raamen o kudasai.", english: "Ramen, please." },
      { speaker: "A", segments: [{ t: "少々", f: "しょうしょう" }, { t: "お" }, { t: "待", f: "ま" }, { t: "ちください。" }],
        romaji: "shoushou omachi kudasai.", english: "Please wait a moment." },
    ],
  },
  {
    title: "Malá řeč o počasí", titleEn: "Small talk about the weather",
    lines: [
      { speaker: "A", segments: [{ t: "今日", f: "きょう" }, { t: "は" }, { t: "寒", f: "さむ" }, { t: "いですね。" }],
        romaji: "kyou wa samui desu ne.", english: "It's cold today, isn't it." },
      { speaker: "B", segments: [{ t: "そうですね。" }, { t: "明日", f: "あした" }, { t: "も" }, { t: "寒", f: "さむ" }, { t: "いです。" }],
        romaji: "sou desu ne. ashita mo samui desu.", english: "That's right. Tomorrow will be cold too." },
      { speaker: "A", segments: [{ t: "風邪", f: "かぜ" }, { t: "に" }, { t: "気", f: "き" }, { t: "をつけてください。" }],
        romaji: "kaze ni ki o tsukete kudasai.", english: "Please be careful not to catch a cold." },
      { speaker: "B", segments: [{ t: "ありがとうございます。" }],
        romaji: "arigatou gozaimasu.", english: "Thank you." },
    ],
  },
];

// Sentence-building exercises: put word/particle tokens in the correct order.
// Each entry: { english, romaji, tokens: [ [{t,f}, ...], ... ] } — each token is
// itself a small segments array (so multi-kanji/okurigana tokens keep furigana).
const BUILDER_SENTENCES_HANDCRAFTED = [
  {
    english: "I am a student.",
    romaji: "watashi wa gakusei desu",
    tokens: [
      [{ t: "私", f: "わたし" }],
      [{ t: "は" }],
      [{ t: "学生", f: "がくせい" }],
      [{ t: "です" }],
    ],
  },
  {
    english: "This is a book.",
    romaji: "kore wa hon desu",
    tokens: [
      [{ t: "これ" }],
      [{ t: "は" }],
      [{ t: "本", f: "ほん" }],
      [{ t: "です" }],
    ],
  },
  {
    english: "I like dogs.",
    romaji: "inu ga suki desu",
    tokens: [
      [{ t: "犬", f: "いぬ" }],
      [{ t: "が" }],
      [{ t: "好", f: "す" }, { t: "き" }],
      [{ t: "です" }],
    ],
  },
  {
    english: "I listen to music.",
    romaji: "ongaku o kikimasu",
    tokens: [
      [{ t: "音楽", f: "おんがく" }],
      [{ t: "を" }],
      [{ t: "聞", f: "き" }, { t: "きます" }],
    ],
  },
  {
    english: "I want to go to Japan.",
    romaji: "nihon e ikitai desu",
    tokens: [
      [{ t: "日本", f: "にほん" }],
      [{ t: "へ" }],
      [{ t: "行", f: "い" }, { t: "きたいです" }],
    ],
  },
  {
    english: "My name is Tanaka.",
    romaji: "watashi no namae wa tanaka desu",
    tokens: [
      [{ t: "私", f: "わたし" }],
      [{ t: "の" }],
      [{ t: "名前", f: "なまえ" }],
      [{ t: "は" }],
      [{ t: "田中", f: "たなか" }],
      [{ t: "です" }],
    ],
  },
  {
    english: "The school is far.",
    romaji: "gakkou wa tooi desu",
    tokens: [
      [{ t: "学校", f: "がっこう" }],
      [{ t: "は" }],
      [{ t: "遠", f: "とお" }, { t: "いです" }],
    ],
  },
  {
    english: "I drink coffee.",
    romaji: "koohii o nomimasu",
    tokens: [
      [{ t: "コーヒー" }],
      [{ t: "を" }],
      [{ t: "飲", f: "の" }, { t: "みます" }],
    ],
  },
  {
    english: "I like cats.",
    romaji: "neko ga suki desu",
    tokens: [
      [{ t: "猫", f: "ねこ" }],
      [{ t: "が" }],
      [{ t: "好", f: "す" }, { t: "き" }],
      [{ t: "です" }],
    ],
  },
  {
    english: "It's raining today.",
    romaji: "kyou wa ame desu",
    tokens: [
      [{ t: "今日", f: "きょう" }],
      [{ t: "は" }],
      [{ t: "雨", f: "あめ" }],
      [{ t: "です" }],
    ],
  },
  {
    english: "This is not a cat.",
    romaji: "kore wa neko ja nai desu",
    tokens: [
      [{ t: "これ" }],
      [{ t: "は" }],
      [{ t: "猫", f: "ねこ" }],
      [{ t: "じゃないです" }],
    ],
  },
  {
    english: "What is this?",
    romaji: "kore wa nani desu ka",
    tokens: [
      [{ t: "これ" }],
      [{ t: "は" }],
      [{ t: "何", f: "なに" }],
      [{ t: "ですか" }],
    ],
  },
  {
    english: "Please sit here.",
    romaji: "koko ni suwatte kudasai",
    tokens: [
      [{ t: "ここ" }],
      [{ t: "に" }],
      [{ t: "座", f: "すわ" }, { t: "って" }],
      [{ t: "ください" }],
    ],
  },
  {
    english: "Yesterday was rainy.",
    romaji: "kinou wa ame deshita",
    tokens: [
      [{ t: "昨日", f: "きのう" }],
      [{ t: "は" }],
      [{ t: "雨", f: "あめ" }],
      [{ t: "でした" }],
    ],
  },
  {
    english: "I am a Japanese teacher.",
    romaji: "watashi wa nihongo no sensei desu",
    tokens: [
      [{ t: "私", f: "わたし" }],
      [{ t: "は" }],
      [{ t: "日本語", f: "にほんご" }],
      [{ t: "の" }],
      [{ t: "先生", f: "せんせい" }],
      [{ t: "です" }],
    ],
  },
  {
    english: "I go to school by train every day.",
    romaji: "mainichi densha de gakkou e ikimasu",
    tokens: [
      [{ t: "毎日", f: "まいにち" }],
      [{ t: "電車", f: "でんしゃ" }],
      [{ t: "で" }],
      [{ t: "学校", f: "がっこう" }],
      [{ t: "へ" }],
      [{ t: "行", f: "い" }, { t: "きます" }],
    ],
  },
  {
    english: "I don't want to study today.",
    romaji: "kyou wa benkyou shitakunai desu",
    tokens: [
      [{ t: "今日", f: "きょう" }],
      [{ t: "は" }],
      [{ t: "勉強", f: "べんきょう" }],
      [{ t: "したくないです" }],
    ],
  },
  {
    english: "I like flowers and water.",
    romaji: "hana to mizu ga suki desu",
    tokens: [
      [{ t: "花", f: "はな" }],
      [{ t: "と" }],
      [{ t: "水", f: "みず" }],
      [{ t: "が" }],
      [{ t: "好", f: "す" }, { t: "き" }],
      [{ t: "です" }],
    ],
  },
];

// Bulk-generated sentence-building exercises: a small, hand-verified vocabulary
// (subjects x objects) combined into two grammar patterns that stay correct and
// sensible for every combination — "X likes Y" (X は Y が好きです) and
// "X buys Y" (X は Y を買います, only for physically buyable objects). This lets
// the builder deck scale to hundreds of exercises without hand-typing (and
// risking furigana typos in) each one individually.
const BUILDER_SUBJECTS = [
  { t: "私", f: "わたし", romaji: "watashi", en: "I", thirdPerson: false },
  { t: "あなた", romaji: "anata", en: "you", thirdPerson: false },
  { t: "田中", f: "たなか", romaji: "tanaka", en: "Tanaka", thirdPerson: true },
  { t: "スミス", romaji: "sumisu", en: "Smith", thirdPerson: true },
  { t: "先生", f: "せんせい", romaji: "sensei", en: "the teacher", thirdPerson: true },
  { t: "学生", f: "がくせい", romaji: "gakusei", en: "the student", thirdPerson: true },
  { t: "友達", f: "ともだち", romaji: "tomodachi", en: "my friend", thirdPerson: true },
  { t: "母", f: "はは", romaji: "haha", en: "my mother", thirdPerson: true },
];

const BUILDER_OBJECTS = [
  { t: "猫", f: "ねこ", romaji: "neko", en: "cats", buyable: true },
  { t: "犬", f: "いぬ", romaji: "inu", en: "dogs", buyable: true },
  { t: "本", f: "ほん", romaji: "hon", en: "books", buyable: true },
  { t: "水", f: "みず", romaji: "mizu", en: "water", buyable: true },
  { t: "花", f: "はな", romaji: "hana", en: "flowers", buyable: true },
  { t: "音楽", f: "おんがく", romaji: "ongaku", en: "music", buyable: true },
  { t: "寿司", f: "すし", romaji: "sushi", en: "sushi", buyable: true },
  { t: "コーヒー", romaji: "koohii", en: "coffee", buyable: true },
  { t: "日本語", f: "にほんご", romaji: "nihongo", en: "Japanese", buyable: false },
  { t: "映画", f: "えいが", romaji: "eiga", en: "movies", buyable: true },
  { t: "魚", f: "さかな", romaji: "sakana", en: "fish", buyable: true },
  { t: "りんご", romaji: "ringo", en: "apples", buyable: true },
  { t: "パン", romaji: "pan", en: "bread", buyable: true },
  { t: "たまご", romaji: "tamago", en: "eggs", buyable: true },
  { t: "やさい", romaji: "yasai", en: "vegetables", buyable: true },
  { t: "電車", f: "でんしゃ", romaji: "densha", en: "trains", buyable: false },
  { t: "雨", f: "あめ", romaji: "ame", en: "rain", buyable: false },
  { t: "学校", f: "がっこう", romaji: "gakkou", en: "school", buyable: false },
  { t: "図書館", f: "としょかん", romaji: "toshokan", en: "libraries", buyable: false },
  { t: "日本", f: "にほん", romaji: "nihon", en: "Japan", buyable: false },
];

function builderToken(item) {
  return item.f ? [{ t: item.t, f: item.f }] : [{ t: item.t }];
}
function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function generateBuilderSentences() {
  const generated = [];
  BUILDER_SUBJECTS.forEach(subj => {
    BUILDER_OBJECTS.forEach(obj => {
      // Pattern 1: "X wa Y ga suki desu." — always valid, for any subject/object.
      generated.push({
        english: `${capitalize(subj.en)} ${subj.thirdPerson ? "likes" : "like"} ${obj.en}.`,
        romaji: `${subj.romaji} wa ${obj.romaji} ga suki desu`,
        tokens: [
          builderToken(subj),
          [{ t: "は" }],
          builderToken(obj),
          [{ t: "が" }],
          [{ t: "好", f: "す" }, { t: "き" }],
          [{ t: "です" }],
        ],
      });
      // Pattern 2: "X wa Y o kaimasu." — only for physically buyable objects.
      if (obj.buyable) {
        generated.push({
          english: `${capitalize(subj.en)} ${subj.thirdPerson ? "buys" : "buy"} ${obj.en}.`,
          romaji: `${subj.romaji} wa ${obj.romaji} o kaimasu`,
          tokens: [
            builderToken(subj),
            [{ t: "は" }],
            builderToken(obj),
            [{ t: "を" }],
            [{ t: "買", f: "か" }, { t: "います" }],
          ],
        });
      }
    });
  });
  return generated;
}

const BUILDER_SENTENCES = BUILDER_SENTENCES_HANDCRAFTED.concat(generateBuilderSentences());

// Vocabulary flashcards. Front: emoji + kanji (with furigana). Back: romaji + English.
// Each entry: { emoji, segments, romaji, english }
const FLASHCARDS = [
  { emoji: "🐶", segments: [{ t: "犬", f: "いぬ" }], romaji: "inu", english: "dog",
    czech: "pes", note: "Zvířata se počítají 匹 (ひき): 犬が二匹 = dva psi.",
    example: { segments: [{ t: "犬", f: "いぬ", hl: true }, { t: "が" }, { t: "好", f: "す" }, { t: "きです" }], romaji: "inu ga suki desu", english: "I like dogs." },
    examples: [
      { segments: [{ t: "犬", f: "いぬ", hl: true }, { t: "と" }, { t: "公園", f: "こうえん", g: { romaji: "kouen", text: "park", textEn: "park" } }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít", textEn: "go" } }, { t: "きました" }], romaji: "inu to kouen e ikimashita", english: "I went to the park with the dog." },
      { segments: [{ t: "犬", f: "いぬ", hl: true }, { t: "は" }, { t: "何歳", f: "なんさい", g: { romaji: "nansai", text: "kolik let", textEn: "how old" } }, { t: "です" }, { t: "か" }], romaji: "inu wa nansai desu ka", english: "How old is the dog?" },
    ] },
  { emoji: "🐱", segments: [{ t: "猫", f: "ねこ" }], romaji: "neko", english: "cat",
    czech: "kočka", note: "子猫 (こねこ) = kotě; 猫舌 (ねこじた) = kdo nesnese horké jídlo.",
    example: { segments: [{ t: "猫", f: "ねこ", hl: true }, { t: "が" }, { t: "かわいいです" }], romaji: "neko ga kawaii desu", english: "The cat is cute." },
    examples: [
      { segments: [{ t: "猫", f: "ねこ", hl: true }, { t: "は" }, { t: "魚", f: "さかな", g: { romaji: "sakana", text: "ryba", textEn: "fish" } }, { t: "が" }, { t: "好", f: "す", g: { romaji: "suki", text: "mít rád", textEn: "like" } }, { t: "きです" }], romaji: "neko wa sakana ga suki desu", english: "Cats like fish." },
      { segments: [{ t: "猫", f: "ねこ", hl: true }, { t: "は" }, { t: "どこ", g: { romaji: "doko", text: "kde", textEn: "where" } }, { t: "に" }, { t: "います", g: { romaji: "imasu", text: "být (o živém)", textEn: "be (living things)" } }, { t: "か" }], romaji: "neko wa doko ni imasu ka", english: "Where is the cat?" },
    ] },
  { emoji: "📖", segments: [{ t: "本", f: "ほん" }], romaji: "hon", english: "book",
    czech: "kniha", note: "Stejný znak je i počítadlo dlouhých předmětů: ペン一本 (いっぽん) = jedno pero.",
    example: { segments: [{ t: "本", f: "ほん", hl: true }, { t: "を" }, { t: "読", f: "よ" }, { t: "みます" }], romaji: "hon o yomimasu", english: "I read a book." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tato", textEn: "this" } }, { t: "本", f: "ほん", hl: true }, { t: "は" }, { t: "いくら", g: { romaji: "ikura", text: "kolik (stojí)", textEn: "how much (price)" } }, { t: "です" }, { t: "か" }], romaji: "kono hon wa ikura desu ka", english: "How much is this book?" },
      { segments: [{ t: "図書館", f: "としょかん", g: { romaji: "toshokan", text: "knihovna", textEn: "library" } }, { t: "で" }, { t: "本", f: "ほん", hl: true }, { t: "を" }, { t: "借", f: "か", g: { romaji: "kariru", text: "půjčit si", textEn: "borrow" } }, { t: "りました" }], romaji: "toshokan de hon o karimashita", english: "I borrowed a book from the library." },
    ] },
  { emoji: "🏫", segments: [{ t: "学校", f: "がっこう" }], romaji: "gakkou", english: "school",
    czech: "škola", note: "小学校 = základní škola, 高校 (こうこう) = střední škola. Jde se 学校へ / 学校に.",
    example: { segments: [{ t: "学校", f: "がっこう", hl: true }, { t: "へ" }, { t: "行", f: "い" }, { t: "きます" }], romaji: "gakkou e ikimasu", english: "I go to school." },
    examples: [
      { segments: [{ t: "学校", f: "がっこう", hl: true }, { t: "は" }, { t: "八時", f: "はちじ", g: { romaji: "hachiji", text: "osm hodin", textEn: "eight o'clock" } }, { t: "から" }, { t: "です" }], romaji: "gakkou wa hachiji kara desu", english: "School starts at eight o'clock." },
      { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "学校", f: "がっこう", hl: true }, { t: "が" }, { t: "ありません", g: { romaji: "arimasen", text: "není (nekoná se)", textEn: "there is no (not held)" } }], romaji: "kyou wa gakkou ga arimasen", english: "There is no school today." },
    ] },
  { emoji: "🎓", segments: [{ t: "学生", f: "がくせい" }], romaji: "gakusei", english: "student",
    czech: "student", note: "Hlavně vysokoškolák; žák střední školy je 生徒 (せいと).",
    example: { segments: [{ t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "は" }, { t: "学生", f: "がくせい", hl: true }, { t: "です" }], romaji: "watashi wa gakusei desu", english: "I am a student." },
    examples: [
      { segments: [{ t: "あの", g: { romaji: "ano", text: "tamten", textEn: "that (over there)" } }, { t: "人", f: "ひと", g: { romaji: "hito", text: "člověk", textEn: "person" } }, { t: "は" }, { t: "学生", f: "がくせい", hl: true }, { t: "です" }, { t: "か" }], romaji: "ano hito wa gakusei desu ka", english: "Is that person a student?" },
      { segments: [{ t: "兄", f: "あに", g: { romaji: "ani", text: "starší bratr", textEn: "older brother" } }, { t: "は" }, { t: "もう", g: { romaji: "mou", text: "už", textEn: "already" } }, { t: "学生", f: "がくせい", hl: true }, { t: "じゃないです", g: { romaji: "ja nai desu", text: "není", textEn: "is not" } }], romaji: "ani wa mou gakusei ja nai desu", english: "My older brother is no longer a student." },
    ] },
  { emoji: "🧑‍🏫", segments: [{ t: "先生", f: "せんせい" }], romaji: "sensei", english: "teacher",
    czech: "učitel; lékař", note: "Slouží i jako oslovení a přípona: 田中先生. O sobě ho neříkáš, učitel je 教師 (きょうし).",
    example: { segments: [{ t: "先生", f: "せんせい", hl: true }, { t: "は" }, { t: "やさしいです" }], romaji: "sensei wa yasashii desu", english: "The teacher is kind." },
    examples: [
      { segments: [{ t: "先生", f: "せんせい", hl: true }, { t: "に" }, { t: "質問", f: "しつもん", g: { romaji: "shitsumon", text: "otázka", textEn: "question" } }, { t: "します", g: { romaji: "shimasu", text: "dělat", textEn: "do" } }], romaji: "sensei ni shitsumon shimasu", english: "I ask the teacher a question." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "、" }, { t: "先生", f: "せんせい", hl: true }, { t: "と" }, { t: "話", f: "はな", g: { romaji: "hanasu", text: "mluvit", textEn: "speak" } }, { t: "しました" }], romaji: "kinou, sensei to hanashimashita", english: "Yesterday I talked with the teacher." },
    ] },
  { emoji: "🎵", segments: [{ t: "音楽", f: "おんがく" }], romaji: "ongaku", english: "music",
    czech: "hudba", note: "Poslouchat hudbu = 音楽を聞く (きく).",
    example: { segments: [{ t: "音楽", f: "おんがく", hl: true }, { t: "を" }, { t: "聞", f: "き" }, { t: "きます" }], romaji: "ongaku o kikimasu", english: "I listen to music." },
    examples: [
      { segments: [{ t: "どんな", g: { romaji: "donna", text: "jaký", textEn: "what kind of" } }, { t: "音楽", f: "おんがく", hl: true }, { t: "が" }, { t: "好", f: "す", g: { romaji: "suki", text: "mít rád", textEn: "like" } }, { t: "きです" }, { t: "か" }], romaji: "donna ongaku ga suki desu ka", english: "What kind of music do you like?" },
      { segments: [{ t: "音楽", f: "おんがく", hl: true }, { t: "の" }, { t: "授業", f: "じゅぎょう", g: { romaji: "jugyou", text: "vyučovací hodina", textEn: "class / lesson" } }, { t: "は" }, { t: "楽", f: "たの", g: { romaji: "tanoshii", text: "zábavný", textEn: "fun" } }, { t: "しかったです" }], romaji: "ongaku no jugyou wa tanoshikatta desu", english: "Music class was fun." },
    ] },
  { emoji: "📚", segments: [{ t: "図書館", f: "としょかん" }], romaji: "toshokan", english: "library",
    czech: "knihovna", note: "Knihovna jako instituce; knihovna (nábytek) = 本棚 (ほんだな).",
    example: { segments: [{ t: "図書館", f: "としょかん", hl: true }, { t: "で" }, { t: "本", f: "ほん", g: { romaji: "hon", text: "kniha", textEn: "book" } }, { t: "を" }, { t: "読", f: "よ" }, { t: "みます" }], romaji: "toshokan de hon o yomimasu", english: "I read a book at the library." },
    examples: [
      { segments: [{ t: "図書館", f: "としょかん", hl: true }, { t: "は" }, { t: "どこ", g: { romaji: "doko", text: "kde", textEn: "where" } }, { t: "です" }, { t: "か" }], romaji: "toshokan wa doko desu ka", english: "Where is the library?" },
      { segments: [{ t: "日曜日", f: "にちようび", g: { romaji: "nichiyoubi", text: "neděle", textEn: "Sunday" } }, { t: "は" }, { t: "図書館", f: "としょかん", hl: true }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít", textEn: "go" } }, { t: "きません" }], romaji: "nichiyoubi wa toshokan e ikimasen", english: "I don't go to the library on Sundays." },
    ] },
  { emoji: "🍣", segments: [{ t: "寿司", f: "すし" }], romaji: "sushi", english: "sushi",
    czech: "suši", note: "Často se píše すし nebo zdvořile お寿司.",
    example: { segments: [{ t: "寿司", f: "すし", hl: true }, { t: "を" }, { t: "食", f: "た" }, { t: "べたいです" }], romaji: "sushi o tabetai desu", english: "I want to eat sushi." },
    examples: [
      { segments: [{ t: "寿司", f: "すし", hl: true }, { t: "が" }, { t: "好", f: "す", g: { romaji: "suki", text: "mít rád", textEn: "like" } }, { t: "きです" }, { t: "か" }], romaji: "sushi ga suki desu ka", english: "Do you like sushi?" },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "、" }, { t: "友達", f: "ともだち", g: { romaji: "tomodachi", text: "kamarád", textEn: "friend" } }, { t: "と" }, { t: "寿司", f: "すし", hl: true }, { t: "を" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べました" }], romaji: "kinou, tomodachi to sushi o tabemashita", english: "Yesterday I ate sushi with a friend." },
    ] },
  { emoji: "☕", segments: [{ t: "コーヒー" }], romaji: "koohii", english: "coffee",
    czech: "káva", note: "Slovo z holandštiny psané katakanou; dlouhou samohlásku značí ー.",
    example: { segments: [{ t: "毎日", f: "まいにち", g: { romaji: "mainichi", text: "každý den", textEn: "every day" } }, { t: "コーヒー", hl: true }, { t: "を" }, { t: "飲", f: "の" }, { t: "みます" }], romaji: "mainichi koohii o nomimasu", english: "I drink coffee every day." },
    examples: [
      { segments: [{ t: "コーヒー", hl: true }, { t: "は" }, { t: "苦", f: "にが", g: { romaji: "nigai", text: "hořký", textEn: "bitter" } }, { t: "いです" }], romaji: "koohii wa nigai desu", english: "Coffee is bitter." },
      { segments: [{ t: "夜", f: "よる", g: { romaji: "yoru", text: "večer / noc", textEn: "evening / night" } }, { t: "は" }, { t: "コーヒー", hl: true }, { t: "を" }, { t: "飲", f: "の", g: { romaji: "nomu", text: "pít", textEn: "drink" } }, { t: "みません" }], romaji: "yoru wa koohii o nomimasen", english: "I don't drink coffee in the evening." },
    ] },
  { emoji: "🌧️", segments: [{ t: "雨", f: "あめ" }], romaji: "ame", english: "rain",
    czech: "déšť", note: "Prší = 雨が降る (ふる); 雨の日 = deštivý den.",
    example: { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "雨", f: "あめ", hl: true }, { t: "です" }], romaji: "kyou wa ame desu", english: "Today it is rainy." },
    examples: [
      { segments: [{ t: "明日", f: "あした", g: { romaji: "ashita", text: "zítra", textEn: "tomorrow" } }, { t: "は" }, { t: "雨", f: "あめ", hl: true }, { t: "が" }, { t: "降", f: "ふ", g: { romaji: "furu", text: "padá (déšť/sníh)", textEn: "falls (rain/snow)" } }, { t: "ります" }, { t: "か" }], romaji: "ashita wa ame ga furimasu ka", english: "Will it rain tomorrow?" },
      { segments: [{ t: "雨", f: "あめ", hl: true }, { t: "の" }, { t: "日", f: "ひ", g: { romaji: "hi", text: "den", textEn: "day" } }, { t: "は" }, { t: "家", f: "いえ", g: { romaji: "ie", text: "dům / doma", textEn: "house / at home" } }, { t: "に" }, { t: "います", g: { romaji: "imasu", text: "být (o živém)", textEn: "be (living things)" } }], romaji: "ame no hi wa ie ni imasu", english: "On rainy days I stay at home." },
    ] },
  { emoji: "💧", segments: [{ t: "水", f: "みず" }], romaji: "mizu", english: "water",
    czech: "voda", note: "Jen studená voda; horká voda je お湯 (おゆ). Zdvořile お水.",
    example: { segments: [{ t: "水", f: "みず", hl: true }, { t: "を" }, { t: "飲", f: "の" }, { t: "みます" }], romaji: "mizu o nomimasu", english: "I drink water." },
    examples: [
      { segments: [{ t: "水", f: "みず", hl: true }, { t: "は" }, { t: "あります", g: { romaji: "arimasu", text: "být (o věci)", textEn: "be (things)" } }, { t: "か" }], romaji: "mizu wa arimasu ka", english: "Is there any water?" },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "水", f: "みず", hl: true }, { t: "は" }, { t: "冷", f: "つめ", g: { romaji: "tsumetai", text: "studený", textEn: "cold" } }, { t: "たいです" }], romaji: "kono mizu wa tsumetai desu", english: "This water is cold." },
    ] },
  { emoji: "🌸", segments: [{ t: "花", f: "はな" }], romaji: "hana", english: "flower",
    czech: "květina", note: "Homonymum: 鼻 (はな) = nos. 花見 (はなみ) = jarní pozorování sakur.",
    example: { segments: [{ t: "花", f: "はな", hl: true }, { t: "が" }, { t: "きれいです" }], romaji: "hana ga kirei desu", english: "The flowers are pretty." },
    examples: [
      { segments: [{ t: "母", f: "はは", g: { romaji: "haha", text: "matka", textEn: "mother" } }, { t: "に" }, { t: "花", f: "はな", hl: true }, { t: "を" }, { t: "あげました", g: { romaji: "agemashita", text: "dal(a) jsem", textEn: "I gave" } }], romaji: "haha ni hana o agemashita", english: "I gave my mother flowers." },
      { segments: [{ t: "庭", f: "にわ", g: { romaji: "niwa", text: "zahrada", textEn: "garden" } }, { t: "に" }, { t: "赤", f: "あか", g: { romaji: "akai", text: "červený", textEn: "red" } }, { t: "い" }, { t: "花", f: "はな", hl: true }, { t: "が" }, { t: "あります", g: { romaji: "arimasu", text: "být (o věci)", textEn: "be (things)" } }], romaji: "niwa ni akai hana ga arimasu", english: "There are red flowers in the garden." },
    ] },
  { emoji: "🚃", segments: [{ t: "電車", f: "でんしゃ" }], romaji: "densha", english: "train",
    czech: "vlak", note: "Běžný (elektrický) vlak. Jet vlakem = 電車で行く, nastoupit = 電車に乗る.",
    example: { segments: [{ t: "電車", f: "でんしゃ", hl: true }, { t: "に" }, { t: "乗", f: "の" }, { t: "ります" }], romaji: "densha ni norimasu", english: "I ride the train." },
    examples: [
      { segments: [{ t: "電車", f: "でんしゃ", hl: true }, { t: "で" }, { t: "会社", f: "かいしゃ", g: { romaji: "kaisha", text: "firma / práce", textEn: "company / work" } }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít", textEn: "go" } }, { t: "きます" }], romaji: "densha de kaisha e ikimasu", english: "I go to work by train." },
      { segments: [{ t: "電車", f: "でんしゃ", hl: true }, { t: "は" }, { t: "まだ", g: { romaji: "mada", text: "ještě (ne)", textEn: "(not) yet" } }, { t: "来", f: "き", g: { romaji: "kuru", text: "přijet / přijít", textEn: "come" } }, { t: "ていません" }], romaji: "densha wa mada kite imasen", english: "The train hasn't come yet." },
    ] },
  { emoji: "🏠", segments: [{ t: "家", f: "いえ" }], romaji: "ie", english: "house",
    czech: "dům; domov", note: "Čte se i うち = můj domov, rodina: うちに帰る = jít domů.",
    example: { segments: [{ t: "家", f: "いえ", hl: true }, { t: "に" }, { t: "帰", f: "かえ" }, { t: "ります" }], romaji: "ie ni kaerimasu", english: "I go home." },
    examples: [
      { segments: [{ t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "の" }, { t: "家", f: "いえ", hl: true }, { t: "は" }, { t: "小", f: "ちい", g: { romaji: "chiisai", text: "malý", textEn: "small" } }, { t: "さいです" }], romaji: "watashi no ie wa chiisai desu", english: "My house is small." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "は" }, { t: "家", f: "いえ", hl: true }, { t: "で" }, { t: "映画", f: "えいが", g: { romaji: "eiga", text: "film", textEn: "movie" } }, { t: "を" }, { t: "見", f: "み", g: { romaji: "miru", text: "dívat se", textEn: "watch" } }, { t: "ました" }], romaji: "kinou wa ie de eiga o mimashita", english: "Yesterday I watched a movie at home." },
    ] },
  { emoji: "🗾", segments: [{ t: "日本", f: "にほん" }], romaji: "nihon", english: "Japan",
    czech: "Japonsko", note: "Čte se i にっぽん. Japonec = 日本人 (にほんじん), japonština = 日本語 (にほんご).",
    example: { segments: [{ t: "日本", f: "にほん", hl: true }, { t: "へ" }, { t: "行", f: "い" }, { t: "きたいです" }], romaji: "nihon e ikitai desu", english: "I want to go to Japan." },
    examples: [
      { segments: [{ t: "日本", f: "にほん", hl: true }, { t: "の" }, { t: "料理", f: "りょうり", g: { romaji: "ryouri", text: "jídlo / kuchyně", textEn: "food / cuisine" } }, { t: "は" }, { t: "おいしいです", g: { romaji: "oishii desu", text: "je chutný", textEn: "is tasty" } }], romaji: "nihon no ryouri wa oishii desu", english: "Japanese food is delicious." },
      { segments: [{ t: "日本", f: "にほん", hl: true }, { t: "で" }, { t: "何", f: "なに", g: { romaji: "nani", text: "co", textEn: "what" } }, { t: "を" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べました" }, { t: "か" }], romaji: "nihon de nani o tabemashita ka", english: "What did you eat in Japan?" },
    ] },

  // Animals
  { emoji: "🐦", segments: [{ t: "鳥", f: "とり" }], romaji: "tori", english: "bird",
    czech: "pták", note: "Počítá se 羽 (わ). とり znamená i kuřecí maso (鶏肉 とりにく).",
    example: { segments: [{ t: "鳥", f: "とり", hl: true }, { t: "が" }, { t: "空", f: "そら", g: { romaji: "sora", text: "nebe", textEn: "sky" } }, { t: "を" }, { t: "飛", f: "と" }, { t: "びます" }], romaji: "tori ga sora o tobimasu", english: "A bird flies in the sky." },
    examples: [
      { segments: [{ t: "あの", g: { romaji: "ano", text: "tamten", textEn: "that (over there)" } }, { t: "鳥", f: "とり", hl: true }, { t: "の" }, { t: "名前", f: "なまえ", g: { romaji: "namae", text: "jméno", textEn: "name" } }, { t: "は" }, { t: "何", f: "なん", g: { romaji: "nan", text: "co", textEn: "what" } }, { t: "です" }, { t: "か" }], romaji: "ano tori no namae wa nan desu ka", english: "What is that bird called?" },
      { segments: [{ t: "小", f: "ちい", g: { romaji: "chiisai", text: "malý", textEn: "small" } }, { t: "さい" }, { t: "鳥", f: "とり", hl: true }, { t: "を" }, { t: "見", f: "み", g: { romaji: "miru", text: "vidět", textEn: "see" } }, { t: "ました" }], romaji: "chiisai tori o mimashita", english: "I saw a small bird." },
    ] },
  { emoji: "🐟", segments: [{ t: "魚", f: "さかな" }], romaji: "sakana", english: "fish",
    czech: "ryba", note: "Jako jídlo zdvořile お魚; 魚屋 (さかなや) = rybárna.",
    example: { segments: [{ t: "魚", f: "さかな", hl: true }, { t: "を" }, { t: "食", f: "た" }, { t: "べます" }], romaji: "sakana o tabemasu", english: "I eat fish." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "川", f: "かわ", g: { romaji: "kawa", text: "řeka", textEn: "river" } }, { t: "に" }, { t: "魚", f: "さかな", hl: true }, { t: "が" }, { t: "います", g: { romaji: "imasu", text: "být (o živém)", textEn: "be (living things)" } }, { t: "か" }], romaji: "kono kawa ni sakana ga imasu ka", english: "Are there fish in this river?" },
      { segments: [{ t: "魚", f: "さかな", hl: true }, { t: "は" }, { t: "あまり", g: { romaji: "amari", text: "moc ne (se záporem)", textEn: "not much (with negative)" } }, { t: "好", f: "す", g: { romaji: "suki", text: "mít rád", textEn: "like" } }, { t: "きじゃないです" }], romaji: "sakana wa amari suki ja nai desu", english: "I don't really like fish." },
    ] },
  { emoji: "🐴", segments: [{ t: "馬", f: "うま" }], romaji: "uma", english: "horse",
    czech: "kůň", note: "Jezdit na koni = 馬に乗る (のる).",
    example: { segments: [{ t: "馬", f: "うま", hl: true }, { t: "は" }, { t: "速", f: "はや" }, { t: "いです" }], romaji: "uma wa hayai desu", english: "Horses are fast." },
    examples: [
      { segments: [{ t: "馬", f: "うま", hl: true }, { t: "に" }, { t: "乗", f: "の", g: { romaji: "noru", text: "jet / nasednout", textEn: "ride / get on" } }, { t: "りたいです" }], romaji: "uma ni noritai desu", english: "I want to ride a horse." },
      { segments: [{ t: "馬", f: "うま", hl: true }, { t: "は" }, { t: "何", f: "なに", g: { romaji: "nani", text: "co", textEn: "what" } }, { t: "を" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べます" }, { t: "か" }], romaji: "uma wa nani o tabemasu ka", english: "What do horses eat?" },
    ] },
  { emoji: "🐮", segments: [{ t: "牛", f: "うし" }], romaji: "ushi", english: "cow",
    czech: "kráva; tur", note: "Hovězí maso = 牛肉 (ぎゅうにく); 牛乳 (ぎゅうにゅう) = mléko.",
    example: { segments: [{ t: "牛", f: "うし", hl: true }, { t: "は" }, { t: "大", f: "おお" }, { t: "きいです" }], romaji: "ushi wa ookii desu", english: "Cows are big." },
    examples: [
      { segments: [{ t: "祖父", f: "そふ", g: { romaji: "sofu", text: "(můj) dědeček", textEn: "(my) grandfather" } }, { t: "は" }, { t: "牛", f: "うし", hl: true }, { t: "を" }, { t: "飼", f: "か", g: { romaji: "kau", text: "chovat (zvíře)", textEn: "keep (a pet)" } }, { t: "っています" }], romaji: "sofu wa ushi o katte imasu", english: "My grandfather keeps cows." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "牛", f: "うし", hl: true }, { t: "は" }, { t: "白", f: "しろ", g: { romaji: "shiro", text: "bílá", textEn: "white" } }, { t: "と" }, { t: "黒", f: "くろ", g: { romaji: "kuro", text: "černá", textEn: "black" } }, { t: "です" }], romaji: "kono ushi wa shiro to kuro desu", english: "This cow is black and white." },
    ] },
  { emoji: "🐷", segments: [{ t: "豚", f: "ぶた" }], romaji: "buta", english: "pig",
    czech: "prase", note: "Vepřové maso = 豚肉 (ぶたにく).",
    example: { segments: [{ t: "豚", f: "ぶた", hl: true }, { t: "が" }, { t: "好", f: "す" }, { t: "きです" }], romaji: "buta ga suki desu", english: "I like pigs." },
    examples: [
      { segments: [{ t: "豚", f: "ぶた", hl: true }, { t: "が" }, { t: "三匹", f: "さんびき", g: { romaji: "sanbiki", text: "tři (zvířata)", textEn: "three (animals)" } }, { t: "います", g: { romaji: "imasu", text: "být (o živém)", textEn: "be (living things)" } }], romaji: "buta ga sanbiki imasu", english: "There are three pigs." },
      { segments: [{ t: "豚", f: "ぶた", hl: true }, { t: "は" }, { t: "どこ", g: { romaji: "doko", text: "kde", textEn: "where" } }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít", textEn: "go" } }, { t: "きました" }, { t: "か" }], romaji: "buta wa doko e ikimashita ka", english: "Where did the pig go?" },
    ] },
  { emoji: "🐑", segments: [{ t: "羊", f: "ひつじ" }], romaji: "hitsuji", english: "sheep",
    czech: "ovce", note: "Jehněčí maso = ラム (z angličtiny lamb).",
    example: { segments: [{ t: "羊", f: "ひつじ", hl: true }, { t: "が" }, { t: "たくさん", g: { romaji: "takusan", text: "hodně", textEn: "a lot / many" } }, { t: "います" }], romaji: "hitsuji ga takusan imasu", english: "There are many sheep." },
    examples: [
      { segments: [{ t: "牧場", f: "ぼくじょう", g: { romaji: "bokujou", text: "farma / pastvina", textEn: "farm / pasture" } }, { t: "に" }, { t: "羊", f: "ひつじ", hl: true }, { t: "は" }, { t: "いませんでした", g: { romaji: "imasen deshita", text: "nebyl(o) tam", textEn: "was not there" } }], romaji: "bokujou ni hitsuji wa imasen deshita", english: "There were no sheep at the farm." },
      { segments: [{ t: "羊", f: "ひつじ", hl: true }, { t: "の" }, { t: "毛", f: "け", g: { romaji: "ke", text: "vlna / srst", textEn: "wool / fur" } }, { t: "は" }, { t: "やわらかいです", g: { romaji: "yawarakai desu", text: "je měkký", textEn: "is soft" } }], romaji: "hitsuji no ke wa yawarakai desu", english: "Sheep's wool is soft." },
    ] },
  { emoji: "🐰", segments: [{ t: "うさぎ" }], romaji: "usagi", english: "rabbit",
    czech: "králík; zajíc", note: "Japonština je nerozlišuje. Kanji 兎 se píše málo.",
    example: { segments: [{ t: "うさぎ", hl: true }, { t: "が" }, { t: "かわいいです" }], romaji: "usagi ga kawaii desu", english: "The rabbit is cute." },
    examples: [
      { segments: [{ t: "うさぎ", hl: true }, { t: "が" }, { t: "にんじん", g: { romaji: "ninjin", text: "mrkev", textEn: "carrot" } }, { t: "を" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べています" }], romaji: "usagi ga ninjin o tabete imasu", english: "The rabbit is eating a carrot." },
      { segments: [{ t: "白", f: "しろ", g: { romaji: "shiroi", text: "bílý", textEn: "white" } }, { t: "い" }, { t: "うさぎ", hl: true }, { t: "が" }, { t: "いました", g: { romaji: "imashita", text: "byl (o živém)", textEn: "was (living things)" } }], romaji: "shiroi usagi ga imashita", english: "There was a white rabbit." },
    ] },
  { emoji: "🐻", segments: [{ t: "熊", f: "くま" }], romaji: "kuma", english: "bear",
    czech: "medvěd", note: "Plyšový medvídek = くまのぬいぐるみ.",
    example: { segments: [{ t: "熊", f: "くま", hl: true }, { t: "は" }, { t: "怖", f: "こわ" }, { t: "いです" }], romaji: "kuma wa kowai desu", english: "Bears are scary." },
    examples: [
      { segments: [{ t: "山", f: "やま", g: { romaji: "yama", text: "hora", textEn: "mountain" } }, { t: "に" }, { t: "熊", f: "くま", hl: true }, { t: "が" }, { t: "います", g: { romaji: "imasu", text: "být (o živém)", textEn: "be (living things)" } }], romaji: "yama ni kuma ga imasu", english: "There are bears in the mountains." },
      { segments: [{ t: "熊", f: "くま", hl: true }, { t: "は" }, { t: "冬", f: "ふゆ", g: { romaji: "fuyu", text: "zima", textEn: "winter" } }, { t: "に" }, { t: "寝", f: "ね", g: { romaji: "neru", text: "spát", textEn: "sleep" } }, { t: "ます" }], romaji: "kuma wa fuyu ni nemasu", english: "Bears sleep in winter." },
    ] },
  { emoji: "🐘", segments: [{ t: "象", f: "ぞう" }], romaji: "zou", english: "elephant",
    czech: "slon", note: "Sloní chobot je japonsky nos: 象の鼻 (はな).",
    example: { segments: [{ t: "象", f: "ぞう", hl: true }, { t: "は" }, { t: "鼻", f: "はな", g: { romaji: "hana", text: "nos", textEn: "nose" } }, { t: "が" }, { t: "長", f: "なが" }, { t: "いです" }], romaji: "zou wa hana ga nagai desu", english: "Elephants have long noses." },
    examples: [
      { segments: [{ t: "動物園", f: "どうぶつえん", g: { romaji: "doubutsuen", text: "zoo", textEn: "zoo" } }, { t: "に" }, { t: "象", f: "ぞう", hl: true }, { t: "が" }, { t: "います", g: { romaji: "imasu", text: "být (o živém)", textEn: "be (living things)" } }, { t: "か" }], romaji: "doubutsuen ni zou ga imasu ka", english: "Is there an elephant at the zoo?" },
      { segments: [{ t: "子供", f: "こども", g: { romaji: "kodomo", text: "dítě", textEn: "child" } }, { t: "の" }, { t: "時", f: "とき", g: { romaji: "toki", text: "doba / když", textEn: "time / when" } }, { t: "、" }, { t: "象", f: "ぞう", hl: true }, { t: "に" }, { t: "乗", f: "の", g: { romaji: "noru", text: "jet / nasednout", textEn: "ride / get on" } }, { t: "りました" }], romaji: "kodomo no toki, zou ni norimashita", english: "I rode an elephant when I was a child." },
    ] },
  { emoji: "🐵", segments: [{ t: "猿", f: "さる" }], romaji: "saru", english: "monkey",
    czech: "opice", note: "Japonská makaka = 日本猿 (にほんざる).",
    example: { segments: [{ t: "猿", f: "さる", hl: true }, { t: "は" }, { t: "バナナ", g: { romaji: "banana", text: "banán", textEn: "banana" } }, { t: "を" }, { t: "食", f: "た" }, { t: "べます" }], romaji: "saru wa banana o tabemasu", english: "Monkeys eat bananas." },
    examples: [
      { segments: [{ t: "猿", f: "さる", hl: true }, { t: "が" }, { t: "木", f: "き", g: { romaji: "ki", text: "strom", textEn: "tree" } }, { t: "に" }, { t: "登", f: "のぼ", g: { romaji: "noboru", text: "lézt / vylézt", textEn: "climb" } }, { t: "りました" }], romaji: "saru ga ki ni noborimashita", english: "The monkey climbed the tree." },
      { segments: [{ t: "猿", f: "さる", hl: true }, { t: "は" }, { t: "頭", f: "あたま", g: { romaji: "atama", text: "hlava", textEn: "head" } }, { t: "が" }, { t: "いいです", g: { romaji: "ii desu", text: "je dobrý", textEn: "is good" } }], romaji: "saru wa atama ga ii desu", english: "Monkeys are smart." },
    ] },
  { emoji: "🦊", segments: [{ t: "きつね" }], romaji: "kitsune", english: "fox",
    czech: "liška", note: "V pověstech chytrá a umí měnit podobu; きつねうどん = udon se smaženým tofu.",
    example: { segments: [{ t: "きつね", hl: true }, { t: "を" }, { t: "見", f: "み" }, { t: "ました" }], romaji: "kitsune o mimashita", english: "I saw a fox." },
    examples: [
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "、" }, { t: "きつね", hl: true }, { t: "が" }, { t: "庭", f: "にわ", g: { romaji: "niwa", text: "zahrada", textEn: "garden" } }, { t: "に" }, { t: "来", f: "き", g: { romaji: "kuru", text: "přijít", textEn: "come" } }, { t: "ました" }], romaji: "kinou, kitsune ga niwa ni kimashita", english: "Yesterday a fox came into the garden." },
      { segments: [{ t: "きつね", hl: true }, { t: "の" }, { t: "しっぽ", g: { romaji: "shippo", text: "ocas", textEn: "tail" } }, { t: "は" }, { t: "長", f: "なが", g: { romaji: "nagai", text: "dlouhý", textEn: "long" } }, { t: "いです" }], romaji: "kitsune no shippo wa nagai desu", english: "A fox has a long tail." },
    ] },
  { emoji: "🦌", segments: [{ t: "鹿", f: "しか" }], romaji: "shika", english: "deer",
    czech: "jelen; srna", note: "Kanji 鹿 se čte i か: 鹿の子 (かのこ) = kolouch. Známí jsou krotcí jeleni v Naře.",
    example: { segments: [{ t: "公園", f: "こうえん", g: { romaji: "kouen", text: "park", textEn: "park" } }, { t: "に" }, { t: "鹿", f: "しか", hl: true }, { t: "が" }, { t: "います" }], romaji: "kouen ni shika ga imasu", english: "There are deer in the park." },
    examples: [
      { segments: [{ t: "奈良", f: "なら", g: { romaji: "nara", text: "Nara (město)", textEn: "Nara (city)" } }, { t: "の" }, { t: "鹿", f: "しか", hl: true }, { t: "は" }, { t: "有名", f: "ゆうめい", g: { romaji: "yuumei", text: "slavný", textEn: "famous" } }, { t: "です" }], romaji: "nara no shika wa yuumei desu", english: "The deer in Nara are famous." },
      { segments: [{ t: "鹿", f: "しか", hl: true }, { t: "に" }, { t: "せんべい", g: { romaji: "senbei", text: "rýžový krekr", textEn: "rice cracker" } }, { t: "を" }, { t: "あげました", g: { romaji: "agemashita", text: "dal(a) jsem", textEn: "I gave" } }], romaji: "shika ni senbei o agemashita", english: "I gave rice crackers to the deer." },
    ] },
  { emoji: "🐍", segments: [{ t: "蛇", f: "へび" }], romaji: "hebi", english: "snake",
    czech: "had", note: "Bojím se hadů = 蛇が怖い (こわい).",
    example: { segments: [{ t: "蛇", f: "へび", hl: true }, { t: "は" }, { t: "怖", f: "こわ" }, { t: "いです" }], romaji: "hebi wa kowai desu", english: "Snakes are scary." },
    examples: [
      { segments: [{ t: "庭", f: "にわ", g: { romaji: "niwa", text: "zahrada", textEn: "garden" } }, { t: "に" }, { t: "蛇", f: "へび", hl: true }, { t: "が" }, { t: "いました", g: { romaji: "imashita", text: "byl (o živém)", textEn: "was (living things)" } }], romaji: "niwa ni hebi ga imashita", english: "There was a snake in the garden." },
      { segments: [{ t: "蛇", f: "へび", hl: true }, { t: "は" }, { t: "足", f: "あし", g: { romaji: "ashi", text: "noha", textEn: "leg / foot" } }, { t: "が" }, { t: "ありません", g: { romaji: "arimasen", text: "nemá / není", textEn: "does not have / is not" } }], romaji: "hebi wa ashi ga arimasen", english: "Snakes have no legs." },
    ] },
  { emoji: "🐢", segments: [{ t: "かめ" }], romaji: "kame", english: "turtle",
    czech: "želva", note: "Kanji 亀. V Japonsku symbol dlouhého života.",
    example: { segments: [{ t: "かめ", hl: true }, { t: "は" }, { t: "ゆっくり", g: { romaji: "yukkuri", text: "pomalu", textEn: "slowly" } }, { t: "歩", f: "ある" }, { t: "きます" }], romaji: "kame wa yukkuri arukimasu", english: "The turtle walks slowly." },
    examples: [
      { segments: [{ t: "かめ", hl: true }, { t: "は" }, { t: "長", f: "なが", g: { romaji: "nagaku", text: "dlouho", textEn: "for a long time" } }, { t: "く" }, { t: "生", f: "い", g: { romaji: "ikiru", text: "žít", textEn: "live" } }, { t: "きます" }], romaji: "kame wa nagaku ikimasu", english: "Turtles live a long time." },
      { segments: [{ t: "海", f: "うみ", g: { romaji: "umi", text: "moře", textEn: "sea" } }, { t: "で" }, { t: "かめ", hl: true }, { t: "を" }, { t: "見", f: "み", g: { romaji: "miru", text: "vidět", textEn: "see" } }, { t: "ました" }, { t: "か" }], romaji: "umi de kame o mimashita ka", english: "Did you see a turtle in the sea?" },
    ] },
  { emoji: "🦋", segments: [{ t: "ちょう" }], romaji: "chou", english: "butterfly",
    czech: "motýl", note: "Kanji 蝶. V mluvené řeči často ちょうちょ.",
    example: { segments: [{ t: "ちょう", hl: true }, { t: "が" }, { t: "きれいです" }], romaji: "chou ga kirei desu", english: "The butterfly is pretty." },
    examples: [
      { segments: [{ t: "花", f: "はな", g: { romaji: "hana", text: "květina", textEn: "flower" } }, { t: "の" }, { t: "上", f: "うえ", g: { romaji: "ue", text: "na / nahoře", textEn: "on / on top" } }, { t: "に" }, { t: "ちょう", hl: true }, { t: "が" }, { t: "います", g: { romaji: "imasu", text: "být (o živém)", textEn: "be (living things)" } }], romaji: "hana no ue ni chou ga imasu", english: "There is a butterfly on the flower." },
      { segments: [{ t: "ちょう", hl: true }, { t: "は" }, { t: "何色", f: "なにいろ", g: { romaji: "naniiro", text: "jaká barva", textEn: "what color" } }, { t: "でした" }, { t: "か" }], romaji: "chou wa naniiro deshita ka", english: "What color was the butterfly?" },
    ] },
  { emoji: "🐝", segments: [{ t: "はち" }], romaji: "hachi", english: "bee",
    czech: "včela; vosa", note: "Kanji 蜂. Homonymum: 八 (はち) = osm.",
    example: { segments: [{ t: "はち", hl: true }, { t: "が" }, { t: "花", f: "はな", g: { romaji: "hana", text: "květina", textEn: "flower" } }, { t: "に" }, { t: "います" }], romaji: "hachi ga hana ni imasu", english: "A bee is on the flower." },
    examples: [
      { segments: [{ t: "はち", hl: true }, { t: "は" }, { t: "花", f: "はな", g: { romaji: "hana", text: "květina", textEn: "flower" } }, { t: "が" }, { t: "好", f: "す", g: { romaji: "suki", text: "mít rád", textEn: "like" } }, { t: "きです" }], romaji: "hachi wa hana ga suki desu", english: "Bees like flowers." },
      { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "はち", hl: true }, { t: "を" }, { t: "見", f: "み", g: { romaji: "miru", text: "vidět", textEn: "see" } }, { t: "ませんでした" }], romaji: "kyou wa hachi o mimasen deshita", english: "I didn't see any bees today." },
    ] },
  { emoji: "🕷️", segments: [{ t: "くも" }], romaji: "kumo", english: "spider",
    czech: "pavouk", note: "Kanji 蜘蛛. Homonymum: 雲 (くも) = mrak.",
    example: { segments: [{ t: "くも", hl: true }, { t: "が" }, { t: "怖", f: "こわ" }, { t: "いです" }], romaji: "kumo ga kowai desu", english: "Spiders are scary." },
    examples: [
      { segments: [{ t: "くも", hl: true }, { t: "が" }, { t: "巣", f: "す", g: { romaji: "su", text: "pavučina / hnízdo", textEn: "web / nest" } }, { t: "を" }, { t: "作", f: "つく", g: { romaji: "tsukuru", text: "udělat / vyrobit", textEn: "make" } }, { t: "りました" }], romaji: "kumo ga su o tsukurimashita", english: "The spider made a web." },
      { segments: [{ t: "くも", hl: true }, { t: "は" }, { t: "足", f: "あし", g: { romaji: "ashi", text: "noha", textEn: "leg / foot" } }, { t: "が" }, { t: "八本", f: "はっぽん", g: { romaji: "happon", text: "osm (dlouhých věcí)", textEn: "eight (long things)" } }, { t: "あります", g: { romaji: "arimasu", text: "mít / být", textEn: "have / be" } }], romaji: "kumo wa ashi ga happon arimasu", english: "Spiders have eight legs." },
    ] },
  { emoji: "🦁", segments: [{ t: "ライオン" }], romaji: "raion", english: "lion",
    czech: "lev", note: "Z angličtiny (lion), psané katakanou.",
    example: { segments: [{ t: "ライオン", hl: true }, { t: "は" }, { t: "強", f: "つよ" }, { t: "いです" }], romaji: "raion wa tsuyoi desu", english: "Lions are strong." },
    examples: [
      { segments: [{ t: "ライオン", hl: true }, { t: "の" }, { t: "声", f: "こえ", g: { romaji: "koe", text: "hlas", textEn: "voice" } }, { t: "は" }, { t: "大", f: "おお", g: { romaji: "ookii", text: "velký / hlasitý", textEn: "big / loud" } }, { t: "きかったです" }], romaji: "raion no koe wa ookikatta desu", english: "The lion's roar was loud." },
      { segments: [{ t: "ライオン", hl: true }, { t: "は" }, { t: "肉", f: "にく", g: { romaji: "niku", text: "maso", textEn: "meat" } }, { t: "を" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べます" }], romaji: "raion wa niku o tabemasu", english: "Lions eat meat." },
    ] },
  { emoji: "🐯", segments: [{ t: "とら" }], romaji: "tora", english: "tiger",
    czech: "tygr", note: "Kanji 虎. Tygr je i znamení čínského zvěrokruhu.",
    example: { segments: [{ t: "とら", hl: true }, { t: "も" }, { t: "強", f: "つよ" }, { t: "いです" }], romaji: "tora mo tsuyoi desu", english: "Tigers are strong too." },
    examples: [
      { segments: [{ t: "とら", hl: true }, { t: "は" }, { t: "どこ", g: { romaji: "doko", text: "kde", textEn: "where" } }, { t: "に" }, { t: "住", f: "す", g: { romaji: "sumu", text: "bydlet / žít", textEn: "live" } }, { t: "んでいます" }, { t: "か" }], romaji: "tora wa doko ni sunde imasu ka", english: "Where do tigers live?" },
      { segments: [{ t: "とら", hl: true }, { t: "は" }, { t: "猫", f: "ねこ", g: { romaji: "neko", text: "kočka", textEn: "cat" } }, { t: "の" }, { t: "仲間", f: "なかま", g: { romaji: "nakama", text: "příbuzný / druh", textEn: "relative / kind" } }, { t: "です" }], romaji: "tora wa neko no nakama desu", english: "Tigers belong to the cat family." },
    ] },
  { emoji: "🐸", segments: [{ t: "かえる" }], romaji: "kaeru", english: "frog",
    czech: "žába", note: "Kanji 蛙. Homonymum: 帰る (かえる) = vrátit se domů.",
    example: { segments: [{ t: "池", f: "いけ", g: { romaji: "ike", text: "rybník", textEn: "pond" } }, { t: "に" }, { t: "かえる", hl: true }, { t: "が" }, { t: "います" }], romaji: "ike ni kaeru ga imasu", english: "There is a frog in the pond." },
    examples: [
      { segments: [{ t: "雨", f: "あめ", g: { romaji: "ame", text: "déšť", textEn: "rain" } }, { t: "の" }, { t: "日", f: "ひ", g: { romaji: "hi", text: "den", textEn: "day" } }, { t: "に" }, { t: "かえる", hl: true }, { t: "を" }, { t: "見", f: "み", g: { romaji: "miru", text: "vidět", textEn: "see" } }, { t: "ました" }], romaji: "ame no hi ni kaeru o mimashita", english: "I saw a frog on a rainy day." },
      { segments: [{ t: "かえる", hl: true }, { t: "は" }, { t: "虫", f: "むし", g: { romaji: "mushi", text: "hmyz", textEn: "insect" } }, { t: "を" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べます" }], romaji: "kaeru wa mushi o tabemasu", english: "Frogs eat insects." },
    ] },
  { emoji: "🦉", segments: [{ t: "ふくろう" }], romaji: "fukurou", english: "owl",
    czech: "sova", note: "Slovní hříčka 不苦労 = bez trápení, proto je sova talisman pro štěstí.",
    example: { segments: [{ t: "ふくろう", hl: true }, { t: "は" }, { t: "目", f: "め", g: { romaji: "me", text: "oči", textEn: "eyes" } }, { t: "が" }, { t: "大", f: "おお" }, { t: "きいです" }], romaji: "fukurou wa me ga ookii desu", english: "Owls have big eyes." },
    examples: [
      { segments: [{ t: "夜", f: "よる", g: { romaji: "yoru", text: "večer / noc", textEn: "evening / night" } }, { t: "、" }, { t: "ふくろう", hl: true }, { t: "が" }, { t: "鳴", f: "な", g: { romaji: "naku", text: "houkat / ozývat se (zvíře)", textEn: "cry / call (animal)" } }, { t: "きました" }], romaji: "yoru, fukurou ga nakimashita", english: "An owl hooted at night." },
      { segments: [{ t: "森", f: "もり", g: { romaji: "mori", text: "les", textEn: "forest" } }, { t: "に" }, { t: "ふくろう", hl: true }, { t: "が" }, { t: "います", g: { romaji: "imasu", text: "být (o živém)", textEn: "be (living things)" } }, { t: "か" }], romaji: "mori ni fukurou ga imasu ka", english: "Are there owls in the forest?" },
    ] },
  { emoji: "🐧", segments: [{ t: "ペンギン" }], romaji: "pengin", english: "penguin",
    czech: "tučňák", note: "Z angličtiny (penguin), psané katakanou.",
    example: { segments: [{ t: "ペンギン", hl: true }, { t: "は" }, { t: "かわいいです" }], romaji: "pengin wa kawaii desu", english: "Penguins are cute." },
    examples: [
      { segments: [{ t: "ペンギン", hl: true }, { t: "は" }, { t: "飛", f: "と", g: { romaji: "tobu", text: "létat", textEn: "fly" } }, { t: "びません" }], romaji: "pengin wa tobimasen", english: "Penguins don't fly." },
      { segments: [{ t: "ペンギン", hl: true }, { t: "は" }, { t: "海", f: "うみ", g: { romaji: "umi", text: "moře", textEn: "sea" } }, { t: "で" }, { t: "泳", f: "およ", g: { romaji: "oyogu", text: "plavat", textEn: "swim" } }, { t: "ぎます" }], romaji: "pengin wa umi de oyogimasu", english: "Penguins swim in the sea." },
    ] },

  // Food & drink
  { emoji: "🌾", segments: [{ t: "米", f: "こめ" }], romaji: "kome", english: "rice (uncooked)",
    czech: "rýže (syrová)", note: "Nevařená rýže; uvařená je ご飯 (ごはん). 米 je i zkratka pro USA.",
    example: { segments: [{ t: "米", f: "こめ", hl: true }, { t: "を" }, { t: "買", f: "か" }, { t: "います" }], romaji: "kome o kaimasu", english: "I buy rice." },
    examples: [
      { segments: [{ t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "の" }, { t: "米", f: "こめ", hl: true }, { t: "は" }, { t: "おいしいです", g: { romaji: "oishii desu", text: "je chutný", textEn: "is tasty" } }], romaji: "nihon no kome wa oishii desu", english: "Japanese rice is delicious." },
      { segments: [{ t: "米", f: "こめ", hl: true }, { t: "を" }, { t: "洗", f: "あら", g: { romaji: "arau", text: "umýt", textEn: "wash" } }, { t: "いました" }, { t: "か" }], romaji: "kome o araimashita ka", english: "Did you wash the rice?" },
    ] },
  { emoji: "🍚", segments: [{ t: "ご飯", f: "ごはん" }], romaji: "gohan", english: "rice / meal",
    czech: "vařená rýže; jídlo", note: "Znamená i jídlo vůbec: 朝ご飯 = snídaně. ご je zdvořilá předpona.",
    example: { segments: [{ t: "ご飯", f: "ごはん", hl: true }, { t: "を" }, { t: "食", f: "た" }, { t: "べます" }], romaji: "gohan o tabemasu", english: "I eat a meal." },
    examples: [
      { segments: [{ t: "ご飯", f: "ごはん", hl: true }, { t: "が" }, { t: "できました", g: { romaji: "dekimashita", text: "je hotovo", textEn: "is done" } }], romaji: "gohan ga dekimashita", english: "The meal is ready." },
      { segments: [{ t: "一緒", f: "いっしょ", g: { romaji: "issho", text: "spolu", textEn: "together" } }, { t: "に" }, { t: "ご飯", f: "ごはん", hl: true }, { t: "を" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べません" }, { t: "か" }], romaji: "issho ni gohan o tabemasen ka", english: "Shall we have a meal together?" },
    ] },
  { emoji: "🍞", segments: [{ t: "パン" }], romaji: "pan", english: "bread",
    czech: "chléb; pečivo", note: "Z portugalštiny (pão). Patří sem i sladké pečivo.",
    example: { segments: [{ t: "朝", f: "あさ", g: { romaji: "asa", text: "ráno", textEn: "morning" } }, { t: "、" }, { t: "パン", hl: true }, { t: "を" }, { t: "食", f: "た" }, { t: "べます" }], romaji: "asa, pan o tabemasu", english: "I eat bread in the morning." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "パン", hl: true }, { t: "は" }, { t: "おいしかったです", g: { romaji: "oishikatta desu", text: "byl chutný", textEn: "was tasty" } }], romaji: "kono pan wa oishikatta desu", english: "This bread was delicious." },
      { segments: [{ t: "パン", hl: true }, { t: "と" }, { t: "牛乳", f: "ぎゅうにゅう", g: { romaji: "gyuunyuu", text: "mléko", textEn: "milk" } }, { t: "を" }, { t: "買", f: "か", g: { romaji: "kau", text: "koupit", textEn: "buy" } }, { t: "いました" }], romaji: "pan to gyuunyuu o kaimashita", english: "I bought bread and milk." },
    ] },
  { emoji: "🍖", segments: [{ t: "肉", f: "にく" }], romaji: "niku", english: "meat",
    czech: "maso", note: "Druh masa se přidává před: 牛肉 hovězí, 豚肉 vepřové, 鶏肉 (とりにく) kuřecí.",
    example: { segments: [{ t: "肉", f: "にく", hl: true }, { t: "が" }, { t: "好", f: "す" }, { t: "きです" }], romaji: "niku ga suki desu", english: "I like meat." },
    examples: [
      { segments: [{ t: "肉", f: "にく", hl: true }, { t: "と" }, { t: "魚", f: "さかな", g: { romaji: "sakana", text: "ryba", textEn: "fish" } }, { t: "、" }, { t: "どちら", g: { romaji: "dochira", text: "který (ze dvou)", textEn: "which (of two)" } }, { t: "が" }, { t: "好", f: "す", g: { romaji: "suki", text: "mít rád", textEn: "like" } }, { t: "きです" }, { t: "か" }], romaji: "niku to sakana, dochira ga suki desu ka", english: "Which do you like better, meat or fish?" },
      { segments: [{ t: "妹", f: "いもうと", g: { romaji: "imouto", text: "mladší sestra", textEn: "younger sister" } }, { t: "は" }, { t: "肉", f: "にく", hl: true }, { t: "を" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べません" }], romaji: "imouto wa niku o tabemasen", english: "My younger sister doesn't eat meat." },
    ] },
  { emoji: "🥬", segments: [{ t: "野菜", f: "やさい" }], romaji: "yasai", english: "vegetable",
    czech: "zelenina", note: "Zeleninový salát = 野菜サラダ.",
    example: { segments: [{ t: "野菜", f: "やさい", hl: true }, { t: "を" }, { t: "食", f: "た" }, { t: "べます" }], romaji: "yasai o tabemasu", english: "I eat vegetables." },
    examples: [
      { segments: [{ t: "野菜", f: "やさい", hl: true }, { t: "は" }, { t: "体", f: "からだ", g: { romaji: "karada", text: "tělo", textEn: "body" } }, { t: "に" }, { t: "いいです", g: { romaji: "ii desu", text: "je dobrý", textEn: "is good" } }], romaji: "yasai wa karada ni ii desu", english: "Vegetables are good for your health." },
      { segments: [{ t: "子供", f: "こども", g: { romaji: "kodomo", text: "dítě", textEn: "child" } }, { t: "の" }, { t: "時", f: "とき", g: { romaji: "toki", text: "doba / když", textEn: "time / when" } }, { t: "、" }, { t: "野菜", f: "やさい", hl: true }, { t: "が" }, { t: "嫌", f: "きら", g: { romaji: "kirai", text: "nemít rád", textEn: "dislike" } }, { t: "いでした" }], romaji: "kodomo no toki, yasai ga kirai deshita", english: "As a child, I didn't like vegetables." },
    ] },
  { emoji: "🍎", segments: [{ t: "果物", f: "くだもの" }], romaji: "kudamono", english: "fruit",
    czech: "ovoce", note: "Nepravidelné čtení: 果物 se čte くだもの, ne podle jednotlivých znaků.",
    example: { segments: [{ t: "果物", f: "くだもの", hl: true }, { t: "が" }, { t: "好", f: "す" }, { t: "きです" }], romaji: "kudamono ga suki desu", english: "I like fruit." },
    examples: [
      { segments: [{ t: "どの", g: { romaji: "dono", text: "který", textEn: "which" } }, { t: "果物", f: "くだもの", hl: true }, { t: "が" }, { t: "一番", f: "いちばん", g: { romaji: "ichiban", text: "nejvíc", textEn: "the most" } }, { t: "好", f: "す", g: { romaji: "suki", text: "mít rád", textEn: "like" } }, { t: "きです" }, { t: "か" }], romaji: "dono kudamono ga ichiban suki desu ka", english: "Which fruit do you like best?" },
      { segments: [{ t: "果物", f: "くだもの", hl: true }, { t: "は" }, { t: "どこ", g: { romaji: "doko", text: "kde", textEn: "where" } }, { t: "で" }, { t: "買", f: "か", g: { romaji: "kau", text: "koupit", textEn: "buy" } }, { t: "います" }, { t: "か" }], romaji: "kudamono wa doko de kaimasu ka", english: "Where do you buy fruit?" },
    ] },
  { emoji: "🍎", segments: [{ t: "りんご" }], romaji: "ringo", english: "apple",
    czech: "jablko", note: "Kanji 林檎 se skoro nepíše. Kusy ovoce se počítají 個 (こ): りんご三個.",
    example: { segments: [{ t: "りんご", hl: true }, { t: "を" }, { t: "食", f: "た" }, { t: "べます" }], romaji: "ringo o tabemasu", english: "I eat an apple." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "りんご", hl: true }, { t: "は" }, { t: "いくら", g: { romaji: "ikura", text: "kolik (stojí)", textEn: "how much (price)" } }, { t: "です" }, { t: "か" }], romaji: "kono ringo wa ikura desu ka", english: "How much is this apple?" },
      { segments: [{ t: "りんご", hl: true }, { t: "が" }, { t: "木", f: "き", g: { romaji: "ki", text: "strom", textEn: "tree" } }, { t: "から" }, { t: "落", f: "お", g: { romaji: "ochiru", text: "spadnout", textEn: "fall" } }, { t: "ちました" }], romaji: "ringo ga ki kara ochimashita", english: "An apple fell from the tree." },
    ] },
  { emoji: "🍌", segments: [{ t: "バナナ" }], romaji: "banana", english: "banana",
    czech: "banán", note: "Z angličtiny, psané katakanou. Počítá se 本 jako dlouhé předměty.",
    example: { segments: [{ t: "バナナ", hl: true }, { t: "は" }, { t: "黄色", f: "きいろ" }, { t: "いです" }], romaji: "banana wa kiiroi desu", english: "Bananas are yellow." },
    examples: [
      { segments: [{ t: "朝", f: "あさ", g: { romaji: "asa", text: "ráno", textEn: "morning" } }, { t: "、" }, { t: "バナナ", hl: true }, { t: "を" }, { t: "一本", f: "いっぽん", g: { romaji: "ippon", text: "jeden (dlouhý kus)", textEn: "one (long thing)" } }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べました" }], romaji: "asa, banana o ippon tabemashita", english: "I ate a banana in the morning." },
      { segments: [{ t: "バナナ", hl: true }, { t: "が" }, { t: "安", f: "やす", g: { romaji: "yasui", text: "levný", textEn: "cheap" } }, { t: "かったです" }], romaji: "banana ga yasukatta desu", english: "The bananas were cheap." },
    ] },
  { emoji: "🍊", segments: [{ t: "みかん" }], romaji: "mikan", english: "mandarin orange",
    czech: "mandarinka", note: "Kanji 蜜柑. Typické japonské zimní ovoce.",
    example: { segments: [{ t: "みかん", hl: true }, { t: "は" }, { t: "甘", f: "あま" }, { t: "いです" }], romaji: "mikan wa amai desu", english: "Mandarins are sweet." },
    examples: [
      { segments: [{ t: "冬", f: "ふゆ", g: { romaji: "fuyu", text: "zima", textEn: "winter" } }, { t: "は" }, { t: "こたつ", g: { romaji: "kotatsu", text: "kotacu (vyhřívaný stolek)", textEn: "kotatsu (heated table)" } }, { t: "で" }, { t: "みかん", hl: true }, { t: "を" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べます" }], romaji: "fuyu wa kotatsu de mikan o tabemasu", english: "In winter I eat mandarins at the kotatsu." },
      { segments: [{ t: "みかん", hl: true }, { t: "を" }, { t: "一", f: "ひと", g: { romaji: "hitotsu", text: "jeden (kus)", textEn: "one (item)" } }, { t: "つ" }, { t: "どうぞ", g: { romaji: "douzo", text: "prosím, vezměte si", textEn: "please, help yourself" } }], romaji: "mikan o hitotsu douzo", english: "Have a mandarin." },
    ] },
  { emoji: "🍇", segments: [{ t: "ぶどう" }], romaji: "budou", english: "grapes",
    czech: "hroznové víno", note: "Ovoce; víno jako nápoj je ワイン.",
    example: { segments: [{ t: "ぶどう", hl: true }, { t: "を" }, { t: "買", f: "か" }, { t: "います" }], romaji: "budou o kaimasu", english: "I buy grapes." },
    examples: [
      { segments: [{ t: "ワイン", g: { romaji: "wain", text: "víno", textEn: "wine" } }, { t: "は" }, { t: "ぶどう", hl: true }, { t: "から" }, { t: "作", f: "つく", g: { romaji: "tsukuru", text: "vyrábět", textEn: "make" } }, { t: "ります" }], romaji: "wain wa budou kara tsukurimasu", english: "Wine is made from grapes." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "ぶどう", hl: true }, { t: "は" }, { t: "甘", f: "あま", g: { romaji: "amai", text: "sladký", textEn: "sweet" } }, { t: "くないです" }], romaji: "kono budou wa amakunai desu", english: "These grapes aren't sweet." },
    ] },
  { emoji: "🍓", segments: [{ t: "いちご" }], romaji: "ichigo", english: "strawberry",
    czech: "jahoda", note: "Kanji 苺. Jahodový dort = いちごのケーキ.",
    example: { segments: [{ t: "いちご", hl: true }, { t: "が" }, { t: "好", f: "す" }, { t: "きです" }], romaji: "ichigo ga suki desu", english: "I like strawberries." },
    examples: [
      { segments: [{ t: "ケーキ", g: { romaji: "keeki", text: "dort", textEn: "cake" } }, { t: "の" }, { t: "上", f: "うえ", g: { romaji: "ue", text: "na / nahoře", textEn: "on / on top" } }, { t: "に" }, { t: "いちご", hl: true }, { t: "が" }, { t: "あります", g: { romaji: "arimasu", text: "být (o věci)", textEn: "be (things)" } }], romaji: "keeki no ue ni ichigo ga arimasu", english: "There is a strawberry on the cake." },
      { segments: [{ t: "いちご", hl: true }, { t: "は" }, { t: "まだ", g: { romaji: "mada", text: "ještě (ne)", textEn: "(not) yet" } }, { t: "赤", f: "あか", g: { romaji: "akai", text: "červený", textEn: "red" } }, { t: "くないです" }], romaji: "ichigo wa mada akakunai desu", english: "The strawberries aren't red yet." },
    ] },
  { emoji: "🍉", segments: [{ t: "すいか" }], romaji: "suika", english: "watermelon",
    czech: "meloun (vodní)", note: "Kanji 西瓜. すいか割り (わり) = rozbíjení melounu holí se zavázanýma očima.",
    example: { segments: [{ t: "夏", f: "なつ", g: { romaji: "natsu", text: "léto", textEn: "summer" } }, { t: "に" }, { t: "すいか", hl: true }, { t: "を" }, { t: "食", f: "た" }, { t: "べます" }], romaji: "natsu ni suika o tabemasu", english: "I eat watermelon in summer." },
    examples: [
      { segments: [{ t: "すいか", hl: true }, { t: "を" }, { t: "半分", f: "はんぶん", g: { romaji: "hanbun", text: "polovina", textEn: "half" } }, { t: "に" }, { t: "切", f: "き", g: { romaji: "kiru", text: "krájet", textEn: "cut" } }, { t: "りました" }], romaji: "suika o hanbun ni kirimashita", english: "I cut the watermelon in half." },
      { segments: [{ t: "すいか", hl: true }, { t: "は" }, { t: "野菜", f: "やさい", g: { romaji: "yasai", text: "zelenina", textEn: "vegetables" } }, { t: "です" }, { t: "か" }, { t: "、" }, { t: "果物", f: "くだもの", g: { romaji: "kudamono", text: "ovoce", textEn: "fruit" } }, { t: "です" }, { t: "か" }], romaji: "suika wa yasai desu ka, kudamono desu ka", english: "Is watermelon a vegetable or a fruit?" },
    ] },
  { emoji: "🥚", segments: [{ t: "卵", f: "たまご" }], romaji: "tamago", english: "egg",
    czech: "vejce", note: "Vařené vejce = ゆで卵; 卵かけご飯 = rýže se syrovým vejcem.",
    example: { segments: [{ t: "卵", f: "たまご", hl: true }, { t: "を" }, { t: "食", f: "た" }, { t: "べます" }], romaji: "tamago o tabemasu", english: "I eat an egg." },
    examples: [
      { segments: [{ t: "毎朝", f: "まいあさ", g: { romaji: "maiasa", text: "každé ráno", textEn: "every morning" } }, { t: "、" }, { t: "卵", f: "たまご", hl: true }, { t: "を" }, { t: "焼", f: "や", g: { romaji: "yaku", text: "péct / smažit", textEn: "bake / grill" } }, { t: "きます" }], romaji: "maiasa, tamago o yakimasu", english: "I fry eggs every morning." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "卵", f: "たまご", hl: true }, { t: "は" }, { t: "新", f: "あたら", g: { romaji: "atarashii", text: "nový / čerstvý", textEn: "new / fresh" } }, { t: "しいです" }, { t: "か" }], romaji: "kono tamago wa atarashii desu ka", english: "Is this egg fresh?" },
    ] },
  { emoji: "🧀", segments: [{ t: "チーズ" }], romaji: "chiizu", english: "cheese",
    czech: "sýr", note: "Při focení se říká はい、チーズ, podobně jako u nás sýr.",
    example: { segments: [{ t: "チーズ", hl: true }, { t: "が" }, { t: "好", f: "す" }, { t: "きです" }], romaji: "chiizu ga suki desu", english: "I like cheese." },
    examples: [
      { segments: [{ t: "パン", g: { romaji: "pan", text: "chléb", textEn: "bread" } }, { t: "に" }, { t: "チーズ", hl: true }, { t: "を" }, { t: "のせます", g: { romaji: "nosemasu", text: "položit (na)", textEn: "put (on top)" } }], romaji: "pan ni chiizu o nosemasu", english: "I put cheese on bread." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "チーズ", hl: true }, { t: "は" }, { t: "少", f: "すこ", g: { romaji: "sukoshi", text: "trochu", textEn: "a little" } }, { t: "し" }, { t: "高", f: "たか", g: { romaji: "takai", text: "drahý", textEn: "expensive" } }, { t: "いです" }], romaji: "kono chiizu wa sukoshi takai desu", english: "This cheese is a little expensive." },
    ] },
  { emoji: "🥛", segments: [{ t: "牛乳", f: "ぎゅうにゅう" }], romaji: "gyuunyuu", english: "milk",
    czech: "mléko", note: "Kravské mléko k pití; v kavárně se říká ミルク.",
    example: { segments: [{ t: "牛乳", f: "ぎゅうにゅう", hl: true }, { t: "を" }, { t: "飲", f: "の" }, { t: "みます" }], romaji: "gyuunyuu o nomimasu", english: "I drink milk." },
    examples: [
      { segments: [{ t: "牛乳", f: "ぎゅうにゅう", hl: true }, { t: "が" }, { t: "もう", g: { romaji: "mou", text: "už", textEn: "already" } }, { t: "ありません", g: { romaji: "arimasen", text: "není (o věci)", textEn: "there is no (things)" } }], romaji: "gyuunyuu ga mou arimasen", english: "We're out of milk." },
      { segments: [{ t: "コーヒー", g: { romaji: "koohii", text: "káva", textEn: "coffee" } }, { t: "に" }, { t: "牛乳", f: "ぎゅうにゅう", hl: true }, { t: "を" }, { t: "入", f: "い", g: { romaji: "ireru", text: "dát do / přidat", textEn: "put in / add" } }, { t: "れます" }, { t: "か" }], romaji: "koohii ni gyuunyuu o iremasu ka", english: "Do you put milk in your coffee?" },
    ] },
  { emoji: "🍵", segments: [{ t: "お茶", f: "おちゃ" }], romaji: "ocha", english: "tea",
    czech: "čaj (zelený)", note: "Bez upřesnění zelený čaj; černý čaj = 紅茶 (こうちゃ). お je zdvořilá předpona.",
    example: { segments: [{ t: "お茶", f: "おちゃ", hl: true }, { t: "を" }, { t: "飲", f: "の" }, { t: "みます" }], romaji: "ocha o nomimasu", english: "I drink tea." },
    examples: [
      { segments: [{ t: "お茶", f: "おちゃ", hl: true }, { t: "は" }, { t: "いかが", g: { romaji: "ikaga", text: "co třeba (zdvořile)", textEn: "how about (polite)" } }, { t: "です" }, { t: "か" }], romaji: "ocha wa ikaga desu ka", english: "Would you like some tea?" },
      { segments: [{ t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "の" }, { t: "お茶", f: "おちゃ", hl: true }, { t: "は" }, { t: "緑色", f: "みどりいろ", g: { romaji: "midoriiro", text: "zelená barva", textEn: "green" } }, { t: "です" }], romaji: "nihon no ocha wa midoriiro desu", english: "Japanese tea is green." },
    ] },
  { emoji: "🍺", segments: [{ t: "ビール" }], romaji: "biiru", english: "beer",
    czech: "pivo", note: "Z holandštiny (bier). Na zdraví = 乾杯 (かんぱい).",
    example: { segments: [{ t: "ビール", hl: true }, { t: "を" }, { t: "飲", f: "の" }, { t: "みます" }], romaji: "biiru o nomimasu", english: "I drink beer." },
    examples: [
      { segments: [{ t: "冷蔵庫", f: "れいぞうこ", g: { romaji: "reizouko", text: "lednička", textEn: "fridge" } }, { t: "に" }, { t: "ビール", hl: true }, { t: "が" }, { t: "二本", f: "にほん", g: { romaji: "nihon", text: "dvě (láhve)", textEn: "two (bottles)" } }, { t: "あります", g: { romaji: "arimasu", text: "být (o věci)", textEn: "be (things)" } }], romaji: "reizouko ni biiru ga nihon arimasu", english: "There are two bottles of beer in the fridge." },
      { segments: [{ t: "ビール", hl: true }, { t: "を" }, { t: "もう", g: { romaji: "mou", text: "ještě", textEn: "still / more" } }, { t: "一本", f: "いっぽん", g: { romaji: "ippon", text: "jedna (láhev)", textEn: "one (bottle)" } }, { t: "ください", g: { romaji: "kudasai", text: "dejte mi, prosím", textEn: "please give me" } }], romaji: "biiru o mou ippon kudasai", english: "One more beer, please." },
    ] },
  { emoji: "🍰", segments: [{ t: "ケーキ" }], romaji: "keeki", english: "cake",
    czech: "dort; zákusek", note: "Z angličtiny (cake). Celý dort i kousek.",
    example: { segments: [{ t: "ケーキ", hl: true }, { t: "は" }, { t: "甘", f: "あま" }, { t: "いです" }], romaji: "keeki wa amai desu", english: "Cake is sweet." },
    examples: [
      { segments: [{ t: "誕生日", f: "たんじょうび", g: { romaji: "tanjoubi", text: "narozeniny", textEn: "birthday" } }, { t: "に" }, { t: "ケーキ", hl: true }, { t: "を" }, { t: "作", f: "つく", g: { romaji: "tsukuru", text: "udělat / upéct", textEn: "make / bake" } }, { t: "りました" }], romaji: "tanjoubi ni keeki o tsukurimashita", english: "I made a cake for the birthday." },
      { segments: [{ t: "ケーキ", hl: true }, { t: "を" }, { t: "もう", g: { romaji: "mou", text: "ještě", textEn: "still / more" } }, { t: "少", f: "すこ", g: { romaji: "sukoshi", text: "trochu", textEn: "a little" } }, { t: "し" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べます" }, { t: "か" }], romaji: "keeki o mou sukoshi tabemasu ka", english: "Will you have a little more cake?" },
    ] },
  { emoji: "🍦", segments: [{ t: "アイス" }], romaji: "aisu", english: "ice cream",
    czech: "zmrzlina", note: "Zkrácené アイスクリーム. Ale アイスコーヒー = ledová káva.",
    example: { segments: [{ t: "アイス", hl: true }, { t: "を" }, { t: "食", f: "た" }, { t: "べたいです" }], romaji: "aisu o tabetai desu", english: "I want to eat ice cream." },
    examples: [
      { segments: [{ t: "夏", f: "なつ", g: { romaji: "natsu", text: "léto", textEn: "summer" } }, { t: "は" }, { t: "アイス", hl: true }, { t: "が" }, { t: "おいしいです", g: { romaji: "oishii desu", text: "je chutný", textEn: "is tasty" } }], romaji: "natsu wa aisu ga oishii desu", english: "Ice cream tastes great in summer." },
      { segments: [{ t: "アイス", hl: true }, { t: "を" }, { t: "二", f: "ふた", g: { romaji: "futatsu", text: "dva (kusy)", textEn: "two (items)" } }, { t: "つ" }, { t: "買", f: "か", g: { romaji: "kau", text: "koupit", textEn: "buy" } }, { t: "いました" }], romaji: "aisu o futatsu kaimashita", english: "I bought two ice creams." },
    ] },
  { emoji: "🍜", segments: [{ t: "ラーメン" }], romaji: "raamen", english: "ramen",
    czech: "rámen", note: "Nudlová polévka. Nudle se jí s hlasitým srkáním, není to neslušné.",
    example: { segments: [{ t: "ラーメン", hl: true }, { t: "を" }, { t: "食", f: "た" }, { t: "べます" }], romaji: "raamen o tabemasu", english: "I eat ramen." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "ラーメン", hl: true }, { t: "は" }, { t: "辛", f: "から", g: { romaji: "karai", text: "pálivý", textEn: "spicy" } }, { t: "いです" }], romaji: "kono raamen wa karai desu", english: "This ramen is spicy." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "の" }, { t: "晩ご飯", f: "ばんごはん", g: { romaji: "bangohan", text: "večeře", textEn: "dinner" } }, { t: "は" }, { t: "ラーメン", hl: true }, { t: "でした" }], romaji: "kinou no bangohan wa raamen deshita", english: "Yesterday's dinner was ramen." },
    ] },
  { emoji: "🍬", segments: [{ t: "砂糖", f: "さとう" }], romaji: "satou", english: "sugar",
    czech: "cukr", note: "Zdvořile お砂糖. Sladký = 甘い (あまい).",
    example: { segments: [{ t: "砂糖", f: "さとう", hl: true }, { t: "を" }, { t: "入", f: "い" }, { t: "れます" }], romaji: "satou o iremasu", english: "I add sugar." },
    examples: [
      { segments: [{ t: "砂糖", f: "さとう", hl: true }, { t: "は" }, { t: "どこ", g: { romaji: "doko", text: "kde", textEn: "where" } }, { t: "に" }, { t: "あります", g: { romaji: "arimasu", text: "být (o věci)", textEn: "be (things)" } }, { t: "か" }], romaji: "satou wa doko ni arimasu ka", english: "Where is the sugar?" },
      { segments: [{ t: "砂糖", f: "さとう", hl: true }, { t: "は" }, { t: "体", f: "からだ", g: { romaji: "karada", text: "tělo", textEn: "body" } }, { t: "に" }, { t: "よくないです", g: { romaji: "yokunai desu", text: "není dobrý", textEn: "is not good" } }], romaji: "satou wa karada ni yokunai desu", english: "Sugar isn't good for your health." },
    ] },
  { emoji: "🧂", segments: [{ t: "塩", f: "しお" }], romaji: "shio", english: "salt",
    czech: "sůl", note: "Slaný = しょっぱい nebo 塩辛い (しおからい).",
    example: { segments: [{ t: "塩", f: "しお", hl: true }, { t: "を" }, { t: "使", f: "つか" }, { t: "います" }], romaji: "shio o tsukaimasu", english: "I use salt." },
    examples: [
      { segments: [{ t: "塩", f: "しお", hl: true }, { t: "と" }, { t: "砂糖", f: "さとう", g: { romaji: "satou", text: "cukr", textEn: "sugar" } }, { t: "を" }, { t: "間違", f: "まちが", g: { romaji: "machigaeru", text: "splést si", textEn: "make a mistake" } }, { t: "えました" }], romaji: "shio to satou o machigaemashita", english: "I mixed up the salt and the sugar." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "スープ", g: { romaji: "suupu", text: "polévka", textEn: "soup" } }, { t: "は" }, { t: "塩", f: "しお", hl: true }, { t: "が" }, { t: "少", f: "すく", g: { romaji: "sukunai", text: "málo", textEn: "few / little" } }, { t: "ないです" }], romaji: "kono suupu wa shio ga sukunai desu", english: "This soup has too little salt." },
    ] },

  // Family
  { emoji: "👨", segments: [{ t: "父", f: "ちち" }], romaji: "chichi", english: "father",
    czech: "otec (můj)", note: "Jen o vlastním otci. Cizí otec a oslovení = お父さん (おとうさん).",
    example: { segments: [{ t: "父", f: "ちち", hl: true }, { t: "は" }, { t: "会社員", f: "かいしゃいん", g: { romaji: "kaishain", text: "zaměstnanec firmy", textEn: "office worker" } }, { t: "です" }], romaji: "chichi wa kaishain desu", english: "My father is an office worker." },
    examples: [
      { segments: [{ t: "父", f: "ちち", hl: true }, { t: "は" }, { t: "毎朝", f: "まいあさ", g: { romaji: "maiasa", text: "každé ráno", textEn: "every morning" } }, { t: "新聞", f: "しんぶん", g: { romaji: "shinbun", text: "noviny", textEn: "newspaper" } }, { t: "を" }, { t: "読", f: "よ", g: { romaji: "yomu", text: "číst", textEn: "read" } }, { t: "みます" }], romaji: "chichi wa maiasa shinbun o yomimasu", english: "My father reads the newspaper every morning." },
      { segments: [{ t: "父", f: "ちち", hl: true }, { t: "に" }, { t: "電話", f: "でんわ", g: { romaji: "denwa", text: "telefon", textEn: "phone" } }, { t: "を" }, { t: "しました", g: { romaji: "shimashita", text: "udělal(a) jsem", textEn: "I did" } }], romaji: "chichi ni denwa o shimashita", english: "I called my father." },
    ] },
  { emoji: "👩", segments: [{ t: "母", f: "はは" }], romaji: "haha", english: "mother",
    czech: "matka (moje)", note: "Jen o vlastní matce. Cizí matka a oslovení = お母さん (おかあさん).",
    example: { segments: [{ t: "母", f: "はは", hl: true }, { t: "は" }, { t: "優", f: "やさ" }, { t: "しいです" }], romaji: "haha wa yasashii desu", english: "My mother is kind." },
    examples: [
      { segments: [{ t: "母", f: "はは", hl: true }, { t: "の" }, { t: "料理", f: "りょうり", g: { romaji: "ryouri", text: "jídlo / vaření", textEn: "food / cooking" } }, { t: "は" }, { t: "おいしいです", g: { romaji: "oishii desu", text: "je chutný", textEn: "is tasty" } }], romaji: "haha no ryouri wa oishii desu", english: "My mother's cooking is delicious." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "、" }, { t: "母", f: "はは", hl: true }, { t: "と" }, { t: "買い物", f: "かいもの", g: { romaji: "kaimono", text: "nákup", textEn: "shopping" } }, { t: "を" }, { t: "しました", g: { romaji: "shimashita", text: "dělal(a) jsem", textEn: "I did" } }], romaji: "kinou, haha to kaimono o shimashita", english: "Yesterday I went shopping with my mother." },
    ] },
  { emoji: "👦", segments: [{ t: "兄", f: "あに" }], romaji: "ani", english: "older brother",
    czech: "starší bratr (můj)", note: "Jen o vlastním bratrovi. Cizí a oslovení = お兄さん (おにいさん).",
    example: { segments: [{ t: "兄", f: "あに", hl: true }, { t: "は" }, { t: "元気", f: "げんき", g: { romaji: "genki", text: "v pohodě / zdravý", textEn: "well / healthy" } }, { t: "です" }], romaji: "ani wa genki desu", english: "My older brother is doing well." },
    examples: [
      { segments: [{ t: "兄", f: "あに", hl: true }, { t: "は" }, { t: "東京", f: "とうきょう", g: { romaji: "toukyou", text: "Tokio", textEn: "Tokyo" } }, { t: "に" }, { t: "住", f: "す", g: { romaji: "sumu", text: "bydlet / žít", textEn: "live" } }, { t: "んでいます" }], romaji: "ani wa toukyou ni sunde imasu", english: "My older brother lives in Tokyo." },
      { segments: [{ t: "兄", f: "あに", hl: true }, { t: "は" }, { t: "車", f: "くるま", g: { romaji: "kuruma", text: "auto", textEn: "car" } }, { t: "を" }, { t: "持", f: "も", g: { romaji: "motsu", text: "mít / držet", textEn: "have / hold" } }, { t: "っていません" }], romaji: "ani wa kuruma o motte imasen", english: "My older brother doesn't have a car." },
    ] },
  { emoji: "👧", segments: [{ t: "姉", f: "あね" }], romaji: "ane", english: "older sister",
    czech: "starší sestra (moje)", note: "Jen o vlastní sestře. Cizí a oslovení = お姉さん (おねえさん).",
    example: { segments: [{ t: "姉", f: "あね", hl: true }, { t: "は" }, { t: "先生", f: "せんせい", g: { romaji: "sensei", text: "učitel(ka)", textEn: "teacher" } }, { t: "です" }], romaji: "ane wa sensei desu", english: "My older sister is a teacher." },
    examples: [
      { segments: [{ t: "姉", f: "あね", hl: true }, { t: "は" }, { t: "料理", f: "りょうり", g: { romaji: "ryouri", text: "vaření", textEn: "cooking" } }, { t: "が" }, { t: "上手", f: "じょうず", g: { romaji: "jouzu", text: "šikovný / dobrý v něčem", textEn: "skilled / good at" } }, { t: "です" }], romaji: "ane wa ryouri ga jouzu desu", english: "My older sister is good at cooking." },
      { segments: [{ t: "姉", f: "あね", hl: true }, { t: "に" }, { t: "本", f: "ほん", g: { romaji: "hon", text: "kniha", textEn: "book" } }, { t: "を" }, { t: "借", f: "か", g: { romaji: "kariru", text: "půjčit si", textEn: "borrow" } }, { t: "りました" }], romaji: "ane ni hon o karimashita", english: "I borrowed a book from my older sister." },
    ] },
  { emoji: "🧒", segments: [{ t: "弟", f: "おとうと" }], romaji: "otouto", english: "younger brother",
    czech: "mladší bratr", note: "Mladší sourozence oslovuješ jménem. O cizím zdvořile 弟さん.",
    example: { segments: [{ t: "弟", f: "おとうと", hl: true }, { t: "は" }, { t: "学生", f: "がくせい", g: { romaji: "gakusei", text: "student", textEn: "student" } }, { t: "です" }], romaji: "otouto wa gakusei desu", english: "My younger brother is a student." },
    examples: [
      { segments: [{ t: "弟", f: "おとうと", hl: true }, { t: "は" }, { t: "サッカー", g: { romaji: "sakkaa", text: "fotbal", textEn: "soccer" } }, { t: "が" }, { t: "好", f: "す", g: { romaji: "suki", text: "mít rád", textEn: "like" } }, { t: "きです" }], romaji: "otouto wa sakkaa ga suki desu", english: "My younger brother likes soccer." },
      { segments: [{ t: "弟", f: "おとうと", hl: true }, { t: "と" }, { t: "ゲーム", g: { romaji: "geemu", text: "(video)hra", textEn: "(video) game" } }, { t: "を" }, { t: "しました", g: { romaji: "shimashita", text: "hrál(a) jsem / dělal(a) jsem", textEn: "I played / I did" } }], romaji: "otouto to geemu o shimashita", english: "I played video games with my younger brother." },
    ] },
  { emoji: "👧", segments: [{ t: "妹", f: "いもうと" }], romaji: "imouto", english: "younger sister",
    czech: "mladší sestra", note: "Mladší sourozence oslovuješ jménem. O cizí zdvořile 妹さん.",
    example: { segments: [{ t: "妹", f: "いもうと", hl: true }, { t: "は" }, { t: "かわいいです" }], romaji: "imouto wa kawaii desu", english: "My younger sister is cute." },
    examples: [
      { segments: [{ t: "妹", f: "いもうと", hl: true }, { t: "は" }, { t: "まだ", g: { romaji: "mada", text: "ještě", textEn: "still / more" } }, { t: "小学生", f: "しょうがくせい", g: { romaji: "shougakusei", text: "žák(yně) základní školy", textEn: "elementary school pupil" } }, { t: "です" }], romaji: "imouto wa mada shougakusei desu", english: "My younger sister is still in elementary school." },
      { segments: [{ t: "妹", f: "いもうと", hl: true }, { t: "が" }, { t: "一人", f: "ひとり", g: { romaji: "hitori", text: "jeden (člověk)", textEn: "one (person)" } }, { t: "います", g: { romaji: "imasu", text: "být (o živém)", textEn: "be (living things)" } }], romaji: "imouto ga hitori imasu", english: "I have one younger sister." },
    ] },
  { emoji: "👪", segments: [{ t: "家族", f: "かぞく" }], romaji: "kazoku", english: "family",
    czech: "rodina", note: "O cizí rodině zdvořile ご家族 (ごかぞく).",
    example: { segments: [{ t: "家族", f: "かぞく", hl: true }, { t: "が" }, { t: "大好", f: "だいす" }, { t: "きです" }], romaji: "kazoku ga daisuki desu", english: "I love my family." },
    examples: [
      { segments: [{ t: "家族", f: "かぞく", hl: true }, { t: "は" }, { t: "四人", f: "よにん", g: { romaji: "yonin", text: "čtyři lidé", textEn: "four people" } }, { t: "です" }], romaji: "kazoku wa yonin desu", english: "There are four people in my family." },
      { segments: [{ t: "週末", f: "しゅうまつ", g: { romaji: "shuumatsu", text: "víkend", textEn: "weekend" } }, { t: "、" }, { t: "家族", f: "かぞく", hl: true }, { t: "と" }, { t: "海", f: "うみ", g: { romaji: "umi", text: "moře", textEn: "sea" } }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít / jet", textEn: "go" } }, { t: "きました" }], romaji: "shuumatsu, kazoku to umi e ikimashita", english: "On the weekend I went to the sea with my family." },
    ] },
  { emoji: "🧒", segments: [{ t: "子供", f: "こども" }], romaji: "kodomo", english: "child",
    czech: "dítě; děti", note: "Jedno i víc dětí. 子供の日 (5. května) = Den dětí.",
    example: { segments: [{ t: "子供", f: "こども", hl: true }, { t: "が" }, { t: "三人", f: "さんにん", g: { romaji: "sannin", text: "tři lidé", textEn: "three people" } }, { t: "います" }], romaji: "kodomo ga sannin imasu", english: "There are three children." },
    examples: [
      { segments: [{ t: "公園", f: "こうえん", g: { romaji: "kouen", text: "park", textEn: "park" } }, { t: "で" }, { t: "子供", f: "こども", hl: true }, { t: "たち", g: { romaji: "tachi", text: "(množné číslo u lidí)", textEn: "(plural for people)" } }, { t: "が" }, { t: "遊", f: "あそ", g: { romaji: "asobu", text: "hrát si", textEn: "play" } }, { t: "んでいます" }], romaji: "kouen de kodomotachi ga asonde imasu", english: "Children are playing in the park." },
      { segments: [{ t: "子供", f: "こども", hl: true }, { t: "は" }, { t: "何時", f: "なんじ", g: { romaji: "nanji", text: "v kolik hodin", textEn: "at what time" } }, { t: "に" }, { t: "寝", f: "ね", g: { romaji: "neru", text: "jít spát", textEn: "go to bed" } }, { t: "ます" }, { t: "か" }], romaji: "kodomo wa nanji ni nemasu ka", english: "What time do the children go to bed?" },
    ] },
  { emoji: "👶", segments: [{ t: "赤", f: "あか" }, { t: "ちゃん" }], romaji: "akachan", english: "baby",
    czech: "miminko", note: "Doslova malý červený: 赤 = červená + ちゃん (zdrobnělina).",
    example: { segments: [{ t: "赤", f: "あか", hl: true }, { t: "ちゃん", hl: true }, { t: "が" }, { t: "かわいいです" }], romaji: "akachan ga kawaii desu", english: "The baby is cute." },
    examples: [
      { segments: [{ t: "赤", f: "あか", hl: true }, { t: "ちゃん", hl: true }, { t: "が" }, { t: "泣", f: "な", g: { romaji: "naku", text: "plakat", textEn: "cry" } }, { t: "いています" }], romaji: "akachan ga naite imasu", english: "The baby is crying." },
      { segments: [{ t: "赤", f: "あか", hl: true }, { t: "ちゃん", hl: true }, { t: "は" }, { t: "よく", g: { romaji: "yoku", text: "dobře / hodně", textEn: "well / often" } }, { t: "寝", f: "ね", g: { romaji: "neru", text: "spát", textEn: "sleep" } }, { t: "ました" }], romaji: "akachan wa yoku nemashita", english: "The baby slept well." },
    ] },
  { emoji: "👴", segments: [{ t: "おじいさん" }], romaji: "ojiisan", english: "grandfather",
    czech: "dědeček; starý pán", note: "Zdvořile i o cizím starším muži. Vlastní dědeček = 祖父 (そふ).",
    example: { segments: [{ t: "おじいさん", hl: true }, { t: "は" }, { t: "元気", f: "げんき", g: { romaji: "genki", text: "v pohodě / zdravý", textEn: "well / healthy" } }, { t: "です" }], romaji: "ojiisan wa genki desu", english: "Grandfather is doing well." },
    examples: [
      { segments: [{ t: "田中", f: "たなか", g: { romaji: "tanaka", text: "Tanaka (příjmení)", textEn: "Tanaka (surname)" } }, { t: "さん", g: { romaji: "san", text: "pan / paní", textEn: "Mr. / Ms." } }, { t: "の" }, { t: "おじいさん", hl: true }, { t: "は" }, { t: "九十歳", f: "きゅうじゅっさい", g: { romaji: "kyuujussai", text: "devadesát let", textEn: "ninety years old" } }, { t: "です" }], romaji: "tanaka san no ojiisan wa kyuujussai desu", english: "Mr. Tanaka's grandfather is ninety." },
      { segments: [{ t: "おじいさん", hl: true }, { t: "と" }, { t: "一緒", f: "いっしょ", g: { romaji: "issho", text: "spolu", textEn: "together" } }, { t: "に" }, { t: "住", f: "す", g: { romaji: "sumu", text: "bydlet / žít", textEn: "live" } }, { t: "んでいます" }, { t: "か" }], romaji: "ojiisan to issho ni sunde imasu ka", english: "Do you live with your grandfather?" },
    ] },
  { emoji: "👵", segments: [{ t: "おばあさん" }], romaji: "obaasan", english: "grandmother",
    czech: "babička; stará paní", note: "Zdvořile i o cizí starší ženě. Pozor: おばさん = teta.",
    example: { segments: [{ t: "おばあさん", hl: true }, { t: "は" }, { t: "優", f: "やさ" }, { t: "しいです" }], romaji: "obaasan wa yasashii desu", english: "Grandmother is kind." },
    examples: [
      { segments: [{ t: "おばあさん", hl: true }, { t: "の" }, { t: "家", f: "いえ", g: { romaji: "ie", text: "dům", textEn: "house" } }, { t: "は" }, { t: "どこ", g: { romaji: "doko", text: "kde", textEn: "where" } }, { t: "です" }, { t: "か" }], romaji: "obaasan no ie wa doko desu ka", english: "Where does your grandmother live?" },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "、" }, { t: "友達", f: "ともだち", g: { romaji: "tomodachi", text: "kamarád", textEn: "friend" } }, { t: "の" }, { t: "おばあさん", hl: true }, { t: "に" }, { t: "会", f: "あ", g: { romaji: "au", text: "potkat / setkat se", textEn: "meet" } }, { t: "いました" }], romaji: "kinou, tomodachi no obaasan ni aimashita", english: "Yesterday I met my friend's grandmother." },
    ] },

  // Body
  { emoji: "👁️", segments: [{ t: "目", f: "め" }], romaji: "me", english: "eye",
    czech: "oko", note: "Dobře vidět = 目がいい, špatně = 目が悪い (わるい).",
    example: { segments: [{ t: "目", f: "め", hl: true }, { t: "が" }, { t: "大", f: "おお" }, { t: "きいです" }], romaji: "me ga ookii desu", english: "My eyes are big." },
    examples: [
      { segments: [{ t: "目", f: "め", hl: true }, { t: "を" }, { t: "閉", f: "と", g: { romaji: "tojiru", text: "zavřít", textEn: "close" } }, { t: "じてください" }], romaji: "me o tojite kudasai", english: "Please close your eyes." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "は" }, { t: "目", f: "め", hl: true }, { t: "が" }, { t: "痛", f: "いた", g: { romaji: "itai", text: "bolí", textEn: "hurts" } }, { t: "かったです" }], romaji: "kinou wa me ga itakatta desu", english: "My eyes hurt yesterday." },
    ] },
  { emoji: "👂", segments: [{ t: "耳", f: "みみ" }], romaji: "mimi", english: "ear",
    czech: "ucho", note: "Dobře slyšet = 耳がいい.",
    example: { segments: [{ t: "うさぎ", g: { romaji: "usagi", text: "králík", textEn: "rabbit" } }, { t: "は" }, { t: "耳", f: "みみ", hl: true }, { t: "が" }, { t: "長", f: "なが" }, { t: "いです" }], romaji: "usagi wa mimi ga nagai desu", english: "Rabbits have long ears." },
    examples: [
      { segments: [{ t: "右", f: "みぎ", g: { romaji: "migi", text: "pravý", textEn: "right" } }, { t: "の" }, { t: "耳", f: "みみ", hl: true }, { t: "が" }, { t: "聞", f: "き", g: { romaji: "kikoeru", text: "slyšet", textEn: "hear" } }, { t: "こえません" }], romaji: "migi no mimi ga kikoemasen", english: "I can't hear with my right ear." },
      { segments: [{ t: "象", f: "ぞう", g: { romaji: "zou", text: "slon", textEn: "elephant" } }, { t: "の" }, { t: "耳", f: "みみ", hl: true }, { t: "は" }, { t: "大", f: "おお", g: { romaji: "ookii", text: "velký", textEn: "big" } }, { t: "きいです" }], romaji: "zou no mimi wa ookii desu", english: "Elephants have big ears." },
    ] },
  { emoji: "👃", segments: [{ t: "鼻", f: "はな" }], romaji: "hana", english: "nose",
    czech: "nos", note: "Homonymum: 花 (はな) = květina. Sloní chobot je taky 鼻.",
    example: { segments: [{ t: "鼻", f: "はな", hl: true }, { t: "が" }, { t: "高", f: "たか" }, { t: "いです" }], romaji: "hana ga takai desu", english: "The nose is long." },
    examples: [
      { segments: [{ t: "犬", f: "いぬ", g: { romaji: "inu", text: "pes", textEn: "dog" } }, { t: "は" }, { t: "鼻", f: "はな", hl: true }, { t: "が" }, { t: "いいです", g: { romaji: "ii desu", text: "je dobrý", textEn: "is good" } }], romaji: "inu wa hana ga ii desu", english: "Dogs have a good nose." },
      { segments: [{ t: "寒", f: "さむ", g: { romaji: "samui", text: "studený", textEn: "cold" } }, { t: "い" }, { t: "日", f: "ひ", g: { romaji: "hi", text: "den", textEn: "day" } }, { t: "は" }, { t: "鼻", f: "はな", hl: true }, { t: "が" }, { t: "赤", f: "あか", g: { romaji: "akai", text: "červený", textEn: "red" } }, { t: "くなります", g: { romaji: "naru", text: "stát se", textEn: "become" } }], romaji: "samui hi wa hana ga akaku narimasu", english: "On cold days my nose turns red." },
    ] },
  { emoji: "👄", segments: [{ t: "口", f: "くち" }], romaji: "kuchi", english: "mouth",
    czech: "ústa", note: "入口 (いりぐち) = vchod, 出口 (でぐち) = východ.",
    example: { segments: [{ t: "口", f: "くち", hl: true }, { t: "を" }, { t: "開", f: "あ" }, { t: "けます" }], romaji: "kuchi o akemasu", english: "I open my mouth." },
    examples: [
      { segments: [{ t: "赤", f: "あか", g: { romaji: "akachan", text: "miminko", textEn: "baby" } }, { t: "ちゃん", g: { romaji: "akachan", text: "miminko", textEn: "baby" } }, { t: "は" }, { t: "口", f: "くち", hl: true }, { t: "が" }, { t: "小", f: "ちい", g: { romaji: "chiisai", text: "malý", textEn: "small" } }, { t: "さいです" }], romaji: "akachan wa kuchi ga chiisai desu", english: "Babies have small mouths." },
      { segments: [{ t: "口", f: "くち", hl: true }, { t: "の" }, { t: "中", f: "なか", g: { romaji: "naka", text: "vnitřek / uvnitř", textEn: "inside" } }, { t: "が" }, { t: "痛", f: "いた", g: { romaji: "itai", text: "bolí", textEn: "hurts" } }, { t: "いです" }], romaji: "kuchi no naka ga itai desu", english: "The inside of my mouth hurts." },
    ] },
  { emoji: "✋", segments: [{ t: "手", f: "て" }], romaji: "te", english: "hand",
    czech: "ruka (dlaň)", note: "Ruka od zápěstí dolů; paže je 腕 (うで). 上手 (じょうず) = šikovný.",
    example: { segments: [{ t: "手", f: "て", hl: true }, { t: "を" }, { t: "洗", f: "あら" }, { t: "います" }], romaji: "te o araimasu", english: "I wash my hands." },
    examples: [
      { segments: [{ t: "手", f: "て", hl: true }, { t: "が" }, { t: "冷", f: "つめ", g: { romaji: "tsumetai", text: "studený", textEn: "cold" } }, { t: "たいです" }], romaji: "te ga tsumetai desu", english: "My hands are cold." },
      { segments: [{ t: "手", f: "て", hl: true }, { t: "を" }, { t: "上", f: "あ", g: { romaji: "ageru", text: "zvednout", textEn: "raise" } }, { t: "げてください" }], romaji: "te o agete kudasai", english: "Please raise your hand." },
    ] },
  { emoji: "🦶", segments: [{ t: "足", f: "あし" }], romaji: "ashi", english: "foot / leg",
    czech: "noha; chodidlo", note: "Celá noha i chodidlo. Stejný znak má 足りる (たりる) = stačit.",
    example: { segments: [{ t: "足", f: "あし", hl: true }, { t: "が" }, { t: "痛", f: "いた", g: { romaji: "itai", text: "bolí", textEn: "hurts" } }, { t: "いです" }], romaji: "ashi ga itai desu", english: "My leg hurts." },
    examples: [
      { segments: [{ t: "たくさん", g: { romaji: "takusan", text: "hodně", textEn: "a lot / many" } }, { t: "歩", f: "ある", g: { romaji: "aruku", text: "chodit", textEn: "walk" } }, { t: "いて" }, { t: "、" }, { t: "足", f: "あし", hl: true }, { t: "が" }, { t: "疲", f: "つか", g: { romaji: "tsukareru", text: "unavit se", textEn: "get tired" } }, { t: "れました" }], romaji: "takusan aruite, ashi ga tsukaremashita", english: "I walked a lot and my feet got tired." },
      { segments: [{ t: "子供", f: "こども", g: { romaji: "kodomo", text: "dítě", textEn: "child" } }, { t: "の" }, { t: "足", f: "あし", hl: true }, { t: "は" }, { t: "小", f: "ちい", g: { romaji: "chiisai", text: "malý", textEn: "small" } }, { t: "さいです" }], romaji: "kodomo no ashi wa chiisai desu", english: "Children's feet are small." },
    ] },
  { emoji: "👆", segments: [{ t: "指", f: "ゆび" }], romaji: "yubi", english: "finger",
    czech: "prst", note: "Prsty na rukou i nohou. 指輪 (ゆびわ) = prsten.",
    example: { segments: [{ t: "指", f: "ゆび", hl: true }, { t: "が" }, { t: "長", f: "なが" }, { t: "いです" }], romaji: "yubi ga nagai desu", english: "The fingers are long." },
    examples: [
      { segments: [{ t: "指", f: "ゆび", hl: true }, { t: "で" }, { t: "数", f: "かぞ", g: { romaji: "kazoeru", text: "počítat", textEn: "count" } }, { t: "えます" }], romaji: "yubi de kazoemasu", english: "I count on my fingers." },
      { segments: [{ t: "ナイフ", g: { romaji: "naifu", text: "nůž", textEn: "knife" } }, { t: "で" }, { t: "指", f: "ゆび", hl: true }, { t: "を" }, { t: "切", f: "き", g: { romaji: "kiru", text: "říznout (se)", textEn: "cut (oneself)" } }, { t: "りました" }], romaji: "naifu de yubi o kirimashita", english: "I cut my finger with a knife." },
    ] },
  { emoji: "🧠", segments: [{ t: "頭", f: "あたま" }], romaji: "atama", english: "head",
    czech: "hlava", note: "頭がいい = chytrý; 頭が痛い (いたい) = bolí mě hlava.",
    example: { segments: [{ t: "頭", f: "あたま", hl: true }, { t: "が" }, { t: "痛", f: "いた", g: { romaji: "itai", text: "bolí", textEn: "hurts" } }, { t: "いです" }], romaji: "atama ga itai desu", english: "I have a headache." },
    examples: [
      { segments: [{ t: "頭", f: "あたま", hl: true }, { t: "を" }, { t: "下", f: "さ", g: { romaji: "sageru", text: "sklonit / snížit", textEn: "lower" } }, { t: "げました" }], romaji: "atama o sagemashita", english: "I bowed my head." },
      { segments: [{ t: "帽子", f: "ぼうし", g: { romaji: "boushi", text: "čepice / klobouk", textEn: "cap / hat" } }, { t: "を" }, { t: "頭", f: "あたま", hl: true }, { t: "に" }, { t: "かぶります", g: { romaji: "kaburimasu", text: "nasadit (na hlavu)", textEn: "put on (the head)" } }], romaji: "boushi o atama ni kaburimasu", english: "I put a hat on my head." },
    ] },
  { emoji: "❤️", segments: [{ t: "心", f: "こころ" }], romaji: "kokoro", english: "heart (feeling)",
    czech: "srdce (cit); mysl", note: "Srdce jako cit; orgán je 心臓 (しんぞう).",
    example: { segments: [{ t: "心", f: "こころ", hl: true }, { t: "が" }, { t: "優", f: "やさ" }, { t: "しいです" }], romaji: "kokoro ga yasashii desu", english: "(He) has a kind heart." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "歌", f: "うた", g: { romaji: "uta", text: "píseň", textEn: "song" } }, { t: "は" }, { t: "心", f: "こころ", hl: true }, { t: "に" }, { t: "残", f: "のこ", g: { romaji: "nokoru", text: "zůstat", textEn: "remain" } }, { t: "ります" }], romaji: "kono uta wa kokoro ni nokorimasu", english: "This song stays in my heart." },
      { segments: [{ t: "心", f: "こころ", hl: true }, { t: "が" }, { t: "痛", f: "いた", g: { romaji: "itamu", text: "bolet", textEn: "hurt" } }, { t: "みました" }], romaji: "kokoro ga itamimashita", english: "My heart ached." },
    ] },
  { emoji: "🦷", segments: [{ t: "歯", f: "は" }], romaji: "ha", english: "tooth",
    czech: "zub", note: "Homonymum: částice は. Čistit si zuby = 歯を磨く (みがく).",
    example: { segments: [{ t: "歯", f: "は", hl: true }, { t: "が" }, { t: "痛", f: "いた", g: { romaji: "itai", text: "bolí", textEn: "hurts" } }, { t: "いです" }], romaji: "ha ga itai desu", english: "My tooth hurts." },
    examples: [
      { segments: [{ t: "寝", f: "ね", g: { romaji: "neru", text: "jít spát", textEn: "go to bed" } }, { t: "る" }, { t: "前", f: "まえ", g: { romaji: "mae", text: "před", textEn: "in front of" } }, { t: "に" }, { t: "歯", f: "は", hl: true }, { t: "を" }, { t: "磨", f: "みが", g: { romaji: "migaku", text: "čistit", textEn: "brush / polish" } }, { t: "きます" }], romaji: "neru mae ni ha o migakimasu", english: "I brush my teeth before bed." },
      { segments: [{ t: "甘", f: "あま", g: { romaji: "amai", text: "sladký", textEn: "sweet" } }, { t: "い" }, { t: "物", f: "もの", g: { romaji: "mono", text: "věc", textEn: "thing" } }, { t: "は" }, { t: "歯", f: "は", hl: true }, { t: "に" }, { t: "悪", f: "わる", g: { romaji: "warui", text: "špatný", textEn: "bad" } }, { t: "いです" }], romaji: "amai mono wa ha ni warui desu", english: "Sweets are bad for your teeth." },
    ] },

  // Colors
  { emoji: "🔴", segments: [{ t: "赤", f: "あか" }], romaji: "aka", english: "red",
    czech: "červená", note: "Přídavné jméno 赤い (あかい): 赤い花 = červená květina.",
    example: { segments: [{ t: "りんご", g: { romaji: "ringo", text: "jablko", textEn: "apple" } }, { t: "は" }, { t: "赤", f: "あか", hl: true }, { t: "いです" }], romaji: "ringo wa akai desu", english: "Apples are red." },
    examples: [
      { segments: [{ t: "赤", f: "あか", hl: true }, { t: "い", hl: true }, { t: "傘", f: "かさ", g: { romaji: "kasa", text: "deštník", textEn: "umbrella" } }, { t: "を" }, { t: "買", f: "か", g: { romaji: "kau", text: "koupit", textEn: "buy" } }, { t: "いました" }], romaji: "akai kasa o kaimashita", english: "I bought a red umbrella." },
      { segments: [{ t: "赤", f: "あか", hl: true }, { t: "と" }, { t: "白", f: "しろ", g: { romaji: "shiro", text: "bílá", textEn: "white" } }, { t: "、" }, { t: "どちら", g: { romaji: "dochira", text: "který (ze dvou)", textEn: "which (of two)" } }, { t: "が" }, { t: "いいです", g: { romaji: "ii desu", text: "je dobrý", textEn: "is good" } }, { t: "か" }], romaji: "aka to shiro, dochira ga ii desu ka", english: "Which is better, red or white?" },
    ] },
  { emoji: "🔵", segments: [{ t: "青", f: "あお" }], romaji: "ao", english: "blue",
    czech: "modrá", note: "Zelená na semaforu je japonsky 青. Přídavné jméno 青い (あおい).",
    example: { segments: [{ t: "空", f: "そら", g: { romaji: "sora", text: "nebe", textEn: "sky" } }, { t: "は" }, { t: "青", f: "あお", hl: true }, { t: "いです" }], romaji: "sora wa aoi desu", english: "The sky is blue." },
    examples: [
      { segments: [{ t: "海", f: "うみ", g: { romaji: "umi", text: "moře", textEn: "sea" } }, { t: "の" }, { t: "青", f: "あお", hl: true }, { t: "が" }, { t: "きれいです", g: { romaji: "kirei desu", text: "je krásný", textEn: "is beautiful" } }], romaji: "umi no ao ga kirei desu", english: "The blue of the sea is beautiful." },
      { segments: [{ t: "青", f: "あお", hl: true }, { t: "い", hl: true }, { t: "目", f: "め", g: { romaji: "me", text: "oko", textEn: "eye" } }, { t: "の" }, { t: "猫", f: "ねこ", g: { romaji: "neko", text: "kočka", textEn: "cat" } }, { t: "が" }, { t: "いました", g: { romaji: "imashita", text: "byl (o živém)", textEn: "was (living things)" } }], romaji: "aoi me no neko ga imashita", english: "There was a cat with blue eyes." },
    ] },
  { emoji: "🟡", segments: [{ t: "黄色", f: "きいろ" }], romaji: "kiiro", english: "yellow",
    czech: "žlutá", note: "Přídavné jméno 黄色い (きいろい).",
    example: { segments: [{ t: "バナナ", g: { romaji: "banana", text: "banán", textEn: "banana" } }, { t: "は" }, { t: "黄色", f: "きいろ", hl: true }, { t: "いです" }], romaji: "banana wa kiiroi desu", english: "Bananas are yellow." },
    examples: [
      { segments: [{ t: "黄色", f: "きいろ", hl: true }, { t: "い", hl: true }, { t: "花", f: "はな", g: { romaji: "hana", text: "květina", textEn: "flower" } }, { t: "が" }, { t: "咲", f: "さ", g: { romaji: "saku", text: "kvést", textEn: "bloom" } }, { t: "いています" }], romaji: "kiiroi hana ga saite imasu", english: "Yellow flowers are blooming." },
      { segments: [{ t: "子供", f: "こども", g: { romaji: "kodomo", text: "dítě", textEn: "child" } }, { t: "は" }, { t: "黄色", f: "きいろ", hl: true }, { t: "の" }, { t: "帽子", f: "ぼうし", g: { romaji: "boushi", text: "čepice / klobouk", textEn: "cap / hat" } }, { t: "を" }, { t: "かぶります", g: { romaji: "kaburimasu", text: "nasadit (na hlavu)", textEn: "put on (the head)" } }], romaji: "kodomo wa kiiro no boushi o kaburimasu", english: "The children wear yellow hats." },
    ] },
  { emoji: "🟢", segments: [{ t: "緑", f: "みどり" }], romaji: "midori", english: "green",
    czech: "zelená", note: "Přídavné jméno má の: 緑の木 = zelený strom. Zelená na semaforu je ale 青.",
    example: { segments: [{ t: "緑", f: "みどり", hl: true }, { t: "が" }, { t: "好", f: "す" }, { t: "きです" }], romaji: "midori ga suki desu", english: "I like green." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "町", f: "まち", g: { romaji: "machi", text: "město", textEn: "town" } }, { t: "は" }, { t: "緑", f: "みどり", hl: true }, { t: "が" }, { t: "多", f: "おお", g: { romaji: "ooi", text: "hodně", textEn: "a lot / many" } }, { t: "いです" }], romaji: "kono machi wa midori ga ooi desu", english: "This town has a lot of greenery." },
      { segments: [{ t: "緑", f: "みどり", hl: true }, { t: "色", f: "いろ", g: { romaji: "iro", text: "barva", textEn: "color" } }, { t: "の" }, { t: "かばん", g: { romaji: "kaban", text: "taška", textEn: "bag" } }, { t: "は" }, { t: "いくら", g: { romaji: "ikura", text: "kolik (stojí)", textEn: "how much (price)" } }, { t: "です" }, { t: "か" }], romaji: "midoriiro no kaban wa ikura desu ka", english: "How much is the green bag?" },
    ] },
  { emoji: "⚪", segments: [{ t: "白", f: "しろ" }], romaji: "shiro", english: "white",
    czech: "bílá", note: "Přídavné jméno 白い (しろい).",
    example: { segments: [{ t: "雪", f: "ゆき", g: { romaji: "yuki", text: "sníh", textEn: "snow" } }, { t: "は" }, { t: "白", f: "しろ", hl: true }, { t: "いです" }], romaji: "yuki wa shiroi desu", english: "Snow is white." },
    examples: [
      { segments: [{ t: "白", f: "しろ", hl: true }, { t: "い", hl: true }, { t: "シャツ", g: { romaji: "shatsu", text: "košile", textEn: "shirt" } }, { t: "を" }, { t: "着", f: "き", g: { romaji: "kiru", text: "mít na sobě / obléct", textEn: "wear / put on" } }, { t: "ています" }], romaji: "shiroi shatsu o kite imasu", english: "I'm wearing a white shirt." },
      { segments: [{ t: "白", f: "しろ", hl: true }, { t: "ワイン", g: { romaji: "wain", text: "víno", textEn: "wine" } }, { t: "を" }, { t: "飲", f: "の", g: { romaji: "nomu", text: "pít", textEn: "drink" } }, { t: "みました" }], romaji: "shiro wain o nomimashita", english: "I drank white wine." },
    ] },
  { emoji: "⚫", segments: [{ t: "黒", f: "くろ" }], romaji: "kuro", english: "black",
    czech: "černá", note: "Přídavné jméno 黒い (くろい).",
    example: { segments: [{ t: "黒", f: "くろ", hl: true }, { t: "い" }, { t: "猫", f: "ねこ", g: { romaji: "neko", text: "kočka", textEn: "cat" } }, { t: "が" }, { t: "います" }], romaji: "kuroi neko ga imasu", english: "There is a black cat." },
    examples: [
      { segments: [{ t: "黒", f: "くろ", hl: true }, { t: "い", hl: true }, { t: "かばん", g: { romaji: "kaban", text: "taška", textEn: "bag" } }, { t: "を" }, { t: "探", f: "さが", g: { romaji: "sagasu", text: "hledat", textEn: "look for" } }, { t: "しています" }], romaji: "kuroi kaban o sagashite imasu", english: "I'm looking for a black bag." },
      { segments: [{ t: "黒", f: "くろ", hl: true }, { t: "の" }, { t: "ペン", g: { romaji: "pen", text: "pero", textEn: "pen" } }, { t: "で" }, { t: "名前", f: "なまえ", g: { romaji: "namae", text: "jméno", textEn: "name" } }, { t: "を" }, { t: "書", f: "か", g: { romaji: "kaku", text: "psát", textEn: "write" } }, { t: "きました" }], romaji: "kuro no pen de namae o kakimashita", english: "I wrote my name with a black pen." },
    ] },
  { emoji: "🟣", segments: [{ t: "紫", f: "むらさき" }], romaji: "murasaki", english: "purple",
    czech: "fialová", note: "Přídavné jméno má の: 紫の花 = fialová květina.",
    example: { segments: [{ t: "紫", f: "むらさき", hl: true }, { t: "が" }, { t: "好", f: "す" }, { t: "きです" }], romaji: "murasaki ga suki desu", english: "I like purple." },
    examples: [
      { segments: [{ t: "紫", f: "むらさき", hl: true }, { t: "の" }, { t: "花", f: "はな", g: { romaji: "hana", text: "květina", textEn: "flower" } }, { t: "を" }, { t: "買", f: "か", g: { romaji: "kau", text: "koupit", textEn: "buy" } }, { t: "いました" }], romaji: "murasaki no hana o kaimashita", english: "I bought purple flowers." },
      { segments: [{ t: "ぶどう", g: { romaji: "budou", text: "hroznové víno", textEn: "grapes" } }, { t: "の" }, { t: "色", f: "いろ", g: { romaji: "iro", text: "barva", textEn: "color" } }, { t: "は" }, { t: "紫", f: "むらさき", hl: true }, { t: "です" }], romaji: "budou no iro wa murasaki desu", english: "Grapes are purple." },
    ] },
  { emoji: "🟠", segments: [{ t: "オレンジ" }], romaji: "orenji", english: "orange (color)",
    czech: "oranžová; pomeranč", note: "Barva i ovoce. Barvu upřesní オレンジ色 (いろ).",
    example: { segments: [{ t: "オレンジ", hl: true }, { t: "が" }, { t: "好", f: "す" }, { t: "きです" }], romaji: "orenji ga suki desu", english: "I like orange." },
    examples: [
      { segments: [{ t: "オレンジ", hl: true }, { t: "色", f: "いろ", g: { romaji: "iro", text: "barva", textEn: "color" } }, { t: "の" }, { t: "シャツ", g: { romaji: "shatsu", text: "košile", textEn: "shirt" } }, { t: "を" }, { t: "着", f: "き", g: { romaji: "kiru", text: "obléct si", textEn: "put on" } }, { t: "ました" }], romaji: "orenjiiro no shatsu o kimashita", english: "I wore an orange shirt." },
      { segments: [{ t: "夕方", f: "ゆうがた", g: { romaji: "yuugata", text: "podvečer", textEn: "early evening" } }, { t: "、" }, { t: "空", f: "そら", g: { romaji: "sora", text: "nebe", textEn: "sky" } }, { t: "が" }, { t: "オレンジ", hl: true }, { t: "に" }, { t: "なりました", g: { romaji: "narimashita", text: "stalo se", textEn: "became" } }], romaji: "yuugata, sora ga orenji ni narimashita", english: "In the evening the sky turned orange." },
    ] },

  // Numbers
  { emoji: "1️⃣", segments: [{ t: "一", f: "いち" }], romaji: "ichi", english: "one",
    example: { segments: [{ t: "一", f: "いち", hl: true }, { t: "時", f: "じ", g: { romaji: "ji", text: "hodina (počítadlo)", textEn: "o'clock (counter)" } }, { t: "です" }], romaji: "ichiji desu", english: "It is one o'clock." },
    examples: [
      { segments: [{ t: "一", f: "いち", hl: true }, { t: "月", f: "がつ", g: { romaji: "gatsu", text: "měsíc (v datu)", textEn: "month (in dates)" } }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "寒", f: "さむ", g: { romaji: "samui", text: "studený / chladno", textEn: "cold" } }, { t: "いです" }], romaji: "ichigatsu wa totemo samui desu", english: "January is very cold." },
      { segments: [{ t: "切手", f: "きって", g: { romaji: "kitte", text: "poštovní známka", textEn: "postage stamp" } }, { t: "を" }, { t: "一", f: "いち", hl: true }, { t: "枚", f: "まい", g: { romaji: "mai", text: "(počítadlo plochých věcí)", textEn: "(counter for flat things)" } }, { t: "ください", g: { romaji: "kudasai", text: "dejte mi, prosím", textEn: "please give me" } }], romaji: "kitte o ichimai kudasai", english: "One stamp, please." },
    ] },
  { emoji: "2️⃣", segments: [{ t: "二", f: "に" }], romaji: "ni", english: "two",
    example: { segments: [{ t: "二", f: "に", hl: true }, { t: "時", f: "じ", g: { romaji: "ji", text: "hodina (počítadlo)", textEn: "o'clock (counter)" } }, { t: "に" }, { t: "会", f: "あ" }, { t: "います" }], romaji: "niji ni aimasu", english: "I'll meet at two o'clock." },
    examples: [
      { segments: [{ t: "二", f: "に", hl: true }, { t: "月", f: "がつ", g: { romaji: "gatsu", text: "měsíc (v datu)", textEn: "month (in dates)" } }, { t: "に" }, { t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít / jet", textEn: "go" } }, { t: "きました" }], romaji: "nigatsu ni nihon e ikimashita", english: "I went to Japan in February." },
      { segments: [{ t: "コーヒー", g: { romaji: "koohii", text: "káva", textEn: "coffee" } }, { t: "を" }, { t: "二", f: "に", hl: true }, { t: "杯", f: "はい", g: { romaji: "hai", text: "(počítadlo šálků)", textEn: "(counter for cups)" } }, { t: "飲", f: "の", g: { romaji: "nomu", text: "pít", textEn: "drink" } }, { t: "みました" }], romaji: "koohii o nihai nomimashita", english: "I drank two cups of coffee." },
    ] },
  { emoji: "3️⃣", segments: [{ t: "三", f: "さん" }], romaji: "san", english: "three",
    example: { segments: [{ t: "三", f: "さん", hl: true }, { t: "時", f: "じ", g: { romaji: "ji", text: "hodina (počítadlo)", textEn: "o'clock (counter)" } }, { t: "です" }], romaji: "sanji desu", english: "It is three o'clock." },
    examples: [
      { segments: [{ t: "三", f: "さん", hl: true }, { t: "月", f: "がつ", g: { romaji: "gatsu", text: "měsíc (v datu)", textEn: "month (in dates)" } }, { t: "に" }, { t: "桜", f: "さくら", g: { romaji: "sakura", text: "sakura (třešeň)", textEn: "sakura (cherry blossom)" } }, { t: "が" }, { t: "咲", f: "さ", g: { romaji: "saku", text: "kvést", textEn: "bloom" } }, { t: "きます" }], romaji: "sangatsu ni sakura ga sakimasu", english: "Cherry blossoms bloom in March." },
      { segments: [{ t: "三", f: "さん", hl: true }, { t: "時間", f: "じかん", g: { romaji: "jikan", text: "hodina (doba)", textEn: "hour (duration)" } }, { t: "勉強", f: "べんきょう", g: { romaji: "benkyou", text: "studovat", textEn: "study" } }, { t: "しました", g: { romaji: "shimashita", text: "udělal(a) jsem", textEn: "I did" } }], romaji: "sanjikan benkyou shimashita", english: "I studied for three hours." },
    ] },
  { emoji: "4️⃣", segments: [{ t: "四", f: "よん" }], romaji: "yon", english: "four",
    example: { segments: [{ t: "答", f: "こた" }, { t: "え" }, { t: "は" }, { t: "四", f: "よん", hl: true }, { t: "です" }], romaji: "kotae wa yon desu", english: "The answer is four." },
    examples: [
      { segments: [{ t: "えんぴつ", g: { romaji: "enpitsu", text: "tužka", textEn: "pencil" } }, { t: "が" }, { t: "四", f: "よん", hl: true }, { t: "本", f: "ほん", g: { romaji: "hon", text: "(počítadlo dlouhých věcí)", textEn: "(counter for long things)" } }, { t: "あります", g: { romaji: "arimasu", text: "být (o věci)", textEn: "be (things)" } }], romaji: "enpitsu ga yonhon arimasu", english: "There are four pencils." },
      { segments: [{ t: "毎日", f: "まいにち", g: { romaji: "mainichi", text: "každý den", textEn: "every day" } }, { t: "、" }, { t: "四", f: "よん", hl: true }, { t: "キロ", g: { romaji: "kiro", text: "kilometr", textEn: "kilometer" } }, { t: "歩", f: "ある", g: { romaji: "aruku", text: "chodit", textEn: "walk" } }, { t: "きます" }], romaji: "mainichi, yon kiro arukimasu", english: "I walk four kilometers every day." },
    ] },
  { emoji: "5️⃣", segments: [{ t: "五", f: "ご" }], romaji: "go", english: "five",
    example: { segments: [{ t: "五", f: "ご", hl: true }, { t: "時", f: "じ", g: { romaji: "ji", text: "hodina (počítadlo)", textEn: "o'clock (counter)" } }, { t: "です" }], romaji: "goji desu", english: "It is five o'clock." },
    examples: [
      { segments: [{ t: "五", f: "ご", hl: true }, { t: "月", f: "がつ", g: { romaji: "gatsu", text: "měsíc (v datu)", textEn: "month (in dates)" } }, { t: "は" }, { t: "暖", f: "あたた", g: { romaji: "atatakai", text: "teplý", textEn: "warm" } }, { t: "かいです" }], romaji: "gogatsu wa atatakai desu", english: "May is warm." },
      { segments: [{ t: "五", f: "ご", hl: true }, { t: "分", f: "ふん", g: { romaji: "fun", text: "minuta", textEn: "minute" } }, { t: "待", f: "ま", g: { romaji: "matsu", text: "čekat", textEn: "wait" } }, { t: "ってください" }], romaji: "gofun matte kudasai", english: "Please wait five minutes." },
    ] },
  { emoji: "6️⃣", segments: [{ t: "六", f: "ろく" }], romaji: "roku", english: "six",
    example: { segments: [{ t: "六", f: "ろく", hl: true }, { t: "時", f: "じ", g: { romaji: "ji", text: "hodina (počítadlo)", textEn: "o'clock (counter)" } }, { t: "です" }], romaji: "rokuji desu", english: "It is six o'clock." },
    examples: [
      { segments: [{ t: "六", f: "ろく", hl: true }, { t: "月", f: "がつ", g: { romaji: "gatsu", text: "měsíc (v datu)", textEn: "month (in dates)" } }, { t: "は" }, { t: "雨", f: "あめ", g: { romaji: "ame", text: "déšť", textEn: "rain" } }, { t: "が" }, { t: "多", f: "おお", g: { romaji: "ooi", text: "hodně", textEn: "a lot / many" } }, { t: "いです" }], romaji: "rokugatsu wa ame ga ooi desu", english: "It rains a lot in June." },
      { segments: [{ t: "子供", f: "こども", g: { romaji: "kodomo", text: "dítě", textEn: "child" } }, { t: "は" }, { t: "六", f: "ろく", hl: true }, { t: "歳", f: "さい", g: { romaji: "sai", text: "(věk) let", textEn: "years (old)" } }, { t: "です" }], romaji: "kodomo wa rokusai desu", english: "My child is six years old." },
    ] },
  { emoji: "7️⃣", segments: [{ t: "七", f: "なな" }], romaji: "nana", english: "seven",
    example: { segments: [{ t: "答", f: "こた" }, { t: "え" }, { t: "は" }, { t: "七", f: "なな", hl: true }, { t: "です" }], romaji: "kotae wa nana desu", english: "The answer is seven." },
    examples: [
      { segments: [{ t: "虹", f: "にじ", g: { romaji: "niji", text: "duha", textEn: "rainbow" } }, { t: "は" }, { t: "七", f: "なな", hl: true }, { t: "色", f: "いろ", g: { romaji: "iro", text: "barva", textEn: "color" } }, { t: "です" }], romaji: "niji wa nanairo desu", english: "A rainbow has seven colors." },
      { segments: [{ t: "りんご", g: { romaji: "ringo", text: "jablko", textEn: "apple" } }, { t: "を" }, { t: "七", f: "なな", hl: true }, { t: "つ", g: { romaji: "tsu", text: "(počítadlo věcí)", textEn: "(counter for things)" } }, { t: "買", f: "か", g: { romaji: "kau", text: "koupit", textEn: "buy" } }, { t: "いました" }], romaji: "ringo o nanatsu kaimashita", english: "I bought seven apples." },
    ] },
  { emoji: "8️⃣", segments: [{ t: "八", f: "はち" }], romaji: "hachi", english: "eight",
    example: { segments: [{ t: "八", f: "はち", hl: true }, { t: "時", f: "じ", g: { romaji: "ji", text: "hodina (počítadlo)", textEn: "o'clock (counter)" } }, { t: "です" }], romaji: "hachiji desu", english: "It is eight o'clock." },
    examples: [
      { segments: [{ t: "毎朝", f: "まいあさ", g: { romaji: "maiasa", text: "každé ráno", textEn: "every morning" } }, { t: "八", f: "はち", hl: true }, { t: "時", f: "じ", g: { romaji: "ji", text: "hodina (počítadlo)", textEn: "o'clock (counter)" } }, { t: "に" }, { t: "家", f: "いえ", g: { romaji: "ie", text: "dům / domov", textEn: "house / home" } }, { t: "を" }, { t: "出", f: "で", g: { romaji: "deru", text: "odejít / vyjít", textEn: "leave / go out" } }, { t: "ます" }], romaji: "maiasa hachiji ni ie o demasu", english: "I leave home at eight every morning." },
      { segments: [{ t: "八", f: "はち", hl: true }, { t: "番", f: "ばん", g: { romaji: "ban", text: "číslo (pořadí)", textEn: "number (in order)" } }, { t: "の" }, { t: "バス", g: { romaji: "basu", text: "autobus", textEn: "bus" } }, { t: "に" }, { t: "乗", f: "の", g: { romaji: "noru", text: "nastoupit / jet", textEn: "get on / ride" } }, { t: "ってください" }], romaji: "hachiban no basu ni notte kudasai", english: "Please take bus number eight." },
    ] },
  { emoji: "9️⃣", segments: [{ t: "九", f: "きゅう" }], romaji: "kyuu", english: "nine",
    example: { segments: [{ t: "答", f: "こた" }, { t: "え" }, { t: "は" }, { t: "九", f: "きゅう", hl: true }, { t: "です" }], romaji: "kotae wa kyuu desu", english: "The answer is nine." },
    examples: [
      { segments: [{ t: "九", f: "きゅう", hl: true }, { t: "階", f: "かい", g: { romaji: "kai", text: "patro", textEn: "floor" } }, { t: "まで" }, { t: "エレベーター", g: { romaji: "erebeetaa", text: "výtah", textEn: "elevator" } }, { t: "で" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít / jet", textEn: "go" } }, { t: "きます" }], romaji: "kyuukai made erebeetaa de ikimasu", english: "I take the elevator up to the ninth floor." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "シャツ", g: { romaji: "shatsu", text: "košile", textEn: "shirt" } }, { t: "は" }, { t: "九", f: "きゅう", hl: true }, { t: "百", f: "ひゃく", g: { romaji: "hyaku", text: "sto", textEn: "hundred" } }, { t: "円", f: "えん", g: { romaji: "en", text: "jen (měna)", textEn: "yen" } }, { t: "でした" }], romaji: "kono shatsu wa kyuuhyaku en deshita", english: "This shirt was 900 yen." },
    ] },
  { emoji: "🔟", segments: [{ t: "十", f: "じゅう" }], romaji: "juu", english: "ten",
    example: { segments: [{ t: "十", f: "じゅう", hl: true }, { t: "時", f: "じ", g: { romaji: "ji", text: "hodina (počítadlo)", textEn: "o'clock (counter)" } }, { t: "です" }], romaji: "juuji desu", english: "It is ten o'clock." },
    examples: [
      { segments: [{ t: "十", f: "じゅう", hl: true }, { t: "月", f: "がつ", g: { romaji: "gatsu", text: "měsíc (v datu)", textEn: "month (in dates)" } }, { t: "に" }, { t: "旅行", f: "りょこう", g: { romaji: "ryokou", text: "cestování / výlet", textEn: "travel / trip" } }, { t: "します", g: { romaji: "shimasu", text: "dělat", textEn: "do" } }], romaji: "juugatsu ni ryokou shimasu", english: "I'm going on a trip in October." },
      { segments: [{ t: "パーティー", g: { romaji: "paatii", text: "večírek", textEn: "party" } }, { t: "に" }, { t: "十", f: "じゅう", hl: true }, { t: "人", f: "にん", g: { romaji: "nin", text: "(počítadlo lidí)", textEn: "(counter for people)" } }, { t: "来", f: "き", g: { romaji: "kuru", text: "přijít", textEn: "come" } }, { t: "ました" }], romaji: "paatii ni juunin kimashita", english: "Ten people came to the party." },
    ] },

  // Time & weather
  { emoji: "📅", segments: [{ t: "今日", f: "きょう" }], romaji: "kyou", english: "today",
    example: { segments: [{ t: "今日", f: "きょう", hl: true }, { t: "は" }, { t: "暑", f: "あつ" }, { t: "いです" }], romaji: "kyou wa atsui desu", english: "Today is hot." },
    examples: [
      { segments: [{ t: "今日", f: "きょう", hl: true }, { t: "は" }, { t: "何曜日", f: "なんようび", g: { romaji: "nan'youbi", text: "který den v týdnu", textEn: "what day of the week" } }, { t: "です" }, { t: "か" }], romaji: "kyou wa nan'youbi desu ka", english: "What day is it today?" },
      { segments: [{ t: "今日", f: "きょう", hl: true }, { t: "、" }, { t: "友達", f: "ともだち", g: { romaji: "tomodachi", text: "kamarád", textEn: "friend" } }, { t: "に" }, { t: "会", f: "あ", g: { romaji: "au", text: "potkat", textEn: "meet" } }, { t: "いました" }], romaji: "kyou, tomodachi ni aimashita", english: "I met a friend today." },
    ] },
  { emoji: "🔜", segments: [{ t: "明日", f: "あした" }], romaji: "ashita", english: "tomorrow",
    example: { segments: [{ t: "明日", f: "あした", hl: true }, { t: "は" }, { t: "雨", f: "あめ", g: { romaji: "ame", text: "déšť", textEn: "rain" } }, { t: "です" }], romaji: "ashita wa ame desu", english: "It will rain tomorrow." },
    examples: [
      { segments: [{ t: "明日", f: "あした", hl: true }, { t: "、" }, { t: "何", f: "なに", g: { romaji: "nani", text: "co", textEn: "what" } }, { t: "を" }, { t: "します", g: { romaji: "shimasu", text: "dělat", textEn: "do" } }, { t: "か" }], romaji: "ashita, nani o shimasu ka", english: "What will you do tomorrow?" },
      { segments: [{ t: "明日", f: "あした", hl: true }, { t: "は" }, { t: "学校", f: "がっこう", g: { romaji: "gakkou", text: "škola", textEn: "school" } }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít / jet", textEn: "go" } }, { t: "きません" }], romaji: "ashita wa gakkou e ikimasen", english: "I'm not going to school tomorrow." },
    ] },
  { emoji: "🔙", segments: [{ t: "昨日", f: "きのう" }], romaji: "kinou", english: "yesterday",
    example: { segments: [{ t: "昨日", f: "きのう", hl: true }, { t: "、" }, { t: "映画", f: "えいが", g: { romaji: "eiga", text: "film", textEn: "movie" } }, { t: "を" }, { t: "見", f: "み" }, { t: "ました" }], romaji: "kinou, eiga o mimashita", english: "I watched a movie yesterday." },
    examples: [
      { segments: [{ t: "昨日", f: "きのう", hl: true }, { t: "は" }, { t: "寒", f: "さむ", g: { romaji: "samui", text: "studený / chladno", textEn: "cold" } }, { t: "かったです" }], romaji: "kinou wa samukatta desu", english: "It was cold yesterday." },
      { segments: [{ t: "昨日", f: "きのう", hl: true }, { t: "は" }, { t: "どこ", g: { romaji: "doko", text: "kde", textEn: "where" } }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít / jet", textEn: "go" } }, { t: "きました" }, { t: "か" }], romaji: "kinou wa doko e ikimashita ka", english: "Where did you go yesterday?" },
    ] },
  { emoji: "🌅", segments: [{ t: "朝", f: "あさ" }], romaji: "asa", english: "morning",
    example: { segments: [{ t: "朝", f: "あさ", hl: true }, { t: "、" }, { t: "パン", g: { romaji: "pan", text: "chleba", textEn: "bread" } }, { t: "を" }, { t: "食", f: "た" }, { t: "べます" }], romaji: "asa, pan o tabemasu", english: "I eat bread in the morning." },
    examples: [
      { segments: [{ t: "朝", f: "あさ", hl: true }, { t: "は" }, { t: "六時", f: "ろくじ", g: { romaji: "rokuji", text: "šest hodin", textEn: "six o'clock" } }, { t: "に" }, { t: "起", f: "お", g: { romaji: "okiru", text: "vstávat", textEn: "get up" } }, { t: "きます" }], romaji: "asa wa rokuji ni okimasu", english: "In the morning I get up at six." },
      { segments: [{ t: "朝", f: "あさ", hl: true }, { t: "の" }, { t: "電車", f: "でんしゃ", g: { romaji: "densha", text: "vlak", textEn: "train" } }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "混", f: "こ", g: { romaji: "komu", text: "být přeplněný", textEn: "be crowded" } }, { t: "んでいます" }], romaji: "asa no densha wa totemo konde imasu", english: "Morning trains are very crowded." },
    ] },
  { emoji: "☀️", segments: [{ t: "昼", f: "ひる" }], romaji: "hiru", english: "noon / daytime",
    example: { segments: [{ t: "昼", f: "ひる", hl: true }, { t: "に" }, { t: "ご飯", f: "ごはん", g: { romaji: "gohan", text: "jídlo / rýže", textEn: "meal / rice" } }, { t: "を" }, { t: "食", f: "た" }, { t: "べます" }], romaji: "hiru ni gohan o tabemasu", english: "I eat lunch at noon." },
    examples: [
      { segments: [{ t: "昼", f: "ひる", hl: true }, { t: "は" }, { t: "暑", f: "あつ", g: { romaji: "atsui", text: "horký", textEn: "hot" } }, { t: "いです" }], romaji: "hiru wa atsui desu", english: "It is hot during the day." },
      { segments: [{ t: "昼", f: "ひる", hl: true }, { t: "まで" }, { t: "寝", f: "ね", g: { romaji: "neru", text: "spát", textEn: "sleep" } }, { t: "ました" }], romaji: "hiru made nemashita", english: "I slept until noon." },
    ] },
  { emoji: "🌙", segments: [{ t: "夜", f: "よる" }], romaji: "yoru", english: "night",
    example: { segments: [{ t: "夜", f: "よる", hl: true }, { t: "に" }, { t: "寝", f: "ね" }, { t: "ます" }], romaji: "yoru ni nemasu", english: "I sleep at night." },
    examples: [
      { segments: [{ t: "夜", f: "よる", hl: true }, { t: "は" }, { t: "星", f: "ほし", g: { romaji: "hoshi", text: "hvězda", textEn: "star" } }, { t: "が" }, { t: "きれいです", g: { romaji: "kirei desu", text: "je krásný", textEn: "is beautiful" } }], romaji: "yoru wa hoshi ga kirei desu", english: "The stars are beautiful at night." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "の" }, { t: "夜", f: "よる", hl: true }, { t: "、" }, { t: "雨", f: "あめ", g: { romaji: "ame", text: "déšť", textEn: "rain" } }, { t: "が" }, { t: "降", f: "ふ", g: { romaji: "furu", text: "padá (déšť/sníh)", textEn: "falls (rain/snow)" } }, { t: "りました" }], romaji: "kinou no yoru, ame ga furimashita", english: "It rained last night." },
    ] },
  { emoji: "☁️", segments: [{ t: "曇", f: "くも" }, { t: "り" }], romaji: "kumori", english: "cloudy",
    example: { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "曇", f: "くも", hl: true }, { t: "り", hl: true }, { t: "です" }], romaji: "kyou wa kumori desu", english: "Today is cloudy." },
    examples: [
      { segments: [{ t: "曇", f: "くも", hl: true }, { t: "り", hl: true }, { t: "の" }, { t: "日", f: "ひ", g: { romaji: "hi", text: "den", textEn: "day" } }, { t: "は" }, { t: "少", f: "すこ", g: { romaji: "sukoshi", text: "trochu", textEn: "a little" } }, { t: "し" }, { t: "寒", f: "さむ", g: { romaji: "samui", text: "studený / chladno", textEn: "cold" } }, { t: "いです" }], romaji: "kumori no hi wa sukoshi samui desu", english: "Cloudy days are a little cold." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "は" }, { t: "一日中", f: "いちにちじゅう", g: { romaji: "ichinichijuu", text: "celý den", textEn: "all day" } }, { t: "曇", f: "くも", hl: true }, { t: "り", hl: true }, { t: "でした" }], romaji: "kinou wa ichinichijuu kumori deshita", english: "It was cloudy all day yesterday." },
    ] },
  { emoji: "❄️", segments: [{ t: "雪", f: "ゆき" }], romaji: "yuki", english: "snow",
    example: { segments: [{ t: "雪", f: "ゆき", hl: true }, { t: "が" }, { t: "降", f: "ふ", g: { romaji: "furu", text: "padá (déšť/sníh)", textEn: "falls (rain/snow)" } }, { t: "ります" }], romaji: "yuki ga furimasu", english: "It snows." },
    examples: [
      { segments: [{ t: "雪", f: "ゆき", hl: true }, { t: "で" }, { t: "電車", f: "でんしゃ", g: { romaji: "densha", text: "vlak", textEn: "train" } }, { t: "が" }, { t: "止", f: "と", g: { romaji: "tomaru", text: "zastavit se", textEn: "stop" } }, { t: "まりました" }], romaji: "yuki de densha ga tomarimashita", english: "The trains stopped because of the snow." },
      { segments: [{ t: "今年", f: "ことし", g: { romaji: "kotoshi", text: "letos", textEn: "this year" } }, { t: "は" }, { t: "まだ", g: { romaji: "mada", text: "ještě (ne)", textEn: "(not) yet" } }, { t: "雪", f: "ゆき", hl: true }, { t: "を" }, { t: "見", f: "み", g: { romaji: "miru", text: "vidět", textEn: "see" } }, { t: "ていません" }], romaji: "kotoshi wa mada yuki o mite imasen", english: "I haven't seen snow yet this year." },
    ] },
  { emoji: "💨", segments: [{ t: "風", f: "かぜ" }], romaji: "kaze", english: "wind",
    example: { segments: [{ t: "風", f: "かぜ", hl: true }, { t: "が" }, { t: "強", f: "つよ" }, { t: "いです" }], romaji: "kaze ga tsuyoi desu", english: "The wind is strong." },
    examples: [
      { segments: [{ t: "窓", f: "まど", g: { romaji: "mado", text: "okno", textEn: "window" } }, { t: "から" }, { t: "涼", f: "すず", g: { romaji: "suzushii", text: "chladivý / svěží", textEn: "cool / refreshing" } }, { t: "しい" }, { t: "風", f: "かぜ", hl: true }, { t: "が" }, { t: "入", f: "はい", g: { romaji: "hairu", text: "vcházet", textEn: "enter" } }, { t: "ります" }], romaji: "mado kara suzushii kaze ga hairimasu", english: "A cool wind comes in through the window." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "は" }, { t: "風", f: "かぜ", hl: true }, { t: "が" }, { t: "ありませんでした", g: { romaji: "arimasen deshita", text: "nebyl(o)", textEn: "there was no" } }], romaji: "kinou wa kaze ga arimasen deshita", english: "There was no wind yesterday." },
    ] },

  // Nature
  { emoji: "⛰️", segments: [{ t: "山", f: "やま" }], romaji: "yama", english: "mountain",
    example: { segments: [{ t: "山", f: "やま", hl: true }, { t: "が" }, { t: "高", f: "たか" }, { t: "いです" }], romaji: "yama ga takai desu", english: "The mountain is high." },
    examples: [
      { segments: [{ t: "夏休", f: "なつやす", g: { romaji: "natsuyasumi", text: "letní prázdniny", textEn: "summer vacation" } }, { t: "み" }, { t: "に" }, { t: "山", f: "やま", hl: true }, { t: "に" }, { t: "登", f: "のぼ", g: { romaji: "noboru", text: "vylézt", textEn: "climb" } }, { t: "りました" }], romaji: "natsuyasumi ni yama ni noborimashita", english: "I climbed a mountain during the summer holidays." },
      { segments: [{ t: "山", f: "やま", hl: true }, { t: "の" }, { t: "上", f: "うえ", g: { romaji: "ue", text: "nahoře / vrchol", textEn: "top / summit" } }, { t: "は" }, { t: "寒", f: "さむ", g: { romaji: "samui", text: "studený / chladno", textEn: "cold" } }, { t: "いです" }, { t: "か" }], romaji: "yama no ue wa samui desu ka", english: "Is it cold at the top of the mountain?" },
    ] },
  { emoji: "🏞️", segments: [{ t: "川", f: "かわ" }], romaji: "kawa", english: "river",
    example: { segments: [{ t: "川", f: "かわ", hl: true }, { t: "で" }, { t: "泳", f: "およ" }, { t: "ぎます" }], romaji: "kawa de oyogimasu", english: "I swim in the river." },
    examples: [
      { segments: [{ t: "川", f: "かわ", hl: true }, { t: "を" }, { t: "渡", f: "わた", g: { romaji: "wataru", text: "přejít", textEn: "cross" } }, { t: "りました" }], romaji: "kawa o watarimashita", english: "I crossed the river." },
      { segments: [{ t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "で" }, { t: "一番", f: "いちばん", g: { romaji: "ichiban", text: "nej-", textEn: "most (superlative)" } }, { t: "長", f: "なが", g: { romaji: "nagai", text: "dlouhý", textEn: "long" } }, { t: "い" }, { t: "川", f: "かわ", hl: true }, { t: "は" }, { t: "何", f: "なん", g: { romaji: "nan", text: "co", textEn: "what" } }, { t: "です" }, { t: "か" }], romaji: "nihon de ichiban nagai kawa wa nan desu ka", english: "What is the longest river in Japan?" },
    ] },
  { emoji: "🌊", segments: [{ t: "海", f: "うみ" }], romaji: "umi", english: "sea",
    example: { segments: [{ t: "海", f: "うみ", hl: true }, { t: "へ" }, { t: "行", f: "い" }, { t: "きます" }], romaji: "umi e ikimasu", english: "I go to the sea." },
    examples: [
      { segments: [{ t: "海", f: "うみ", hl: true }, { t: "の" }, { t: "水", f: "みず", g: { romaji: "mizu", text: "voda", textEn: "water" } }, { t: "は" }, { t: "しょっぱいです", g: { romaji: "shoppai desu", text: "je slaný", textEn: "is salty" } }], romaji: "umi no mizu wa shoppai desu", english: "Sea water is salty." },
      { segments: [{ t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "の" }, { t: "町", f: "まち", g: { romaji: "machi", text: "město", textEn: "town" } }, { t: "から" }, { t: "海", f: "うみ", hl: true }, { t: "が" }, { t: "見", f: "み", g: { romaji: "mieru", text: "být vidět", textEn: "be visible" } }, { t: "えます" }], romaji: "watashi no machi kara umi ga miemasu", english: "You can see the sea from my town." },
    ] },
  { emoji: "☁️", segments: [{ t: "空", f: "そら" }], romaji: "sora", english: "sky",
    example: { segments: [{ t: "空", f: "そら", hl: true }, { t: "が" }, { t: "青", f: "あお" }, { t: "いです" }], romaji: "sora ga aoi desu", english: "The sky is blue." },
    examples: [
      { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "の" }, { t: "空", f: "そら", hl: true }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "暗", f: "くら", g: { romaji: "kurai", text: "tmavý", textEn: "dark" } }, { t: "いです" }], romaji: "kyou no sora wa totemo kurai desu", english: "The sky is very dark today." },
      { segments: [{ t: "空", f: "そら", hl: true }, { t: "に" }, { t: "虹", f: "にじ", g: { romaji: "niji", text: "duha", textEn: "rainbow" } }, { t: "が" }, { t: "出", f: "で", g: { romaji: "deru", text: "objevit se", textEn: "appear" } }, { t: "ました" }], romaji: "sora ni niji ga demashita", english: "A rainbow appeared in the sky." },
    ] },
  { emoji: "⭐", segments: [{ t: "星", f: "ほし" }], romaji: "hoshi", english: "star",
    example: { segments: [{ t: "星", f: "ほし", hl: true }, { t: "が" }, { t: "きれいです" }], romaji: "hoshi ga kirei desu", english: "The stars are beautiful." },
    examples: [
      { segments: [{ t: "町", f: "まち", g: { romaji: "machi", text: "město", textEn: "town" } }, { t: "で" }, { t: "は" }, { t: "星", f: "ほし", hl: true }, { t: "が" }, { t: "あまり", g: { romaji: "amari", text: "moc ne (se záporem)", textEn: "not much (with negative)" } }, { t: "見", f: "み", g: { romaji: "mieru", text: "být vidět", textEn: "be visible" } }, { t: "えません" }], romaji: "machi de wa hoshi ga amari miemasen", english: "You can't see many stars in the city." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "の" }, { t: "夜", f: "よる", g: { romaji: "yoru", text: "noc / večer", textEn: "night / evening" } }, { t: "、" }, { t: "星", f: "ほし", hl: true }, { t: "を" }, { t: "見", f: "み", g: { romaji: "miru", text: "dívat se", textEn: "watch" } }, { t: "ました" }, { t: "か" }], romaji: "kinou no yoru, hoshi o mimashita ka", english: "Did you look at the stars last night?" },
    ] },
  { emoji: "🌙", segments: [{ t: "月", f: "つき" }], romaji: "tsuki", english: "moon",
    example: { segments: [{ t: "月", f: "つき", hl: true }, { t: "が" }, { t: "きれいです" }], romaji: "tsuki ga kirei desu", english: "The moon is beautiful." },
    examples: [
      { segments: [{ t: "今夜", f: "こんや", g: { romaji: "kon'ya", text: "dnes večer", textEn: "tonight" } }, { t: "は" }, { t: "月", f: "つき", hl: true }, { t: "が" }, { t: "明", f: "あか", g: { romaji: "akarui", text: "jasný", textEn: "bright" } }, { t: "るいです" }], romaji: "kon'ya wa tsuki ga akarui desu", english: "The moon is bright tonight." },
      { segments: [{ t: "月", f: "つき", hl: true }, { t: "まで" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít / jet", textEn: "go" } }, { t: "きたいです" }], romaji: "tsuki made ikitai desu", english: "I want to go to the moon." },
    ] },
  { emoji: "☀️", segments: [{ t: "太陽", f: "たいよう" }], romaji: "taiyou", english: "sun",
    example: { segments: [{ t: "太陽", f: "たいよう", hl: true }, { t: "が" }, { t: "明", f: "あか" }, { t: "るいです" }], romaji: "taiyou ga akarui desu", english: "The sun is bright." },
    examples: [
      { segments: [{ t: "太陽", f: "たいよう", hl: true }, { t: "は" }, { t: "東", f: "ひがし", g: { romaji: "higashi", text: "východ", textEn: "east" } }, { t: "から" }, { t: "出", f: "で", g: { romaji: "deru", text: "vyjít", textEn: "come out" } }, { t: "ます" }], romaji: "taiyou wa higashi kara demasu", english: "The sun rises in the east." },
      { segments: [{ t: "太陽", f: "たいよう", hl: true }, { t: "の" }, { t: "光", f: "ひかり", g: { romaji: "hikari", text: "světlo", textEn: "light" } }, { t: "は" }, { t: "強", f: "つよ", g: { romaji: "tsuyoi", text: "silný", textEn: "strong" } }, { t: "いです" }], romaji: "taiyou no hikari wa tsuyoi desu", english: "Sunlight is strong." },
    ] },
  { emoji: "🌳", segments: [{ t: "木", f: "き" }], romaji: "ki", english: "tree",
    example: { segments: [{ t: "木", f: "き", hl: true }, { t: "が" }, { t: "大", f: "おお" }, { t: "きいです" }], romaji: "ki ga ookii desu", english: "The tree is big." },
    examples: [
      { segments: [{ t: "庭", f: "にわ", g: { romaji: "niwa", text: "zahrada", textEn: "garden" } }, { t: "に" }, { t: "木", f: "き", hl: true }, { t: "を" }, { t: "植", f: "う", g: { romaji: "ueru", text: "zasadit", textEn: "plant" } }, { t: "えました" }], romaji: "niwa ni ki o uemashita", english: "I planted a tree in the garden." },
      { segments: [{ t: "木", f: "き", hl: true }, { t: "の" }, { t: "下", f: "した", g: { romaji: "shita", text: "pod", textEn: "under" } }, { t: "で" }, { t: "休", f: "やす", g: { romaji: "yasumu", text: "odpočinout si", textEn: "rest" } }, { t: "みました" }], romaji: "ki no shita de yasumimashita", english: "I rested under the tree." },
    ] },
  { emoji: "🌲", segments: [{ t: "森", f: "もり" }], romaji: "mori", english: "forest",
    example: { segments: [{ t: "森", f: "もり", hl: true }, { t: "を" }, { t: "歩", f: "ある" }, { t: "きます" }], romaji: "mori o arukimasu", english: "I walk through the forest." },
    examples: [
      { segments: [{ t: "森", f: "もり", hl: true }, { t: "の" }, { t: "中", f: "なか", g: { romaji: "naka", text: "vnitřek / uvnitř", textEn: "inside" } }, { t: "は" }, { t: "静", f: "しず", g: { romaji: "shizuka", text: "tichý", textEn: "quiet" } }, { t: "かです" }], romaji: "mori no naka wa shizuka desu", english: "It is quiet in the forest." },
      { segments: [{ t: "森", f: "もり", hl: true }, { t: "で" }, { t: "道", f: "みち", g: { romaji: "michi", text: "cesta", textEn: "road / way" } }, { t: "に" }, { t: "迷", f: "まよ", g: { romaji: "mayou", text: "zabloudit", textEn: "get lost" } }, { t: "いました" }], romaji: "mori de michi ni mayoimashita", english: "I got lost in the forest." },
    ] },
  { emoji: "🪨", segments: [{ t: "石", f: "いし" }], romaji: "ishi", english: "stone",
    example: { segments: [{ t: "石", f: "いし", hl: true }, { t: "が" }, { t: "重", f: "おも" }, { t: "いです" }], romaji: "ishi ga omoi desu", english: "The stone is heavy." },
    examples: [
      { segments: [{ t: "川", f: "かわ", g: { romaji: "kawa", text: "řeka", textEn: "river" } }, { t: "で" }, { t: "石", f: "いし", hl: true }, { t: "を" }, { t: "拾", f: "ひろ", g: { romaji: "hirou", text: "sebrat", textEn: "pick up" } }, { t: "いました" }], romaji: "kawa de ishi o hiroimashita", english: "I picked up a stone by the river." },
      { segments: [{ t: "道", f: "みち", g: { romaji: "michi", text: "cesta", textEn: "road / way" } }, { t: "に" }, { t: "大", f: "おお", g: { romaji: "ookii", text: "velký", textEn: "big" } }, { t: "きい" }, { t: "石", f: "いし", hl: true }, { t: "が" }, { t: "ありました", g: { romaji: "arimashita", text: "byl (o věci)", textEn: "was (things)" } }], romaji: "michi ni ookii ishi ga arimashita", english: "There was a big stone on the road." },
    ] },

  // Places
  { emoji: "🏥", segments: [{ t: "病院", f: "びょういん" }], romaji: "byouin", english: "hospital",
    example: { segments: [{ t: "病院", f: "びょういん", hl: true }, { t: "へ" }, { t: "行", f: "い" }, { t: "きます" }], romaji: "byouin e ikimasu", english: "I go to the hospital." },
    examples: [
      { segments: [{ t: "母", f: "はは", g: { romaji: "haha", text: "matka", textEn: "mother" } }, { t: "は" }, { t: "病院", f: "びょういん", hl: true }, { t: "で" }, { t: "働", f: "はたら", g: { romaji: "hataraku", text: "pracovat", textEn: "work" } }, { t: "いています" }], romaji: "haha wa byouin de hataraite imasu", english: "My mother works at a hospital." },
      { segments: [{ t: "一番", f: "いちばん", g: { romaji: "ichiban", text: "nej-", textEn: "most (superlative)" } }, { t: "近", f: "ちか", g: { romaji: "chikai", text: "blízký", textEn: "near" } }, { t: "い" }, { t: "病院", f: "びょういん", hl: true }, { t: "は" }, { t: "どこ", g: { romaji: "doko", text: "kde", textEn: "where" } }, { t: "です" }, { t: "か" }], romaji: "ichiban chikai byouin wa doko desu ka", english: "Where is the nearest hospital?" },
    ] },
  { emoji: "🚉", segments: [{ t: "駅", f: "えき" }], romaji: "eki", english: "station",
    example: { segments: [{ t: "駅", f: "えき", hl: true }, { t: "で" }, { t: "待", f: "ま" }, { t: "ちます" }], romaji: "eki de machimasu", english: "I wait at the station." },
    examples: [
      { segments: [{ t: "次", f: "つぎ", g: { romaji: "tsugi", text: "příští", textEn: "next" } }, { t: "の" }, { t: "駅", f: "えき", hl: true }, { t: "で" }, { t: "降", f: "お", g: { romaji: "oriru", text: "vystoupit", textEn: "get off" } }, { t: "ります" }], romaji: "tsugi no eki de orimasu", english: "I get off at the next station." },
      { segments: [{ t: "駅", f: "えき", hl: true }, { t: "の" }, { t: "前", f: "まえ", g: { romaji: "mae", text: "před", textEn: "in front of" } }, { t: "に" }, { t: "コンビニ", g: { romaji: "konbini", text: "večerka", textEn: "convenience store" } }, { t: "が" }, { t: "あります", g: { romaji: "arimasu", text: "být (o věci)", textEn: "be (things)" } }], romaji: "eki no mae ni konbini ga arimasu", english: "There is a convenience store in front of the station." },
    ] },
  { emoji: "🏞️", segments: [{ t: "公園", f: "こうえん" }], romaji: "kouen", english: "park",
    example: { segments: [{ t: "公園", f: "こうえん", hl: true }, { t: "で" }, { t: "遊", f: "あそ" }, { t: "びます" }], romaji: "kouen de asobimasu", english: "I play in the park." },
    examples: [
      { segments: [{ t: "公園", f: "こうえん", hl: true }, { t: "に" }, { t: "桜", f: "さくら", g: { romaji: "sakura", text: "sakura (třešeň)", textEn: "sakura (cherry blossom)" } }, { t: "の" }, { t: "木", f: "き", g: { romaji: "ki", text: "strom", textEn: "tree" } }, { t: "が" }, { t: "たくさん", g: { romaji: "takusan", text: "hodně", textEn: "a lot / many" } }, { t: "あります", g: { romaji: "arimasu", text: "být (o věci)", textEn: "be (things)" } }], romaji: "kouen ni sakura no ki ga takusan arimasu", english: "There are many cherry trees in the park." },
      { segments: [{ t: "日曜日", f: "にちようび", g: { romaji: "nichiyoubi", text: "neděle", textEn: "Sunday" } }, { t: "、" }, { t: "公園", f: "こうえん", hl: true }, { t: "を" }, { t: "散歩", f: "さんぽ", g: { romaji: "sanpo", text: "procházka", textEn: "walk" } }, { t: "しました", g: { romaji: "shimashita", text: "udělal(a) jsem", textEn: "I did" } }], romaji: "nichiyoubi, kouen o sanpo shimashita", english: "On Sunday I took a walk in the park." },
    ] },
  { emoji: "🏪", segments: [{ t: "店", f: "みせ" }], romaji: "mise", english: "shop",
    example: { segments: [{ t: "店", f: "みせ", hl: true }, { t: "で" }, { t: "パン", g: { romaji: "pan", text: "chleba", textEn: "bread" } }, { t: "を" }, { t: "買", f: "か" }, { t: "います" }], romaji: "mise de pan o kaimasu", english: "I buy bread at the shop." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "店", f: "みせ", hl: true }, { t: "は" }, { t: "何時", f: "なんじ", g: { romaji: "nanji", text: "v kolik hodin", textEn: "at what time" } }, { t: "に" }, { t: "閉", f: "し", g: { romaji: "shimaru", text: "zavřít (se)", textEn: "close" } }, { t: "まります" }, { t: "か" }], romaji: "kono mise wa nanji ni shimarimasu ka", english: "What time does this shop close?" },
      { segments: [{ t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží", textEn: "station" } }, { t: "の" }, { t: "近", f: "ちか", g: { romaji: "chikaku", text: "blízko", textEn: "near / nearby" } }, { t: "く" }, { t: "に" }, { t: "新", f: "あたら", g: { romaji: "atarashii", text: "nový", textEn: "new" } }, { t: "しい" }, { t: "店", f: "みせ", hl: true }, { t: "が" }, { t: "できました", g: { romaji: "dekimashita", text: "vzniklo / otevřelo se", textEn: "was built / opened" } }], romaji: "eki no chikaku ni atarashii mise ga dekimashita", english: "A new shop opened near the station." },
    ] },
  { emoji: "🏦", segments: [{ t: "銀行", f: "ぎんこう" }], romaji: "ginkou", english: "bank",
    example: { segments: [{ t: "銀行", f: "ぎんこう", hl: true }, { t: "は" }, { t: "どこ", g: { romaji: "doko", text: "kde", textEn: "where" } }, { t: "です" }, { t: "か" }], romaji: "ginkou wa doko desu ka", english: "Where is the bank?" },
    examples: [
      { segments: [{ t: "銀行", f: "ぎんこう", hl: true }, { t: "で" }, { t: "お金", f: "おかね", g: { romaji: "okane", text: "peníze", textEn: "money" } }, { t: "を" }, { t: "下", f: "お", g: { romaji: "orosu", text: "vybrat (peníze)", textEn: "withdraw (money)" } }, { t: "ろしました" }], romaji: "ginkou de okane o oroshimashita", english: "I withdrew money at the bank." },
      { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "銀行", f: "ぎんこう", hl: true }, { t: "が" }, { t: "休", f: "やす", g: { romaji: "yasumi", text: "volno / zavřeno", textEn: "day off / closed" } }, { t: "みです" }], romaji: "kyou wa ginkou ga yasumi desu", english: "The bank is closed today." },
    ] },
  { emoji: "🏤", segments: [{ t: "郵便局", f: "ゆうびんきょく" }], romaji: "yuubinkyoku", english: "post office",
    example: { segments: [{ t: "郵便局", f: "ゆうびんきょく", hl: true }, { t: "で" }, { t: "手紙", f: "てがみ", g: { romaji: "tegami", text: "dopis", textEn: "letter" } }, { t: "を" }, { t: "送", f: "おく" }, { t: "ります" }], romaji: "yuubinkyoku de tegami o okurimasu", english: "I send a letter at the post office." },
    examples: [
      { segments: [{ t: "郵便局", f: "ゆうびんきょく", hl: true }, { t: "は" }, { t: "あの", g: { romaji: "ano", text: "tamten", textEn: "that (over there)" } }, { t: "白", f: "しろ", g: { romaji: "shiroi", text: "bílý", textEn: "white" } }, { t: "い" }, { t: "建物", f: "たてもの", g: { romaji: "tatemono", text: "budova", textEn: "building" } }, { t: "です" }], romaji: "yuubinkyoku wa ano shiroi tatemono desu", english: "The post office is that white building." },
      { segments: [{ t: "郵便局", f: "ゆうびんきょく", hl: true }, { t: "は" }, { t: "何時", f: "なんじ", g: { romaji: "nanji", text: "kolik hodin", textEn: "what time" } }, { t: "まで" }, { t: "開", f: "あ", g: { romaji: "aku", text: "být otevřený", textEn: "be open" } }, { t: "いています" }, { t: "か" }], romaji: "yuubinkyoku wa nanji made aite imasu ka", english: "Until what time is the post office open?" },
    ] },
  { emoji: "🍽️", segments: [{ t: "レストラン" }], romaji: "resutoran", english: "restaurant",
    example: { segments: [{ t: "レストラン", hl: true }, { t: "で" }, { t: "食", f: "た" }, { t: "べます" }], romaji: "resutoran de tabemasu", english: "I eat at a restaurant." },
    examples: [
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "、" }, { t: "友達", f: "ともだち", g: { romaji: "tomodachi", text: "kamarád", textEn: "friend" } }, { t: "と" }, { t: "レストラン", hl: true }, { t: "に" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít / jet", textEn: "go" } }, { t: "きました" }], romaji: "kinou, tomodachi to resutoran ni ikimashita", english: "Yesterday I went to a restaurant with a friend." },
      { segments: [{ t: "あの", g: { romaji: "ano", text: "tamten", textEn: "that (over there)" } }, { t: "レストラン", hl: true }, { t: "は" }, { t: "高", f: "たか", g: { romaji: "takai", text: "drahý", textEn: "expensive" } }, { t: "くないです" }], romaji: "ano resutoran wa takakunai desu", english: "That restaurant isn't expensive." },
    ] },
  { emoji: "🏨", segments: [{ t: "ホテル" }], romaji: "hoteru", english: "hotel",
    example: { segments: [{ t: "ホテル", hl: true }, { t: "は" }, { t: "高", f: "たか" }, { t: "いです" }], romaji: "hoteru wa takai desu", english: "The hotel is expensive." },
    examples: [
      { segments: [{ t: "ホテル", hl: true }, { t: "に" }, { t: "三日", f: "みっか", g: { romaji: "mikka", text: "tři dny", textEn: "three days" } }, { t: "泊", f: "と", g: { romaji: "tomaru", text: "přespat / ubytovat se", textEn: "stay overnight" } }, { t: "まりました" }], romaji: "hoteru ni mikka tomarimashita", english: "I stayed at the hotel for three days." },
      { segments: [{ t: "ホテル", hl: true }, { t: "の" }, { t: "部屋", f: "へや", g: { romaji: "heya", text: "pokoj", textEn: "room" } }, { t: "は" }, { t: "きれいでした", g: { romaji: "kirei deshita", text: "byl pěkný", textEn: "was nice" } }, { t: "か" }], romaji: "hoteru no heya wa kirei deshita ka", english: "Was the hotel room nice?" },
    ] },
  { emoji: "✈️", segments: [{ t: "空港", f: "くうこう" }], romaji: "kuukou", english: "airport",
    example: { segments: [{ t: "空港", f: "くうこう", hl: true }, { t: "へ" }, { t: "行", f: "い" }, { t: "きます" }], romaji: "kuukou e ikimasu", english: "I go to the airport." },
    examples: [
      { segments: [{ t: "空港", f: "くうこう", hl: true }, { t: "まで" }, { t: "バス", g: { romaji: "basu", text: "autobus", textEn: "bus" } }, { t: "で" }, { t: "一時間", f: "いちじかん", g: { romaji: "ichijikan", text: "jedna hodina", textEn: "one hour" } }, { t: "かかります", g: { romaji: "kakarimasu", text: "trvá", textEn: "takes (time)" } }], romaji: "kuukou made basu de ichijikan kakarimasu", english: "It takes an hour by bus to the airport." },
      { segments: [{ t: "空港", f: "くうこう", hl: true }, { t: "は" }, { t: "町", f: "まち", g: { romaji: "machi", text: "město", textEn: "town" } }, { t: "から" }, { t: "遠", f: "とお", g: { romaji: "tooi", text: "daleko", textEn: "far" } }, { t: "いです" }, { t: "か" }], romaji: "kuukou wa machi kara tooi desu ka", english: "Is the airport far from the town?" },
    ] },

  // Transportation
  { emoji: "🚗", segments: [{ t: "車", f: "くるま" }], romaji: "kuruma", english: "car",
    example: { segments: [{ t: "車", f: "くるま", hl: true }, { t: "で" }, { t: "行", f: "い" }, { t: "きます" }], romaji: "kuruma de ikimasu", english: "I go by car." },
    examples: [
      { segments: [{ t: "新", f: "あたら", g: { romaji: "atarashii", text: "nový", textEn: "new" } }, { t: "しい" }, { t: "車", f: "くるま", hl: true }, { t: "を" }, { t: "買", f: "か", g: { romaji: "kau", text: "koupit", textEn: "buy" } }, { t: "いました" }], romaji: "atarashii kuruma o kaimashita", english: "I bought a new car." },
      { segments: [{ t: "車", f: "くるま", hl: true }, { t: "の" }, { t: "運転", f: "うんてん", g: { romaji: "unten", text: "řízení", textEn: "driving" } }, { t: "が" }, { t: "できます", g: { romaji: "dekimasu", text: "umět / moct", textEn: "can / be able to" } }, { t: "か" }], romaji: "kuruma no unten ga dekimasu ka", english: "Can you drive a car?" },
    ] },
  { emoji: "🚌", segments: [{ t: "バス" }], romaji: "basu", english: "bus",
    example: { segments: [{ t: "バス", hl: true }, { t: "に" }, { t: "乗", f: "の" }, { t: "ります" }], romaji: "basu ni norimasu", english: "I ride the bus." },
    examples: [
      { segments: [{ t: "次", f: "つぎ", g: { romaji: "tsugi", text: "příští", textEn: "next" } }, { t: "の" }, { t: "バス", hl: true }, { t: "は" }, { t: "何時", f: "なんじ", g: { romaji: "nanji", text: "v kolik hodin", textEn: "at what time" } }, { t: "です" }, { t: "か" }], romaji: "tsugi no basu wa nanji desu ka", english: "What time is the next bus?" },
      { segments: [{ t: "今朝", f: "けさ", g: { romaji: "kesa", text: "dnes ráno", textEn: "this morning" } }, { t: "は" }, { t: "バス", hl: true }, { t: "が" }, { t: "遅", f: "おく", g: { romaji: "okureru", text: "mít zpoždění", textEn: "be late" } }, { t: "れました" }], romaji: "kesa wa basu ga okuremashita", english: "The bus was late this morning." },
    ] },
  { emoji: "🚲", segments: [{ t: "自転車", f: "じてんしゃ" }], romaji: "jitensha", english: "bicycle",
    example: { segments: [{ t: "自転車", f: "じてんしゃ", hl: true }, { t: "に" }, { t: "乗", f: "の" }, { t: "ります" }], romaji: "jitensha ni norimasu", english: "I ride a bicycle." },
    examples: [
      { segments: [{ t: "自転車", f: "じてんしゃ", hl: true }, { t: "で" }, { t: "学校", f: "がっこう", g: { romaji: "gakkou", text: "škola", textEn: "school" } }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít / jet", textEn: "go" } }, { t: "きます" }], romaji: "jitensha de gakkou e ikimasu", english: "I go to school by bicycle." },
      { segments: [{ t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží / stanice", textEn: "station" } }, { t: "の" }, { t: "前", f: "まえ", g: { romaji: "mae", text: "před", textEn: "in front of" } }, { t: "に" }, { t: "自転車", f: "じてんしゃ", hl: true }, { t: "を" }, { t: "止", f: "と", g: { romaji: "tomeru", text: "zaparkovat / zastavit", textEn: "park / stop" } }, { t: "めました" }], romaji: "eki no mae ni jitensha o tomemashita", english: "I parked my bicycle in front of the station." },
    ] },
  { emoji: "✈️", segments: [{ t: "飛行機", f: "ひこうき" }], romaji: "hikouki", english: "airplane",
    example: { segments: [{ t: "飛行機", f: "ひこうき", hl: true }, { t: "で" }, { t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "へ" }, { t: "行", f: "い" }, { t: "きます" }], romaji: "hikouki de nihon e ikimasu", english: "I go to Japan by airplane." },
    examples: [
      { segments: [{ t: "飛行機", f: "ひこうき", hl: true }, { t: "は" }, { t: "何時", f: "なんじ", g: { romaji: "nanji", text: "v kolik hodin", textEn: "at what time" } }, { t: "に" }, { t: "着", f: "つ", g: { romaji: "tsuku", text: "přiletět / dorazit", textEn: "arrive" } }, { t: "きます" }, { t: "か" }], romaji: "hikouki wa nanji ni tsukimasu ka", english: "What time does the plane arrive?" },
      { segments: [{ t: "飛行機", f: "ひこうき", hl: true }, { t: "の" }, { t: "窓", f: "まど", g: { romaji: "mado", text: "okno", textEn: "window" } }, { t: "から" }, { t: "富士山", f: "ふじさん", g: { romaji: "fujisan", text: "hora Fudži", textEn: "Mount Fuji" } }, { t: "が" }, { t: "見", f: "み", g: { romaji: "mieru", text: "být vidět", textEn: "be visible" } }, { t: "えました" }], romaji: "hikouki no mado kara fujisan ga miemashita", english: "I saw Mt. Fuji from the airplane window." },
    ] },
  { emoji: "🚢", segments: [{ t: "船", f: "ふね" }], romaji: "fune", english: "boat / ship",
    example: { segments: [{ t: "船", f: "ふね", hl: true }, { t: "は" }, { t: "大", f: "おお" }, { t: "きいです" }], romaji: "fune wa ookii desu", english: "The ship is big." },
    examples: [
      { segments: [{ t: "船", f: "ふね", hl: true }, { t: "で" }, { t: "島", f: "しま", g: { romaji: "shima", text: "ostrov", textEn: "island" } }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jet", textEn: "go" } }, { t: "きました" }], romaji: "fune de shima e ikimashita", english: "I went to the island by boat." },
      { segments: [{ t: "海", f: "うみ", g: { romaji: "umi", text: "moře", textEn: "sea" } }, { t: "に" }, { t: "白", f: "しろ", g: { romaji: "shiroi", text: "bílý", textEn: "white" } }, { t: "い" }, { t: "船", f: "ふね", hl: true }, { t: "が" }, { t: "見", f: "み", g: { romaji: "mieru", text: "být vidět", textEn: "be visible" } }, { t: "えます" }], romaji: "umi ni shiroi fune ga miemasu", english: "I can see a white ship on the sea." },
    ] },
  { emoji: "🚕", segments: [{ t: "タクシー" }], romaji: "takushii", english: "taxi",
    example: { segments: [{ t: "タクシー", hl: true }, { t: "に" }, { t: "乗", f: "の" }, { t: "ります" }], romaji: "takushii ni norimasu", english: "I take a taxi." },
    examples: [
      { segments: [{ t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží / stanice", textEn: "station" } }, { t: "まで" }, { t: "タクシー", hl: true }, { t: "で" }, { t: "行", f: "い", g: { romaji: "iku", text: "jet", textEn: "go" } }, { t: "きましょう" }], romaji: "eki made takushii de ikimashou", english: "Let's take a taxi to the station." },
      { segments: [{ t: "タクシー", hl: true }, { t: "を" }, { t: "呼", f: "よ", g: { romaji: "yobu", text: "zavolat", textEn: "call" } }, { t: "んでください" }], romaji: "takushii o yonde kudasai", english: "Please call a taxi." },
    ] },
  { emoji: "🚇", segments: [{ t: "地下鉄", f: "ちかてつ" }], romaji: "chikatetsu", english: "subway",
    example: { segments: [{ t: "地下鉄", f: "ちかてつ", hl: true }, { t: "は" }, { t: "便利", f: "べんり", g: { romaji: "benri", text: "praktický", textEn: "convenient" } }, { t: "です" }], romaji: "chikatetsu wa benri desu", english: "The subway is convenient." },
    examples: [
      { segments: [{ t: "地下鉄", f: "ちかてつ", hl: true }, { t: "の" }, { t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží / stanice", textEn: "station" } }, { t: "は" }, { t: "どこ", g: { romaji: "doko", text: "kde", textEn: "where" } }, { t: "です" }, { t: "か" }], romaji: "chikatetsu no eki wa doko desu ka", english: "Where is the subway station?" },
      { segments: [{ t: "東京", f: "とうきょう", g: { romaji: "toukyou", text: "Tokio", textEn: "Tokyo" } }, { t: "の" }, { t: "地下鉄", f: "ちかてつ", hl: true }, { t: "は" }, { t: "少", f: "すこ", g: { romaji: "sukoshi", text: "trochu", textEn: "a little" } }, { t: "し" }, { t: "複雑", f: "ふくざつ", g: { romaji: "fukuzatsu", text: "složitý", textEn: "complicated" } }, { t: "です" }], romaji: "toukyou no chikatetsu wa sukoshi fukuzatsu desu", english: "The Tokyo subway is a little complicated." },
    ] },

  // Home & objects
  { emoji: "👜", segments: [{ t: "かばん" }], romaji: "kaban", english: "bag",
    example: { segments: [{ t: "かばん", hl: true }, { t: "が" }, { t: "重", f: "おも" }, { t: "いです" }], romaji: "kaban ga omoi desu", english: "The bag is heavy." },
    examples: [
      { segments: [{ t: "かばん", hl: true }, { t: "の" }, { t: "中", f: "なか", g: { romaji: "naka", text: "vnitřek / uvnitř", textEn: "inside" } }, { t: "に" }, { t: "何", f: "なに", g: { romaji: "nani", text: "co", textEn: "what" } }, { t: "が" }, { t: "あります", g: { romaji: "arimasu", text: "být (o věci)", textEn: "be (things)" } }, { t: "か" }], romaji: "kaban no naka ni nani ga arimasu ka", english: "What is in the bag?" },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "かばん", hl: true }, { t: "は" }, { t: "誰", f: "だれ", g: { romaji: "dare", text: "kdo", textEn: "who" } }, { t: "の" }, { t: "です" }, { t: "か" }], romaji: "kono kaban wa dare no desu ka", english: "Whose bag is this?" },
    ] },
  { emoji: "⏰", segments: [{ t: "時計", f: "とけい" }], romaji: "tokei", english: "clock / watch",
    example: { segments: [{ t: "時計", f: "とけい", hl: true }, { t: "を" }, { t: "見", f: "み" }, { t: "ます" }], romaji: "tokei o mimasu", english: "I look at the clock." },
    examples: [
      { segments: [{ t: "父", f: "ちち", g: { romaji: "chichi", text: "otec", textEn: "father" } }, { t: "から" }, { t: "時計", f: "とけい", hl: true }, { t: "を" }, { t: "もらいました", g: { romaji: "moraimashita", text: "dostal(a) jsem", textEn: "I received" } }], romaji: "chichi kara tokei o moraimashita", english: "I got a watch from my father." },
      { segments: [{ t: "あの", g: { romaji: "ano", text: "tamten", textEn: "that (over there)" } }, { t: "時計", f: "とけい", hl: true }, { t: "は" }, { t: "止", f: "と", g: { romaji: "tomaru", text: "zastavit se", textEn: "stop" } }, { t: "まっています" }], romaji: "ano tokei wa tomatte imasu", english: "That clock has stopped." },
    ] },
  { emoji: "☎️", segments: [{ t: "電話", f: "でんわ" }], romaji: "denwa", english: "phone",
    example: { segments: [{ t: "電話", f: "でんわ", hl: true }, { t: "を" }, { t: "します" }], romaji: "denwa o shimasu", english: "I make a phone call." },
    examples: [
      { segments: [{ t: "電話", f: "でんわ", hl: true }, { t: "が" }, { t: "鳴", f: "な", g: { romaji: "naru", text: "zvonit", textEn: "ring" } }, { t: "っています" }], romaji: "denwa ga natte imasu", english: "The phone is ringing." },
      { segments: [{ t: "電話", f: "でんわ", hl: true }, { t: "番号", f: "ばんごう", g: { romaji: "bangou", text: "číslo", textEn: "number" } }, { t: "を" }, { t: "教", f: "おし", g: { romaji: "oshieru", text: "říct / sdělit", textEn: "tell" } }, { t: "えてください" }], romaji: "denwa bangou o oshiete kudasai", english: "Please tell me your phone number." },
    ] },
  { emoji: "📱", segments: [{ t: "携帯電話", f: "けいたいでんわ" }], romaji: "keitai denwa", english: "cellphone",
    example: { segments: [{ t: "携帯電話", f: "けいたいでんわ", hl: true }, { t: "を" }, { t: "買", f: "か" }, { t: "います" }], romaji: "keitai denwa o kaimasu", english: "I buy a cellphone." },
    examples: [
      { segments: [{ t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "の" }, { t: "携帯電話", f: "けいたいでんわ", hl: true }, { t: "は" }, { t: "古", f: "ふる", g: { romaji: "furui", text: "starý", textEn: "old" } }, { t: "いです" }], romaji: "watashi no keitai denwa wa furui desu", english: "My cellphone is old." },
      { segments: [{ t: "携帯電話", f: "けいたいでんわ", hl: true }, { t: "で" }, { t: "写真", f: "しゃしん", g: { romaji: "shashin", text: "fotka", textEn: "photo" } }, { t: "を" }, { t: "撮", f: "と", g: { romaji: "toru", text: "fotit", textEn: "take a photo" } }, { t: "りました" }], romaji: "keitai denwa de shashin o torimashita", english: "I took a photo with my cellphone." },
    ] },
  { emoji: "📺", segments: [{ t: "テレビ" }], romaji: "terebi", english: "TV",
    example: { segments: [{ t: "テレビ", hl: true }, { t: "を" }, { t: "見", f: "み" }, { t: "ます" }], romaji: "terebi o mimasu", english: "I watch TV." },
    examples: [
      { segments: [{ t: "テレビ", hl: true }, { t: "を" }, { t: "消", f: "け", g: { romaji: "kesu", text: "vypnout", textEn: "turn off" } }, { t: "してください" }], romaji: "terebi o keshite kudasai", english: "Please turn off the TV." },
      { segments: [{ t: "部屋", f: "へや", g: { romaji: "heya", text: "pokoj", textEn: "room" } }, { t: "に" }, { t: "テレビ", hl: true }, { t: "が" }, { t: "ありません", g: { romaji: "arimasen", text: "není (o věci)", textEn: "there is no (things)" } }], romaji: "heya ni terebi ga arimasen", english: "There is no TV in my room." },
    ] },
  { emoji: "🧊", segments: [{ t: "冷蔵庫", f: "れいぞうこ" }], romaji: "reizouko", english: "refrigerator",
    example: { segments: [{ t: "冷蔵庫", f: "れいぞうこ", hl: true }, { t: "は" }, { t: "大", f: "おお" }, { t: "きいです" }], romaji: "reizouko wa ookii desu", english: "The refrigerator is big." },
    examples: [
      { segments: [{ t: "牛乳", f: "ぎゅうにゅう", g: { romaji: "gyuunyuu", text: "mléko", textEn: "milk" } }, { t: "を" }, { t: "冷蔵庫", f: "れいぞうこ", hl: true }, { t: "に" }, { t: "入", f: "い", g: { romaji: "ireru", text: "dát do", textEn: "put in" } }, { t: "れてください" }], romaji: "gyuunyuu o reizouko ni irete kudasai", english: "Please put the milk in the refrigerator." },
      { segments: [{ t: "冷蔵庫", f: "れいぞうこ", hl: true }, { t: "が" }, { t: "壊", f: "こわ", g: { romaji: "kowareru", text: "rozbít se", textEn: "break" } }, { t: "れました" }], romaji: "reizouko ga kowaremashita", english: "The refrigerator broke." },
    ] },
  { emoji: "🛏️", segments: [{ t: "布団", f: "ふとん" }], romaji: "futon", english: "futon / bedding",
    example: { segments: [{ t: "布団", f: "ふとん", hl: true }, { t: "で" }, { t: "寝", f: "ね" }, { t: "ます" }], romaji: "futon de nemasu", english: "I sleep on a futon." },
    examples: [
      { segments: [{ t: "毎朝", f: "まいあさ", g: { romaji: "maiasa", text: "každé ráno", textEn: "every morning" } }, { t: "、" }, { t: "布団", f: "ふとん", hl: true }, { t: "を" }, { t: "たたみます", g: { romaji: "tatamimasu", text: "složit", textEn: "fold" } }], romaji: "maiasa, futon o tatamimasu", english: "I fold up my futon every morning." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "布団", f: "ふとん", hl: true }, { t: "は" }, { t: "暖", f: "あたた", g: { romaji: "atatakai", text: "teplý", textEn: "warm" } }, { t: "かいです" }], romaji: "kono futon wa atatakai desu", english: "This futon is warm." },
    ] },
  { emoji: "🔑", segments: [{ t: "鍵", f: "かぎ" }], romaji: "kagi", english: "key",
    example: { segments: [{ t: "鍵", f: "かぎ", hl: true }, { t: "を" }, { t: "探", f: "さが" }, { t: "します" }], romaji: "kagi o sagashimasu", english: "I look for the key." },
    examples: [
      { segments: [{ t: "ドア", g: { romaji: "doa", text: "dveře", textEn: "door" } }, { t: "に" }, { t: "鍵", f: "かぎ", hl: true }, { t: "を" }, { t: "かけました", g: { romaji: "kakemashita", text: "zamkl(a) (kagi o kakeru)", textEn: "locked (kagi o kakeru)" } }, { t: "か" }], romaji: "doa ni kagi o kakemashita ka", english: "Did you lock the door?" },
      { segments: [{ t: "鍵", f: "かぎ", hl: true }, { t: "は" }, { t: "かばん", g: { romaji: "kaban", text: "taška", textEn: "bag" } }, { t: "の" }, { t: "中", f: "なか", g: { romaji: "naka", text: "vnitřek / uvnitř", textEn: "inside" } }, { t: "に" }, { t: "ありました", g: { romaji: "arimashita", text: "byl (o věci)", textEn: "was (things)" } }], romaji: "kagi wa kaban no naka ni arimashita", english: "The key was in my bag." },
    ] },
  { emoji: "☂️", segments: [{ t: "傘", f: "かさ" }], romaji: "kasa", english: "umbrella",
    example: { segments: [{ t: "傘", f: "かさ", hl: true }, { t: "を" }, { t: "使", f: "つか" }, { t: "います" }], romaji: "kasa o tsukaimasu", english: "I use an umbrella." },
    examples: [
      { segments: [{ t: "雨", f: "あめ", g: { romaji: "ame", text: "déšť", textEn: "rain" } }, { t: "です" }, { t: "から" }, { t: "、" }, { t: "傘", f: "かさ", hl: true }, { t: "を" }, { t: "持", f: "も", g: { romaji: "motsu", text: "vzít s sebou / nést", textEn: "take along / carry" } }, { t: "って" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít", textEn: "go" } }, { t: "きます" }], romaji: "ame desu kara, kasa o motte ikimasu", english: "It's raining, so I'll take an umbrella." },
      { segments: [{ t: "電車", f: "でんしゃ", g: { romaji: "densha", text: "vlak", textEn: "train" } }, { t: "に" }, { t: "傘", f: "かさ", hl: true }, { t: "を" }, { t: "忘", f: "わす", g: { romaji: "wasureru", text: "zapomenout", textEn: "forget" } }, { t: "れました" }], romaji: "densha ni kasa o wasuremashita", english: "I left my umbrella on the train." },
    ] },
  { emoji: "👓", segments: [{ t: "眼鏡", f: "めがね" }], romaji: "megane", english: "glasses",
    example: { segments: [{ t: "眼鏡", f: "めがね", hl: true }, { t: "を" }, { t: "かけます", g: { romaji: "kakemasu", text: "nasadit (brýle)", textEn: "put on (glasses)" } }], romaji: "megane o kakemasu", english: "I put on glasses." },
    examples: [
      { segments: [{ t: "父", f: "ちち", g: { romaji: "chichi", text: "otec", textEn: "father" } }, { t: "は" }, { t: "眼鏡", f: "めがね", hl: true }, { t: "を" }, { t: "かけています", g: { romaji: "kakete imasu", text: "nosí (brýle)", textEn: "wears (glasses)" } }], romaji: "chichi wa megane o kakete imasu", english: "My father wears glasses." },
      { segments: [{ t: "新", f: "あたら", g: { romaji: "atarashii", text: "nový", textEn: "new" } }, { t: "しい" }, { t: "眼鏡", f: "めがね", hl: true }, { t: "を" }, { t: "作", f: "つく", g: { romaji: "tsukuru", text: "nechat si udělat", textEn: "have made" } }, { t: "りました" }], romaji: "atarashii megane o tsukurimashita", english: "I got new glasses made." },
    ] },
  { emoji: "👛", segments: [{ t: "財布", f: "さいふ" }], romaji: "saifu", english: "wallet",
    example: { segments: [{ t: "財布", f: "さいふ", hl: true }, { t: "を" }, { t: "忘", f: "わす" }, { t: "れました" }], romaji: "saifu o wasuremashita", english: "I forgot my wallet." },
    examples: [
      { segments: [{ t: "誕生日", f: "たんじょうび", g: { romaji: "tanjoubi", text: "narozeniny", textEn: "birthday" } }, { t: "に" }, { t: "財布", f: "さいふ", hl: true }, { t: "を" }, { t: "もらいました", g: { romaji: "moraimashita", text: "dostal(a) jsem", textEn: "I received" } }], romaji: "tanjoubi ni saifu o moraimashita", english: "I got a wallet for my birthday." },
      { segments: [{ t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží / stanice", textEn: "station" } }, { t: "で" }, { t: "財布", f: "さいふ", hl: true }, { t: "を" }, { t: "拾", f: "ひろ", g: { romaji: "hirou", text: "najít / sebrat", textEn: "find / pick up" } }, { t: "いました" }], romaji: "eki de saifu o hiroimashita", english: "I found a wallet at the station." },
    ] },
  { emoji: "💰", segments: [{ t: "お金", f: "おかね" }], romaji: "okane", english: "money",
    example: { segments: [{ t: "お金", f: "おかね", hl: true }, { t: "が" }, { t: "ありません", g: { romaji: "arimasen", text: "není / nemám", textEn: "there is no / I do not have" } }], romaji: "okane ga arimasen", english: "I have no money." },
    examples: [
      { segments: [{ t: "お金", f: "おかね", hl: true }, { t: "を" }, { t: "貯", f: "た", g: { romaji: "tameru", text: "šetřit", textEn: "save (money)" } }, { t: "めています" }], romaji: "okane o tamete imasu", english: "I'm saving money." },
      { segments: [{ t: "お金", f: "おかね", hl: true }, { t: "は" }, { t: "いくら", g: { romaji: "ikura", text: "kolik", textEn: "how much" } }, { t: "あります", g: { romaji: "arimasu", text: "mít", textEn: "have" } }, { t: "か" }], romaji: "okane wa ikura arimasu ka", english: "How much money do you have?" },
    ] },
  { emoji: "📰", segments: [{ t: "新聞", f: "しんぶん" }], romaji: "shinbun", english: "newspaper",
    example: { segments: [{ t: "新聞", f: "しんぶん", hl: true }, { t: "を" }, { t: "読", f: "よ" }, { t: "みます" }], romaji: "shinbun o yomimasu", english: "I read the newspaper." },
    examples: [
      { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "の" }, { t: "新聞", f: "しんぶん", hl: true }, { t: "は" }, { t: "どこ", g: { romaji: "doko", text: "kde", textEn: "where" } }, { t: "です" }, { t: "か" }], romaji: "kyou no shinbun wa doko desu ka", english: "Where is today's newspaper?" },
      { segments: [{ t: "新聞", f: "しんぶん", hl: true }, { t: "に" }, { t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "の" }, { t: "写真", f: "しゃしん", g: { romaji: "shashin", text: "fotka", textEn: "photo" } }, { t: "が" }, { t: "出", f: "で", g: { romaji: "deru", text: "objevit se", textEn: "appear" } }, { t: "ました" }], romaji: "shinbun ni watashi no shashin ga demashita", english: "My photo was in the newspaper." },
    ] },
  { emoji: "✉️", segments: [{ t: "手紙", f: "てがみ" }], romaji: "tegami", english: "letter",
    example: { segments: [{ t: "手紙", f: "てがみ", hl: true }, { t: "を" }, { t: "書", f: "か" }, { t: "きます" }], romaji: "tegami o kakimasu", english: "I write a letter." },
    examples: [
      { segments: [{ t: "友達", f: "ともだち", g: { romaji: "tomodachi", text: "kamarád", textEn: "friend" } }, { t: "から" }, { t: "手紙", f: "てがみ", hl: true }, { t: "が" }, { t: "来", f: "き", g: { romaji: "kuru", text: "přijít", textEn: "come" } }, { t: "ました" }], romaji: "tomodachi kara tegami ga kimashita", english: "A letter came from a friend." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "手紙", f: "てがみ", hl: true }, { t: "を" }, { t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "へ" }, { t: "送", f: "おく", g: { romaji: "okuru", text: "poslat", textEn: "send" } }, { t: "りたいです" }], romaji: "kono tegami o nihon e okuritai desu", english: "I want to send this letter to Japan." },
    ] },
  { emoji: "📷", segments: [{ t: "写真", f: "しゃしん" }], romaji: "shashin", english: "photo",
    example: { segments: [{ t: "写真", f: "しゃしん", hl: true }, { t: "を" }, { t: "撮", f: "と", g: { romaji: "toru", text: "fotit / pořídit", textEn: "take (a photo)" } }, { t: "ります" }], romaji: "shashin o torimasu", english: "I take a photo." },
    examples: [
      { segments: [{ t: "家族", f: "かぞく", g: { romaji: "kazoku", text: "rodina", textEn: "family" } }, { t: "の" }, { t: "写真", f: "しゃしん", hl: true }, { t: "を" }, { t: "見", f: "み", g: { romaji: "miseru", text: "ukázat", textEn: "show" } }, { t: "せてください" }], romaji: "kazoku no shashin o misete kudasai", english: "Please show me a photo of your family." },
      { segments: [{ t: "机", f: "つくえ", g: { romaji: "tsukue", text: "stůl", textEn: "desk" } }, { t: "の" }, { t: "上", f: "うえ", g: { romaji: "ue", text: "na / nahoře", textEn: "on / on top" } }, { t: "に" }, { t: "写真", f: "しゃしん", hl: true }, { t: "が" }, { t: "あります", g: { romaji: "arimasu", text: "být (o věci)", textEn: "be (things)" } }], romaji: "tsukue no ue ni shashin ga arimasu", english: "There is a photo on the desk." },
    ] },

  // Clothing
  { emoji: "👕", segments: [{ t: "服", f: "ふく" }], romaji: "fuku", english: "clothes",
    example: { segments: [{ t: "服", f: "ふく", hl: true }, { t: "を" }, { t: "買", f: "か" }, { t: "います" }], romaji: "fuku o kaimasu", english: "I buy clothes." },
    examples: [
      { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "どの", g: { romaji: "dono", text: "který", textEn: "which" } }, { t: "服", f: "ふく", hl: true }, { t: "を" }, { t: "着", f: "き", g: { romaji: "kiru", text: "obléct si", textEn: "put on" } }, { t: "ます" }, { t: "か" }], romaji: "kyou wa dono fuku o kimasu ka", english: "Which clothes will you wear today?" },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "服", f: "ふく", hl: true }, { t: "は" }, { t: "少", f: "すこ", g: { romaji: "sukoshi", text: "trochu", textEn: "a little" } }, { t: "し" }, { t: "小", f: "ちい", g: { romaji: "chiisai", text: "malý", textEn: "small" } }, { t: "さいです" }], romaji: "kono fuku wa sukoshi chiisai desu", english: "These clothes are a little small." },
    ] },
  { emoji: "👔", segments: [{ t: "シャツ" }], romaji: "shatsu", english: "shirt",
    example: { segments: [{ t: "シャツ", hl: true }, { t: "を" }, { t: "着", f: "き" }, { t: "ます" }], romaji: "shatsu o kimasu", english: "I wear a shirt." },
    examples: [
      { segments: [{ t: "シャツ", hl: true }, { t: "を" }, { t: "洗濯", f: "せんたく", g: { romaji: "sentaku", text: "praní (prádla)", textEn: "laundry" } }, { t: "しました", g: { romaji: "shimashita", text: "udělal(a) jsem", textEn: "I did" } }], romaji: "shatsu o sentaku shimashita", english: "I washed my shirt." },
      { segments: [{ t: "シャツ", hl: true }, { t: "の" }, { t: "ボタン", g: { romaji: "botan", text: "knoflík", textEn: "button" } }, { t: "が" }, { t: "取", f: "と", g: { romaji: "toreru", text: "upadnout / utrhnout se", textEn: "come off" } }, { t: "れました" }], romaji: "shatsu no botan ga toremashita", english: "A button came off my shirt." },
    ] },
  { emoji: "👖", segments: [{ t: "ズボン" }], romaji: "zubon", english: "pants",
    example: { segments: [{ t: "ズボン", hl: true }, { t: "を" }, { t: "はきます", g: { romaji: "hakimasu", text: "obléct (spodní část)", textEn: "put on (lower body)" } }], romaji: "zubon o hakimasu", english: "I put on pants." },
    examples: [
      { segments: [{ t: "黒", f: "くろ", g: { romaji: "kuroi", text: "černý", textEn: "black" } }, { t: "い" }, { t: "ズボン", hl: true }, { t: "が" }, { t: "欲", f: "ほ", g: { romaji: "hoshii", text: "chtít (mít)", textEn: "want (to have)" } }, { t: "しいです" }], romaji: "kuroi zubon ga hoshii desu", english: "I want black pants." },
      { segments: [{ t: "ズボン", hl: true }, { t: "が" }, { t: "汚", f: "よご", g: { romaji: "yogoreru", text: "ušpinit se", textEn: "get dirty" } }, { t: "れました" }], romaji: "zubon ga yogoremashita", english: "My pants got dirty." },
    ] },
  { emoji: "👞", segments: [{ t: "靴", f: "くつ" }], romaji: "kutsu", english: "shoes",
    example: { segments: [{ t: "靴", f: "くつ", hl: true }, { t: "を" }, { t: "はきます", g: { romaji: "hakimasu", text: "obout", textEn: "put on (shoes)" } }], romaji: "kutsu o hakimasu", english: "I put on shoes." },
    examples: [
      { segments: [{ t: "玄関", f: "げんかん", g: { romaji: "genkan", text: "vstupní chodba (kde se zouvá)", textEn: "entryway (where shoes come off)" } }, { t: "で" }, { t: "靴", f: "くつ", hl: true }, { t: "を" }, { t: "脱", f: "ぬ", g: { romaji: "nugu", text: "zout / svléct", textEn: "take off" } }, { t: "ぎます" }], romaji: "genkan de kutsu o nugimasu", english: "I take off my shoes at the entrance." },
      { segments: [{ t: "その", g: { romaji: "sono", text: "ten", textEn: "that" } }, { t: "靴", f: "くつ", hl: true }, { t: "は" }, { t: "どこ", g: { romaji: "doko", text: "kde", textEn: "where" } }, { t: "で" }, { t: "買", f: "か", g: { romaji: "kau", text: "koupit", textEn: "buy" } }, { t: "いました" }, { t: "か" }], romaji: "sono kutsu wa doko de kaimashita ka", english: "Where did you buy those shoes?" },
    ] },
  { emoji: "🎩", segments: [{ t: "帽子", f: "ぼうし" }], romaji: "boushi", english: "hat",
    example: { segments: [{ t: "帽子", f: "ぼうし", hl: true }, { t: "を" }, { t: "かぶります", g: { romaji: "kaburimasu", text: "nasadit (na hlavu)", textEn: "put on (the head)" } }], romaji: "boushi o kaburimasu", english: "I put on a hat." },
    examples: [
      { segments: [{ t: "帽子", f: "ぼうし", hl: true }, { t: "を" }, { t: "取", f: "と", g: { romaji: "toru", text: "sundat", textEn: "take off" } }, { t: "ってください" }], romaji: "boushi o totte kudasai", english: "Please take off your hat." },
      { segments: [{ t: "風", f: "かぜ", g: { romaji: "kaze", text: "vítr", textEn: "wind" } }, { t: "で" }, { t: "帽子", f: "ぼうし", hl: true }, { t: "が" }, { t: "飛", f: "と", g: { romaji: "tobu", text: "odletět", textEn: "blow away" } }, { t: "びました" }], romaji: "kaze de boushi ga tobimashita", english: "My hat blew away in the wind." },
    ] },
  { emoji: "🧦", segments: [{ t: "靴下", f: "くつした" }], romaji: "kutsushita", english: "socks",
    example: { segments: [{ t: "靴下", f: "くつした", hl: true }, { t: "を" }, { t: "はきます", g: { romaji: "hakimasu", text: "natáhnout (na nohy)", textEn: "pull on (legs/feet)" } }], romaji: "kutsushita o hakimasu", english: "I put on socks." },
    examples: [
      { segments: [{ t: "靴下", f: "くつした", hl: true }, { t: "に" }, { t: "穴", f: "あな", g: { romaji: "ana", text: "díra", textEn: "hole" } }, { t: "が" }, { t: "あります", g: { romaji: "arimasu", text: "být (o věci)", textEn: "be (things)" } }], romaji: "kutsushita ni ana ga arimasu", english: "There is a hole in my sock." },
      { segments: [{ t: "靴下", f: "くつした", hl: true }, { t: "を" }, { t: "二足", f: "にそく", g: { romaji: "nisoku", text: "dva páry", textEn: "two pairs" } }, { t: "買", f: "か", g: { romaji: "kau", text: "koupit", textEn: "buy" } }, { t: "いました" }], romaji: "kutsushita o nisoku kaimashita", english: "I bought two pairs of socks." },
    ] },

  // Emotions & adjectives
  { emoji: "😊", segments: [{ t: "嬉", f: "うれ" }, { t: "しい" }], romaji: "ureshii", english: "happy",
    example: { segments: [{ t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "は" }, { t: "嬉", f: "うれ", hl: true }, { t: "しい", hl: true }, { t: "です" }], romaji: "watashi wa ureshii desu", english: "I am happy." },
    examples: [
      { segments: [{ t: "プレゼント", g: { romaji: "purezento", text: "dárek", textEn: "present" } }, { t: "を" }, { t: "もらって", g: { romaji: "morau", text: "dostat", textEn: "receive" } }, { t: "、" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "嬉", f: "うれ", hl: true }, { t: "しかった", hl: true }, { t: "です" }], romaji: "purezento o moratte, totemo ureshikatta desu", english: "I was very happy to get a present." },
      { segments: [{ t: "妹", f: "いもうと", g: { romaji: "imouto", text: "mladší sestra", textEn: "younger sister" } }, { t: "は" }, { t: "嬉", f: "うれ", hl: true }, { t: "しそう", hl: true }, { t: "です" }], romaji: "imouto wa ureshisou desu", english: "My younger sister looks happy." },
    ] },
  { emoji: "😢", segments: [{ t: "悲", f: "かな" }, { t: "しい" }], romaji: "kanashii", english: "sad",
    example: { segments: [{ t: "映画", f: "えいが", g: { romaji: "eiga", text: "film", textEn: "movie" } }, { t: "が" }, { t: "悲", f: "かな", hl: true }, { t: "しい", hl: true }, { t: "です" }], romaji: "eiga ga kanashii desu", english: "The movie is sad." },
    examples: [
      { segments: [{ t: "悲", f: "かな", hl: true }, { t: "しい", hl: true }, { t: "歌", f: "うた", g: { romaji: "uta", text: "píseň", textEn: "song" } }, { t: "が" }, { t: "好", f: "す", g: { romaji: "suki", text: "mít rád", textEn: "like" } }, { t: "きです" }], romaji: "kanashii uta ga suki desu", english: "I like sad songs." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "は" }, { t: "少", f: "すこ", g: { romaji: "sukoshi", text: "trochu", textEn: "a little" } }, { t: "し" }, { t: "悲", f: "かな", hl: true }, { t: "しかった", hl: true }, { t: "です" }], romaji: "kinou wa sukoshi kanashikatta desu", english: "I was a little sad yesterday." },
    ] },
  { emoji: "😄", segments: [{ t: "楽", f: "たの" }, { t: "しい" }], romaji: "tanoshii", english: "fun",
    example: { segments: [{ t: "パーティー", g: { romaji: "paatii", text: "večírek", textEn: "party" } }, { t: "は" }, { t: "楽", f: "たの", hl: true }, { t: "しい", hl: true }, { t: "です" }], romaji: "paatii wa tanoshii desu", english: "The party is fun." },
    examples: [
      { segments: [{ t: "日本語", f: "にほんご", g: { romaji: "nihongo", text: "japonština", textEn: "Japanese (language)" } }, { t: "の" }, { t: "勉強", f: "べんきょう", g: { romaji: "benkyou", text: "studium", textEn: "study" } }, { t: "は" }, { t: "楽", f: "たの", hl: true }, { t: "しい", hl: true }, { t: "です" }, { t: "か" }], romaji: "nihongo no benkyou wa tanoshii desu ka", english: "Is studying Japanese fun?" },
      { segments: [{ t: "旅行", f: "りょこう", g: { romaji: "ryokou", text: "výlet / cesta", textEn: "trip / journey" } }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "楽", f: "たの", hl: true }, { t: "しかった", hl: true }, { t: "です" }], romaji: "ryokou wa totemo tanoshikatta desu", english: "The trip was a lot of fun." },
    ] },
  { emoji: "😴", segments: [{ t: "疲", f: "つか" }, { t: "れた" }], romaji: "tsukareta", english: "tired",
    example: { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "疲", f: "つか", hl: true }, { t: "れました", hl: true }], romaji: "kyou wa tsukaremashita", english: "I got tired today." },
    examples: [
      { segments: [{ t: "疲", f: "つか", hl: true }, { t: "れた", hl: true }, { t: "から" }, { t: "、" }, { t: "早", f: "はや", g: { romaji: "hayaku", text: "brzy", textEn: "early / soon" } }, { t: "く" }, { t: "寝", f: "ね", g: { romaji: "neru", text: "jít spát", textEn: "go to bed" } }, { t: "ます" }], romaji: "tsukareta kara, hayaku nemasu", english: "I'm tired, so I'll go to bed early." },
      { segments: [{ t: "疲", f: "つか", hl: true }, { t: "れています", hl: true }, { t: "か" }], romaji: "tsukarete imasu ka", english: "Are you tired?" },
    ] },
  { emoji: "😍", segments: [{ t: "大好", f: "だいす" }, { t: "き" }], romaji: "daisuki", english: "love (like a lot)",
    example: { segments: [{ t: "猫", f: "ねこ", g: { romaji: "neko", text: "kočka", textEn: "cat" } }, { t: "が" }, { t: "大好", f: "だいす", hl: true }, { t: "き", hl: true }, { t: "です" }], romaji: "neko ga daisuki desu", english: "I love cats." },
    examples: [
      { segments: [{ t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "の" }, { t: "大好", f: "だいす", hl: true }, { t: "きな", hl: true }, { t: "食べ物", f: "たべもの", g: { romaji: "tabemono", text: "jídlo", textEn: "food" } }, { t: "は" }, { t: "ラーメン", g: { romaji: "raamen", text: "rámen", textEn: "ramen" } }, { t: "です" }], romaji: "watashi no daisuki na tabemono wa raamen desu", english: "My favorite food is ramen." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "歌", f: "うた", g: { romaji: "uta", text: "píseň", textEn: "song" } }, { t: "が" }, { t: "大好", f: "だいす", hl: true }, { t: "き", hl: true }, { t: "に" }, { t: "なりました", g: { romaji: "narimashita", text: "stalo se", textEn: "became" } }], romaji: "kono uta ga daisuki ni narimashita", english: "I've come to love this song." },
    ] },
  { emoji: "😋", segments: [{ t: "美味", f: "おい" }, { t: "しい" }], romaji: "oishii", english: "delicious",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "寿司", f: "すし", g: { romaji: "sushi", text: "suši", textEn: "sushi" } }, { t: "は" }, { t: "美味", f: "おい", hl: true }, { t: "しい", hl: true }, { t: "です" }], romaji: "kono sushi wa oishii desu", english: "This sushi is delicious." },
    examples: [
      { segments: [{ t: "美味", f: "おい", hl: true }, { t: "しい", hl: true }, { t: "レストラン", g: { romaji: "resutoran", text: "restaurace", textEn: "restaurant" } }, { t: "を" }, { t: "知", f: "し", g: { romaji: "shiru", text: "znát", textEn: "know" } }, { t: "っています" }, { t: "か" }], romaji: "oishii resutoran o shitte imasu ka", english: "Do you know a restaurant with delicious food?" },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "の" }, { t: "料理", f: "りょうり", g: { romaji: "ryouri", text: "jídlo", textEn: "food" } }, { t: "は" }, { t: "あまり", g: { romaji: "amari", text: "moc ne (se záporem)", textEn: "not much (with negative)" } }, { t: "美味", f: "おい", hl: true }, { t: "しくなかった", hl: true }, { t: "です" }], romaji: "kinou no ryouri wa amari oishikunakatta desu", english: "Yesterday's food wasn't very tasty." },
    ] },
  { emoji: "🥰", segments: [{ t: "かわいい" }], romaji: "kawaii", english: "cute",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "犬", f: "いぬ", g: { romaji: "inu", text: "pes", textEn: "dog" } }, { t: "は" }, { t: "かわいい", hl: true }, { t: "です" }], romaji: "kono inu wa kawaii desu", english: "This dog is cute." },
    examples: [
      { segments: [{ t: "どの", g: { romaji: "dono", text: "který", textEn: "which" } }, { t: "猫", f: "ねこ", g: { romaji: "neko", text: "kočka", textEn: "cat" } }, { t: "が" }, { t: "一番", f: "いちばん", g: { romaji: "ichiban", text: "nej-", textEn: "most (superlative)" } }, { t: "かわいい", hl: true }, { t: "です" }, { t: "か" }], romaji: "dono neko ga ichiban kawaii desu ka", english: "Which cat is the cutest?" },
      { segments: [{ t: "子犬", f: "こいぬ", g: { romaji: "koinu", text: "štěně", textEn: "puppy" } }, { t: "が" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "かわいかった", hl: true }, { t: "です" }], romaji: "koinu ga totemo kawaikatta desu", english: "The puppy was very cute." },
    ] },
  { emoji: "😎", segments: [{ t: "かっこいい" }], romaji: "kakkoii", english: "cool",
    example: { segments: [{ t: "あの", g: { romaji: "ano", text: "tamten", textEn: "that (over there)" } }, { t: "人", f: "ひと", g: { romaji: "hito", text: "člověk", textEn: "person" } }, { t: "は" }, { t: "かっこいい", hl: true }, { t: "です" }], romaji: "ano hito wa kakkoii desu", english: "That person is cool." },
    examples: [
      { segments: [{ t: "かっこいい", hl: true }, { t: "車", f: "くるま", g: { romaji: "kuruma", text: "auto", textEn: "car" } }, { t: "です" }, { t: "ね" }], romaji: "kakkoii kuruma desu ne", english: "What a cool car!" },
      { segments: [{ t: "兄", f: "あに", g: { romaji: "ani", text: "starší bratr", textEn: "older brother" } }, { t: "は" }, { t: "昔", f: "むかし", g: { romaji: "mukashi", text: "dříve / kdysi", textEn: "long ago / once" } }, { t: "、" }, { t: "かっこよかった", hl: true }, { t: "です" }], romaji: "ani wa mukashi, kakkoyokatta desu", english: "My older brother used to be cool." },
    ] },
  { emoji: "😱", segments: [{ t: "怖", f: "こわ" }, { t: "い" }], romaji: "kowai", english: "scary",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "映画", f: "えいが", g: { romaji: "eiga", text: "film", textEn: "movie" } }, { t: "は" }, { t: "怖", f: "こわ", hl: true }, { t: "い", hl: true }, { t: "です" }], romaji: "kono eiga wa kowai desu", english: "This movie is scary." },
    examples: [
      { segments: [{ t: "怖", f: "こわ", hl: true }, { t: "い", hl: true }, { t: "夢", f: "ゆめ", g: { romaji: "yume", text: "sen", textEn: "dream" } }, { t: "を" }, { t: "見", f: "み", g: { romaji: "miru", text: "mít (sen)", textEn: "have (a dream)" } }, { t: "ました" }], romaji: "kowai yume o mimashita", english: "I had a scary dream." },
      { segments: [{ t: "暗", f: "くら", g: { romaji: "kurai", text: "tmavý", textEn: "dark" } }, { t: "い" }, { t: "所", f: "ところ", g: { romaji: "tokoro", text: "místo", textEn: "place" } }, { t: "は" }, { t: "怖", f: "こわ", hl: true }, { t: "くない", hl: true }, { t: "です" }, { t: "か" }], romaji: "kurai tokoro wa kowakunai desu ka", english: "Aren't you scared of dark places?" },
    ] },

  // School & work
  { emoji: "📖", segments: [{ t: "勉強", f: "べんきょう" }], romaji: "benkyou", english: "study",
    example: { segments: [{ t: "日本語", f: "にほんご", g: { romaji: "nihongo", text: "japonština", textEn: "Japanese (language)" } }, { t: "を" }, { t: "勉強", f: "べんきょう", hl: true }, { t: "します" }], romaji: "nihongo o benkyou shimasu", english: "I study Japanese." },
    examples: [
      { segments: [{ t: "図書館", f: "としょかん", g: { romaji: "toshokan", text: "knihovna", textEn: "library" } }, { t: "で" }, { t: "勉強", f: "べんきょう", hl: true }, { t: "しましょう", g: { romaji: "shimashou", text: "udělejme", textEn: "let's do" } }], romaji: "toshokan de benkyou shimashou", english: "Let's study at the library." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "は" }, { t: "ぜんぜん", g: { romaji: "zenzen", text: "vůbec (se záporem)", textEn: "(not) at all" } }, { t: "勉強", f: "べんきょう", hl: true }, { t: "しませんでした", g: { romaji: "shimasen deshita", text: "nedělal(a) jsem", textEn: "I did not do" } }], romaji: "kinou wa zenzen benkyou shimasen deshita", english: "I didn't study at all yesterday." },
    ] },
  { emoji: "📝", segments: [{ t: "宿題", f: "しゅくだい" }], romaji: "shukudai", english: "homework",
    example: { segments: [{ t: "宿題", f: "しゅくだい", hl: true }, { t: "を" }, { t: "します" }], romaji: "shukudai o shimasu", english: "I do homework." },
    examples: [
      { segments: [{ t: "宿題", f: "しゅくだい", hl: true }, { t: "は" }, { t: "もう", g: { romaji: "mou", text: "už", textEn: "already" } }, { t: "終", f: "お", g: { romaji: "owaru", text: "skončit", textEn: "end" } }, { t: "わりました" }, { t: "か" }], romaji: "shukudai wa mou owarimashita ka", english: "Have you finished your homework yet?" },
      { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "宿題", f: "しゅくだい", hl: true }, { t: "が" }, { t: "たくさん", g: { romaji: "takusan", text: "hodně", textEn: "a lot / many" } }, { t: "あります", g: { romaji: "arimasu", text: "mít / být", textEn: "have / be" } }], romaji: "kyou wa shukudai ga takusan arimasu", english: "I have a lot of homework today." },
    ] },
  { emoji: "🏢", segments: [{ t: "会社", f: "かいしゃ" }], romaji: "kaisha", english: "company",
    example: { segments: [{ t: "会社", f: "かいしゃ", hl: true }, { t: "で" }, { t: "働", f: "はたら" }, { t: "きます" }], romaji: "kaisha de hatarakimasu", english: "I work at a company." },
    examples: [
      { segments: [{ t: "会社", f: "かいしゃ", hl: true }, { t: "は" }, { t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží / stanice", textEn: "station" } }, { t: "から" }, { t: "近", f: "ちか", g: { romaji: "chikai", text: "blízko", textEn: "near / nearby" } }, { t: "いです" }], romaji: "kaisha wa eki kara chikai desu", english: "My company is close to the station." },
      { segments: [{ t: "兄", f: "あに", g: { romaji: "ani", text: "starší bratr", textEn: "older brother" } }, { t: "は" }, { t: "会社", f: "かいしゃ", hl: true }, { t: "を" }, { t: "休", f: "やす", g: { romaji: "yasumu", text: "vzít si volno", textEn: "take time off" } }, { t: "みました" }], romaji: "ani wa kaisha o yasumimashita", english: "My older brother took the day off work." },
    ] },
  { emoji: "💼", segments: [{ t: "仕事", f: "しごと" }], romaji: "shigoto", english: "work / job",
    example: { segments: [{ t: "仕事", f: "しごと", hl: true }, { t: "が" }, { t: "忙", f: "いそが" }, { t: "しいです" }], romaji: "shigoto ga isogashii desu", english: "Work is busy." },
    examples: [
      { segments: [{ t: "お" }, { t: "仕事", f: "しごと", hl: true }, { t: "は" }, { t: "何", f: "なん", g: { romaji: "nan", text: "co", textEn: "what" } }, { t: "です" }, { t: "か" }], romaji: "oshigoto wa nan desu ka", english: "What do you do for a living?" },
      { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "六時", f: "ろくじ", g: { romaji: "rokuji", text: "šest hodin", textEn: "six o'clock" } }, { t: "に" }, { t: "仕事", f: "しごと", hl: true }, { t: "が" }, { t: "終", f: "お", g: { romaji: "owaru", text: "skončit", textEn: "end" } }, { t: "わります" }], romaji: "kyou wa rokuji ni shigoto ga owarimasu", english: "Today work ends at six." },
    ] },
  { emoji: "🧑", segments: [{ t: "友達", f: "ともだち" }], romaji: "tomodachi", english: "friend",
    example: { segments: [{ t: "友達", f: "ともだち", hl: true }, { t: "と" }, { t: "遊", f: "あそ" }, { t: "びます" }], romaji: "tomodachi to asobimasu", english: "I play with a friend." },
    examples: [
      { segments: [{ t: "友達", f: "ともだち", hl: true }, { t: "が" }, { t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "から" }, { t: "来", f: "き", g: { romaji: "kuru", text: "přijít / přijet", textEn: "come" } }, { t: "ました" }], romaji: "tomodachi ga nihon kara kimashita", english: "A friend came from Japan." },
      { segments: [{ t: "新", f: "あたら", g: { romaji: "atarashii", text: "nový", textEn: "new" } }, { t: "しい" }, { t: "友達", f: "ともだち", hl: true }, { t: "が" }, { t: "できました", g: { romaji: "dekimashita", text: "získal(a) jsem / vzniklo", textEn: "I made / came about" } }], romaji: "atarashii tomodachi ga dekimashita", english: "I made a new friend." },
    ] },

  // Verbs (dictionary form). No emoji — the front falls back to the English meaning.
  { segments: [{ t: "食", f: "た" }, { t: "べる" }], romaji: "taberu", english: "to eat",
    example: { segments: [{ t: "りんご", g: { romaji: "ringo", text: "jablko", textEn: "apple" } }, { t: "を" }, { t: "食", f: "た", hl: true }, { t: "べます", hl: true }], romaji: "ringo o tabemasu", english: "I eat an apple." },
    examples: [
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "すし", g: { romaji: "sushi", text: "suši", textEn: "sushi" } }, { t: "を" }, { t: "食", f: "た", hl: true }, { t: "べました", hl: true }], romaji: "kinou sushi o tabemashita", english: "I ate sushi yesterday." },
      { segments: [{ t: "肉", f: "にく", g: { romaji: "niku", text: "maso", textEn: "meat" } }, { t: "は" }, { t: "食", f: "た", hl: true }, { t: "べません", hl: true }], romaji: "niku wa tabemasen", english: "I don't eat meat." },
    ] },
  { segments: [{ t: "飲", f: "の" }, { t: "む" }], romaji: "nomu", english: "to drink",
    example: { segments: [{ t: "水", f: "みず", g: { romaji: "mizu", text: "voda", textEn: "water" } }, { t: "を" }, { t: "飲", f: "の", hl: true }, { t: "みます", hl: true }], romaji: "mizu o nomimasu", english: "I drink water." },
    examples: [
      { segments: [{ t: "一緒", f: "いっしょ", g: { romaji: "issho", text: "spolu", textEn: "together" } }, { t: "に" }, { t: "お" }, { t: "茶", f: "ちゃ", g: { romaji: "ocha", text: "čaj", textEn: "tea" } }, { t: "を" }, { t: "飲", f: "の", hl: true }, { t: "みましょう", hl: true }], romaji: "issho ni ocha o nomimashou", english: "Let's drink tea together." },
      { segments: [{ t: "冷", f: "つめ", g: { romaji: "tsumetai", text: "studený", textEn: "cold" } }, { t: "たい" }, { t: "ジュース", g: { romaji: "juusu", text: "džus", textEn: "juice" } }, { t: "が" }, { t: "飲", f: "の", hl: true }, { t: "みたい", hl: true }, { t: "です" }], romaji: "tsumetai juusu ga nomitai desu", english: "I want to drink cold juice." },
    ] },
  { segments: [{ t: "行", f: "い" }, { t: "く" }], romaji: "iku", english: "to go",
    example: { segments: [{ t: "学校", f: "がっこう", g: { romaji: "gakkou", text: "škola", textEn: "school" } }, { t: "へ" }, { t: "行", f: "い", hl: true }, { t: "きます", hl: true }], romaji: "gakkou e ikimasu", english: "I go to school." },
    examples: [
      { segments: [{ t: "週末", f: "しゅうまつ", g: { romaji: "shuumatsu", text: "víkend", textEn: "weekend" } }, { t: "に" }, { t: "海", f: "うみ", g: { romaji: "umi", text: "moře", textEn: "sea" } }, { t: "へ" }, { t: "行", f: "い", hl: true }, { t: "きました", hl: true }], romaji: "shuumatsu ni umi e ikimashita", english: "I went to the sea on the weekend." },
      { segments: [{ t: "明日", f: "あした", g: { romaji: "ashita", text: "zítra", textEn: "tomorrow" } }, { t: "、" }, { t: "一緒", f: "いっしょ", g: { romaji: "issho", text: "spolu", textEn: "together" } }, { t: "に" }, { t: "行", f: "い", hl: true }, { t: "きません", hl: true }, { t: "か" }], romaji: "ashita, issho ni ikimasen ka", english: "Shall we go together tomorrow?" },
    ] },
  { segments: [{ t: "来", f: "く" }, { t: "る" }], romaji: "kuru", english: "to come",
    example: { segments: [{ t: "友達", f: "ともだち", g: { romaji: "tomodachi", text: "kamarád", textEn: "friend" } }, { t: "が" }, { t: "来", f: "き", hl: true }, { t: "ます", hl: true }], romaji: "tomodachi ga kimasu", english: "A friend comes." },
    examples: [
      { segments: [{ t: "母", f: "はは", g: { romaji: "haha", text: "maminka", textEn: "mom" } }, { t: "が" }, { t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "に" }, { t: "来", f: "き", hl: true }, { t: "ました", hl: true }], romaji: "haha ga nihon ni kimashita", english: "My mother came to Japan." },
      { segments: [{ t: "また", g: { romaji: "mata", text: "znovu", textEn: "again" } }, { t: "来", f: "き", hl: true }, { t: "て", hl: true }, { t: "ください" }], romaji: "mata kite kudasai", english: "Please come again." },
    ] },
  { segments: [{ t: "見", f: "み" }, { t: "る" }], romaji: "miru", english: "to see / watch",
    example: { segments: [{ t: "映画", f: "えいが", g: { romaji: "eiga", text: "film", textEn: "movie" } }, { t: "を" }, { t: "見", f: "み", hl: true }, { t: "ます", hl: true }], romaji: "eiga o mimasu", english: "I watch a movie." },
    examples: [
      { segments: [{ t: "毎晩", f: "まいばん", g: { romaji: "maiban", text: "každý večer", textEn: "every evening" } }, { t: "ニュース", g: { romaji: "nyuusu", text: "zprávy", textEn: "news" } }, { t: "を" }, { t: "見", f: "み", hl: true }, { t: "ます", hl: true }], romaji: "maiban nyuusu o mimasu", english: "I watch the news every evening." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tato", textEn: "this" } }, { t: "写真", f: "しゃしん", g: { romaji: "shashin", text: "fotka", textEn: "photo" } }, { t: "を" }, { t: "見", f: "み", hl: true }, { t: "て", hl: true }, { t: "ください" }], romaji: "kono shashin o mite kudasai", english: "Please look at this photo." },
    ] },
  { segments: [{ t: "聞", f: "き" }, { t: "く" }], romaji: "kiku", english: "to listen / ask",
    example: { segments: [{ t: "音楽", f: "おんがく", g: { romaji: "ongaku", text: "hudba", textEn: "music" } }, { t: "を" }, { t: "聞", f: "き", hl: true }, { t: "きます", hl: true }], romaji: "ongaku o kikimasu", english: "I listen to music." },
    examples: [
      { segments: [{ t: "先生", f: "せんせい", g: { romaji: "sensei", text: "učitel", textEn: "teacher" } }, { t: "に" }, { t: "聞", f: "き", hl: true }, { t: "きました", hl: true }], romaji: "sensei ni kikimashita", english: "I asked the teacher." },
      { segments: [{ t: "毎朝", f: "まいあさ", g: { romaji: "maiasa", text: "každé ráno", textEn: "every morning" } }, { t: "ラジオ", g: { romaji: "rajio", text: "rádio", textEn: "radio" } }, { t: "を" }, { t: "聞", f: "き", hl: true }, { t: "いています", hl: true }], romaji: "maiasa rajio o kiite imasu", english: "I listen to the radio every morning." },
    ] },
  { segments: [{ t: "読", f: "よ" }, { t: "む" }], romaji: "yomu", english: "to read",
    example: { segments: [{ t: "本", f: "ほん", g: { romaji: "hon", text: "kniha", textEn: "book" } }, { t: "を" }, { t: "読", f: "よ", hl: true }, { t: "みます", hl: true }], romaji: "hon o yomimasu", english: "I read a book." },
    examples: [
      { segments: [{ t: "電車", f: "でんしゃ", g: { romaji: "densha", text: "vlak", textEn: "train" } }, { t: "で" }, { t: "新聞", f: "しんぶん", g: { romaji: "shinbun", text: "noviny", textEn: "newspaper" } }, { t: "を" }, { t: "読", f: "よ", hl: true }, { t: "みました", hl: true }], romaji: "densha de shinbun o yomimashita", english: "I read the newspaper on the train." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "漢字", f: "かんじ", g: { romaji: "kanji", text: "znak kandži", textEn: "kanji character" } }, { t: "が" }, { t: "読", f: "よ", hl: true }, { t: "めません", hl: true }], romaji: "kono kanji ga yomemasen", english: "I can't read this kanji." },
    ] },
  { segments: [{ t: "書", f: "か" }, { t: "く" }], romaji: "kaku", english: "to write",
    example: { segments: [{ t: "手紙", f: "てがみ", g: { romaji: "tegami", text: "dopis", textEn: "letter" } }, { t: "を" }, { t: "書", f: "か", hl: true }, { t: "きます", hl: true }], romaji: "tegami o kakimasu", english: "I write a letter." },
    examples: [
      { segments: [{ t: "ここ", g: { romaji: "koko", text: "sem", textEn: "here" } }, { t: "に" }, { t: "名前", f: "なまえ", g: { romaji: "namae", text: "jméno", textEn: "name" } }, { t: "を" }, { t: "書", f: "か", hl: true }, { t: "いて", hl: true }, { t: "ください" }], romaji: "koko ni namae o kaite kudasai", english: "Please write your name here." },
      { segments: [{ t: "毎日", f: "まいにち", g: { romaji: "mainichi", text: "každý den", textEn: "every day" } }, { t: "日記", f: "にっき", g: { romaji: "nikki", text: "deník", textEn: "diary" } }, { t: "を" }, { t: "書", f: "か", hl: true }, { t: "いています", hl: true }], romaji: "mainichi nikki o kaite imasu", english: "I write in a diary every day." },
    ] },
  { segments: [{ t: "話", f: "はな" }, { t: "す" }], romaji: "hanasu", english: "to speak",
    example: { segments: [{ t: "日本語", f: "にほんご", g: { romaji: "nihongo", text: "japonština", textEn: "Japanese (language)" } }, { t: "を" }, { t: "話", f: "はな", hl: true }, { t: "します", hl: true }], romaji: "nihongo o hanashimasu", english: "I speak Japanese." },
    examples: [
      { segments: [{ t: "もっと", g: { romaji: "motto", text: "víc", textEn: "more" } }, { t: "ゆっくり", g: { romaji: "yukkuri", text: "pomalu", textEn: "slowly" } }, { t: "話", f: "はな", hl: true }, { t: "して", hl: true }, { t: "ください" }], romaji: "motto yukkuri hanashite kudasai", english: "Please speak more slowly." },
      { segments: [{ t: "父", f: "ちち", g: { romaji: "chichi", text: "táta", textEn: "dad" } }, { t: "と" }, { t: "電話", f: "でんわ", g: { romaji: "denwa", text: "telefon", textEn: "phone" } }, { t: "で" }, { t: "話", f: "はな", hl: true }, { t: "しました", hl: true }], romaji: "chichi to denwa de hanashimashita", english: "I talked with my father on the phone." },
    ] },
  { segments: [{ t: "買", f: "か" }, { t: "う" }], romaji: "kau", english: "to buy",
    example: { segments: [{ t: "野菜", f: "やさい", g: { romaji: "yasai", text: "zelenina", textEn: "vegetables" } }, { t: "を" }, { t: "買", f: "か", hl: true }, { t: "います", hl: true }], romaji: "yasai o kaimasu", english: "I buy vegetables." },
    examples: [
      { segments: [{ t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží", textEn: "station" } }, { t: "で" }, { t: "切符", f: "きっぷ", g: { romaji: "kippu", text: "jízdenka", textEn: "ticket" } }, { t: "を" }, { t: "買", f: "か", hl: true }, { t: "いました", hl: true }], romaji: "eki de kippu o kaimashita", english: "I bought a ticket at the station." },
      { segments: [{ t: "新", f: "あたら", g: { romaji: "atarashii", text: "nový", textEn: "new" } }, { t: "しい" }, { t: "靴", f: "くつ", g: { romaji: "kutsu", text: "boty", textEn: "shoes" } }, { t: "が" }, { t: "買", f: "か", hl: true }, { t: "いたい", hl: true }, { t: "です" }], romaji: "atarashii kutsu ga kaitai desu", english: "I want to buy new shoes." },
    ] },
  { segments: [{ t: "する" }], romaji: "suru", english: "to do",
    example: { segments: [{ t: "宿題", f: "しゅくだい", g: { romaji: "shukudai", text: "úkol", textEn: "homework" } }, { t: "を" }, { t: "します", hl: true }], romaji: "shukudai o shimasu", english: "I do homework." },
    examples: [
      { segments: [{ t: "週末", f: "しゅうまつ", g: { romaji: "shuumatsu", text: "víkend", textEn: "weekend" } }, { t: "に" }, { t: "テニス", g: { romaji: "tenisu", text: "tenis", textEn: "tennis" } }, { t: "を" }, { t: "しました", hl: true }], romaji: "shuumatsu ni tenisu o shimashita", english: "I played tennis on the weekend." },
      { segments: [{ t: "一緒", f: "いっしょ", g: { romaji: "issho", text: "spolu", textEn: "together" } }, { t: "に" }, { t: "勉強", f: "べんきょう", g: { romaji: "benkyou", text: "studium", textEn: "study" } }, { t: "しましょう", hl: true }], romaji: "issho ni benkyou shimashou", english: "Let's study together." },
    ] },
  { segments: [{ t: "作", f: "つく" }, { t: "る" }], romaji: "tsukuru", english: "to make",
    example: { segments: [{ t: "料理", f: "りょうり", g: { romaji: "ryouri", text: "jídlo / vaření", textEn: "food / cooking" } }, { t: "を" }, { t: "作", f: "つく", hl: true }, { t: "ります", hl: true }], romaji: "ryouri o tsukurimasu", english: "I make food." },
    examples: [
      { segments: [{ t: "母", f: "はは", g: { romaji: "haha", text: "maminka", textEn: "mom" } }, { t: "が" }, { t: "ケーキ", g: { romaji: "keeki", text: "dort", textEn: "cake" } }, { t: "を" }, { t: "作", f: "つく", hl: true }, { t: "りました", hl: true }], romaji: "haha ga keeki o tsukurimashita", english: "My mother made a cake." },
      { segments: [{ t: "今晩", f: "こんばん", g: { romaji: "konban", text: "dnes večer", textEn: "tonight" } }, { t: "カレー", g: { romaji: "karee", text: "kari", textEn: "curry" } }, { t: "を" }, { t: "作", f: "つく", hl: true }, { t: "りましょう", hl: true }], romaji: "konban karee o tsukurimashou", english: "Let's make curry tonight." },
    ] },
  { segments: [{ t: "寝", f: "ね" }, { t: "る" }], romaji: "neru", english: "to sleep",
    example: { segments: [{ t: "早", f: "はや", g: { romaji: "hayaku", text: "brzy", textEn: "early / soon" } }, { t: "く" }, { t: "寝", f: "ね", hl: true }, { t: "ます", hl: true }], romaji: "hayaku nemasu", english: "I sleep early." },
    examples: [
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "は" }, { t: "十時", f: "じゅうじ", g: { romaji: "juuji", text: "deset hodin", textEn: "ten o'clock" } }, { t: "に" }, { t: "寝", f: "ね", hl: true }, { t: "ました", hl: true }], romaji: "kinou wa juuji ni nemashita", english: "Yesterday I went to bed at ten." },
      { segments: [{ t: "赤", f: "あか", g: { romaji: "akachan", text: "miminko", textEn: "baby" } }, { t: "ちゃん", g: { romaji: "akachan", text: "miminko", textEn: "baby" } }, { t: "が" }, { t: "寝", f: "ね", hl: true }, { t: "ています", hl: true }], romaji: "akachan ga nete imasu", english: "The baby is sleeping." },
    ] },
  { segments: [{ t: "起", f: "お" }, { t: "きる" }], romaji: "okiru", english: "to wake up",
    example: { segments: [{ t: "朝", f: "あさ", g: { romaji: "asa", text: "ráno", textEn: "morning" } }, { t: "早", f: "はや", g: { romaji: "hayaku", text: "brzy", textEn: "early / soon" } }, { t: "く" }, { t: "起", f: "お", hl: true }, { t: "きます", hl: true }], romaji: "asa hayaku okimasu", english: "I wake up early in the morning." },
    examples: [
      { segments: [{ t: "今朝", f: "けさ", g: { romaji: "kesa", text: "dnes ráno", textEn: "this morning" } }, { t: "は" }, { t: "六時", f: "ろくじ", g: { romaji: "rokuji", text: "šest hodin", textEn: "six o'clock" } }, { t: "に" }, { t: "起", f: "お", hl: true }, { t: "きました", hl: true }], romaji: "kesa wa rokuji ni okimashita", english: "I woke up at six this morning." },
      { segments: [{ t: "早", f: "はや", g: { romaji: "hayaku", text: "brzy", textEn: "early / soon" } }, { t: "く" }, { t: "起", f: "お", hl: true }, { t: "きて", hl: true }, { t: "ください" }], romaji: "hayaku okite kudasai", english: "Please get up early." },
    ] },
  { segments: [{ t: "待", f: "ま" }, { t: "つ" }], romaji: "matsu", english: "to wait",
    example: { segments: [{ t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží", textEn: "station" } }, { t: "で" }, { t: "待", f: "ま", hl: true }, { t: "ちます", hl: true }], romaji: "eki de machimasu", english: "I wait at the station." },
    examples: [
      { segments: [{ t: "ちょっと", g: { romaji: "chotto", text: "chvilku", textEn: "a moment" } }, { t: "待", f: "ま", hl: true }, { t: "って", hl: true }, { t: "ください" }], romaji: "chotto matte kudasai", english: "Please wait a moment." },
      { segments: [{ t: "一時間", f: "いちじかん", g: { romaji: "ichijikan", text: "hodinu", textEn: "for an hour" } }, { t: "待", f: "ま", hl: true }, { t: "ちました", hl: true }], romaji: "ichijikan machimashita", english: "I waited for an hour." },
    ] },
  { segments: [{ t: "会", f: "あ" }, { t: "う" }], romaji: "au", english: "to meet",
    example: { segments: [{ t: "友達", f: "ともだち", g: { romaji: "tomodachi", text: "kamarád", textEn: "friend" } }, { t: "に" }, { t: "会", f: "あ", hl: true }, { t: "います", hl: true }], romaji: "tomodachi ni aimasu", english: "I meet a friend." },
    examples: [
      { segments: [{ t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží", textEn: "station" } }, { t: "で" }, { t: "先生", f: "せんせい", g: { romaji: "sensei", text: "učitel", textEn: "teacher" } }, { t: "に" }, { t: "会", f: "あ", hl: true }, { t: "いました", hl: true }], romaji: "eki de sensei ni aimashita", english: "I met my teacher at the station." },
      { segments: [{ t: "また", g: { romaji: "mata", text: "znovu", textEn: "again" } }, { t: "明日", f: "あした", g: { romaji: "ashita", text: "zítra", textEn: "tomorrow" } }, { t: "会", f: "あ", hl: true }, { t: "いましょう", hl: true }], romaji: "mata ashita aimashou", english: "Let's meet again tomorrow." },
    ] },
  { segments: [{ t: "分", f: "わ" }, { t: "かる" }], romaji: "wakaru", english: "to understand",
    example: { segments: [{ t: "意味", f: "いみ", g: { romaji: "imi", text: "význam", textEn: "meaning" } }, { t: "が" }, { t: "分", f: "わ", hl: true }, { t: "かります", hl: true }], romaji: "imi ga wakarimasu", english: "I understand the meaning." },
    examples: [
      { segments: [{ t: "すみません", g: { romaji: "sumimasen", text: "promiňte", textEn: "excuse me" } }, { t: "、" }, { t: "よく", g: { romaji: "yoku", text: "dobře", textEn: "well" } }, { t: "分", f: "わ", hl: true }, { t: "かりません", hl: true }], romaji: "sumimasen, yoku wakarimasen", english: "Sorry, I don't really understand." },
      { segments: [{ t: "先生", f: "せんせい", g: { romaji: "sensei", text: "učitel", textEn: "teacher" } }, { t: "の" }, { t: "説明", f: "せつめい", g: { romaji: "setsumei", text: "vysvětlení", textEn: "explanation" } }, { t: "が" }, { t: "分", f: "わ", hl: true }, { t: "かりました", hl: true }], romaji: "sensei no setsumei ga wakarimashita", english: "I understood the teacher's explanation." },
    ] },
  { segments: [{ t: "知", f: "し" }, { t: "る" }], romaji: "shiru", english: "to know",
    example: { segments: [{ t: "答", f: "こた", g: { romaji: "kotae", text: "odpověď", textEn: "answer" } }, { t: "え" }, { t: "を" }, { t: "知", f: "し", hl: true }, { t: "っています", hl: true }], romaji: "kotae o shitte imasu", english: "I know the answer." },
    examples: [
      { segments: [{ t: "あの", g: { romaji: "ano", text: "tamten", textEn: "that (over there)" } }, { t: "人", f: "ひと", g: { romaji: "hito", text: "člověk", textEn: "person" } }, { t: "を" }, { t: "知", f: "し", hl: true }, { t: "っています", hl: true }, { t: "か" }], romaji: "ano hito o shitte imasu ka", english: "Do you know that person?" },
      { segments: [{ t: "その", g: { romaji: "sono", text: "ta", textEn: "that" } }, { t: "ニュース", g: { romaji: "nyuusu", text: "zprávy", textEn: "news" } }, { t: "を" }, { t: "知", f: "し", hl: true }, { t: "りませんでした", hl: true }], romaji: "sono nyuusu o shirimasen deshita", english: "I didn't know about that news." },
    ] },
  { segments: [{ t: "思", f: "おも" }, { t: "う" }], romaji: "omou", english: "to think",
    example: { segments: [{ t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "は" }, { t: "そう", g: { romaji: "sou", text: "tak", textEn: "so / well then" } }, { t: "思", f: "おも", hl: true }, { t: "います", hl: true }], romaji: "watashi wa sou omoimasu", english: "I think so." },
    examples: [
      { segments: [{ t: "明日", f: "あした", g: { romaji: "ashita", text: "zítra", textEn: "tomorrow" } }, { t: "は" }, { t: "雨", f: "あめ", g: { romaji: "ame", text: "déšť", textEn: "rain" } }, { t: "だと", g: { romaji: "da to", text: "že (bude)", textEn: "that (it will be)" } }, { t: "思", f: "おも", hl: true }, { t: "います", hl: true }], romaji: "ashita wa ame da to omoimasu", english: "I think it will rain tomorrow." },
      { segments: [{ t: "どう", g: { romaji: "dou", text: "jak", textEn: "how" } }, { t: "思", f: "おも", hl: true }, { t: "います", hl: true }, { t: "か" }], romaji: "dou omoimasu ka", english: "What do you think?" },
    ] },
  { segments: [{ t: "言", f: "い" }, { t: "う" }], romaji: "iu", english: "to say",
    example: { segments: [{ t: "名前", f: "なまえ", g: { romaji: "namae", text: "jméno", textEn: "name" } }, { t: "を" }, { t: "言", f: "い", hl: true }, { t: "います", hl: true }], romaji: "namae o iimasu", english: "I say my name." },
    examples: [
      { segments: [{ t: "もう", g: { romaji: "mou", text: "ještě", textEn: "still / more" } }, { t: "一度", f: "いちど", g: { romaji: "ichido", text: "jednou", textEn: "once" } }, { t: "言", f: "い", hl: true }, { t: "って", hl: true }, { t: "ください" }], romaji: "mou ichido itte kudasai", english: "Please say it once more." },
      { segments: [{ t: "弟", f: "おとうと", g: { romaji: "otouto", text: "mladší bratr", textEn: "younger brother" } }, { t: "は" }, { t: "何", f: "なに", g: { romaji: "nanimo", text: "nic (se záporem)", textEn: "nothing (with negative)" } }, { t: "も" }, { t: "言", f: "い", hl: true }, { t: "いませんでした", hl: true }], romaji: "otouto wa nanimo iimasen deshita", english: "My younger brother didn't say anything." },
    ] },
  { segments: [{ t: "使", f: "つか" }, { t: "う" }], romaji: "tsukau", english: "to use",
    example: { segments: [{ t: "はし", g: { romaji: "hashi", text: "hůlky", textEn: "chopsticks" } }, { t: "を" }, { t: "使", f: "つか", hl: true }, { t: "います", hl: true }], romaji: "hashi o tsukaimasu", english: "I use chopsticks." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "パソコン", g: { romaji: "pasokon", text: "počítač", textEn: "computer" } }, { t: "を" }, { t: "使", f: "つか", hl: true }, { t: "っても", hl: true }, { t: "いい", g: { romaji: "ii", text: "v pořádku", textEn: "all right" } }, { t: "です" }, { t: "か" }], romaji: "kono pasokon o tsukatte mo ii desu ka", english: "May I use this computer?" },
      { segments: [{ t: "毎日", f: "まいにち", g: { romaji: "mainichi", text: "každý den", textEn: "every day" } }, { t: "自転車", f: "じてんしゃ", g: { romaji: "jitensha", text: "kolo", textEn: "bicycle" } }, { t: "を" }, { t: "使", f: "つか", hl: true }, { t: "っています", hl: true }], romaji: "mainichi jitensha o tsukatte imasu", english: "I use my bicycle every day." },
    ] },
  { segments: [{ t: "取", f: "と" }, { t: "る" }], romaji: "toru", english: "to take",
    example: { segments: [{ t: "本", f: "ほん", g: { romaji: "hon", text: "kniha", textEn: "book" } }, { t: "を" }, { t: "取", f: "と", hl: true }, { t: "ります", hl: true }], romaji: "hon o torimasu", english: "I take a book." },
    examples: [
      { segments: [{ t: "塩", f: "しお", g: { romaji: "shio", text: "sůl", textEn: "salt" } }, { t: "を" }, { t: "取", f: "と", hl: true }, { t: "って", hl: true }, { t: "ください" }], romaji: "shio o totte kudasai", english: "Please pass me the salt." },
      { segments: [{ t: "試験", f: "しけん", g: { romaji: "shiken", text: "zkouška", textEn: "exam" } }, { t: "で" }, { t: "いい", g: { romaji: "ii", text: "dobrý", textEn: "good" } }, { t: "点", f: "てん", g: { romaji: "ten", text: "body / známka", textEn: "points / grade" } }, { t: "を" }, { t: "取", f: "と", hl: true }, { t: "りました", hl: true }], romaji: "shiken de ii ten o torimashita", english: "I got a good score on the test." },
    ] },
  { segments: [{ t: "立", f: "た" }, { t: "つ" }], romaji: "tatsu", english: "to stand",
    example: { segments: [{ t: "ここ", g: { romaji: "koko", text: "tady", textEn: "here" } }, { t: "に" }, { t: "立", f: "た", hl: true }, { t: "ちます", hl: true }], romaji: "koko ni tachimasu", english: "I stand here." },
    examples: [
      { segments: [{ t: "みなさん", g: { romaji: "minasan", text: "všichni", textEn: "everyone" } }, { t: "、" }, { t: "立", f: "た", hl: true }, { t: "って", hl: true }, { t: "ください" }], romaji: "minasan, tatte kudasai", english: "Everyone, please stand up." },
      { segments: [{ t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží", textEn: "station" } }, { t: "の" }, { t: "前", f: "まえ", g: { romaji: "mae", text: "před", textEn: "in front of" } }, { t: "に" }, { t: "男", f: "おとこ", g: { romaji: "otoko", text: "muž", textEn: "man" } }, { t: "の" }, { t: "人", f: "ひと", g: { romaji: "hito", text: "člověk", textEn: "person" } }, { t: "が" }, { t: "立", f: "た", hl: true }, { t: "っています", hl: true }], romaji: "eki no mae ni otoko no hito ga tatte imasu", english: "A man is standing in front of the station." },
    ] },
  { segments: [{ t: "座", f: "すわ" }, { t: "る" }], romaji: "suwaru", english: "to sit",
    example: { segments: [{ t: "いす", g: { romaji: "isu", text: "židle", textEn: "chair" } }, { t: "に" }, { t: "座", f: "すわ", hl: true }, { t: "ります", hl: true }], romaji: "isu ni suwarimasu", english: "I sit on a chair." },
    examples: [
      { segments: [{ t: "どうぞ", g: { romaji: "douzo", text: "prosím", textEn: "please" } }, { t: "、" }, { t: "ここ", g: { romaji: "koko", text: "sem", textEn: "here" } }, { t: "に" }, { t: "座", f: "すわ", hl: true }, { t: "って", hl: true }, { t: "ください" }], romaji: "douzo, koko ni suwatte kudasai", english: "Please sit here." },
      { segments: [{ t: "電車", f: "でんしゃ", g: { romaji: "densha", text: "vlak", textEn: "train" } }, { t: "で" }, { t: "ずっと", g: { romaji: "zutto", text: "celou dobu", textEn: "all the time" } }, { t: "座", f: "すわ", hl: true }, { t: "っていました", hl: true }], romaji: "densha de zutto suwatte imashita", english: "I was sitting the whole time on the train." },
    ] },
  { segments: [{ t: "歩", f: "ある" }, { t: "く" }], romaji: "aruku", english: "to walk",
    example: { segments: [{ t: "公園", f: "こうえん", g: { romaji: "kouen", text: "park", textEn: "park" } }, { t: "を" }, { t: "歩", f: "ある", hl: true }, { t: "きます", hl: true }], romaji: "kouen o arukimasu", english: "I walk in the park." },
    examples: [
      { segments: [{ t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží", textEn: "station" } }, { t: "まで" }, { t: "歩", f: "ある", hl: true }, { t: "いて", hl: true }, { t: "行", f: "い", g: { romaji: "iku", text: "jít", textEn: "go" } }, { t: "きました" }], romaji: "eki made aruite ikimashita", english: "I walked to the station." },
      { segments: [{ t: "犬", f: "いぬ", g: { romaji: "inu", text: "pes", textEn: "dog" } }, { t: "と" }, { t: "一緒", f: "いっしょ", g: { romaji: "issho", text: "spolu", textEn: "together" } }, { t: "に" }, { t: "歩", f: "ある", hl: true }, { t: "きました", hl: true }], romaji: "inu to issho ni arukimashita", english: "I walked with my dog." },
    ] },
  { segments: [{ t: "走", f: "はし" }, { t: "る" }], romaji: "hashiru", english: "to run",
    example: { segments: [{ t: "速", f: "はや", g: { romaji: "hayaku", text: "rychle", textEn: "fast" } }, { t: "く" }, { t: "走", f: "はし", hl: true }, { t: "ります", hl: true }], romaji: "hayaku hashirimasu", english: "I run fast." },
    examples: [
      { segments: [{ t: "毎朝", f: "まいあさ", g: { romaji: "maiasa", text: "každé ráno", textEn: "every morning" } }, { t: "公園", f: "こうえん", g: { romaji: "kouen", text: "park", textEn: "park" } }, { t: "を" }, { t: "走", f: "はし", hl: true }, { t: "っています", hl: true }], romaji: "maiasa kouen o hashitte imasu", english: "I run in the park every morning." },
      { segments: [{ t: "廊下", f: "ろうか", g: { romaji: "rouka", text: "chodba", textEn: "corridor" } }, { t: "を" }, { t: "走", f: "はし", hl: true }, { t: "らないで", hl: true }, { t: "ください" }], romaji: "rouka o hashiranaide kudasai", english: "Please don't run in the hallway." },
    ] },
  { segments: [{ t: "泳", f: "およ" }, { t: "ぐ" }], romaji: "oyogu", english: "to swim",
    example: { segments: [{ t: "海", f: "うみ", g: { romaji: "umi", text: "moře", textEn: "sea" } }, { t: "で" }, { t: "泳", f: "およ", hl: true }, { t: "ぎます", hl: true }], romaji: "umi de oyogimasu", english: "I swim in the sea." },
    examples: [
      { segments: [{ t: "夏休", f: "なつやす", g: { romaji: "natsuyasumi", text: "letní prázdniny", textEn: "summer vacation" } }, { t: "み", g: { romaji: "natsuyasumi", text: "letní prázdniny", textEn: "summer vacation" } }, { t: "に" }, { t: "川", f: "かわ", g: { romaji: "kawa", text: "řeka", textEn: "river" } }, { t: "で" }, { t: "泳", f: "およ", hl: true }, { t: "ぎました", hl: true }], romaji: "natsuyasumi ni kawa de oyogimashita", english: "I swam in the river during the summer holidays." },
      { segments: [{ t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "は" }, { t: "泳", f: "およ", hl: true }, { t: "げません", hl: true }], romaji: "watashi wa oyogemasen", english: "I can't swim." },
    ] },
  { segments: [{ t: "住", f: "す" }, { t: "む" }], romaji: "sumu", english: "to live (reside)",
    example: { segments: [{ t: "東京", f: "とうきょう", g: { romaji: "toukyou", text: "Tokio", textEn: "Tokyo" } }, { t: "に" }, { t: "住", f: "す", hl: true }, { t: "んでいます", hl: true }], romaji: "toukyou ni sunde imasu", english: "I live in Tokyo." },
    examples: [
      { segments: [{ t: "どこ", g: { romaji: "doko", text: "kde", textEn: "where" } }, { t: "に" }, { t: "住", f: "す", hl: true }, { t: "んでいます", hl: true }, { t: "か" }], romaji: "doko ni sunde imasu ka", english: "Where do you live?" },
      { segments: [{ t: "祖母", f: "そぼ", g: { romaji: "sobo", text: "babička", textEn: "grandmother" } }, { t: "は" }, { t: "小", f: "ちい", g: { romaji: "chiisai", text: "malý", textEn: "small" } }, { t: "さい" }, { t: "村", f: "むら", g: { romaji: "mura", text: "vesnice", textEn: "village" } }, { t: "に" }, { t: "住", f: "す", hl: true }, { t: "んでいます", hl: true }], romaji: "sobo wa chiisai mura ni sunde imasu", english: "My grandmother lives in a small village." },
    ] },
  { segments: [{ t: "働", f: "はたら" }, { t: "く" }], romaji: "hataraku", english: "to work",
    example: { segments: [{ t: "会社", f: "かいしゃ", g: { romaji: "kaisha", text: "firma", textEn: "company" } }, { t: "で" }, { t: "働", f: "はたら", hl: true }, { t: "きます", hl: true }], romaji: "kaisha de hatarakimasu", english: "I work at a company." },
    examples: [
      { segments: [{ t: "兄", f: "あに", g: { romaji: "ani", text: "starší bratr", textEn: "older brother" } }, { t: "は" }, { t: "病院", f: "びょういん", g: { romaji: "byouin", text: "nemocnice", textEn: "hospital" } }, { t: "で" }, { t: "働", f: "はたら", hl: true }, { t: "いています", hl: true }], romaji: "ani wa byouin de hataraite imasu", english: "My older brother works at a hospital." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "は" }, { t: "夜", f: "よる", g: { romaji: "yoru", text: "noc", textEn: "night" } }, { t: "まで" }, { t: "働", f: "はたら", hl: true }, { t: "きました", hl: true }], romaji: "kinou wa yoru made hatarakimashita", english: "Yesterday I worked until night." },
    ] },
  { segments: [{ t: "休", f: "やす" }, { t: "む" }], romaji: "yasumu", english: "to rest",
    example: { segments: [{ t: "家", f: "いえ", g: { romaji: "ie", text: "domov", textEn: "home" } }, { t: "で" }, { t: "休", f: "やす", hl: true }, { t: "みます", hl: true }], romaji: "ie de yasumimasu", english: "I rest at home." },
    examples: [
      { segments: [{ t: "疲", f: "つか", g: { romaji: "tsukareru", text: "unavit se", textEn: "get tired" } }, { t: "れた" }, { t: "から" }, { t: "、" }, { t: "少", f: "すこ", g: { romaji: "sukoshi", text: "trochu", textEn: "a little" } }, { t: "し" }, { t: "休", f: "やす", hl: true }, { t: "みましょう", hl: true }], romaji: "tsukareta kara, sukoshi yasumimashou", english: "I'm tired, so let's rest a little." },
      { segments: [{ t: "風邪", f: "かぜ", g: { romaji: "kaze", text: "nachlazení", textEn: "cold (illness)" } }, { t: "で" }, { t: "学校", f: "がっこう", g: { romaji: "gakkou", text: "škola", textEn: "school" } }, { t: "を" }, { t: "休", f: "やす", hl: true }, { t: "みました", hl: true }], romaji: "kaze de gakkou o yasumimashita", english: "I stayed home from school with a cold." },
    ] },
  { segments: [{ t: "教", f: "おし" }, { t: "える" }], romaji: "oshieru", english: "to teach",
    example: { segments: [{ t: "日本語", f: "にほんご", g: { romaji: "nihongo", text: "japonština", textEn: "Japanese (language)" } }, { t: "を" }, { t: "教", f: "おし", hl: true }, { t: "えます", hl: true }], romaji: "nihongo o oshiemasu", english: "I teach Japanese." },
    examples: [
      { segments: [{ t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží", textEn: "station" } }, { t: "まで" }, { t: "の" }, { t: "道", f: "みち", g: { romaji: "michi", text: "cesta", textEn: "road / way" } }, { t: "を" }, { t: "教", f: "おし", hl: true }, { t: "えて", hl: true }, { t: "ください" }], romaji: "eki made no michi o oshiete kudasai", english: "Please tell me the way to the station." },
      { segments: [{ t: "姉", f: "あね", g: { romaji: "ane", text: "starší sestra", textEn: "older sister" } }, { t: "は" }, { t: "小学校", f: "しょうがっこう", g: { romaji: "shougakkou", text: "základní škola", textEn: "elementary school" } }, { t: "で" }, { t: "英語", f: "えいご", g: { romaji: "eigo", text: "angličtina", textEn: "English (language)" } }, { t: "を" }, { t: "教", f: "おし", hl: true }, { t: "えています", hl: true }], romaji: "ane wa shougakkou de eigo o oshiete imasu", english: "My older sister teaches English at an elementary school." },
    ] },
  { segments: [{ t: "遊", f: "あそ" }, { t: "ぶ" }], romaji: "asobu", english: "to play",
    example: { segments: [{ t: "友達", f: "ともだち", g: { romaji: "tomodachi", text: "kamarád", textEn: "friend" } }, { t: "と" }, { t: "遊", f: "あそ", hl: true }, { t: "びます", hl: true }], romaji: "tomodachi to asobimasu", english: "I play with a friend." },
    examples: [
      { segments: [{ t: "子供", f: "こども", g: { romaji: "kodomotachi", text: "děti", textEn: "children" } }, { t: "たち", g: { romaji: "kodomotachi", text: "děti", textEn: "children" } }, { t: "が" }, { t: "公園", f: "こうえん", g: { romaji: "kouen", text: "park", textEn: "park" } }, { t: "で" }, { t: "遊", f: "あそ", hl: true }, { t: "んでいます", hl: true }], romaji: "kodomotachi ga kouen de asonde imasu", english: "The children are playing in the park." },
      { segments: [{ t: "今度", f: "こんど", g: { romaji: "kondo", text: "příště", textEn: "next time" } }, { t: "、" }, { t: "うち", g: { romaji: "uchi", text: "náš domov", textEn: "our home" } }, { t: "に" }, { t: "遊", f: "あそ", hl: true }, { t: "びに", hl: true }, { t: "来", f: "き", g: { romaji: "kuru", text: "přijít", textEn: "come" } }, { t: "て" }, { t: "ください" }], romaji: "kondo, uchi ni asobi ni kite kudasai", english: "Please come over to my place next time." },
    ] },
  { segments: [{ t: "歌", f: "うた" }, { t: "う" }], romaji: "utau", english: "to sing",
    example: { segments: [{ t: "歌", f: "うた", g: { romaji: "uta", text: "píseň", textEn: "song" } }, { t: "を" }, { t: "歌", f: "うた", hl: true }, { t: "います", hl: true }], romaji: "uta o utaimasu", english: "I sing a song." },
    examples: [
      { segments: [{ t: "カラオケ", g: { romaji: "karaoke", text: "karaoke", textEn: "karaoke" } }, { t: "で" }, { t: "三時間", f: "さんじかん", g: { romaji: "sanjikan", text: "tři hodiny", textEn: "three hours" } }, { t: "歌", f: "うた", hl: true }, { t: "いました", hl: true }], romaji: "karaoke de sanjikan utaimashita", english: "I sang karaoke for three hours." },
      { segments: [{ t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "の" }, { t: "歌", f: "うた", g: { romaji: "uta", text: "píseň", textEn: "song" } }, { t: "を" }, { t: "歌", f: "うた", hl: true }, { t: "って", hl: true }, { t: "ください" }], romaji: "nihon no uta o utatte kudasai", english: "Please sing a Japanese song." },
    ] },
  { segments: [{ t: "洗", f: "あら" }, { t: "う" }], romaji: "arau", english: "to wash",
    example: { segments: [{ t: "手", f: "て", g: { romaji: "te", text: "ruka", textEn: "hand" } }, { t: "を" }, { t: "洗", f: "あら", hl: true }, { t: "います", hl: true }], romaji: "te o araimasu", english: "I wash my hands." },
    examples: [
      { segments: [{ t: "車", f: "くるま", g: { romaji: "kuruma", text: "auto", textEn: "car" } }, { t: "を" }, { t: "洗", f: "あら", hl: true }, { t: "いました", hl: true }], romaji: "kuruma o araimashita", english: "I washed the car." },
      { segments: [{ t: "寝", f: "ね", g: { romaji: "neru", text: "spát", textEn: "sleep" } }, { t: "る" }, { t: "前", f: "まえ", g: { romaji: "mae", text: "před", textEn: "in front of" } }, { t: "に" }, { t: "顔", f: "かお", g: { romaji: "kao", text: "obličej", textEn: "face" } }, { t: "を" }, { t: "洗", f: "あら", hl: true }, { t: "います", hl: true }], romaji: "neru mae ni kao o araimasu", english: "I wash my face before going to bed." },
    ] },
  { segments: [{ t: "開", f: "あ" }, { t: "ける" }], romaji: "akeru", english: "to open",
    example: { segments: [{ t: "窓", f: "まど", g: { romaji: "mado", text: "okno", textEn: "window" } }, { t: "を" }, { t: "開", f: "あ", hl: true }, { t: "けます", hl: true }], romaji: "mado o akemasu", english: "I open the window." },
    examples: [
      { segments: [{ t: "ドア", g: { romaji: "doa", text: "dveře", textEn: "door" } }, { t: "を" }, { t: "開", f: "あ", hl: true }, { t: "けて", hl: true }, { t: "ください" }], romaji: "doa o akete kudasai", english: "Please open the door." },
      { segments: [{ t: "誕生日", f: "たんじょうび", g: { romaji: "tanjoubi", text: "narozeniny", textEn: "birthday" } }, { t: "の" }, { t: "プレゼント", g: { romaji: "purezento", text: "dárek", textEn: "present" } }, { t: "を" }, { t: "開", f: "あ", hl: true }, { t: "けました", hl: true }], romaji: "tanjoubi no purezento o akemashita", english: "I opened my birthday present." },
    ] },
  { segments: [{ t: "閉", f: "し" }, { t: "める" }], romaji: "shimeru", english: "to close",
    example: { segments: [{ t: "ドア", g: { romaji: "doa", text: "dveře", textEn: "door" } }, { t: "を" }, { t: "閉", f: "し", hl: true }, { t: "めます", hl: true }], romaji: "doa o shimemasu", english: "I close the door." },
    examples: [
      { segments: [{ t: "寒", f: "さむ", g: { romaji: "samui", text: "studený", textEn: "cold" } }, { t: "い" }, { t: "から" }, { t: "、" }, { t: "窓", f: "まど", g: { romaji: "mado", text: "okno", textEn: "window" } }, { t: "を" }, { t: "閉", f: "し", hl: true }, { t: "めて", hl: true }, { t: "ください" }], romaji: "samui kara, mado o shimete kudasai", english: "It's cold, so please close the window." },
      { segments: [{ t: "店", f: "みせ", g: { romaji: "mise", text: "obchod", textEn: "shop" } }, { t: "を" }, { t: "八時", f: "はちじ", g: { romaji: "hachiji", text: "osm hodin", textEn: "eight o'clock" } }, { t: "に" }, { t: "閉", f: "し", hl: true }, { t: "めました", hl: true }], romaji: "mise o hachiji ni shimemashita", english: "I closed the shop at eight." },
    ] },
  { segments: [{ t: "入", f: "はい" }, { t: "る" }], romaji: "hairu", english: "to enter",
    example: { segments: [{ t: "部屋", f: "へや", g: { romaji: "heya", text: "pokoj", textEn: "room" } }, { t: "に" }, { t: "入", f: "はい", hl: true }, { t: "ります", hl: true }], romaji: "heya ni hairimasu", english: "I enter the room." },
    examples: [
      { segments: [{ t: "どうぞ", g: { romaji: "douzo", text: "prosím", textEn: "please" } }, { t: "入", f: "はい", hl: true }, { t: "って", hl: true }, { t: "ください" }], romaji: "douzo haitte kudasai", english: "Please come in." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "は" }, { t: "お" }, { t: "風呂", f: "ふろ", g: { romaji: "ofuro", text: "koupel", textEn: "bath" } }, { t: "に" }, { t: "入", f: "はい", hl: true }, { t: "りませんでした", hl: true }], romaji: "kinou wa ofuro ni hairimasen deshita", english: "I didn't take a bath yesterday." },
    ] },
  { segments: [{ t: "出", f: "で" }, { t: "る" }], romaji: "deru", english: "to leave / go out",
    example: { segments: [{ t: "家", f: "いえ", g: { romaji: "ie", text: "dům", textEn: "house" } }, { t: "を" }, { t: "出", f: "で", hl: true }, { t: "ます", hl: true }], romaji: "ie o demasu", english: "I leave the house." },
    examples: [
      { segments: [{ t: "電車", f: "でんしゃ", g: { romaji: "densha", text: "vlak", textEn: "train" } }, { t: "は" }, { t: "五分", f: "ごふん", g: { romaji: "gofun", text: "pět minut", textEn: "five minutes" } }, { t: "前", f: "まえ", g: { romaji: "mae", text: "před", textEn: "in front of" } }, { t: "に" }, { t: "出", f: "で", hl: true }, { t: "ました", hl: true }], romaji: "densha wa gofun mae ni demashita", english: "The train left five minutes ago." },
      { segments: [{ t: "部屋", f: "へや", g: { romaji: "heya", text: "pokoj", textEn: "room" } }, { t: "から" }, { t: "出", f: "で", hl: true }, { t: "ないで", hl: true }, { t: "ください" }], romaji: "heya kara denaide kudasai", english: "Please don't leave the room." },
    ] },
  { segments: [{ t: "帰", f: "かえ" }, { t: "る" }], romaji: "kaeru", english: "to return home",
    example: { segments: [{ t: "家", f: "いえ", g: { romaji: "ie", text: "domov", textEn: "home" } }, { t: "に" }, { t: "帰", f: "かえ", hl: true }, { t: "ります", hl: true }], romaji: "ie ni kaerimasu", english: "I go home." },
    examples: [
      { segments: [{ t: "何時", f: "なんじ", g: { romaji: "nanji", text: "kolik hodin", textEn: "what time" } }, { t: "に" }, { t: "帰", f: "かえ", hl: true }, { t: "ります", hl: true }, { t: "か" }], romaji: "nanji ni kaerimasu ka", english: "What time will you go home?" },
      { segments: [{ t: "正月", f: "しょうがつ", g: { romaji: "shougatsu", text: "Nový rok", textEn: "New Year" } }, { t: "に" }, { t: "国", f: "くに", g: { romaji: "kuni", text: "vlast", textEn: "home country" } }, { t: "へ" }, { t: "帰", f: "かえ", hl: true }, { t: "りました", hl: true }], romaji: "shougatsu ni kuni e kaerimashita", english: "I went back to my home country for New Year." },
    ] },
  { segments: [{ t: "乗", f: "の" }, { t: "る" }], romaji: "noru", english: "to ride",
    example: { segments: [{ t: "電車", f: "でんしゃ", g: { romaji: "densha", text: "vlak", textEn: "train" } }, { t: "に" }, { t: "乗", f: "の", hl: true }, { t: "ります", hl: true }], romaji: "densha ni norimasu", english: "I ride the train." },
    examples: [
      { segments: [{ t: "初", f: "はじ", g: { romaji: "hajimete", text: "poprvé", textEn: "for the first time" } }, { t: "めて" }, { t: "飛行機", f: "ひこうき", g: { romaji: "hikouki", text: "letadlo", textEn: "airplane" } }, { t: "に" }, { t: "乗", f: "の", hl: true }, { t: "りました", hl: true }], romaji: "hajimete hikouki ni norimashita", english: "I rode on a plane for the first time." },
      { segments: [{ t: "自転車", f: "じてんしゃ", g: { romaji: "jitensha", text: "kolo", textEn: "bicycle" } }, { t: "に" }, { t: "乗", f: "の", hl: true }, { t: "れます", hl: true }, { t: "か" }], romaji: "jitensha ni noremasu ka", english: "Can you ride a bicycle?" },
    ] },
  { segments: [{ t: "持", f: "も" }, { t: "つ" }], romaji: "motsu", english: "to hold / have",
    example: { segments: [{ t: "かばん", g: { romaji: "kaban", text: "taška", textEn: "bag" } }, { t: "を" }, { t: "持", f: "も", hl: true }, { t: "ちます", hl: true }], romaji: "kaban o mochimasu", english: "I hold a bag." },
    examples: [
      { segments: [{ t: "傘", f: "かさ", g: { romaji: "kasa", text: "deštník", textEn: "umbrella" } }, { t: "を" }, { t: "持", f: "も", hl: true }, { t: "っています", hl: true }, { t: "か" }], romaji: "kasa o motte imasu ka", english: "Do you have an umbrella?" },
      { segments: [{ t: "その", g: { romaji: "sono", text: "to", textEn: "that" } }, { t: "荷物", f: "にもつ", g: { romaji: "nimotsu", text: "zavazadlo", textEn: "luggage" } }, { t: "、" }, { t: "持", f: "も", hl: true }, { t: "ちましょう", hl: true }, { t: "か" }], romaji: "sono nimotsu, mochimashou ka", english: "Shall I carry that luggage?" },
    ] },
  { segments: [{ t: "貸", f: "か" }, { t: "す" }], romaji: "kasu", english: "to lend",
    example: { segments: [{ t: "お金", f: "おかね", g: { romaji: "okane", text: "peníze", textEn: "money" } }, { t: "を" }, { t: "貸", f: "か", hl: true }, { t: "します", hl: true }], romaji: "okane o kashimasu", english: "I lend money." },
    examples: [
      { segments: [{ t: "ペン", g: { romaji: "pen", text: "pero", textEn: "pen" } }, { t: "を" }, { t: "貸", f: "か", hl: true }, { t: "して", hl: true }, { t: "ください" }], romaji: "pen o kashite kudasai", english: "Please lend me a pen." },
      { segments: [{ t: "友達", f: "ともだち", g: { romaji: "tomodachi", text: "kamarád", textEn: "friend" } }, { t: "に" }, { t: "辞書", f: "じしょ", g: { romaji: "jisho", text: "slovník", textEn: "dictionary" } }, { t: "を" }, { t: "貸", f: "か", hl: true }, { t: "しました", hl: true }], romaji: "tomodachi ni jisho o kashimashita", english: "I lent my dictionary to a friend." },
    ] },
  { segments: [{ t: "借", f: "か" }, { t: "りる" }], romaji: "kariru", english: "to borrow",
    example: { segments: [{ t: "本", f: "ほん", g: { romaji: "hon", text: "kniha", textEn: "book" } }, { t: "を" }, { t: "借", f: "か", hl: true }, { t: "ります", hl: true }], romaji: "hon o karimasu", english: "I borrow a book." },
    examples: [
      { segments: [{ t: "電話", f: "でんわ", g: { romaji: "denwa", text: "telefon", textEn: "phone" } }, { t: "を" }, { t: "借", f: "か", hl: true }, { t: "りても", hl: true }, { t: "いい", g: { romaji: "ii", text: "v pořádku", textEn: "all right" } }, { t: "です" }, { t: "か" }], romaji: "denwa o karite mo ii desu ka", english: "May I borrow your phone?" },
      { segments: [{ t: "銀行", f: "ぎんこう", g: { romaji: "ginkou", text: "banka", textEn: "bank" } }, { t: "から" }, { t: "お" }, { t: "金", f: "かね", g: { romaji: "okane", text: "peníze", textEn: "money" } }, { t: "を" }, { t: "借", f: "か", hl: true }, { t: "りました", hl: true }], romaji: "ginkou kara okane o karimashita", english: "I borrowed money from the bank." },
    ] },
  { segments: [{ t: "売", f: "う" }, { t: "る" }], romaji: "uru", english: "to sell",
    example: { segments: [{ t: "車", f: "くるま", g: { romaji: "kuruma", text: "auto", textEn: "car" } }, { t: "を" }, { t: "売", f: "う", hl: true }, { t: "ります", hl: true }], romaji: "kuruma o urimasu", english: "I sell a car." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "店", f: "みせ", g: { romaji: "mise", text: "obchod", textEn: "shop" } }, { t: "は" }, { t: "古", f: "ふる", g: { romaji: "furui", text: "starý", textEn: "old" } }, { t: "い" }, { t: "本", f: "ほん", g: { romaji: "hon", text: "kniha", textEn: "book" } }, { t: "を" }, { t: "売", f: "う", hl: true }, { t: "っています", hl: true }], romaji: "kono mise wa furui hon o utte imasu", english: "This shop sells old books." },
      { segments: [{ t: "新聞", f: "しんぶん", g: { romaji: "shinbun", text: "noviny", textEn: "newspaper" } }, { t: "は" }, { t: "コンビニ", g: { romaji: "konbini", text: "večerka", textEn: "convenience store" } }, { t: "で" }, { t: "売", f: "う", hl: true }, { t: "っています", hl: true }], romaji: "shinbun wa konbini de utte imasu", english: "Newspapers are sold at convenience stores." },
    ] },
  { segments: [{ t: "泣", f: "な" }, { t: "く" }], romaji: "naku", english: "to cry",
    example: { segments: [{ t: "子供", f: "こども", g: { romaji: "kodomo", text: "dítě", textEn: "child" } }, { t: "が" }, { t: "泣", f: "な", hl: true }, { t: "きます", hl: true }], romaji: "kodomo ga nakimasu", english: "The child cries." },
    examples: [
      { segments: [{ t: "映画", f: "えいが", g: { romaji: "eiga", text: "film", textEn: "movie" } }, { t: "を" }, { t: "見", f: "み", g: { romaji: "miru", text: "vidět", textEn: "see" } }, { t: "て" }, { t: "泣", f: "な", hl: true }, { t: "きました", hl: true }], romaji: "eiga o mite nakimashita", english: "I cried watching the movie." },
      { segments: [{ t: "泣", f: "な", hl: true }, { t: "かないで", hl: true }, { t: "ください" }], romaji: "nakanaide kudasai", english: "Please don't cry." },
    ] },
  { segments: [{ t: "笑", f: "わら" }, { t: "う" }], romaji: "warau", english: "to laugh",
    example: { segments: [{ t: "みんな", g: { romaji: "minna", text: "všichni", textEn: "everyone" } }, { t: "が" }, { t: "笑", f: "わら", hl: true }, { t: "います", hl: true }], romaji: "minna ga waraimasu", english: "Everyone laughs." },
    examples: [
      { segments: [{ t: "父", f: "ちち", g: { romaji: "chichi", text: "táta", textEn: "dad" } }, { t: "の" }, { t: "冗談", f: "じょうだん", g: { romaji: "joudan", text: "vtip", textEn: "joke" } }, { t: "に" }, { t: "笑", f: "わら", hl: true }, { t: "いました", hl: true }], romaji: "chichi no joudan ni waraimashita", english: "I laughed at my father's joke." },
      { segments: [{ t: "彼女", f: "かのじょ", g: { romaji: "kanojo", text: "ona", textEn: "she" } }, { t: "は" }, { t: "いつも", g: { romaji: "itsumo", text: "vždy", textEn: "always" } }, { t: "笑", f: "わら", hl: true }, { t: "っています", hl: true }], romaji: "kanojo wa itsumo waratte imasu", english: "She is always smiling." },
    ] },
  { segments: [{ t: "覚", f: "おぼ" }, { t: "える" }], romaji: "oboeru", english: "to memorize",
    example: { segments: [{ t: "言葉", f: "ことば", g: { romaji: "kotoba", text: "slovo", textEn: "word" } }, { t: "を" }, { t: "覚", f: "おぼ", hl: true }, { t: "えます", hl: true }], romaji: "kotoba o oboemasu", english: "I memorize words." },
    examples: [
      { segments: [{ t: "新", f: "あたら", g: { romaji: "atarashii", text: "nový", textEn: "new" } }, { t: "しい" }, { t: "単語", f: "たんご", g: { romaji: "tango", text: "slovíčko", textEn: "vocabulary word" } }, { t: "を" }, { t: "覚", f: "おぼ", hl: true }, { t: "えました", hl: true }], romaji: "atarashii tango o oboemashita", english: "I memorized new words." },
      { segments: [{ t: "先生", f: "せんせい", g: { romaji: "sensei", text: "učitel", textEn: "teacher" } }, { t: "の" }, { t: "名前", f: "なまえ", g: { romaji: "namae", text: "jméno", textEn: "name" } }, { t: "を" }, { t: "覚", f: "おぼ", hl: true }, { t: "えています", hl: true }, { t: "か" }], romaji: "sensei no namae o oboete imasu ka", english: "Do you remember the teacher's name?" },
    ] },
  { segments: [{ t: "忘", f: "わす" }, { t: "れる" }], romaji: "wasureru", english: "to forget",
    example: { segments: [{ t: "名前", f: "なまえ", g: { romaji: "namae", text: "jméno", textEn: "name" } }, { t: "を" }, { t: "忘", f: "わす", hl: true }, { t: "れました", hl: true }], romaji: "namae o wasuremashita", english: "I forgot the name." },
    examples: [
      { segments: [{ t: "宿題", f: "しゅくだい", g: { romaji: "shukudai", text: "domácí úkol", textEn: "homework" } }, { t: "を" }, { t: "忘", f: "わす", hl: true }, { t: "れないで", hl: true }, { t: "ください" }], romaji: "shukudai o wasurenaide kudasai", english: "Please don't forget your homework." },
      { segments: [{ t: "バス", g: { romaji: "basu", text: "autobus", textEn: "bus" } }, { t: "に" }, { t: "財布", f: "さいふ", g: { romaji: "saifu", text: "peněženka", textEn: "wallet" } }, { t: "を" }, { t: "忘", f: "わす", hl: true }, { t: "れました", hl: true }], romaji: "basu ni saifu o wasuremashita", english: "I forgot my wallet on the bus." },
    ] },
  { segments: [{ t: "探", f: "さが" }, { t: "す" }], romaji: "sagasu", english: "to look for",
    example: { segments: [{ t: "鍵", f: "かぎ", g: { romaji: "kagi", text: "klíč", textEn: "key" } }, { t: "を" }, { t: "探", f: "さが", hl: true }, { t: "します", hl: true }], romaji: "kagi o sagashimasu", english: "I look for the key." },
    examples: [
      { segments: [{ t: "何", f: "なに", g: { romaji: "nani", text: "co", textEn: "what" } }, { t: "を" }, { t: "探", f: "さが", hl: true }, { t: "しています", hl: true }, { t: "か" }], romaji: "nani o sagashite imasu ka", english: "What are you looking for?" },
      { segments: [{ t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží", textEn: "station" } }, { t: "の" }, { t: "近", f: "ちか", g: { romaji: "chikaku", text: "blízko", textEn: "near / nearby" } }, { t: "く" }, { t: "で" }, { t: "アパート", g: { romaji: "apaato", text: "byt", textEn: "apartment" } }, { t: "を" }, { t: "探", f: "さが", hl: true }, { t: "しています", hl: true }], romaji: "eki no chikaku de apaato o sagashite imasu", english: "I'm looking for an apartment near the station." },
    ] },
  { segments: [{ t: "始", f: "はじ" }, { t: "める" }], romaji: "hajimeru", english: "to begin",
    example: { segments: [{ t: "仕事", f: "しごと", g: { romaji: "shigoto", text: "práce", textEn: "work / job" } }, { t: "を" }, { t: "始", f: "はじ", hl: true }, { t: "めます", hl: true }], romaji: "shigoto o hajimemasu", english: "I begin work." },
    examples: [
      { segments: [{ t: "去年", f: "きょねん", g: { romaji: "kyonen", text: "loni", textEn: "last year" } }, { t: "、" }, { t: "日本語", f: "にほんご", g: { romaji: "nihongo", text: "japonština", textEn: "Japanese (language)" } }, { t: "の" }, { t: "勉強", f: "べんきょう", g: { romaji: "benkyou", text: "studium", textEn: "study" } }, { t: "を" }, { t: "始", f: "はじ", hl: true }, { t: "めました", hl: true }], romaji: "kyonen, nihongo no benkyou o hajimemashita", english: "I started studying Japanese last year." },
      { segments: [{ t: "では", g: { romaji: "dewa", text: "tak", textEn: "so / well then" } }, { t: "、" }, { t: "授業", f: "じゅぎょう", g: { romaji: "jugyou", text: "vyučování", textEn: "classes" } }, { t: "を" }, { t: "始", f: "はじ", hl: true }, { t: "めましょう", hl: true }], romaji: "dewa, jugyou o hajimemashou", english: "Well then, let's begin the class." },
    ] },
  { segments: [{ t: "終", f: "お" }, { t: "わる" }], romaji: "owaru", english: "to end",
    example: { segments: [{ t: "仕事", f: "しごと", g: { romaji: "shigoto", text: "práce", textEn: "work / job" } }, { t: "が" }, { t: "終", f: "お", hl: true }, { t: "わります", hl: true }], romaji: "shigoto ga owarimasu", english: "Work ends." },
    examples: [
      { segments: [{ t: "映画", f: "えいが", g: { romaji: "eiga", text: "film", textEn: "movie" } }, { t: "は" }, { t: "九時", f: "くじ", g: { romaji: "kuji", text: "devět hodin", textEn: "nine o'clock" } }, { t: "に" }, { t: "終", f: "お", hl: true }, { t: "わりました", hl: true }], romaji: "eiga wa kuji ni owarimashita", english: "The movie ended at nine." },
      { segments: [{ t: "会議", f: "かいぎ", g: { romaji: "kaigi", text: "porada", textEn: "meeting" } }, { t: "は" }, { t: "何時", f: "なんじ", g: { romaji: "nanji", text: "kolik hodin", textEn: "what time" } }, { t: "に" }, { t: "終", f: "お", hl: true }, { t: "わります", hl: true }, { t: "か" }], romaji: "kaigi wa nanji ni owarimasu ka", english: "What time does the meeting end?" },
    ] },
  { segments: [{ t: "手伝", f: "てつだ" }, { t: "う" }], romaji: "tetsudau", english: "to help",
    example: { segments: [{ t: "母", f: "はは", g: { romaji: "haha", text: "máma", textEn: "mom" } }, { t: "を" }, { t: "手伝", f: "てつだ", hl: true }, { t: "います", hl: true }], romaji: "haha o tetsudaimasu", english: "I help my mother." },
    examples: [
      { segments: [{ t: "ちょっと", g: { romaji: "chotto", text: "trochu", textEn: "a little" } }, { t: "手伝", f: "てつだ", hl: true }, { t: "って", hl: true }, { t: "ください" }], romaji: "chotto tetsudatte kudasai", english: "Please help me a little." },
      { segments: [{ t: "父", f: "ちち", g: { romaji: "chichi", text: "táta", textEn: "dad" } }, { t: "の" }, { t: "仕事", f: "しごと", g: { romaji: "shigoto", text: "práce", textEn: "work / job" } }, { t: "を" }, { t: "手伝", f: "てつだ", hl: true }, { t: "いました", hl: true }], romaji: "chichi no shigoto o tetsudaimashita", english: "I helped my father with his work." },
    ] },
  { segments: [{ t: "送", f: "おく" }, { t: "る" }], romaji: "okuru", english: "to send",
    example: { segments: [{ t: "メール", g: { romaji: "meeru", text: "e-mail", textEn: "email" } }, { t: "を" }, { t: "送", f: "おく", hl: true }, { t: "ります", hl: true }], romaji: "meeru o okurimasu", english: "I send an email." },
    examples: [
      { segments: [{ t: "母", f: "はは", g: { romaji: "haha", text: "maminka", textEn: "mom" } }, { t: "に" }, { t: "写真", f: "しゃしん", g: { romaji: "shashin", text: "fotka", textEn: "photo" } }, { t: "を" }, { t: "送", f: "おく", hl: true }, { t: "りました", hl: true }], romaji: "haha ni shashin o okurimashita", english: "I sent photos to my mother." },
      { segments: [{ t: "荷物", f: "にもつ", g: { romaji: "nimotsu", text: "balík", textEn: "package" } }, { t: "を" }, { t: "まだ", g: { romaji: "mada", text: "ještě", textEn: "still / more" } }, { t: "送", f: "おく", hl: true }, { t: "っていません", hl: true }], romaji: "nimotsu o mada okutte imasen", english: "I haven't sent the package yet." },
    ] },
  { segments: [{ t: "着", f: "き" }, { t: "る" }], romaji: "kiru", english: "to wear",
    example: { segments: [{ t: "コート", g: { romaji: "kooto", text: "kabát", textEn: "coat" } }, { t: "を" }, { t: "着", f: "き", hl: true }, { t: "ます", hl: true }], romaji: "kooto o kimasu", english: "I wear a coat." },
    examples: [
      { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "白", f: "しろ", g: { romaji: "shiroi", text: "bílý", textEn: "white" } }, { t: "い" }, { t: "シャツ", g: { romaji: "shatsu", text: "košile", textEn: "shirt" } }, { t: "を" }, { t: "着", f: "き", hl: true }, { t: "ています", hl: true }], romaji: "kyou wa shiroi shatsu o kite imasu", english: "Today I'm wearing a white shirt." },
      { segments: [{ t: "学生", f: "がくせい", g: { romaji: "gakusei", text: "student", textEn: "student" } }, { t: "は" }, { t: "制服", f: "せいふく", g: { romaji: "seifuku", text: "uniforma", textEn: "uniform" } }, { t: "を" }, { t: "着", f: "き", hl: true }, { t: "ます", hl: true }], romaji: "gakusei wa seifuku o kimasu", english: "Students wear uniforms." },
    ] },

  // i-adjectives
  { segments: [{ t: "大", f: "おお" }, { t: "きい" }], romaji: "ookii", english: "big",
    example: { segments: [{ t: "象", f: "ぞう", g: { romaji: "zou", text: "slon", textEn: "elephant" } }, { t: "は" }, { t: "大", f: "おお", hl: true }, { t: "きいです", hl: true }], romaji: "zou wa ookii desu", english: "Elephants are big." },
    examples: [
      { segments: [{ t: "大", f: "おお", hl: true }, { t: "きい", hl: true }, { t: "犬", f: "いぬ", g: { romaji: "inu", text: "pes", textEn: "dog" } }, { t: "が" }, { t: "います" }], romaji: "ookii inu ga imasu", english: "There is a big dog." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tyto", textEn: "these" } }, { t: "靴", f: "くつ", g: { romaji: "kutsu", text: "boty", textEn: "shoes" } }, { t: "は" }, { t: "ちょっと", g: { romaji: "chotto", text: "trochu", textEn: "a little" } }, { t: "大", f: "おお", hl: true }, { t: "きかった", hl: true }, { t: "です" }], romaji: "kono kutsu wa chotto ookikatta desu", english: "These shoes were a little big." },
    ] },
  { segments: [{ t: "小", f: "ちい" }, { t: "さい" }], romaji: "chiisai", english: "small",
    example: { segments: [{ t: "猫", f: "ねこ", g: { romaji: "neko", text: "kočka", textEn: "cat" } }, { t: "は" }, { t: "小", f: "ちい", hl: true }, { t: "さいです", hl: true }], romaji: "neko wa chiisai desu", english: "Cats are small." },
    examples: [
      { segments: [{ t: "小", f: "ちい", hl: true }, { t: "さい", hl: true }, { t: "時", f: "とき", g: { romaji: "toki", text: "doba / když", textEn: "time / when" } }, { t: "、" }, { t: "東京", f: "とうきょう", g: { romaji: "toukyou", text: "Tokio", textEn: "Tokyo" } }, { t: "に" }, { t: "住", f: "す", g: { romaji: "sumu", text: "bydlet", textEn: "live" } }, { t: "んでいました" }], romaji: "chiisai toki, toukyou ni sunde imashita", english: "When I was little, I lived in Tokyo." },
      { segments: [{ t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "の" }, { t: "部屋", f: "へや", g: { romaji: "heya", text: "pokoj", textEn: "room" } }, { t: "は" }, { t: "小", f: "ちい", hl: true }, { t: "さくない", hl: true }, { t: "です" }], romaji: "watashi no heya wa chiisakunai desu", english: "My room isn't small." },
    ] },
  { segments: [{ t: "新", f: "あたら" }, { t: "しい" }], romaji: "atarashii", english: "new",
    example: { segments: [{ t: "新", f: "あたら", hl: true }, { t: "しい", hl: true }, { t: "車", f: "くるま", g: { romaji: "kuruma", text: "auto", textEn: "car" } }, { t: "を" }, { t: "買", f: "か" }, { t: "います" }], romaji: "atarashii kuruma o kaimasu", english: "I buy a new car." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "パソコン", g: { romaji: "pasokon", text: "počítač", textEn: "computer" } }, { t: "は" }, { t: "まだ", g: { romaji: "mada", text: "ještě", textEn: "still / more" } }, { t: "新", f: "あたら", hl: true }, { t: "しい", hl: true }, { t: "です" }], romaji: "kono pasokon wa mada atarashii desu", english: "This computer is still new." },
      { segments: [{ t: "新", f: "あたら", hl: true }, { t: "しい", hl: true }, { t: "靴", f: "くつ", g: { romaji: "kutsu", text: "boty", textEn: "shoes" } }, { t: "を" }, { t: "買", f: "か", g: { romaji: "kau", text: "koupit", textEn: "buy" } }, { t: "いたいです" }], romaji: "atarashii kutsu o kaitai desu", english: "I want to buy new shoes." },
    ] },
  { segments: [{ t: "古", f: "ふる" }, { t: "い" }], romaji: "furui", english: "old (things)",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tato", textEn: "this" } }, { t: "本", f: "ほん", g: { romaji: "hon", text: "kniha", textEn: "book" } }, { t: "は" }, { t: "古", f: "ふる", hl: true }, { t: "いです", hl: true }], romaji: "kono hon wa furui desu", english: "This book is old." },
    examples: [
      { segments: [{ t: "祖父", f: "そふ", g: { romaji: "sofu", text: "dědeček", textEn: "grandfather" } }, { t: "の" }, { t: "家", f: "いえ", g: { romaji: "ie", text: "dům", textEn: "house" } }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "古", f: "ふる", hl: true }, { t: "い", hl: true }, { t: "です" }], romaji: "sofu no ie wa totemo furui desu", english: "My grandfather's house is very old." },
      { segments: [{ t: "古", f: "ふる", hl: true }, { t: "い", hl: true }, { t: "服", f: "ふく", g: { romaji: "fuku", text: "oblečení", textEn: "clothes" } }, { t: "を" }, { t: "捨", f: "す", g: { romaji: "suteru", text: "vyhodit", textEn: "throw away" } }, { t: "てました" }], romaji: "furui fuku o sutemashita", english: "I threw away my old clothes." },
    ] },
  { segments: [{ t: "いい" }], romaji: "ii", english: "good",
    example: { segments: [{ t: "天気", f: "てんき", g: { romaji: "tenki", text: "počasí", textEn: "weather" } }, { t: "が" }, { t: "いい", hl: true }, { t: "です" }], romaji: "tenki ga ii desu", english: "The weather is good." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "映画", f: "えいが", g: { romaji: "eiga", text: "film", textEn: "movie" } }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "いい", hl: true }, { t: "です" }, { t: "よ" }], romaji: "kono eiga wa totemo ii desu yo", english: "This movie is really good." },
      { segments: [{ t: "いい", hl: true }, { t: "レストラン", g: { romaji: "resutoran", text: "restaurace", textEn: "restaurant" } }, { t: "を" }, { t: "知", f: "し", g: { romaji: "shiru", text: "znát", textEn: "know" } }, { t: "っています" }, { t: "か" }], romaji: "ii resutoran o shitte imasu ka", english: "Do you know a good restaurant?" },
    ] },
  { segments: [{ t: "悪", f: "わる" }, { t: "い" }], romaji: "warui", english: "bad",
    example: { segments: [{ t: "天気", f: "てんき", g: { romaji: "tenki", text: "počasí", textEn: "weather" } }, { t: "が" }, { t: "悪", f: "わる", hl: true }, { t: "いです", hl: true }], romaji: "tenki ga warui desu", english: "The weather is bad." },
    examples: [
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "は" }, { t: "天気", f: "てんき", g: { romaji: "tenki", text: "počasí", textEn: "weather" } }, { t: "が" }, { t: "悪", f: "わる", hl: true }, { t: "かった", hl: true }, { t: "です" }], romaji: "kinou wa tenki ga warukatta desu", english: "The weather was bad yesterday." },
      { segments: [{ t: "タバコ", g: { romaji: "tabako", text: "cigarety", textEn: "cigarettes" } }, { t: "は" }, { t: "体", f: "からだ", g: { romaji: "karada", text: "tělo", textEn: "body" } }, { t: "に" }, { t: "悪", f: "わる", hl: true }, { t: "い", hl: true }, { t: "です" }], romaji: "tabako wa karada ni warui desu", english: "Cigarettes are bad for your health." },
    ] },
  { emoji: "🥵", segments: [{ t: "暑", f: "あつ" }, { t: "い" }], romaji: "atsui", english: "hot (weather)",
    example: { segments: [{ t: "夏", f: "なつ", g: { romaji: "natsu", text: "léto", textEn: "summer" } }, { t: "は" }, { t: "暑", f: "あつ", hl: true }, { t: "いです", hl: true }], romaji: "natsu wa atsui desu", english: "Summer is hot." },
    examples: [
      { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "暑", f: "あつ", hl: true }, { t: "くない", hl: true }, { t: "です" }, { t: "ね" }], romaji: "kyou wa atsukunai desu ne", english: "It's not hot today, is it?" },
      { segments: [{ t: "去年", f: "きょねん", g: { romaji: "kyonen", text: "loni", textEn: "last year" } }, { t: "の" }, { t: "夏", f: "なつ", g: { romaji: "natsu", text: "léto", textEn: "summer" } }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "暑", f: "あつ", hl: true }, { t: "かった", hl: true }, { t: "です" }], romaji: "kyonen no natsu wa totemo atsukatta desu", english: "Last summer was very hot." },
    ] },
  { emoji: "🥶", segments: [{ t: "寒", f: "さむ" }, { t: "い" }], romaji: "samui", english: "cold (weather)",
    example: { segments: [{ t: "冬", f: "ふゆ", g: { romaji: "fuyu", text: "zima", textEn: "winter" } }, { t: "は" }, { t: "寒", f: "さむ", hl: true }, { t: "いです", hl: true }], romaji: "fuyu wa samui desu", english: "Winter is cold." },
    examples: [
      { segments: [{ t: "寒", f: "さむ", hl: true }, { t: "い", hl: true }, { t: "から" }, { t: "、" }, { t: "コート", g: { romaji: "kooto", text: "kabát", textEn: "coat" } }, { t: "を" }, { t: "着", f: "き", g: { romaji: "kiru", text: "obléct si", textEn: "put on" } }, { t: "ます" }], romaji: "samui kara, kooto o kimasu", english: "It's cold, so I'll wear a coat." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "の" }, { t: "夜", f: "よる", g: { romaji: "yoru", text: "večer", textEn: "evening" } }, { t: "は" }, { t: "寒", f: "さむ", hl: true }, { t: "かった", hl: true }, { t: "です" }, { t: "ね" }], romaji: "kinou no yoru wa samukatta desu ne", english: "It was cold last night, wasn't it?" },
    ] },
  { segments: [{ t: "冷", f: "つめ" }, { t: "たい" }], romaji: "tsumetai", english: "cold (to touch)",
    example: { segments: [{ t: "水", f: "みず", g: { romaji: "mizu", text: "voda", textEn: "water" } }, { t: "が" }, { t: "冷", f: "つめ", hl: true }, { t: "たいです", hl: true }], romaji: "mizu ga tsumetai desu", english: "The water is cold." },
    examples: [
      { segments: [{ t: "冷", f: "つめ", hl: true }, { t: "たい", hl: true }, { t: "ジュース", g: { romaji: "juusu", text: "džus", textEn: "juice" } }, { t: "を" }, { t: "飲", f: "の", g: { romaji: "nomu", text: "pít", textEn: "drink" } }, { t: "みたいです" }], romaji: "tsumetai juusu o nomitai desu", english: "I want to drink some cold juice." },
      { segments: [{ t: "冬", f: "ふゆ", g: { romaji: "fuyu", text: "zima", textEn: "winter" } }, { t: "は" }, { t: "手", f: "て", g: { romaji: "te", text: "ruce", textEn: "hands" } }, { t: "が" }, { t: "冷", f: "つめ", hl: true }, { t: "たく", hl: true }, { t: "なります", g: { romaji: "naru", text: "stát se", textEn: "become" } }], romaji: "fuyu wa te ga tsumetaku narimasu", english: "My hands get cold in winter." },
    ] },
  { segments: [{ t: "高", f: "たか" }, { t: "い" }], romaji: "takai", english: "high / expensive",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "店", f: "みせ", g: { romaji: "mise", text: "obchod", textEn: "shop" } }, { t: "は" }, { t: "高", f: "たか", hl: true }, { t: "いです", hl: true }], romaji: "kono mise wa takai desu", english: "This shop is expensive." },
    examples: [
      { segments: [{ t: "富士山", f: "ふじさん", g: { romaji: "fujisan", text: "hora Fudži", textEn: "Mount Fuji" } }, { t: "は" }, { t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "で" }, { t: "一番", f: "いちばん", g: { romaji: "ichiban", text: "nej-", textEn: "most (superlative)" } }, { t: "高", f: "たか", hl: true }, { t: "い", hl: true }, { t: "山", f: "やま", g: { romaji: "yama", text: "hora", textEn: "mountain" } }, { t: "です" }], romaji: "fujisan wa nihon de ichiban takai yama desu", english: "Mount Fuji is the highest mountain in Japan." },
      { segments: [{ t: "その", g: { romaji: "sono", text: "ty", textEn: "that" } }, { t: "時計", f: "とけい", g: { romaji: "tokei", text: "hodinky", textEn: "watch" } }, { t: "は" }, { t: "高", f: "たか", hl: true }, { t: "かった", hl: true }, { t: "です" }, { t: "か" }], romaji: "sono tokei wa takakatta desu ka", english: "Was that watch expensive?" },
    ] },
  { segments: [{ t: "安", f: "やす" }, { t: "い" }], romaji: "yasui", english: "cheap",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tato", textEn: "this" } }, { t: "本", f: "ほん", g: { romaji: "hon", text: "kniha", textEn: "book" } }, { t: "は" }, { t: "安", f: "やす", hl: true }, { t: "いです", hl: true }], romaji: "kono hon wa yasui desu", english: "This book is cheap." },
    examples: [
      { segments: [{ t: "安", f: "やす", hl: true }, { t: "い", hl: true }, { t: "ホテル", g: { romaji: "hoteru", text: "hotel", textEn: "hotel" } }, { t: "を" }, { t: "探", f: "さが", g: { romaji: "sagasu", text: "hledat", textEn: "look for" } }, { t: "しています" }], romaji: "yasui hoteru o sagashite imasu", english: "I'm looking for a cheap hotel." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tato", textEn: "this" } }, { t: "シャツ", g: { romaji: "shatsu", text: "košile", textEn: "shirt" } }, { t: "は" }, { t: "安", f: "やす", hl: true }, { t: "くなかった", hl: true }, { t: "です" }], romaji: "kono shatsu wa yasukunakatta desu", english: "This shirt wasn't cheap." },
    ] },
  { segments: [{ t: "低", f: "ひく" }, { t: "い" }], romaji: "hikui", english: "low",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tato", textEn: "this" } }, { t: "山", f: "やま", g: { romaji: "yama", text: "hora", textEn: "mountain" } }, { t: "は" }, { t: "低", f: "ひく", hl: true }, { t: "いです", hl: true }], romaji: "kono yama wa hikui desu", english: "This mountain is low." },
    examples: [
      { segments: [{ t: "父", f: "ちち", g: { romaji: "chichi", text: "táta", textEn: "dad" } }, { t: "は" }, { t: "背", f: "せ", g: { romaji: "se", text: "výška postavy", textEn: "height" } }, { t: "が" }, { t: "低", f: "ひく", hl: true }, { t: "い", hl: true }, { t: "です" }], romaji: "chichi wa se ga hikui desu", english: "My father is short (not tall)." },
      { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "気温", f: "きおん", g: { romaji: "kion", text: "teplota", textEn: "temperature" } }, { t: "が" }, { t: "低", f: "ひく", hl: true }, { t: "かった", hl: true }, { t: "です" }], romaji: "kyou wa kion ga hikukatta desu", english: "The temperature was low today." },
    ] },
  { segments: [{ t: "難", f: "むずか" }, { t: "しい" }], romaji: "muzukashii", english: "difficult",
    example: { segments: [{ t: "日本語", f: "にほんご", g: { romaji: "nihongo", text: "japonština", textEn: "Japanese (language)" } }, { t: "は" }, { t: "難", f: "むずか", hl: true }, { t: "しいです", hl: true }], romaji: "nihongo wa muzukashii desu", english: "Japanese is difficult." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tato", textEn: "this" } }, { t: "問題", f: "もんだい", g: { romaji: "mondai", text: "úloha", textEn: "problem / exercise" } }, { t: "は" }, { t: "難", f: "むずか", hl: true }, { t: "しくない", hl: true }, { t: "です" }], romaji: "kono mondai wa muzukashikunai desu", english: "This problem isn't difficult." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "の" }, { t: "テスト", g: { romaji: "tesuto", text: "test", textEn: "test" } }, { t: "は" }, { t: "難", f: "むずか", hl: true }, { t: "しかった", hl: true }, { t: "です" }, { t: "か" }], romaji: "kinou no tesuto wa muzukashikatta desu ka", english: "Was yesterday's test difficult?" },
    ] },
  { segments: [{ t: "速", f: "はや" }, { t: "い" }], romaji: "hayai", english: "fast",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tohle", textEn: "this" } }, { t: "車", f: "くるま", g: { romaji: "kuruma", text: "auto", textEn: "car" } }, { t: "は" }, { t: "速", f: "はや", hl: true }, { t: "いです", hl: true }], romaji: "kono kuruma wa hayai desu", english: "This car is fast." },
    examples: [
      { segments: [{ t: "新幹線", f: "しんかんせん", g: { romaji: "shinkansen", text: "rychlovlak šinkansen", textEn: "Shinkansen bullet train" } }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "速", f: "はや", hl: true }, { t: "い", hl: true }, { t: "です" }], romaji: "shinkansen wa totemo hayai desu", english: "The Shinkansen is very fast." },
      { segments: [{ t: "兄", f: "あに", g: { romaji: "ani", text: "starší bratr", textEn: "older brother" } }, { t: "は" }, { t: "足", f: "あし", g: { romaji: "ashi", text: "nohy", textEn: "legs / feet" } }, { t: "が" }, { t: "速", f: "はや", hl: true }, { t: "い", hl: true }, { t: "です" }], romaji: "ani wa ashi ga hayai desu", english: "My older brother is a fast runner." },
    ] },
  { segments: [{ t: "遅", f: "おそ" }, { t: "い" }], romaji: "osoi", english: "slow / late",
    example: { segments: [{ t: "バス", g: { romaji: "basu", text: "autobus", textEn: "bus" } }, { t: "は" }, { t: "遅", f: "おそ", hl: true }, { t: "いです", hl: true }], romaji: "basu wa osoi desu", english: "The bus is slow." },
    examples: [
      { segments: [{ t: "すみません", g: { romaji: "sumimasen", text: "promiňte", textEn: "excuse me" } }, { t: "、" }, { t: "遅", f: "おそ", hl: true }, { t: "く", hl: true }, { t: "なりました", g: { romaji: "naru", text: "stát se", textEn: "become" } }], romaji: "sumimasen, osoku narimashita", english: "Sorry I'm late." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "は" }, { t: "遅", f: "おそ", hl: true }, { t: "く", hl: true }, { t: "まで" }, { t: "起", f: "お", g: { romaji: "okiru", text: "být vzhůru", textEn: "be awake" } }, { t: "きていました" }], romaji: "kinou wa osoku made okite imashita", english: "I stayed up late yesterday." },
    ] },
  { segments: [{ t: "長", f: "なが" }, { t: "い" }], romaji: "nagai", english: "long",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tato", textEn: "this" } }, { t: "川", f: "かわ", g: { romaji: "kawa", text: "řeka", textEn: "river" } }, { t: "は" }, { t: "長", f: "なが", hl: true }, { t: "いです", hl: true }], romaji: "kono kawa wa nagai desu", english: "This river is long." },
    examples: [
      { segments: [{ t: "妹", f: "いもうと", g: { romaji: "imouto", text: "mladší sestra", textEn: "younger sister" } }, { t: "は" }, { t: "髪", f: "かみ", g: { romaji: "kami", text: "vlasy", textEn: "hair" } }, { t: "が" }, { t: "長", f: "なが", hl: true }, { t: "い", hl: true }, { t: "です" }], romaji: "imouto wa kami ga nagai desu", english: "My younger sister has long hair." },
      { segments: [{ t: "長", f: "なが", hl: true }, { t: "い", hl: true }, { t: "休", f: "やす", g: { romaji: "yasumi", text: "volno / prázdniny", textEn: "time off / vacation" } }, { t: "み" }, { t: "が" }, { t: "欲", f: "ほ", g: { romaji: "hoshii", text: "chtít", textEn: "want" } }, { t: "しいです" }], romaji: "nagai yasumi ga hoshii desu", english: "I want a long vacation." },
    ] },
  { segments: [{ t: "短", f: "みじか" }, { t: "い" }], romaji: "mijikai", english: "short",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tato", textEn: "this" } }, { t: "道", f: "みち", g: { romaji: "michi", text: "cesta", textEn: "road / way" } }, { t: "は" }, { t: "短", f: "みじか", hl: true }, { t: "いです", hl: true }], romaji: "kono michi wa mijikai desu", english: "This road is short." },
    examples: [
      { segments: [{ t: "夏休", f: "なつやす", g: { romaji: "natsuyasumi", text: "letní prázdniny", textEn: "summer vacation" } }, { t: "み" }, { t: "は" }, { t: "短", f: "みじか", hl: true }, { t: "かった", hl: true }, { t: "です" }], romaji: "natsuyasumi wa mijikakatta desu", english: "Summer vacation was short." },
      { segments: [{ t: "短", f: "みじか", hl: true }, { t: "い", hl: true }, { t: "手紙", f: "てがみ", g: { romaji: "tegami", text: "dopis", textEn: "letter" } }, { t: "を" }, { t: "書", f: "か", g: { romaji: "kaku", text: "psát", textEn: "write" } }, { t: "きました" }], romaji: "mijikai tegami o kakimashita", english: "I wrote a short letter." },
    ] },
  { segments: [{ t: "近", f: "ちか" }, { t: "い" }], romaji: "chikai", english: "near",
    example: { segments: [{ t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží", textEn: "station" } }, { t: "は" }, { t: "近", f: "ちか", hl: true }, { t: "いです", hl: true }], romaji: "eki wa chikai desu", english: "The station is near." },
    examples: [
      { segments: [{ t: "家", f: "いえ", g: { romaji: "ie", text: "dům / domov", textEn: "house / home" } }, { t: "から" }, { t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží", textEn: "station" } }, { t: "まで" }, { t: "近", f: "ちか", hl: true }, { t: "い", hl: true }, { t: "です" }, { t: "か" }], romaji: "ie kara eki made chikai desu ka", english: "Is the station close to your house?" },
      { segments: [{ t: "近", f: "ちか", hl: true }, { t: "く", hl: true }, { t: "に" }, { t: "コンビニ", g: { romaji: "konbini", text: "večerka", textEn: "convenience store" } }, { t: "が" }, { t: "あります", g: { romaji: "aru", text: "být (věc)", textEn: "be (thing)" } }], romaji: "chikaku ni konbini ga arimasu", english: "There's a convenience store nearby." },
    ] },
  { segments: [{ t: "遠", f: "とお" }, { t: "い" }], romaji: "tooi", english: "far",
    example: { segments: [{ t: "学校", f: "がっこう", g: { romaji: "gakkou", text: "škola", textEn: "school" } }, { t: "は" }, { t: "遠", f: "とお", hl: true }, { t: "いです", hl: true }], romaji: "gakkou wa tooi desu", english: "The school is far." },
    examples: [
      { segments: [{ t: "空港", f: "くうこう", g: { romaji: "kuukou", text: "letiště", textEn: "airport" } }, { t: "は" }, { t: "ここ", g: { romaji: "koko", text: "tady", textEn: "here" } }, { t: "から" }, { t: "遠", f: "とお", hl: true }, { t: "い", hl: true }, { t: "です" }], romaji: "kuukou wa koko kara tooi desu", english: "The airport is far from here." },
      { segments: [{ t: "会社", f: "かいしゃ", g: { romaji: "kaisha", text: "firma", textEn: "company" } }, { t: "は" }, { t: "遠", f: "とお", hl: true }, { t: "くない", hl: true }, { t: "です" }], romaji: "kaisha wa tookunai desu", english: "The office isn't far." },
    ] },
  { segments: [{ t: "明", f: "あか" }, { t: "るい" }], romaji: "akarui", english: "bright",
    example: { segments: [{ t: "部屋", f: "へや", g: { romaji: "heya", text: "pokoj", textEn: "room" } }, { t: "が" }, { t: "明", f: "あか", hl: true }, { t: "るいです", hl: true }], romaji: "heya ga akarui desu", english: "The room is bright." },
    examples: [
      { segments: [{ t: "外", f: "そと", g: { romaji: "soto", text: "venku", textEn: "outside" } }, { t: "は" }, { t: "まだ", g: { romaji: "mada", text: "ještě", textEn: "still / more" } }, { t: "明", f: "あか", hl: true }, { t: "るい", hl: true }, { t: "です" }], romaji: "soto wa mada akarui desu", english: "It's still light outside." },
      { segments: [{ t: "姉", f: "あね", g: { romaji: "ane", text: "starší sestra", textEn: "older sister" } }, { t: "は" }, { t: "明", f: "あか", hl: true }, { t: "るい", hl: true }, { t: "人", f: "ひと", g: { romaji: "hito", text: "člověk", textEn: "person" } }, { t: "です" }], romaji: "ane wa akarui hito desu", english: "My older sister is a bright, cheerful person." },
    ] },
  { segments: [{ t: "暗", f: "くら" }, { t: "い" }], romaji: "kurai", english: "dark",
    example: { segments: [{ t: "部屋", f: "へや", g: { romaji: "heya", text: "pokoj", textEn: "room" } }, { t: "が" }, { t: "暗", f: "くら", hl: true }, { t: "いです", hl: true }], romaji: "heya ga kurai desu", english: "The room is dark." },
    examples: [
      { segments: [{ t: "冬", f: "ふゆ", g: { romaji: "fuyu", text: "zima", textEn: "winter" } }, { t: "は" }, { t: "五時", f: "ごじ", g: { romaji: "goji", text: "pět hodin", textEn: "five o'clock" } }, { t: "に" }, { t: "もう", g: { romaji: "mou", text: "už", textEn: "already" } }, { t: "暗", f: "くら", hl: true }, { t: "い", hl: true }, { t: "です" }], romaji: "fuyu wa goji ni mou kurai desu", english: "In winter it's already dark at five." },
      { segments: [{ t: "電気", f: "でんき", g: { romaji: "denki", text: "světlo", textEn: "light" } }, { t: "を" }, { t: "消", f: "け", g: { romaji: "kesu", text: "zhasnout", textEn: "turn off (the light)" } }, { t: "したら" }, { t: "、" }, { t: "部屋", f: "へや", g: { romaji: "heya", text: "pokoj", textEn: "room" } }, { t: "が" }, { t: "暗", f: "くら", hl: true }, { t: "く", hl: true }, { t: "なりました", g: { romaji: "naru", text: "stát se", textEn: "become" } }], romaji: "denki o keshitara, heya ga kuraku narimashita", english: "When I turned off the light, the room got dark." },
    ] },
  { segments: [{ t: "重", f: "おも" }, { t: "い" }], romaji: "omoi", english: "heavy",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tato", textEn: "this" } }, { t: "かばん", g: { romaji: "kaban", text: "taška", textEn: "bag" } }, { t: "は" }, { t: "重", f: "おも", hl: true }, { t: "いです", hl: true }], romaji: "kono kaban wa omoi desu", english: "This bag is heavy." },
    examples: [
      { segments: [{ t: "その", g: { romaji: "sono", text: "to", textEn: "that" } }, { t: "荷物", f: "にもつ", g: { romaji: "nimotsu", text: "zavazadlo", textEn: "luggage" } }, { t: "、" }, { t: "重", f: "おも", hl: true }, { t: "い", hl: true }, { t: "です" }, { t: "か" }], romaji: "sono nimotsu, omoi desu ka", english: "Is that luggage heavy?" },
      { segments: [{ t: "本", f: "ほん", g: { romaji: "hon", text: "kniha", textEn: "book" } }, { t: "が" }, { t: "たくさん", g: { romaji: "takusan", text: "hodně", textEn: "a lot / many" } }, { t: "入", f: "はい", g: { romaji: "hairu", text: "být uvnitř", textEn: "be inside" } }, { t: "っていて" }, { t: "、" }, { t: "重", f: "おも", hl: true }, { t: "かった", hl: true }, { t: "です" }], romaji: "hon ga takusan haitte ite, omokatta desu", english: "It was full of books, so it was heavy." },
    ] },
  { segments: [{ t: "軽", f: "かる" }, { t: "い" }], romaji: "karui", english: "light (weight)",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tato", textEn: "this" } }, { t: "かばん", g: { romaji: "kaban", text: "taška", textEn: "bag" } }, { t: "は" }, { t: "軽", f: "かる", hl: true }, { t: "いです", hl: true }], romaji: "kono kaban wa karui desu", english: "This bag is light." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "パソコン", g: { romaji: "pasokon", text: "počítač", textEn: "computer" } }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "軽", f: "かる", hl: true }, { t: "い", hl: true }, { t: "です" }, { t: "ね" }], romaji: "kono pasokon wa totemo karui desu ne", english: "This computer is really light, isn't it?" },
      { segments: [{ t: "朝", f: "あさ", g: { romaji: "asa", text: "ráno", textEn: "morning" } }, { t: "は" }, { t: "軽", f: "かる", hl: true }, { t: "い", hl: true }, { t: "食事", f: "しょくじ", g: { romaji: "shokuji", text: "jídlo", textEn: "food" } }, { t: "を" }, { t: "します", g: { romaji: "suru", text: "dělat", textEn: "do" } }], romaji: "asa wa karui shokuji o shimasu", english: "I have a light meal in the morning." },
    ] },
  { emoji: "💪", segments: [{ t: "強", f: "つよ" }, { t: "い" }], romaji: "tsuyoi", english: "strong",
    example: { segments: [{ t: "兄", f: "あに", g: { romaji: "ani", text: "starší bratr", textEn: "older brother" } }, { t: "は" }, { t: "強", f: "つよ", hl: true }, { t: "いです", hl: true }], romaji: "ani wa tsuyoi desu", english: "My older brother is strong." },
    examples: [
      { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "風", f: "かぜ", g: { romaji: "kaze", text: "vítr", textEn: "wind" } }, { t: "が" }, { t: "強", f: "つよ", hl: true }, { t: "い", hl: true }, { t: "です" }], romaji: "kyou wa kaze ga tsuyoi desu", english: "The wind is strong today." },
      { segments: [{ t: "昔", f: "むかし", g: { romaji: "mukashi", text: "dříve", textEn: "in the past" } }, { t: "、" }, { t: "父", f: "ちち", g: { romaji: "chichi", text: "táta", textEn: "dad" } }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "強", f: "つよ", hl: true }, { t: "かった", hl: true }, { t: "です" }], romaji: "mukashi, chichi wa totemo tsuyokatta desu", english: "My father used to be very strong." },
    ] },
  { segments: [{ t: "弱", f: "よわ" }, { t: "い" }], romaji: "yowai", english: "weak",
    example: { segments: [{ t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "は" }, { t: "弱", f: "よわ", hl: true }, { t: "いです", hl: true }], romaji: "watashi wa yowai desu", english: "I am weak." },
    examples: [
      { segments: [{ t: "弟", f: "おとうと", g: { romaji: "otouto", text: "mladší bratr", textEn: "younger brother" } }, { t: "は" }, { t: "体", f: "からだ", g: { romaji: "karada", text: "tělo", textEn: "body" } }, { t: "が" }, { t: "弱", f: "よわ", hl: true }, { t: "い", hl: true }, { t: "です" }], romaji: "otouto wa karada ga yowai desu", english: "My younger brother is physically weak." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "チーム", g: { romaji: "chiimu", text: "tým", textEn: "team" } }, { t: "は" }, { t: "弱", f: "よわ", hl: true }, { t: "くない", hl: true }, { t: "です" }], romaji: "kono chiimu wa yowakunai desu", english: "This team isn't weak." },
    ] },
  { segments: [{ t: "忙", f: "いそが" }, { t: "しい" }], romaji: "isogashii", english: "busy",
    example: { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "忙", f: "いそが", hl: true }, { t: "しいです", hl: true }], romaji: "kyou wa isogashii desu", english: "Today is busy." },
    examples: [
      { segments: [{ t: "先週", f: "せんしゅう", g: { romaji: "senshuu", text: "minulý týden", textEn: "last week" } }, { t: "は" }, { t: "仕事", f: "しごと", g: { romaji: "shigoto", text: "práce", textEn: "work / job" } }, { t: "が" }, { t: "忙", f: "いそが", hl: true }, { t: "しかった", hl: true }, { t: "です" }], romaji: "senshuu wa shigoto ga isogashikatta desu", english: "I was busy with work last week." },
      { segments: [{ t: "明日", f: "あした", g: { romaji: "ashita", text: "zítra", textEn: "tomorrow" } }, { t: "は" }, { t: "忙", f: "いそが", hl: true }, { t: "しい", hl: true }, { t: "です" }, { t: "か" }], romaji: "ashita wa isogashii desu ka", english: "Are you busy tomorrow?" },
    ] },
  { segments: [{ t: "面白", f: "おもしろ" }, { t: "い" }], romaji: "omoshiroi", english: "interesting",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tato", textEn: "this" } }, { t: "本", f: "ほん", g: { romaji: "hon", text: "kniha", textEn: "book" } }, { t: "は" }, { t: "面白", f: "おもしろ", hl: true }, { t: "いです", hl: true }], romaji: "kono hon wa omoshiroi desu", english: "This book is interesting." },
    examples: [
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "見", f: "み", g: { romaji: "miru", text: "vidět", textEn: "see" } }, { t: "た" }, { t: "映画", f: "えいが", g: { romaji: "eiga", text: "film", textEn: "movie" } }, { t: "は" }, { t: "面白", f: "おもしろ", hl: true }, { t: "かった", hl: true }, { t: "です" }], romaji: "kinou mita eiga wa omoshirokatta desu", english: "The movie I saw yesterday was interesting." },
      { segments: [{ t: "面白", f: "おもしろ", hl: true }, { t: "い", hl: true }, { t: "本", f: "ほん", g: { romaji: "hon", text: "kniha", textEn: "book" } }, { t: "を" }, { t: "教", f: "おし", g: { romaji: "oshieru", text: "říct / poradit", textEn: "tell / advise" } }, { t: "えて" }, { t: "ください" }], romaji: "omoshiroi hon o oshiete kudasai", english: "Please recommend an interesting book." },
    ] },
  { segments: [{ t: "つまらない" }], romaji: "tsumaranai", english: "boring",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "映画", f: "えいが", g: { romaji: "eiga", text: "film", textEn: "movie" } }, { t: "は" }, { t: "つまらない", hl: true }, { t: "です" }], romaji: "kono eiga wa tsumaranai desu", english: "This movie is boring." },
    examples: [
      { segments: [{ t: "授業", f: "じゅぎょう", g: { romaji: "jugyou", text: "vyučování", textEn: "classes" } }, { t: "は" }, { t: "つまらなかった", hl: true }, { t: "です" }], romaji: "jugyou wa tsumaranakatta desu", english: "The class was boring." },
      { segments: [{ t: "つまらない", hl: true }, { t: "話", f: "はなし", g: { romaji: "hanashi", text: "řeči / povídání", textEn: "talk / story" } }, { t: "は" }, { t: "聞", f: "き", g: { romaji: "kiku", text: "poslouchat", textEn: "listen" } }, { t: "きたくない" }, { t: "です" }], romaji: "tsumaranai hanashi wa kikitakunai desu", english: "I don't want to listen to boring talk." },
    ] },
  { emoji: "⚠️", segments: [{ t: "危", f: "あぶ" }, { t: "ない" }], romaji: "abunai", english: "dangerous",
    example: { segments: [{ t: "ここ", g: { romaji: "koko", text: "tady", textEn: "here" } }, { t: "は" }, { t: "危", f: "あぶ", hl: true }, { t: "ないです", hl: true }], romaji: "koko wa abunai desu", english: "It is dangerous here." },
    examples: [
      { segments: [{ t: "危", f: "あぶ", hl: true }, { t: "ない", hl: true }, { t: "！" }, { t: "車", f: "くるま", g: { romaji: "kuruma", text: "auto", textEn: "car" } }, { t: "が" }, { t: "来", f: "き", g: { romaji: "kuru", text: "přijet", textEn: "come" } }, { t: "ます" }, { t: "よ" }], romaji: "abunai! kuruma ga kimasu yo", english: "Watch out, it's dangerous! A car is coming." },
      { segments: [{ t: "危", f: "あぶ", hl: true }, { t: "ない", hl: true }, { t: "所", f: "ところ", g: { romaji: "tokoro", text: "místo", textEn: "place" } }, { t: "に" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít", textEn: "go" } }, { t: "かないで" }, { t: "ください" }], romaji: "abunai tokoro ni ikanaide kudasai", english: "Please don't go to dangerous places." },
    ] },
  { segments: [{ t: "汚", f: "きたな" }, { t: "い" }], romaji: "kitanai", english: "dirty",
    example: { segments: [{ t: "部屋", f: "へや", g: { romaji: "heya", text: "pokoj", textEn: "room" } }, { t: "が" }, { t: "汚", f: "きたな", hl: true }, { t: "いです", hl: true }], romaji: "heya ga kitanai desu", english: "The room is dirty." },
    examples: [
      { segments: [{ t: "汚", f: "きたな", hl: true }, { t: "い", hl: true }, { t: "手", f: "て", g: { romaji: "te", text: "ruce", textEn: "hands" } }, { t: "で" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べないで" }, { t: "ください" }], romaji: "kitanai te de tabenaide kudasai", english: "Don't eat with dirty hands." },
      { segments: [{ t: "弟", f: "おとうと", g: { romaji: "otouto", text: "mladší bratr", textEn: "younger brother" } }, { t: "の" }, { t: "部屋", f: "へや", g: { romaji: "heya", text: "pokoj", textEn: "room" } }, { t: "は" }, { t: "いつも", g: { romaji: "itsumo", text: "vždycky", textEn: "always" } }, { t: "汚", f: "きたな", hl: true }, { t: "い", hl: true }, { t: "です" }], romaji: "otouto no heya wa itsumo kitanai desu", english: "My younger brother's room is always dirty." },
    ] },
  { segments: [{ t: "美", f: "うつく" }, { t: "しい" }], romaji: "utsukushii", english: "beautiful",
    example: { segments: [{ t: "花", f: "はな", g: { romaji: "hana", text: "květina", textEn: "flower" } }, { t: "が" }, { t: "美", f: "うつく", hl: true }, { t: "しいです", hl: true }], romaji: "hana ga utsukushii desu", english: "The flowers are beautiful." },
    examples: [
      { segments: [{ t: "美", f: "うつく", hl: true }, { t: "しい", hl: true }, { t: "音楽", f: "おんがく", g: { romaji: "ongaku", text: "hudba", textEn: "music" } }, { t: "です" }, { t: "ね" }], romaji: "utsukushii ongaku desu ne", english: "What beautiful music." },
      { segments: [{ t: "山", f: "やま", g: { romaji: "yama", text: "hora", textEn: "mountain" } }, { t: "から" }, { t: "見", f: "み", g: { romaji: "miru", text: "vidět", textEn: "see" } }, { t: "た" }, { t: "景色", f: "けしき", g: { romaji: "keshiki", text: "výhled", textEn: "view" } }, { t: "は" }, { t: "美", f: "うつく", hl: true }, { t: "しかった", hl: true }, { t: "です" }], romaji: "yama kara mita keshiki wa utsukushikatta desu", english: "The view from the mountain was beautiful." },
    ] },
  { segments: [{ t: "まずい" }], romaji: "mazui", english: "bad-tasting",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tohle", textEn: "this" } }, { t: "料理", f: "りょうり", g: { romaji: "ryouri", text: "jídlo", textEn: "food" } }, { t: "は" }, { t: "まずい", hl: true }, { t: "です" }], romaji: "kono ryouri wa mazui desu", english: "This food tastes bad." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tahle", textEn: "this" } }, { t: "コーヒー", g: { romaji: "koohii", text: "káva", textEn: "coffee" } }, { t: "は" }, { t: "まずくない", hl: true }, { t: "です" }, { t: "よ" }], romaji: "kono koohii wa mazukunai desu yo", english: "This coffee doesn't taste bad." },
      { segments: [{ t: "あの", g: { romaji: "ano", text: "tamten", textEn: "that (over there)" } }, { t: "店", f: "みせ", g: { romaji: "mise", text: "podnik", textEn: "place / shop" } }, { t: "の" }, { t: "ラーメン", g: { romaji: "raamen", text: "rámen", textEn: "ramen" } }, { t: "は" }, { t: "まずかった", hl: true }, { t: "です" }], romaji: "ano mise no raamen wa mazukatta desu", english: "The ramen at that place tasted bad." },
    ] },
  { segments: [{ t: "うるさい" }], romaji: "urusai", english: "noisy",
    example: { segments: [{ t: "ここ", g: { romaji: "koko", text: "tady", textEn: "here" } }, { t: "は" }, { t: "うるさい", hl: true }, { t: "です" }], romaji: "koko wa urusai desu", english: "It is noisy here." },
    examples: [
      { segments: [{ t: "隣", f: "となり", g: { romaji: "tonari", text: "vedlejší", textEn: "next door" } }, { t: "の" }, { t: "部屋", f: "へや", g: { romaji: "heya", text: "pokoj", textEn: "room" } }, { t: "が" }, { t: "うるさくて", hl: true }, { t: "、" }, { t: "寝", f: "ね", g: { romaji: "neru", text: "spát", textEn: "sleep" } }, { t: "られません" }], romaji: "tonari no heya ga urusakute, neraremasen", english: "The room next door is noisy, so I can't sleep." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "の" }, { t: "電車", f: "でんしゃ", g: { romaji: "densha", text: "vlak", textEn: "train" } }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "うるさかった", hl: true }, { t: "です" }], romaji: "kinou no densha wa totemo urusakatta desu", english: "The train was very noisy yesterday." },
    ] },
  { segments: [{ t: "優", f: "やさ" }, { t: "しい" }], romaji: "yasashii", english: "kind / gentle",
    example: { segments: [{ t: "母", f: "はは", g: { romaji: "haha", text: "máma", textEn: "mom" } }, { t: "は" }, { t: "優", f: "やさ", hl: true }, { t: "しいです", hl: true }], romaji: "haha wa yasashii desu", english: "My mother is kind." },
    examples: [
      { segments: [{ t: "祖母", f: "そぼ", g: { romaji: "sobo", text: "babička", textEn: "grandmother" } }, { t: "は" }, { t: "いつも", g: { romaji: "itsumo", text: "vždycky", textEn: "always" } }, { t: "優", f: "やさ", hl: true }, { t: "しい", hl: true }, { t: "です" }], romaji: "sobo wa itsumo yasashii desu", english: "My grandmother is always kind." },
      { segments: [{ t: "動物", f: "どうぶつ", g: { romaji: "doubutsu", text: "zvířata", textEn: "animals" } }, { t: "に" }, { t: "優", f: "やさ", hl: true }, { t: "しく", hl: true }, { t: "して", g: { romaji: "suru", text: "dělat", textEn: "do" } }, { t: "ください" }], romaji: "doubutsu ni yasashiku shite kudasai", english: "Please be gentle with animals." },
    ] },
  { segments: [{ t: "若", f: "わか" }, { t: "い" }], romaji: "wakai", english: "young",
    example: { segments: [{ t: "先生", f: "せんせい", g: { romaji: "sensei", text: "učitel", textEn: "teacher" } }, { t: "は" }, { t: "若", f: "わか", hl: true }, { t: "いです", hl: true }], romaji: "sensei wa wakai desu", english: "The teacher is young." },
    examples: [
      { segments: [{ t: "若", f: "わか", hl: true }, { t: "い", hl: true }, { t: "時", f: "とき", g: { romaji: "toki", text: "doba / když", textEn: "time / when" } }, { t: "、" }, { t: "よく", g: { romaji: "yoku", text: "často", textEn: "often" } }, { t: "旅行", f: "りょこう", g: { romaji: "ryokou", text: "cestování", textEn: "travel" } }, { t: "しました" }], romaji: "wakai toki, yoku ryokou shimashita", english: "When I was young, I traveled a lot." },
      { segments: [{ t: "あの", g: { romaji: "ano", text: "tamten", textEn: "that (over there)" } }, { t: "人", f: "ひと", g: { romaji: "hito", text: "člověk", textEn: "person" } }, { t: "は" }, { t: "若", f: "わか", hl: true }, { t: "く", hl: true }, { t: "見", f: "み", g: { romaji: "mieru", text: "vypadat", textEn: "look / seem" } }, { t: "えます" }, { t: "ね" }], romaji: "ano hito wa wakaku miemasu ne", english: "That person looks young, don't you think?" },
    ] },
  { segments: [{ t: "広", f: "ひろ" }, { t: "い" }], romaji: "hiroi", english: "spacious / wide",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "部屋", f: "へや", g: { romaji: "heya", text: "pokoj", textEn: "room" } }, { t: "は" }, { t: "広", f: "ひろ", hl: true }, { t: "いです", hl: true }], romaji: "kono heya wa hiroi desu", english: "This room is spacious." },
    examples: [
      { segments: [{ t: "新", f: "あたら", g: { romaji: "atarashii", text: "nový", textEn: "new" } }, { t: "しい" }, { t: "家", f: "いえ", g: { romaji: "ie", text: "dům", textEn: "house" } }, { t: "は" }, { t: "広", f: "ひろ", hl: true }, { t: "い", hl: true }, { t: "です" }, { t: "か" }], romaji: "atarashii ie wa hiroi desu ka", english: "Is your new house spacious?" },
      { segments: [{ t: "前", f: "まえ", g: { romaji: "mae", text: "dřívější", textEn: "former" } }, { t: "の" }, { t: "部屋", f: "へや", g: { romaji: "heya", text: "pokoj", textEn: "room" } }, { t: "は" }, { t: "広", f: "ひろ", hl: true }, { t: "くなかった", hl: true }, { t: "です" }], romaji: "mae no heya wa hirokunakatta desu", english: "My previous room wasn't spacious." },
    ] },
  { segments: [{ t: "狭", f: "せま" }, { t: "い" }], romaji: "semai", english: "narrow",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "部屋", f: "へや", g: { romaji: "heya", text: "pokoj", textEn: "room" } }, { t: "は" }, { t: "狭", f: "せま", hl: true }, { t: "いです", hl: true }], romaji: "kono heya wa semai desu", english: "This room is narrow." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tato", textEn: "this" } }, { t: "道", f: "みち", g: { romaji: "michi", text: "ulice", textEn: "street" } }, { t: "は" }, { t: "狭", f: "せま", hl: true }, { t: "い", hl: true }, { t: "から" }, { t: "、" }, { t: "気", f: "き", g: { romaji: "ki o tsukeru", text: "dávat pozor", textEn: "be careful" } }, { t: "を" }, { t: "つけて" }, { t: "ください" }], romaji: "kono michi wa semai kara, ki o tsukete kudasai", english: "This street is narrow, so please be careful." },
      { segments: [{ t: "東京", f: "とうきょう", g: { romaji: "toukyou", text: "Tokio", textEn: "Tokyo" } }, { t: "の" }, { t: "アパート", g: { romaji: "apaato", text: "byt", textEn: "apartment" } }, { t: "は" }, { t: "狭", f: "せま", hl: true }, { t: "かった", hl: true }, { t: "です" }], romaji: "toukyou no apaato wa semakatta desu", english: "My apartment in Tokyo was cramped." },
    ] },
  { segments: [{ t: "多", f: "おお" }, { t: "い" }], romaji: "ooi", english: "many",
    example: { segments: [{ t: "人", f: "ひと", g: { romaji: "hito", text: "lidé", textEn: "people" } }, { t: "が" }, { t: "多", f: "おお", hl: true }, { t: "いです", hl: true }], romaji: "hito ga ooi desu", english: "There are many people." },
    examples: [
      { segments: [{ t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "は" }, { t: "山", f: "やま", g: { romaji: "yama", text: "hory", textEn: "mountains" } }, { t: "が" }, { t: "多", f: "おお", hl: true }, { t: "い", hl: true }, { t: "です" }], romaji: "nihon wa yama ga ooi desu", english: "Japan has many mountains." },
      { segments: [{ t: "今年", f: "ことし", g: { romaji: "kotoshi", text: "letos", textEn: "this year" } }, { t: "は" }, { t: "雨", f: "あめ", g: { romaji: "ame", text: "déšť", textEn: "rain" } }, { t: "が" }, { t: "多", f: "おお", hl: true }, { t: "かった", hl: true }, { t: "です" }, { t: "ね" }], romaji: "kotoshi wa ame ga ookatta desu ne", english: "We had a lot of rain this year, didn't we?" },
    ] },
  { segments: [{ t: "少", f: "すく" }, { t: "ない" }], romaji: "sukunai", english: "few",
    example: { segments: [{ t: "人", f: "ひと", g: { romaji: "hito", text: "lidé", textEn: "people" } }, { t: "が" }, { t: "少", f: "すく", hl: true }, { t: "ないです", hl: true }], romaji: "hito ga sukunai desu", english: "There are few people." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tohle", textEn: "this" } }, { t: "町", f: "まち", g: { romaji: "machi", text: "město", textEn: "town" } }, { t: "は" }, { t: "店", f: "みせ", g: { romaji: "mise", text: "obchody", textEn: "shops" } }, { t: "が" }, { t: "少", f: "すく", hl: true }, { t: "ない", hl: true }, { t: "です" }], romaji: "kono machi wa mise ga sukunai desu", english: "This town has few shops." },
      { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "宿題", f: "しゅくだい", g: { romaji: "shukudai", text: "domácí úkol", textEn: "homework" } }, { t: "が" }, { t: "少", f: "すく", hl: true }, { t: "なかった", hl: true }, { t: "です" }], romaji: "kyou wa shukudai ga sukunakatta desu", english: "There was little homework today." },
    ] },

  // na-adjectives
  { segments: [{ t: "好", f: "す" }, { t: "き" }], romaji: "suki", english: "liked / favorite",
    example: { segments: [{ t: "犬", f: "いぬ", g: { romaji: "inu", text: "pes", textEn: "dog" } }, { t: "が" }, { t: "好", f: "す", hl: true }, { t: "き", hl: true }, { t: "です" }], romaji: "inu ga suki desu", english: "I like dogs." },
    examples: [
      { segments: [{ t: "好", f: "す", hl: true }, { t: "き", hl: true }, { t: "な" }, { t: "料理", f: "りょうり", g: { romaji: "ryouri", text: "jídlo", textEn: "food" } }, { t: "は" }, { t: "何", f: "なん", g: { romaji: "nan", text: "co", textEn: "what" } }, { t: "です" }, { t: "か" }], romaji: "suki na ryouri wa nan desu ka", english: "What's your favorite food?" },
      { segments: [{ t: "子供", f: "こども", g: { romaji: "kodomo", text: "dítě", textEn: "child" } }, { t: "の" }, { t: "時", f: "とき", g: { romaji: "toki", text: "doba / když", textEn: "time / when" } }, { t: "、" }, { t: "野菜", f: "やさい", g: { romaji: "yasai", text: "zelenina", textEn: "vegetables" } }, { t: "が" }, { t: "好", f: "す", hl: true }, { t: "き", hl: true }, { t: "じゃなかった" }, { t: "です" }], romaji: "kodomo no toki, yasai ga suki ja nakatta desu", english: "As a child, I didn't like vegetables." },
    ] },
  { segments: [{ t: "嫌", f: "きら" }, { t: "い" }], romaji: "kirai", english: "disliked",
    example: { segments: [{ t: "虫", f: "むし", g: { romaji: "mushi", text: "hmyz", textEn: "insect" } }, { t: "が" }, { t: "嫌", f: "きら", hl: true }, { t: "い", hl: true }, { t: "です" }], romaji: "mushi ga kirai desu", english: "I dislike bugs." },
    examples: [
      { segments: [{ t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "は" }, { t: "雨", f: "あめ", g: { romaji: "ame", text: "déšť", textEn: "rain" } }, { t: "の" }, { t: "日", f: "ひ", g: { romaji: "hi", text: "den", textEn: "day" } }, { t: "が" }, { t: "嫌", f: "きら", hl: true }, { t: "い", hl: true }, { t: "です" }], romaji: "watashi wa ame no hi ga kirai desu", english: "I dislike rainy days." },
      { segments: [{ t: "嫌", f: "きら", hl: true }, { t: "い", hl: true }, { t: "な" }, { t: "野菜", f: "やさい", g: { romaji: "yasai", text: "zelenina", textEn: "vegetables" } }, { t: "は" }, { t: "あります", g: { romaji: "aru", text: "být (věc)", textEn: "be (thing)" } }, { t: "か" }], romaji: "kirai na yasai wa arimasu ka", english: "Are there any vegetables you dislike?" },
    ] },
  { emoji: "💪", segments: [{ t: "元気", f: "げんき" }], romaji: "genki", english: "healthy / energetic",
    example: { segments: [{ t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "は" }, { t: "元気", f: "げんき", hl: true }, { t: "です" }], romaji: "watashi wa genki desu", english: "I am well." },
    examples: [
      { segments: [{ t: "子供", f: "こども", g: { romaji: "kodomo", text: "dítě", textEn: "child" } }, { t: "たち" }, { t: "は" }, { t: "元気", f: "げんき", hl: true }, { t: "に", hl: true }, { t: "遊", f: "あそ", g: { romaji: "asobu", text: "hrát si", textEn: "play" } }, { t: "んでいます" }], romaji: "kodomotachi wa genki ni asonde imasu", english: "The children are playing energetically." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "は" }, { t: "元気", f: "げんき", hl: true }, { t: "じゃなかった" }, { t: "です" }], romaji: "kinou wa genki ja nakatta desu", english: "I wasn't feeling well yesterday." },
    ] },
  { segments: [{ t: "便利", f: "べんり" }], romaji: "benri", english: "convenient",
    example: { segments: [{ t: "電車", f: "でんしゃ", g: { romaji: "densha", text: "vlak", textEn: "train" } }, { t: "は" }, { t: "便利", f: "べんり", hl: true }, { t: "です" }], romaji: "densha wa benri desu", english: "The train is convenient." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tahle", textEn: "this" } }, { t: "アプリ", g: { romaji: "apuri", text: "aplikace", textEn: "app" } }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "便利", f: "べんり", hl: true }, { t: "です" }, { t: "よ" }], romaji: "kono apuri wa totemo benri desu yo", english: "This app is really convenient." },
      { segments: [{ t: "便利", f: "べんり", hl: true }, { t: "な" }, { t: "所", f: "ところ", g: { romaji: "tokoro", text: "místo", textEn: "place" } }, { t: "に" }, { t: "住", f: "す", g: { romaji: "sumu", text: "bydlet", textEn: "live" } }, { t: "みたいです" }], romaji: "benri na tokoro ni sumitai desu", english: "I want to live somewhere convenient." },
    ] },
  { segments: [{ t: "有名", f: "ゆうめい" }], romaji: "yuumei", english: "famous",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "店", f: "みせ", g: { romaji: "mise", text: "obchod", textEn: "shop" } }, { t: "は" }, { t: "有名", f: "ゆうめい", hl: true }, { t: "です" }], romaji: "kono mise wa yuumei desu", english: "This shop is famous." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "歌手", f: "かしゅ", g: { romaji: "kashu", text: "zpěvák", textEn: "singer" } }, { t: "は" }, { t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "で" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "有名", f: "ゆうめい", hl: true }, { t: "です" }], romaji: "kono kashu wa nihon de totemo yuumei desu", english: "This singer is very famous in Japan." },
      { segments: [{ t: "京都", f: "きょうと", g: { romaji: "kyouto", text: "Kjóto", textEn: "Kyoto" } }, { t: "は" }, { t: "古", f: "ふる", g: { romaji: "furui", text: "starý", textEn: "old" } }, { t: "い" }, { t: "お" }, { t: "寺", f: "てら", g: { romaji: "tera", text: "chrám", textEn: "temple" } }, { t: "で" }, { t: "有名", f: "ゆうめい", hl: true }, { t: "です" }], romaji: "kyouto wa furui otera de yuumei desu", english: "Kyoto is famous for its old temples." },
    ] },
  { segments: [{ t: "簡単", f: "かんたん" }], romaji: "kantan", english: "easy / simple",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "テスト", g: { romaji: "tesuto", text: "test", textEn: "test" } }, { t: "は" }, { t: "簡単", f: "かんたん", hl: true }, { t: "です" }], romaji: "kono tesuto wa kantan desu", english: "This test is easy." },
    examples: [
      { segments: [{ t: "宿題", f: "しゅくだい", g: { romaji: "shukudai", text: "domácí úkol", textEn: "homework" } }, { t: "は" }, { t: "簡単", f: "かんたん", hl: true }, { t: "でした" }], romaji: "shukudai wa kantan deshita", english: "The homework was easy." },
      { segments: [{ t: "簡単", f: "かんたん", hl: true }, { t: "な" }, { t: "日本語", f: "にほんご", g: { romaji: "nihongo", text: "japonština", textEn: "Japanese (language)" } }, { t: "で" }, { t: "話", f: "はな", g: { romaji: "hanasu", text: "mluvit", textEn: "speak" } }, { t: "して" }, { t: "ください" }], romaji: "kantan na nihongo de hanashite kudasai", english: "Please speak in simple Japanese." },
    ] },
  { segments: [{ t: "大変", f: "たいへん" }], romaji: "taihen", english: "tough / hard",
    example: { segments: [{ t: "仕事", f: "しごと", g: { romaji: "shigoto", text: "práce", textEn: "work / job" } }, { t: "が" }, { t: "大変", f: "たいへん", hl: true }, { t: "です" }], romaji: "shigoto ga taihen desu", english: "Work is tough." },
    examples: [
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "は" }, { t: "大変", f: "たいへん", hl: true }, { t: "でした" }, { t: "ね" }], romaji: "kinou wa taihen deshita ne", english: "Yesterday was tough, wasn't it?" },
      { segments: [{ t: "仕事", f: "しごと", g: { romaji: "shigoto", text: "práce", textEn: "work / job" } }, { t: "と" }, { t: "勉強", f: "べんきょう", g: { romaji: "benkyou", text: "studium", textEn: "study" } }, { t: "で" }, { t: "毎日", f: "まいにち", g: { romaji: "mainichi", text: "každý den", textEn: "every day" } }, { t: "大変", f: "たいへん", hl: true }, { t: "です" }], romaji: "shigoto to benkyou de mainichi taihen desu", english: "With work and study, every day is hard." },
    ] },
  { segments: [{ t: "大切", f: "たいせつ" }], romaji: "taisetsu", english: "important",
    example: { segments: [{ t: "家族", f: "かぞく", g: { romaji: "kazoku", text: "rodina", textEn: "family" } }, { t: "が" }, { t: "大切", f: "たいせつ", hl: true }, { t: "です" }], romaji: "kazoku ga taisetsu desu", english: "Family is important." },
    examples: [
      { segments: [{ t: "これ", g: { romaji: "kore", text: "tohle", textEn: "this" } }, { t: "は" }, { t: "大切", f: "たいせつ", hl: true }, { t: "な" }, { t: "写真", f: "しゃしん", g: { romaji: "shashin", text: "fotka", textEn: "photo" } }, { t: "です" }], romaji: "kore wa taisetsu na shashin desu", english: "This is an important photo." },
      { segments: [{ t: "友達", f: "ともだち", g: { romaji: "tomodachi", text: "kamarádi", textEn: "friends" } }, { t: "を" }, { t: "大切", f: "たいせつ", hl: true }, { t: "に", hl: true }, { t: "して", g: { romaji: "suru", text: "dělat", textEn: "do" } }, { t: "ください" }], romaji: "tomodachi o taisetsu ni shite kudasai", english: "Treat your friends as important." },
    ] },
  { segments: [{ t: "親切", f: "しんせつ" }], romaji: "shinsetsu", english: "kind",
    example: { segments: [{ t: "先生", f: "せんせい", g: { romaji: "sensei", text: "učitel", textEn: "teacher" } }, { t: "は" }, { t: "親切", f: "しんせつ", hl: true }, { t: "です" }], romaji: "sensei wa shinsetsu desu", english: "The teacher is kind." },
    examples: [
      { segments: [{ t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží", textEn: "station" } }, { t: "の" }, { t: "人", f: "ひと", g: { romaji: "hito", text: "člověk", textEn: "person" } }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "親切", f: "しんせつ", hl: true }, { t: "でした" }], romaji: "eki no hito wa totemo shinsetsu deshita", english: "The person at the station was very kind." },
      { segments: [{ t: "親切", f: "しんせつ", hl: true }, { t: "に", hl: true }, { t: "道", f: "みち", g: { romaji: "michi", text: "cesta", textEn: "road / way" } }, { t: "を" }, { t: "教", f: "おし", g: { romaji: "oshieru", text: "ukázat / říct", textEn: "show / tell" } }, { t: "えて" }, { t: "くれました" }], romaji: "shinsetsu ni michi o oshiete kuremashita", english: "Someone kindly showed me the way." },
    ] },
  { emoji: "✨", segments: [{ t: "きれい" }], romaji: "kirei", english: "pretty / clean",
    example: { segments: [{ t: "花", f: "はな", g: { romaji: "hana", text: "květina", textEn: "flower" } }, { t: "が" }, { t: "きれい", hl: true }, { t: "です" }], romaji: "hana ga kirei desu", english: "The flowers are pretty." },
    examples: [
      { segments: [{ t: "部屋", f: "へや", g: { romaji: "heya", text: "pokoj", textEn: "room" } }, { t: "を" }, { t: "きれい", hl: true }, { t: "に", hl: true }, { t: "しました", g: { romaji: "suru", text: "dělat", textEn: "do" } }], romaji: "heya o kirei ni shimashita", english: "I cleaned up the room." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "の" }, { t: "夜", f: "よる", g: { romaji: "yoru", text: "večer", textEn: "evening" } }, { t: "、" }, { t: "星", f: "ほし", g: { romaji: "hoshi", text: "hvězdy", textEn: "stars" } }, { t: "が" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "きれい", hl: true }, { t: "でした" }], romaji: "kinou no yoru, hoshi ga totemo kirei deshita", english: "The stars were very pretty last night." },
    ] },
  { emoji: "🤫", segments: [{ t: "静", f: "しず" }, { t: "か" }], romaji: "shizuka", english: "quiet",
    example: { segments: [{ t: "図書館", f: "としょかん", g: { romaji: "toshokan", text: "knihovna", textEn: "library" } }, { t: "は" }, { t: "静", f: "しず", hl: true }, { t: "か", hl: true }, { t: "です" }], romaji: "toshokan wa shizuka desu", english: "The library is quiet." },
    examples: [
      { segments: [{ t: "夜", f: "よる", g: { romaji: "yoru", text: "noc", textEn: "night" } }, { t: "は" }, { t: "静", f: "しず", hl: true }, { t: "かに", hl: true }, { t: "して", g: { romaji: "suru", text: "dělat", textEn: "do" } }, { t: "ください" }], romaji: "yoru wa shizuka ni shite kudasai", english: "Please be quiet at night." },
      { segments: [{ t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "は" }, { t: "静", f: "しず", hl: true }, { t: "か", hl: true }, { t: "な" }, { t: "町", f: "まち", g: { romaji: "machi", text: "město", textEn: "town" } }, { t: "に" }, { t: "住", f: "す", g: { romaji: "sumu", text: "bydlet", textEn: "live" } }, { t: "んでいます" }], romaji: "watashi wa shizuka na machi ni sunde imasu", english: "I live in a quiet town." },
    ] },

  // Days & calendar
  { segments: [{ t: "月曜日", f: "げつようび" }], romaji: "getsuyoubi", english: "Monday",
    example: { segments: [{ t: "月曜日", f: "げつようび", hl: true }, { t: "に" }, { t: "学校", f: "がっこう", g: { romaji: "gakkou", text: "škola", textEn: "school" } }, { t: "へ" }, { t: "行", f: "い" }, { t: "きます" }], romaji: "getsuyoubi ni gakkou e ikimasu", english: "I go to school on Monday." },
    examples: [
      { segments: [{ t: "月曜日", f: "げつようび", hl: true }, { t: "の" }, { t: "朝", f: "あさ", g: { romaji: "asa", text: "ráno", textEn: "morning" } }, { t: "は" }, { t: "いつも", g: { romaji: "itsumo", text: "vždycky", textEn: "always" } }, { t: "眠", f: "ねむ", g: { romaji: "nemui", text: "ospalý", textEn: "sleepy" } }, { t: "いです" }], romaji: "getsuyoubi no asa wa itsumo nemui desu", english: "I'm always sleepy on Monday mornings." },
      { segments: [{ t: "月曜日", f: "げつようび", hl: true }, { t: "から" }, { t: "金曜日", f: "きんようび", g: { romaji: "kinyoubi", text: "pátek", textEn: "Friday" } }, { t: "まで" }, { t: "働", f: "はたら", g: { romaji: "hataraku", text: "pracovat", textEn: "work" } }, { t: "きます" }], romaji: "getsuyoubi kara kinyoubi made hatarakimasu", english: "I work from Monday to Friday." },
    ] },
  { segments: [{ t: "火曜日", f: "かようび" }], romaji: "kayoubi", english: "Tuesday",
    example: { segments: [{ t: "火曜日", f: "かようび", hl: true }, { t: "は" }, { t: "忙", f: "いそが" }, { t: "しいです" }], romaji: "kayoubi wa isogashii desu", english: "Tuesday is busy." },
    examples: [
      { segments: [{ t: "火曜日", f: "かようび", hl: true }, { t: "に" }, { t: "日本語", f: "にほんご", g: { romaji: "nihongo", text: "japonština", textEn: "Japanese (language)" } }, { t: "の" }, { t: "授業", f: "じゅぎょう", g: { romaji: "jugyou", text: "vyučovací hodina", textEn: "class / lesson" } }, { t: "が" }, { t: "あります", g: { romaji: "arimasu", text: "mít / být", textEn: "have / be" } }], romaji: "kayoubi ni nihongo no jugyou ga arimasu", english: "I have a Japanese class on Tuesday." },
      { segments: [{ t: "先週", f: "せんしゅう", g: { romaji: "senshuu", text: "minulý týden", textEn: "last week" } }, { t: "の" }, { t: "火曜日", f: "かようび", hl: true }, { t: "は" }, { t: "雨", f: "あめ", g: { romaji: "ame", text: "déšť", textEn: "rain" } }, { t: "でした" }], romaji: "senshuu no kayoubi wa ame deshita", english: "It rained last Tuesday." },
    ] },
  { segments: [{ t: "水曜日", f: "すいようび" }], romaji: "suiyoubi", english: "Wednesday",
    example: { segments: [{ t: "水曜日", f: "すいようび", hl: true }, { t: "に" }, { t: "会", f: "あ" }, { t: "います" }], romaji: "suiyoubi ni aimasu", english: "I'll meet on Wednesday." },
    examples: [
      { segments: [{ t: "水曜日", f: "すいようび", hl: true }, { t: "は" }, { t: "図書館", f: "としょかん", g: { romaji: "toshokan", text: "knihovna", textEn: "library" } }, { t: "が" }, { t: "休", f: "やす", g: { romaji: "yasumi", text: "volno / zavřeno", textEn: "day off / closed" } }, { t: "み", g: { romaji: "yasumi", text: "volno / zavřeno", textEn: "day off / closed" } }, { t: "です" }], romaji: "suiyoubi wa toshokan ga yasumi desu", english: "The library is closed on Wednesdays." },
      { segments: [{ t: "水曜日", f: "すいようび", hl: true }, { t: "まで" }, { t: "に" }, { t: "宿題", f: "しゅくだい", g: { romaji: "shukudai", text: "domácí úkol", textEn: "homework" } }, { t: "を" }, { t: "出", f: "だ", g: { romaji: "dasu", text: "odevzdat", textEn: "hand in" } }, { t: "してください" }], romaji: "suiyoubi made ni shukudai o dashite kudasai", english: "Please hand in the homework by Wednesday." },
    ] },
  { segments: [{ t: "木曜日", f: "もくようび" }], romaji: "mokuyoubi", english: "Thursday",
    example: { segments: [{ t: "木曜日", f: "もくようび", hl: true }, { t: "に" }, { t: "映画", f: "えいが", g: { romaji: "eiga", text: "film", textEn: "movie" } }, { t: "を" }, { t: "見", f: "み" }, { t: "ます" }], romaji: "mokuyoubi ni eiga o mimasu", english: "I watch a movie on Thursday." },
    examples: [
      { segments: [{ t: "毎週", f: "まいしゅう", g: { romaji: "maishuu", text: "každý týden", textEn: "every week" } }, { t: "木曜日", f: "もくようび", hl: true }, { t: "に" }, { t: "プール", g: { romaji: "puuru", text: "bazén", textEn: "pool" } }, { t: "で" }, { t: "泳", f: "およ", g: { romaji: "oyogu", text: "plavat", textEn: "swim" } }, { t: "ぎます" }], romaji: "maishuu mokuyoubi ni puuru de oyogimasu", english: "I swim in the pool every Thursday." },
      { segments: [{ t: "テスト", g: { romaji: "tesuto", text: "test", textEn: "test" } }, { t: "は" }, { t: "木曜日", f: "もくようび", hl: true }, { t: "です" }, { t: "か" }], romaji: "tesuto wa mokuyoubi desu ka", english: "Is the test on Thursday?" },
    ] },
  { segments: [{ t: "金曜日", f: "きんようび" }], romaji: "kinyoubi", english: "Friday",
    example: { segments: [{ t: "金曜日", f: "きんようび", hl: true }, { t: "に" }, { t: "友達", f: "ともだち", g: { romaji: "tomodachi", text: "kamarád", textEn: "friend" } }, { t: "と" }, { t: "遊", f: "あそ" }, { t: "びます" }], romaji: "kinyoubi ni tomodachi to asobimasu", english: "On Friday I hang out with a friend." },
    examples: [
      { segments: [{ t: "金曜日", f: "きんようび", hl: true }, { t: "は" }, { t: "いつも", g: { romaji: "itsumo", text: "vždycky", textEn: "always" } }, { t: "早", f: "はや", g: { romaji: "hayaku", text: "brzy", textEn: "early / soon" } }, { t: "く" }, { t: "帰", f: "かえ", g: { romaji: "kaeru", text: "vrátit se domů", textEn: "go home" } }, { t: "ります" }], romaji: "kinyoubi wa itsumo hayaku kaerimasu", english: "On Fridays I always go home early." },
      { segments: [{ t: "やっと", g: { romaji: "yatto", text: "konečně", textEn: "finally" } }, { t: "金曜日", f: "きんようび", hl: true }, { t: "です" }, { t: "ね" }], romaji: "yatto kinyoubi desu ne", english: "Finally it's Friday, isn't it?" },
    ] },
  { segments: [{ t: "土曜日", f: "どようび" }], romaji: "doyoubi", english: "Saturday",
    example: { segments: [{ t: "土曜日", f: "どようび", hl: true }, { t: "は" }, { t: "休", f: "やす", g: { romaji: "yasumi", text: "volno", textEn: "day off" } }, { t: "み" }, { t: "です" }], romaji: "doyoubi wa yasumi desu", english: "Saturday is a day off." },
    examples: [
      { segments: [{ t: "土曜日", f: "どようび", hl: true }, { t: "に" }, { t: "買い物", f: "かいもの", g: { romaji: "kaimono", text: "nákup", textEn: "shopping" } }, { t: "に" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít", textEn: "go" } }, { t: "きます" }], romaji: "doyoubi ni kaimono ni ikimasu", english: "On Saturday I go shopping." },
      { segments: [{ t: "土曜日", f: "どようび", hl: true }, { t: "の" }, { t: "午後", f: "ごご", g: { romaji: "gogo", text: "odpoledne", textEn: "afternoon" } }, { t: "、" }, { t: "公園", f: "こうえん", g: { romaji: "kouen", text: "park", textEn: "park" } }, { t: "で" }, { t: "テニス", g: { romaji: "tenisu", text: "tenis", textEn: "tennis" } }, { t: "を" }, { t: "しました", g: { romaji: "shimashita", text: "hrál(a) jsem / dělal(a) jsem", textEn: "I played / I did" } }], romaji: "doyoubi no gogo, kouen de tenisu o shimashita", english: "On Saturday afternoon I played tennis in the park." },
    ] },
  { segments: [{ t: "日曜日", f: "にちようび" }], romaji: "nichiyoubi", english: "Sunday",
    example: { segments: [{ t: "日曜日", f: "にちようび", hl: true }, { t: "は" }, { t: "家", f: "いえ", g: { romaji: "ie", text: "domov", textEn: "home" } }, { t: "に" }, { t: "います" }], romaji: "nichiyoubi wa ie ni imasu", english: "On Sunday I stay at home." },
    examples: [
      { segments: [{ t: "日曜日", f: "にちようび", hl: true }, { t: "は" }, { t: "朝", f: "あさ", g: { romaji: "asa", text: "ráno", textEn: "morning" } }, { t: "ゆっくり", g: { romaji: "yukkuri", text: "v klidu / pomalu", textEn: "at ease / slowly" } }, { t: "寝", f: "ね", g: { romaji: "neru", text: "spát", textEn: "sleep" } }, { t: "ます" }], romaji: "nichiyoubi wa asa yukkuri nemasu", english: "On Sunday mornings I sleep in." },
      { segments: [{ t: "日曜日", f: "にちようび", hl: true }, { t: "に" }, { t: "家族", f: "かぞく", g: { romaji: "kazoku", text: "rodina", textEn: "family" } }, { t: "と" }, { t: "海", f: "うみ", g: { romaji: "umi", text: "moře", textEn: "sea" } }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jet", textEn: "go" } }, { t: "きました" }], romaji: "nichiyoubi ni kazoku to umi e ikimashita", english: "On Sunday I went to the sea with my family." },
    ] },
  { segments: [{ t: "週末", f: "しゅうまつ" }], romaji: "shuumatsu", english: "weekend",
    example: { segments: [{ t: "週末", f: "しゅうまつ", hl: true }, { t: "に" }, { t: "休", f: "やす" }, { t: "みます" }], romaji: "shuumatsu ni yasumimasu", english: "I rest on the weekend." },
    examples: [
      { segments: [{ t: "週末", f: "しゅうまつ", hl: true }, { t: "は" }, { t: "何", f: "なに", g: { romaji: "nani", text: "co", textEn: "what" } }, { t: "を" }, { t: "します", g: { romaji: "suru", text: "dělat", textEn: "do" } }, { t: "か" }], romaji: "shuumatsu wa nani o shimasu ka", english: "What do you do on weekends?" },
      { segments: [{ t: "週末", f: "しゅうまつ", hl: true }, { t: "、" }, { t: "祖母", f: "そぼ", g: { romaji: "sobo", text: "babička", textEn: "grandmother" } }, { t: "の" }, { t: "家", f: "いえ", g: { romaji: "ie", text: "dům", textEn: "house" } }, { t: "に" }, { t: "泊", f: "と", g: { romaji: "tomaru", text: "přespat / ubytovat se", textEn: "stay overnight" } }, { t: "まりました" }], romaji: "shuumatsu, sobo no ie ni tomarimashita", english: "At the weekend I stayed at my grandmother's house." },
    ] },
  { segments: [{ t: "今週", f: "こんしゅう" }], romaji: "konshuu", english: "this week",
    example: { segments: [{ t: "今週", f: "こんしゅう", hl: true }, { t: "は" }, { t: "忙", f: "いそが" }, { t: "しいです" }], romaji: "konshuu wa isogashii desu", english: "This week is busy." },
    examples: [
      { segments: [{ t: "今週", f: "こんしゅう", hl: true }, { t: "の" }, { t: "金曜日", f: "きんようび", g: { romaji: "kinyoubi", text: "pátek", textEn: "Friday" } }, { t: "に" }, { t: "テスト", g: { romaji: "tesuto", text: "test", textEn: "test" } }, { t: "が" }, { t: "あります", g: { romaji: "arimasu", text: "mít / být", textEn: "have / be" } }], romaji: "konshuu no kinyoubi ni tesuto ga arimasu", english: "There's a test this Friday." },
      { segments: [{ t: "今週", f: "こんしゅう", hl: true }, { t: "は" }, { t: "ずっと", g: { romaji: "zutto", text: "celou dobu", textEn: "all the time" } }, { t: "雨", f: "あめ", g: { romaji: "ame", text: "déšť", textEn: "rain" } }, { t: "でした" }], romaji: "konshuu wa zutto ame deshita", english: "It has rained all this week." },
    ] },
  { segments: [{ t: "来週", f: "らいしゅう" }], romaji: "raishuu", english: "next week",
    example: { segments: [{ t: "来週", f: "らいしゅう", hl: true }, { t: "、" }, { t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "へ" }, { t: "行", f: "い" }, { t: "きます" }], romaji: "raishuu, nihon e ikimasu", english: "Next week I go to Japan." },
    examples: [
      { segments: [{ t: "また", g: { romaji: "mata", text: "zase", textEn: "again" } }, { t: "来週", f: "らいしゅう", hl: true }, { t: "会", f: "あ", g: { romaji: "au", text: "potkat", textEn: "meet" } }, { t: "いましょう" }], romaji: "mata raishuu aimashou", english: "Let's meet again next week." },
      { segments: [{ t: "来週", f: "らいしゅう", hl: true }, { t: "から" }, { t: "夏休", f: "なつやす", g: { romaji: "natsuyasumi", text: "letní prázdniny", textEn: "summer vacation" } }, { t: "み", g: { romaji: "natsuyasumi", text: "letní prázdniny", textEn: "summer vacation" } }, { t: "です" }], romaji: "raishuu kara natsuyasumi desu", english: "Summer vacation starts next week." },
    ] },
  { segments: [{ t: "先週", f: "せんしゅう" }], romaji: "senshuu", english: "last week",
    example: { segments: [{ t: "先週", f: "せんしゅう", hl: true }, { t: "、" }, { t: "映画", f: "えいが", g: { romaji: "eiga", text: "film", textEn: "movie" } }, { t: "を" }, { t: "見", f: "み" }, { t: "ました" }], romaji: "senshuu, eiga o mimashita", english: "Last week I watched a movie." },
    examples: [
      { segments: [{ t: "先週", f: "せんしゅう", hl: true }, { t: "は" }, { t: "風邪", f: "かぜ", g: { romaji: "kaze", text: "nachlazení", textEn: "cold (illness)" } }, { t: "で" }, { t: "学校", f: "がっこう", g: { romaji: "gakkou", text: "škola", textEn: "school" } }, { t: "を" }, { t: "休", f: "やす", g: { romaji: "yasumu", text: "vzít si volno", textEn: "take time off" } }, { t: "みました" }], romaji: "senshuu wa kaze de gakkou o yasumimashita", english: "Last week I stayed home from school with a cold." },
      { segments: [{ t: "先週", f: "せんしゅう", hl: true }, { t: "買", f: "か", g: { romaji: "kau", text: "koupit", textEn: "buy" } }, { t: "った" }, { t: "本", f: "ほん", g: { romaji: "hon", text: "kniha", textEn: "book" } }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "面白", f: "おもしろ", g: { romaji: "omoshiroi", text: "zajímavý", textEn: "interesting" } }, { t: "いです" }], romaji: "senshuu katta hon wa totemo omoshiroi desu", english: "The book I bought last week is very interesting." },
    ] },
  { emoji: "⏱️", segments: [{ t: "時間", f: "じかん" }], romaji: "jikan", english: "time / hour",
    example: { segments: [{ t: "時間", f: "じかん", hl: true }, { t: "が" }, { t: "ありません", g: { romaji: "arimasen", text: "není / nemám", textEn: "there is no / I do not have" } }], romaji: "jikan ga arimasen", english: "I have no time." },
    examples: [
      { segments: [{ t: "もう", g: { romaji: "mou", text: "už", textEn: "already" } }, { t: "寝", f: "ね", g: { romaji: "neru", text: "jít spát", textEn: "go to bed" } }, { t: "る" }, { t: "時間", f: "じかん", hl: true }, { t: "です" }], romaji: "mou neru jikan desu", english: "It's already time to go to bed." },
      { segments: [{ t: "時間", f: "じかん", hl: true }, { t: "が" }, { t: "ある", g: { romaji: "aru", text: "mít / být", textEn: "have / be" } }, { t: "時", f: "とき", g: { romaji: "toki", text: "doba / když", textEn: "time / when" } }, { t: "、" }, { t: "本", f: "ほん", g: { romaji: "hon", text: "kniha", textEn: "book" } }, { t: "を" }, { t: "読", f: "よ", g: { romaji: "yomu", text: "číst", textEn: "read" } }, { t: "みます" }], romaji: "jikan ga aru toki, hon o yomimasu", english: "When I have time, I read books." },
    ] },
  { segments: [{ t: "今", f: "いま" }], romaji: "ima", english: "now",
    example: { segments: [{ t: "今", f: "いま", hl: true }, { t: "、" }, { t: "何時", f: "なんじ", g: { romaji: "nanji", text: "kolik hodin", textEn: "what time" } }, { t: "です" }, { t: "か" }], romaji: "ima, nanji desu ka", english: "What time is it now?" },
    examples: [
      { segments: [{ t: "今", f: "いま", hl: true }, { t: "、" }, { t: "晩ご飯", f: "ばんごはん", g: { romaji: "bangohan", text: "večeře", textEn: "dinner" } }, { t: "を" }, { t: "作", f: "つく", g: { romaji: "tsukuru", text: "vařit / udělat", textEn: "cook / make" } }, { t: "っています" }], romaji: "ima, bangohan o tsukutte imasu", english: "I'm making dinner now." },
      { segments: [{ t: "今", f: "いま", hl: true }, { t: "は" }, { t: "東京", f: "とうきょう", g: { romaji: "toukyou", text: "Tokio", textEn: "Tokyo" } }, { t: "に" }, { t: "住", f: "す", g: { romaji: "sumu", text: "bydlet", textEn: "live" } }, { t: "んでいます" }], romaji: "ima wa toukyou ni sunde imasu", english: "Now I live in Tokyo." },
    ] },
  { segments: [{ t: "毎日", f: "まいにち" }], romaji: "mainichi", english: "every day",
    example: { segments: [{ t: "毎日", f: "まいにち", hl: true }, { t: "、" }, { t: "日本語", f: "にほんご", g: { romaji: "nihongo", text: "japonština", textEn: "Japanese (language)" } }, { t: "を" }, { t: "勉強", f: "べんきょう", g: { romaji: "benkyou", text: "studium", textEn: "study" } }, { t: "します" }], romaji: "mainichi, nihongo o benkyou shimasu", english: "I study Japanese every day." },
    examples: [
      { segments: [{ t: "毎日", f: "まいにち", hl: true }, { t: "、" }, { t: "犬", f: "いぬ", g: { romaji: "inu", text: "pes", textEn: "dog" } }, { t: "と" }, { t: "散歩", f: "さんぽ", g: { romaji: "sanpo", text: "procházka", textEn: "walk" } }, { t: "します", g: { romaji: "suru", text: "dělat", textEn: "do" } }], romaji: "mainichi, inu to sanpo shimasu", english: "I go for a walk with my dog every day." },
      { segments: [{ t: "父", f: "ちち", g: { romaji: "chichi", text: "otec", textEn: "father" } }, { t: "は" }, { t: "毎日", f: "まいにち", hl: true }, { t: "電車", f: "でんしゃ", g: { romaji: "densha", text: "vlak", textEn: "train" } }, { t: "で" }, { t: "会社", f: "かいしゃ", g: { romaji: "kaisha", text: "firma", textEn: "company" } }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jet", textEn: "go" } }, { t: "きます" }], romaji: "chichi wa mainichi densha de kaisha e ikimasu", english: "My father goes to work by train every day." },
    ] },
  { segments: [{ t: "午前", f: "ごぜん" }], romaji: "gozen", english: "AM / morning",
    example: { segments: [{ t: "午前", f: "ごぜん", hl: true }, { t: "は" }, { t: "忙", f: "いそが" }, { t: "しいです" }], romaji: "gozen wa isogashii desu", english: "The morning is busy." },
    examples: [
      { segments: [{ t: "午前", f: "ごぜん", hl: true }, { t: "十時", f: "じゅうじ", g: { romaji: "juuji", text: "deset hodin", textEn: "ten o'clock" } }, { t: "に" }, { t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží", textEn: "station" } }, { t: "で" }, { t: "会", f: "あ", g: { romaji: "au", text: "potkat", textEn: "meet" } }, { t: "いましょう" }], romaji: "gozen juuji ni eki de aimashou", english: "Let's meet at the station at 10 a.m." },
      { segments: [{ t: "銀行", f: "ぎんこう", g: { romaji: "ginkou", text: "banka", textEn: "bank" } }, { t: "は" }, { t: "午前", f: "ごぜん", hl: true }, { t: "九時", f: "くじ", g: { romaji: "kuji", text: "devět hodin", textEn: "nine o'clock" } }, { t: "に" }, { t: "開", f: "あ", g: { romaji: "aku", text: "otevřít (se)", textEn: "open" } }, { t: "きます" }], romaji: "ginkou wa gozen kuji ni akimasu", english: "The bank opens at 9 a.m." },
    ] },
  { segments: [{ t: "午後", f: "ごご" }], romaji: "gogo", english: "PM / afternoon",
    example: { segments: [{ t: "午後", f: "ごご", hl: true }, { t: "に" }, { t: "勉強", f: "べんきょう", g: { romaji: "benkyou", text: "studium", textEn: "study" } }, { t: "します" }], romaji: "gogo ni benkyou shimasu", english: "I study in the afternoon." },
    examples: [
      { segments: [{ t: "午後", f: "ごご", hl: true }, { t: "三時", f: "さんじ", g: { romaji: "sanji", text: "tři hodiny", textEn: "three o'clock" } }, { t: "に" }, { t: "友達", f: "ともだち", g: { romaji: "tomodachi", text: "kamarád", textEn: "friend" } }, { t: "が" }, { t: "来", f: "き", g: { romaji: "kuru", text: "přijít", textEn: "come" } }, { t: "ます" }], romaji: "gogo sanji ni tomodachi ga kimasu", english: "My friend is coming at 3 p.m." },
      { segments: [{ t: "午後", f: "ごご", hl: true }, { t: "から" }, { t: "雨", f: "あめ", g: { romaji: "ame", text: "déšť", textEn: "rain" } }, { t: "が" }, { t: "降", f: "ふ", g: { romaji: "furu", text: "padá (déšť/sníh)", textEn: "falls (rain/snow)" } }, { t: "りました" }], romaji: "gogo kara ame ga furimashita", english: "It rained from the afternoon on." },
    ] },
  { segments: [{ t: "年", f: "とし" }], romaji: "toshi", english: "year",
    example: { segments: [{ t: "今年", f: "ことし", g: { romaji: "kotoshi", text: "letos", textEn: "this year" } }, { t: "は" }, { t: "いい", g: { romaji: "ii", text: "dobrý", textEn: "good" } }, { t: "年", f: "とし", hl: true }, { t: "です" }], romaji: "kotoshi wa ii toshi desu", english: "This year is a good year." },
    examples: [
      { segments: [{ t: "年", f: "とし", hl: true }, { t: "の" }, { t: "初", f: "はじ", g: { romaji: "hajime", text: "začátek", textEn: "beginning" } }, { t: "め", g: { romaji: "hajime", text: "začátek", textEn: "beginning" } }, { t: "に" }, { t: "神社", f: "じんじゃ", g: { romaji: "jinja", text: "šintoistická svatyně", textEn: "Shinto shrine" } }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít", textEn: "go" } }, { t: "きます" }], romaji: "toshi no hajime ni jinja e ikimasu", english: "At the start of the year we go to a shrine." },
      { segments: [{ t: "年", f: "とし", hl: true }, { t: "の" }, { t: "終", f: "お", g: { romaji: "owari", text: "konec", textEn: "end" } }, { t: "わり", g: { romaji: "owari", text: "konec", textEn: "end" } }, { t: "は" }, { t: "忙", f: "いそが", g: { romaji: "isogashii", text: "zaneprázdněný", textEn: "busy" } }, { t: "しいです" }], romaji: "toshi no owari wa isogashii desu", english: "The end of the year is busy." },
    ] },
  { segments: [{ t: "今年", f: "ことし" }], romaji: "kotoshi", english: "this year",
    example: { segments: [{ t: "今年", f: "ことし", hl: true }, { t: "、" }, { t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "へ" }, { t: "行", f: "い" }, { t: "きます" }], romaji: "kotoshi, nihon e ikimasu", english: "This year I go to Japan." },
    examples: [
      { segments: [{ t: "今年", f: "ことし", hl: true }, { t: "の" }, { t: "夏", f: "なつ", g: { romaji: "natsu", text: "léto", textEn: "summer" } }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "暑", f: "あつ", g: { romaji: "atsui", text: "horký", textEn: "hot" } }, { t: "いです" }], romaji: "kotoshi no natsu wa totemo atsui desu", english: "This summer is very hot." },
      { segments: [{ t: "今年", f: "ことし", hl: true }, { t: "から" }, { t: "英語", f: "えいご", g: { romaji: "eigo", text: "angličtina", textEn: "English (language)" } }, { t: "を" }, { t: "習", f: "なら", g: { romaji: "narau", text: "učit se", textEn: "learn" } }, { t: "っています" }], romaji: "kotoshi kara eigo o naratte imasu", english: "I've been learning English since the start of this year." },
    ] },
  { segments: [{ t: "来年", f: "らいねん" }], romaji: "rainen", english: "next year",
    example: { segments: [{ t: "来年", f: "らいねん", hl: true }, { t: "、" }, { t: "大学", f: "だいがく", g: { romaji: "daigaku", text: "univerzita", textEn: "university" } }, { t: "へ" }, { t: "行", f: "い" }, { t: "きます" }], romaji: "rainen, daigaku e ikimasu", english: "Next year I go to university." },
    examples: [
      { segments: [{ t: "来年", f: "らいねん", hl: true }, { t: "は" }, { t: "二十歳", f: "はたち", g: { romaji: "hatachi", text: "dvacet let", textEn: "twenty years old" } }, { t: "に" }, { t: "なります", g: { romaji: "naru", text: "stát se", textEn: "become" } }], romaji: "rainen wa hatachi ni narimasu", english: "Next year I'll turn twenty." },
      { segments: [{ t: "来年", f: "らいねん", hl: true }, { t: "の" }, { t: "春", f: "はる", g: { romaji: "haru", text: "jaro", textEn: "spring" } }, { t: "に" }, { t: "結婚", f: "けっこん", g: { romaji: "kekkon", text: "sňatek / svatba", textEn: "marriage / wedding" } }, { t: "します", g: { romaji: "suru", text: "dělat", textEn: "do" } }], romaji: "rainen no haru ni kekkon shimasu", english: "We're getting married next spring." },
    ] },
  { segments: [{ t: "去年", f: "きょねん" }], romaji: "kyonen", english: "last year",
    example: { segments: [{ t: "去年", f: "きょねん", hl: true }, { t: "、" }, { t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "へ" }, { t: "行", f: "い" }, { t: "きました" }], romaji: "kyonen, nihon e ikimashita", english: "Last year I went to Japan." },
    examples: [
      { segments: [{ t: "去年", f: "きょねん", hl: true }, { t: "の" }, { t: "冬", f: "ふゆ", g: { romaji: "fuyu", text: "zima", textEn: "winter" } }, { t: "は" }, { t: "雪", f: "ゆき", g: { romaji: "yuki", text: "sníh", textEn: "snow" } }, { t: "が" }, { t: "たくさん", g: { romaji: "takusan", text: "hodně", textEn: "a lot / many" } }, { t: "降", f: "ふ", g: { romaji: "furu", text: "padá (déšť/sníh)", textEn: "falls (rain/snow)" } }, { t: "りました" }], romaji: "kyonen no fuyu wa yuki ga takusan furimashita", english: "Last winter it snowed a lot." },
      { segments: [{ t: "去年", f: "きょねん", hl: true }, { t: "、" }, { t: "大学", f: "だいがく", g: { romaji: "daigaku", text: "univerzita", textEn: "university" } }, { t: "を" }, { t: "卒業", f: "そつぎょう", g: { romaji: "sotsugyou", text: "absolvování (školy)", textEn: "graduation" } }, { t: "しました", g: { romaji: "suru", text: "dělat", textEn: "do" } }], romaji: "kyonen, daigaku o sotsugyou shimashita", english: "Last year I graduated from university." },
    ] },

  // Seasons & weather
  { emoji: "🌸", segments: [{ t: "春", f: "はる" }], romaji: "haru", english: "spring",
    example: { segments: [{ t: "春", f: "はる", hl: true }, { t: "は" }, { t: "暖", f: "あたた", g: { romaji: "atatakai", text: "teplý", textEn: "warm" } }, { t: "かいです" }], romaji: "haru wa atatakai desu", english: "Spring is warm." },
    examples: [
      { segments: [{ t: "春", f: "はる", hl: true }, { t: "に" }, { t: "桜", f: "さくら", g: { romaji: "sakura", text: "sakura (třešeň)", textEn: "sakura (cherry blossom)" } }, { t: "が" }, { t: "咲", f: "さ", g: { romaji: "saku", text: "kvést", textEn: "bloom" } }, { t: "きます" }], romaji: "haru ni sakura ga sakimasu", english: "Cherry blossoms bloom in spring." },
      { segments: [{ t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "は" }, { t: "春", f: "はる", hl: true }, { t: "が" }, { t: "一番", f: "いちばん", g: { romaji: "ichiban", text: "nejvíc", textEn: "the most" } }, { t: "好", f: "す", g: { romaji: "suki", text: "mít rád", textEn: "like" } }, { t: "きです" }], romaji: "watashi wa haru ga ichiban suki desu", english: "I like spring the best." },
    ] },
  { emoji: "🏖️", segments: [{ t: "夏", f: "なつ" }], romaji: "natsu", english: "summer",
    example: { segments: [{ t: "夏", f: "なつ", hl: true }, { t: "は" }, { t: "暑", f: "あつ" }, { t: "いです" }], romaji: "natsu wa atsui desu", english: "Summer is hot." },
    examples: [
      { segments: [{ t: "夏", f: "なつ", hl: true }, { t: "に" }, { t: "海", f: "うみ", g: { romaji: "umi", text: "moře", textEn: "sea" } }, { t: "で" }, { t: "泳", f: "およ", g: { romaji: "oyogu", text: "plavat", textEn: "swim" } }, { t: "ぎます" }], romaji: "natsu ni umi de oyogimasu", english: "In summer I swim in the sea." },
      { segments: [{ t: "今年", f: "ことし", g: { romaji: "kotoshi", text: "letos", textEn: "this year" } }, { t: "の" }, { t: "夏", f: "なつ", hl: true }, { t: "は" }, { t: "北海道", f: "ほっかいどう", g: { romaji: "hokkaidou", text: "Hokkaidó", textEn: "Hokkaido" } }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jet", textEn: "go" } }, { t: "きました" }], romaji: "kotoshi no natsu wa hokkaidou e ikimashita", english: "This summer I went to Hokkaido." },
    ] },
  { emoji: "🍂", segments: [{ t: "秋", f: "あき" }], romaji: "aki", english: "autumn",
    example: { segments: [{ t: "秋", f: "あき", hl: true }, { t: "は" }, { t: "涼", f: "すず", g: { romaji: "suzushii", text: "příjemně chladný", textEn: "pleasantly cool" } }, { t: "しいです" }], romaji: "aki wa suzushii desu", english: "Autumn is cool." },
    examples: [
      { segments: [{ t: "秋", f: "あき", hl: true }, { t: "は" }, { t: "木", f: "き", g: { romaji: "ki", text: "strom", textEn: "tree" } }, { t: "の" }, { t: "葉", f: "は", g: { romaji: "ha", text: "list", textEn: "leaf" } }, { t: "が" }, { t: "赤", f: "あか", g: { romaji: "akai", text: "červený", textEn: "red" } }, { t: "くなります", g: { romaji: "naru", text: "stát se", textEn: "become" } }], romaji: "aki wa ki no ha ga akaku narimasu", english: "In autumn the leaves turn red." },
      { segments: [{ t: "秋", f: "あき", hl: true }, { t: "は" }, { t: "果物", f: "くだもの", g: { romaji: "kudamono", text: "ovoce", textEn: "fruit" } }, { t: "が" }, { t: "おいしいです", g: { romaji: "oishii desu", text: "je chutný", textEn: "is tasty" } }], romaji: "aki wa kudamono ga oishii desu", english: "Fruit is delicious in autumn." },
    ] },
  { emoji: "⛄", segments: [{ t: "冬", f: "ふゆ" }], romaji: "fuyu", english: "winter",
    example: { segments: [{ t: "冬", f: "ふゆ", hl: true }, { t: "は" }, { t: "寒", f: "さむ" }, { t: "いです" }], romaji: "fuyu wa samui desu", english: "Winter is cold." },
    examples: [
      { segments: [{ t: "冬", f: "ふゆ", hl: true }, { t: "は" }, { t: "よく", g: { romaji: "yoku", text: "často", textEn: "often" } }, { t: "雪", f: "ゆき", g: { romaji: "yuki", text: "sníh", textEn: "snow" } }, { t: "が" }, { t: "降", f: "ふ", g: { romaji: "furu", text: "padá (déšť/sníh)", textEn: "falls (rain/snow)" } }, { t: "ります" }], romaji: "fuyu wa yoku yuki ga furimasu", english: "It often snows in winter." },
      { segments: [{ t: "冬", f: "ふゆ", hl: true }, { t: "の" }, { t: "コート", g: { romaji: "kooto", text: "kabát", textEn: "coat" } }, { t: "を" }, { t: "買", f: "か", g: { romaji: "kau", text: "koupit", textEn: "buy" } }, { t: "いました" }], romaji: "fuyu no kooto o kaimashita", english: "I bought a winter coat." },
    ] },
  { emoji: "🌤️", segments: [{ t: "天気", f: "てんき" }], romaji: "tenki", english: "weather",
    example: { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "天気", f: "てんき", hl: true }, { t: "が" }, { t: "いい", g: { romaji: "ii", text: "dobrý", textEn: "good" } }, { t: "です" }], romaji: "kyou wa tenki ga ii desu", english: "The weather is good today." },
    examples: [
      { segments: [{ t: "明日", f: "あした", g: { romaji: "ashita", text: "zítra", textEn: "tomorrow" } }, { t: "の" }, { t: "天気", f: "てんき", hl: true }, { t: "は" }, { t: "どう", g: { romaji: "dou", text: "jak", textEn: "how" } }, { t: "です" }, { t: "か" }], romaji: "ashita no tenki wa dou desu ka", english: "What will the weather be like tomorrow?" },
      { segments: [{ t: "天気", f: "てんき", hl: true }, { t: "が" }, { t: "悪", f: "わる", g: { romaji: "warui", text: "špatný", textEn: "bad" } }, { t: "い" }, { t: "から" }, { t: "、" }, { t: "家", f: "いえ", g: { romaji: "ie", text: "doma", textEn: "at home" } }, { t: "に" }, { t: "います", g: { romaji: "imasu", text: "být (o živém)", textEn: "be (living things)" } }], romaji: "tenki ga warui kara, ie ni imasu", english: "The weather is bad, so I'm staying home." },
    ] },
  { emoji: "☀️", segments: [{ t: "晴", f: "は" }, { t: "れ" }], romaji: "hare", english: "sunny",
    example: { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "晴", f: "は", hl: true }, { t: "れ", hl: true }, { t: "です" }], romaji: "kyou wa hare desu", english: "Today is sunny." },
    examples: [
      { segments: [{ t: "晴", f: "は", hl: true }, { t: "れ", hl: true }, { t: "の" }, { t: "日", f: "ひ", g: { romaji: "hi", text: "den", textEn: "day" } }, { t: "は" }, { t: "公園", f: "こうえん", g: { romaji: "kouen", text: "park", textEn: "park" } }, { t: "を" }, { t: "散歩", f: "さんぽ", g: { romaji: "sanpo", text: "procházka", textEn: "walk" } }, { t: "します", g: { romaji: "suru", text: "dělat", textEn: "do" } }], romaji: "hare no hi wa kouen o sanpo shimasu", english: "On sunny days I take a walk in the park." },
      { segments: [{ t: "週末", f: "しゅうまつ", g: { romaji: "shuumatsu", text: "víkend", textEn: "weekend" } }, { t: "は" }, { t: "ずっと", g: { romaji: "zutto", text: "celou dobu", textEn: "all the time" } }, { t: "晴", f: "は", hl: true }, { t: "れ", hl: true }, { t: "でした" }], romaji: "shuumatsu wa zutto hare deshita", english: "It was sunny all weekend." },
    ] },

  // People & jobs
  { emoji: "🧍", segments: [{ t: "人", f: "ひと" }], romaji: "hito", english: "person",
    example: { segments: [{ t: "あの", g: { romaji: "ano", text: "tamten", textEn: "that (over there)" } }, { t: "人", f: "ひと", hl: true }, { t: "は" }, { t: "親切", f: "しんせつ", g: { romaji: "shinsetsu", text: "laskavý", textEn: "kind" } }, { t: "です" }], romaji: "ano hito wa shinsetsu desu", english: "That person is kind." },
    examples: [
      { segments: [{ t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží", textEn: "station" } }, { t: "に" }, { t: "たくさん", g: { romaji: "takusan", text: "hodně", textEn: "a lot / many" } }, { t: "の" }, { t: "人", f: "ひと", hl: true }, { t: "が" }, { t: "います", g: { romaji: "imasu", text: "být (o živém)", textEn: "be (living things)" } }], romaji: "eki ni takusan no hito ga imasu", english: "There are a lot of people at the station." },
      { segments: [{ t: "あの", g: { romaji: "ano", text: "tamten", textEn: "that (over there)" } }, { t: "背", f: "せ", g: { romaji: "se", text: "výška postavy", textEn: "height" } }, { t: "の" }, { t: "高", f: "たか", g: { romaji: "takai", text: "vysoký", textEn: "tall / high" } }, { t: "い" }, { t: "人", f: "ひと", hl: true }, { t: "は" }, { t: "誰", f: "だれ", g: { romaji: "dare", text: "kdo", textEn: "who" } }, { t: "です" }, { t: "か" }], romaji: "ano se no takai hito wa dare desu ka", english: "Who is that tall person?" },
    ] },
  { emoji: "👨", segments: [{ t: "男", f: "おとこ" }], romaji: "otoko", english: "man",
    example: { segments: [{ t: "男", f: "おとこ", hl: true }, { t: "の" }, { t: "人", f: "ひと", g: { romaji: "hito", text: "člověk", textEn: "person" } }, { t: "が" }, { t: "来", f: "き" }, { t: "ます" }], romaji: "otoko no hito ga kimasu", english: "A man is coming." },
    examples: [
      { segments: [{ t: "男", f: "おとこ", hl: true }, { t: "の" }, { t: "子", f: "こ", g: { romaji: "ko", text: "dítě", textEn: "child" } }, { t: "が" }, { t: "サッカー", g: { romaji: "sakkaa", text: "fotbal", textEn: "soccer" } }, { t: "を" }, { t: "しています", g: { romaji: "suru", text: "dělat", textEn: "do" } }], romaji: "otoko no ko ga sakkaa o shite imasu", english: "The boys are playing soccer." },
      { segments: [{ t: "あの", g: { romaji: "ano", text: "tamten", textEn: "that (over there)" } }, { t: "男", f: "おとこ", hl: true }, { t: "の" }, { t: "人", f: "ひと", g: { romaji: "hito", text: "člověk", textEn: "person" } }, { t: "は" }, { t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "の" }, { t: "兄", f: "あに", g: { romaji: "ani", text: "starší bratr", textEn: "older brother" } }, { t: "です" }], romaji: "ano otoko no hito wa watashi no ani desu", english: "That man is my older brother." },
    ] },
  { emoji: "👩", segments: [{ t: "女", f: "おんな" }], romaji: "onna", english: "woman",
    example: { segments: [{ t: "女", f: "おんな", hl: true }, { t: "の" }, { t: "人", f: "ひと", g: { romaji: "hito", text: "člověk", textEn: "person" } }, { t: "が" }, { t: "歌", f: "うた" }, { t: "います" }], romaji: "onna no hito ga utaimasu", english: "A woman is singing." },
    examples: [
      { segments: [{ t: "女", f: "おんな", hl: true }, { t: "の" }, { t: "子", f: "こ", g: { romaji: "ko", text: "dítě", textEn: "child" } }, { t: "が" }, { t: "花", f: "はな", g: { romaji: "hana", text: "květina", textEn: "flower" } }, { t: "を" }, { t: "持", f: "も", g: { romaji: "motsu", text: "mít / držet", textEn: "have / hold" } }, { t: "っています" }], romaji: "onna no ko ga hana o motte imasu", english: "A girl is holding flowers." },
      { segments: [{ t: "受付", f: "うけつけ", g: { romaji: "uketsuke", text: "recepce", textEn: "reception" } }, { t: "の" }, { t: "女", f: "おんな", hl: true }, { t: "の" }, { t: "人", f: "ひと", g: { romaji: "hito", text: "člověk", textEn: "person" } }, { t: "に" }, { t: "聞", f: "き", g: { romaji: "kiku", text: "zeptat se", textEn: "ask" } }, { t: "いてください" }], romaji: "uketsuke no onna no hito ni kiite kudasai", english: "Please ask the woman at the reception desk." },
    ] },
  { emoji: "👨‍⚕️", segments: [{ t: "医者", f: "いしゃ" }], romaji: "isha", english: "doctor",
    example: { segments: [{ t: "父", f: "ちち", g: { romaji: "chichi", text: "otec", textEn: "father" } }, { t: "は" }, { t: "医者", f: "いしゃ", hl: true }, { t: "です" }], romaji: "chichi wa isha desu", english: "My father is a doctor." },
    examples: [
      { segments: [{ t: "熱", f: "ねつ", g: { romaji: "netsu", text: "horečka", textEn: "fever" } }, { t: "が" }, { t: "ある", g: { romaji: "aru", text: "mít", textEn: "have" } }, { t: "ので", g: { romaji: "node", text: "protože", textEn: "because" } }, { t: "、" }, { t: "医者", f: "いしゃ", hl: true }, { t: "に" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít", textEn: "go" } }, { t: "きます" }], romaji: "netsu ga aru node, isha ni ikimasu", english: "I have a fever, so I'm going to the doctor." },
      { segments: [{ t: "将来", f: "しょうらい", g: { romaji: "shourai", text: "v budoucnu", textEn: "in the future" } }, { t: "、" }, { t: "医者", f: "いしゃ", hl: true }, { t: "に" }, { t: "なりたいです", g: { romaji: "naritai desu", text: "chci se stát", textEn: "I want to become" } }], romaji: "shourai, isha ni naritai desu", english: "I want to become a doctor in the future." },
    ] },
  { emoji: "🧑‍💼", segments: [{ t: "会社員", f: "かいしゃいん" }], romaji: "kaishain", english: "office worker",
    example: { segments: [{ t: "兄", f: "あに", g: { romaji: "ani", text: "starší bratr", textEn: "older brother" } }, { t: "は" }, { t: "会社員", f: "かいしゃいん", hl: true }, { t: "です" }], romaji: "ani wa kaishain desu", english: "My older brother is an office worker." },
    examples: [
      { segments: [{ t: "会社員", f: "かいしゃいん", hl: true }, { t: "は" }, { t: "毎日", f: "まいにち", g: { romaji: "mainichi", text: "každý den", textEn: "every day" } }, { t: "忙", f: "いそが", g: { romaji: "isogashii", text: "zaneprázdněný", textEn: "busy" } }, { t: "しいです" }], romaji: "kaishain wa mainichi isogashii desu", english: "Office workers are busy every day." },
      { segments: [{ t: "会社員", f: "かいしゃいん", hl: true }, { t: "に" }, { t: "なって", g: { romaji: "naru", text: "stát se", textEn: "become" } }, { t: "三年", f: "さんねん", g: { romaji: "sannen", text: "tři roky", textEn: "three years" } }, { t: "です" }], romaji: "kaishain ni natte sannen desu", english: "It's been three years since I became an office worker." },
    ] },
  { emoji: "🧑‍💻", segments: [{ t: "店員", f: "てんいん" }], romaji: "tenin", english: "shop clerk",
    example: { segments: [{ t: "店員", f: "てんいん", hl: true }, { t: "に" }, { t: "聞", f: "き", g: { romaji: "kiku", text: "zeptat se", textEn: "ask" } }, { t: "きます" }], romaji: "tenin ni kikimasu", english: "I ask the shop clerk." },
    examples: [
      { segments: [{ t: "あの", g: { romaji: "ano", text: "tamten", textEn: "that (over there)" } }, { t: "店", f: "みせ", g: { romaji: "mise", text: "obchod", textEn: "shop" } }, { t: "の" }, { t: "店員", f: "てんいん", hl: true }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "親切", f: "しんせつ", g: { romaji: "shinsetsu", text: "laskavý", textEn: "kind" } }, { t: "です" }], romaji: "ano mise no tenin wa totemo shinsetsu desu", english: "The clerks at that shop are very kind." },
      { segments: [{ t: "姉", f: "あね", g: { romaji: "ane", text: "starší sestra", textEn: "older sister" } }, { t: "は" }, { t: "パン", g: { romaji: "pan'ya", text: "pekárna", textEn: "bakery" } }, { t: "屋", f: "や", g: { romaji: "pan'ya", text: "pekárna", textEn: "bakery" } }, { t: "の" }, { t: "店員", f: "てんいん", hl: true }, { t: "です" }], romaji: "ane wa pan'ya no tenin desu", english: "My older sister is a clerk at a bakery." },
    ] },
  { emoji: "👮", segments: [{ t: "警察", f: "けいさつ" }], romaji: "keisatsu", english: "police",
    example: { segments: [{ t: "警察", f: "けいさつ", hl: true }, { t: "に" }, { t: "電話", f: "でんわ", g: { romaji: "denwa", text: "telefon", textEn: "phone" } }, { t: "します" }], romaji: "keisatsu ni denwa shimasu", english: "I call the police." },
    examples: [
      { segments: [{ t: "財布", f: "さいふ", g: { romaji: "saifu", text: "peněženka", textEn: "wallet" } }, { t: "を" }, { t: "なくした", g: { romaji: "nakusu", text: "ztratit", textEn: "lose" } }, { t: "ので", g: { romaji: "node", text: "protože", textEn: "because" } }, { t: "、" }, { t: "警察", f: "けいさつ", hl: true }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít", textEn: "go" } }, { t: "きました" }], romaji: "saifu o nakushita node, keisatsu e ikimashita", english: "I lost my wallet, so I went to the police." },
      { segments: [{ t: "警察", f: "けいさつ", hl: true }, { t: "は" }, { t: "すぐ", g: { romaji: "sugu", text: "hned", textEn: "right away" } }, { t: "来", f: "き", g: { romaji: "kuru", text: "přijet", textEn: "come" } }, { t: "ました" }], romaji: "keisatsu wa sugu kimashita", english: "The police came right away." },
    ] },

  // More places
  { emoji: "🚪", segments: [{ t: "部屋", f: "へや" }], romaji: "heya", english: "room",
    example: { segments: [{ t: "部屋", f: "へや", hl: true }, { t: "は" }, { t: "広", f: "ひろ" }, { t: "いです" }], romaji: "heya wa hiroi desu", english: "The room is spacious." },
    examples: [
      { segments: [{ t: "毎週", f: "まいしゅう", g: { romaji: "maishuu", text: "každý týden", textEn: "every week" } }, { t: "、" }, { t: "部屋", f: "へや", hl: true }, { t: "を" }, { t: "掃除", f: "そうじ", g: { romaji: "souji", text: "úklid", textEn: "cleaning" } }, { t: "します", g: { romaji: "suru", text: "dělat", textEn: "do" } }], romaji: "maishuu, heya o souji shimasu", english: "I clean my room every week." },
      { segments: [{ t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "の" }, { t: "部屋", f: "へや", hl: true }, { t: "は" }, { t: "二階", f: "にかい", g: { romaji: "nikai", text: "druhé podlaží", textEn: "second floor" } }, { t: "に" }, { t: "あります", g: { romaji: "arimasu", text: "být (o věci)", textEn: "be (things)" } }], romaji: "watashi no heya wa nikai ni arimasu", english: "My room is on the second floor." },
    ] },
  { emoji: "🍳", segments: [{ t: "台所", f: "だいどころ" }], romaji: "daidokoro", english: "kitchen",
    example: { segments: [{ t: "台所", f: "だいどころ", hl: true }, { t: "で" }, { t: "料理", f: "りょうり", g: { romaji: "ryouri", text: "jídlo / vaření", textEn: "food / cooking" } }, { t: "を" }, { t: "作", f: "つく" }, { t: "ります" }], romaji: "daidokoro de ryouri o tsukurimasu", english: "I cook in the kitchen." },
    examples: [
      { segments: [{ t: "母", f: "はは", g: { romaji: "haha", text: "matka", textEn: "mother" } }, { t: "は" }, { t: "台所", f: "だいどころ", hl: true }, { t: "に" }, { t: "います", g: { romaji: "imasu", text: "být (o živém)", textEn: "be (living things)" } }], romaji: "haha wa daidokoro ni imasu", english: "My mother is in the kitchen." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "家", f: "いえ", g: { romaji: "ie", text: "dům", textEn: "house" } }, { t: "の" }, { t: "台所", f: "だいどころ", hl: true }, { t: "は" }, { t: "広", f: "ひろ", g: { romaji: "hiroi", text: "prostorný", textEn: "spacious" } }, { t: "くて" }, { t: "明", f: "あか", g: { romaji: "akarui", text: "světlý", textEn: "bright" } }, { t: "るいです" }], romaji: "kono ie no daidokoro wa hirokute akarui desu", english: "The kitchen in this house is spacious and bright." },
    ] },
  { emoji: "🧑‍🏫", segments: [{ t: "教室", f: "きょうしつ" }], romaji: "kyoushitsu", english: "classroom",
    example: { segments: [{ t: "教室", f: "きょうしつ", hl: true }, { t: "で" }, { t: "勉強", f: "べんきょう", g: { romaji: "benkyou", text: "studium", textEn: "study" } }, { t: "します" }], romaji: "kyoushitsu de benkyou shimasu", english: "I study in the classroom." },
    examples: [
      { segments: [{ t: "教室", f: "きょうしつ", hl: true }, { t: "に" }, { t: "学生", f: "がくせい", g: { romaji: "gakusei", text: "student", textEn: "student" } }, { t: "が" }, { t: "三十人", f: "さんじゅうにん", g: { romaji: "sanjuunin", text: "třicet lidí", textEn: "thirty people" } }, { t: "います", g: { romaji: "imasu", text: "být (o živém)", textEn: "be (living things)" } }], romaji: "kyoushitsu ni gakusei ga sanjuunin imasu", english: "There are thirty students in the classroom." },
      { segments: [{ t: "教室", f: "きょうしつ", hl: true }, { t: "の" }, { t: "中", f: "なか", g: { romaji: "naka", text: "vnitřek / uvnitř", textEn: "inside" } }, { t: "で" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べないでください" }], romaji: "kyoushitsu no naka de tabenaide kudasai", english: "Please don't eat in the classroom." },
    ] },
  { emoji: "🎓", segments: [{ t: "大学", f: "だいがく" }], romaji: "daigaku", english: "university",
    example: { segments: [{ t: "大学", f: "だいがく", hl: true }, { t: "で" }, { t: "日本語", f: "にほんご", g: { romaji: "nihongo", text: "japonština", textEn: "Japanese (language)" } }, { t: "を" }, { t: "勉強", f: "べんきょう", g: { romaji: "benkyou", text: "studium", textEn: "study" } }, { t: "します" }], romaji: "daigaku de nihongo o benkyou shimasu", english: "I study Japanese at university." },
    examples: [
      { segments: [{ t: "兄", f: "あに", g: { romaji: "ani", text: "starší bratr", textEn: "older brother" } }, { t: "は" }, { t: "東京", f: "とうきょう", g: { romaji: "toukyou", text: "Tokio", textEn: "Tokyo" } }, { t: "の" }, { t: "大学", f: "だいがく", hl: true }, { t: "に" }, { t: "通", f: "かよ", g: { romaji: "kayou", text: "chodit (pravidelně)", textEn: "attend (regularly)" } }, { t: "っています" }], romaji: "ani wa toukyou no daigaku ni kayotte imasu", english: "My older brother goes to a university in Tokyo." },
      { segments: [{ t: "大学", f: "だいがく", hl: true }, { t: "の" }, { t: "図書館", f: "としょかん", g: { romaji: "toshokan", text: "knihovna", textEn: "library" } }, { t: "は" }, { t: "夜", f: "よる", g: { romaji: "yoru", text: "večer / noc", textEn: "evening / night" } }, { t: "十時", f: "じゅうじ", g: { romaji: "juuji", text: "deset hodin", textEn: "ten o'clock" } }, { t: "まで" }, { t: "開", f: "あ", g: { romaji: "aku", text: "být otevřený", textEn: "be open" } }, { t: "いています" }], romaji: "daigaku no toshokan wa yoru juuji made aite imasu", english: "The university library is open until 10 p.m." },
    ] },
  { emoji: "🏙️", segments: [{ t: "町", f: "まち" }], romaji: "machi", english: "town",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tohle", textEn: "this" } }, { t: "町", f: "まち", hl: true }, { t: "は" }, { t: "静", f: "しず", g: { romaji: "shizuka", text: "tichý", textEn: "quiet" } }, { t: "かです" }], romaji: "kono machi wa shizuka desu", english: "This town is quiet." },
    examples: [
      { segments: [{ t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "の" }, { t: "町", f: "まち", hl: true }, { t: "に" }, { t: "は" }, { t: "大", f: "おお", g: { romaji: "ookii", text: "velký", textEn: "big" } }, { t: "きい" }, { t: "公園", f: "こうえん", g: { romaji: "kouen", text: "park", textEn: "park" } }, { t: "が" }, { t: "あります", g: { romaji: "arimasu", text: "být (o věci)", textEn: "be (things)" } }], romaji: "watashi no machi ni wa ookii kouen ga arimasu", english: "There is a big park in my town." },
      { segments: [{ t: "町", f: "まち", hl: true }, { t: "の" }, { t: "人", f: "ひと", g: { romaji: "hito", text: "lidé", textEn: "people" } }, { t: "は" }, { t: "みんな", g: { romaji: "minna", text: "všichni", textEn: "everyone" } }, { t: "親切", f: "しんせつ", g: { romaji: "shinsetsu", text: "laskavý", textEn: "kind" } }, { t: "です" }], romaji: "machi no hito wa minna shinsetsu desu", english: "Everyone in the town is kind." },
    ] },
  { emoji: "🌍", segments: [{ t: "国", f: "くに" }], romaji: "kuni", english: "country",
    example: { segments: [{ t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "は" }, { t: "いい", g: { romaji: "ii", text: "dobrý", textEn: "good" } }, { t: "国", f: "くに", hl: true }, { t: "です" }], romaji: "nihon wa ii kuni desu", english: "Japan is a good country." },
    examples: [
      { segments: [{ t: "どの", g: { romaji: "dono", text: "který", textEn: "which" } }, { t: "国", f: "くに", hl: true }, { t: "から" }, { t: "来", f: "き", g: { romaji: "kuru", text: "přijít / přijet", textEn: "come" } }, { t: "ました" }, { t: "か" }], romaji: "dono kuni kara kimashita ka", english: "Which country are you from?" },
      { segments: [{ t: "いろいろな", g: { romaji: "iroirona", text: "různé", textEn: "various" } }, { t: "国", f: "くに", hl: true }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jet", textEn: "go" } }, { t: "きたいです" }], romaji: "iroirona kuni e ikitai desu", english: "I want to go to many different countries." },
    ] },
  { emoji: "🌏", segments: [{ t: "世界", f: "せかい" }], romaji: "sekai", english: "world",
    example: { segments: [{ t: "世界", f: "せかい", hl: true }, { t: "は" }, { t: "広", f: "ひろ" }, { t: "いです" }], romaji: "sekai wa hiroi desu", english: "The world is big." },
    examples: [
      { segments: [{ t: "世界", f: "せかい", hl: true }, { t: "で" }, { t: "一番", f: "いちばん", g: { romaji: "ichiban", text: "nej-", textEn: "most (superlative)" } }, { t: "高", f: "たか", g: { romaji: "takai", text: "vysoký", textEn: "tall / high" } }, { t: "い" }, { t: "山", f: "やま", g: { romaji: "yama", text: "hora", textEn: "mountain" } }, { t: "は" }, { t: "何", f: "なん", g: { romaji: "nan", text: "co", textEn: "what" } }, { t: "です" }, { t: "か" }], romaji: "sekai de ichiban takai yama wa nan desu ka", english: "What is the highest mountain in the world?" },
      { segments: [{ t: "いつか", g: { romaji: "itsuka", text: "někdy (jednou)", textEn: "someday" } }, { t: "世界", f: "せかい", hl: true }, { t: "を" }, { t: "旅行", f: "りょこう", g: { romaji: "ryokou", text: "cestování", textEn: "travel" } }, { t: "したいです" }], romaji: "itsuka sekai o ryokou shitai desu", english: "Someday I want to travel around the world." },
    ] },
  { emoji: "🛣️", segments: [{ t: "道", f: "みち" }], romaji: "michi", english: "road / street",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tato", textEn: "this" } }, { t: "道", f: "みち", hl: true }, { t: "は" }, { t: "長", f: "なが" }, { t: "いです" }], romaji: "kono michi wa nagai desu", english: "This road is long." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tato", textEn: "this" } }, { t: "道", f: "みち", hl: true }, { t: "を" }, { t: "まっすぐ", g: { romaji: "massugu", text: "rovně", textEn: "straight ahead" } }, { t: "行", f: "い", g: { romaji: "iku", text: "jít", textEn: "go" } }, { t: "ってください" }], romaji: "kono michi o massugu itte kudasai", english: "Please go straight along this road." },
      { segments: [{ t: "雪", f: "ゆき", g: { romaji: "yuki", text: "sníh", textEn: "snow" } }, { t: "で" }, { t: "道", f: "みち", hl: true }, { t: "が" }, { t: "白", f: "しろ", g: { romaji: "shiroi", text: "bílý", textEn: "white" } }, { t: "くなりました", g: { romaji: "naru", text: "stát se", textEn: "become" } }], romaji: "yuki de michi ga shiroku narimashita", english: "The road turned white with snow." },
    ] },
  { emoji: "🌉", segments: [{ t: "橋", f: "はし" }], romaji: "hashi", english: "bridge",
    example: { segments: [{ t: "橋", f: "はし", hl: true }, { t: "を" }, { t: "渡", f: "わた", g: { romaji: "wataru", text: "přejít / přejet", textEn: "cross" } }, { t: "ります" }], romaji: "hashi o watarimasu", english: "I cross the bridge." },
    examples: [
      { segments: [{ t: "あの", g: { romaji: "ano", text: "tamten", textEn: "that (over there)" } }, { t: "橋", f: "はし", hl: true }, { t: "は" }, { t: "とても", g: { romaji: "totemo", text: "velmi", textEn: "very" } }, { t: "古", f: "ふる", g: { romaji: "furui", text: "starý", textEn: "old" } }, { t: "いです" }], romaji: "ano hashi wa totemo furui desu", english: "That bridge is very old." },
      { segments: [{ t: "川", f: "かわ", g: { romaji: "kawa", text: "řeka", textEn: "river" } }, { t: "に" }, { t: "新", f: "あたら", g: { romaji: "atarashii", text: "nový", textEn: "new" } }, { t: "しい" }, { t: "橋", f: "はし", hl: true }, { t: "が" }, { t: "できました", g: { romaji: "dekimashita", text: "vzniklo / otevřelo se", textEn: "was built / opened" } }], romaji: "kawa ni atarashii hashi ga dekimashita", english: "A new bridge was built over the river." },
    ] },
  { emoji: "🏢", segments: [{ t: "建物", f: "たてもの" }], romaji: "tatemono", english: "building",
    example: { segments: [{ t: "あの", g: { romaji: "ano", text: "tamta", textEn: "that (over there)" } }, { t: "建物", f: "たてもの", hl: true }, { t: "は" }, { t: "高", f: "たか" }, { t: "いです" }], romaji: "ano tatemono wa takai desu", english: "That building is tall." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tato", textEn: "this" } }, { t: "建物", f: "たてもの", hl: true }, { t: "の" }, { t: "三階", f: "さんがい", g: { romaji: "sangai", text: "třetí podlaží", textEn: "third floor" } }, { t: "に" }, { t: "図書館", f: "としょかん", g: { romaji: "toshokan", text: "knihovna", textEn: "library" } }, { t: "が" }, { t: "あります", g: { romaji: "arimasu", text: "být (o věci)", textEn: "be (things)" } }], romaji: "kono tatemono no sangai ni toshokan ga arimasu", english: "There's a library on the third floor of this building." },
      { segments: [{ t: "京都", f: "きょうと", g: { romaji: "kyouto", text: "Kjóto", textEn: "Kyoto" } }, { t: "に" }, { t: "は" }, { t: "古", f: "ふる", g: { romaji: "furui", text: "starý", textEn: "old" } }, { t: "い" }, { t: "建物", f: "たてもの", hl: true }, { t: "が" }, { t: "たくさん", g: { romaji: "takusan", text: "hodně", textEn: "a lot / many" } }, { t: "あります", g: { romaji: "arimasu", text: "být (o věci)", textEn: "be (things)" } }], romaji: "kyouto ni wa furui tatemono ga takusan arimasu", english: "There are many old buildings in Kyoto." },
    ] },

  // Meals & food
  { emoji: "🍳", segments: [{ t: "朝", f: "あさ" }, { t: "ご" }, { t: "飯", f: "はん" }], romaji: "asagohan", english: "breakfast",
    example: { segments: [{ t: "朝", f: "あさ", hl: true }, { t: "ご", hl: true }, { t: "飯", f: "はん", hl: true }, { t: "を" }, { t: "食", f: "た" }, { t: "べます" }], romaji: "asagohan o tabemasu", english: "I eat breakfast." },
    examples: [
      { segments: [{ t: "毎朝", f: "まいあさ", g: { romaji: "maiasa", text: "každé ráno", textEn: "every morning" } }, { t: "、" }, { t: "朝", f: "あさ", hl: true }, { t: "ご", hl: true }, { t: "飯", f: "はん", hl: true }, { t: "に" }, { t: "パン", g: { romaji: "pan", text: "chléb", textEn: "bread" } }, { t: "を" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べます" }], romaji: "maiasa, asagohan ni pan o tabemasu", english: "Every morning I eat bread for breakfast." },
      { segments: [{ t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "朝", f: "あさ", hl: true }, { t: "ご", hl: true }, { t: "飯", f: "はん", hl: true }, { t: "を" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べませんでした" }], romaji: "kyou wa asagohan o tabemasen deshita", english: "I didn't eat breakfast today." },
    ] },
  { emoji: "🍱", segments: [{ t: "昼", f: "ひる" }, { t: "ご" }, { t: "飯", f: "はん" }], romaji: "hirugohan", english: "lunch",
    example: { segments: [{ t: "昼", f: "ひる", hl: true }, { t: "ご", hl: true }, { t: "飯", f: "はん", hl: true }, { t: "を" }, { t: "食", f: "た" }, { t: "べます" }], romaji: "hirugohan o tabemasu", english: "I eat lunch." },
    examples: [
      { segments: [{ t: "昼", f: "ひる", hl: true }, { t: "ご", hl: true }, { t: "飯", f: "はん", hl: true }, { t: "は" }, { t: "会社", f: "かいしゃ", g: { romaji: "kaisha", text: "firma", textEn: "company" } }, { t: "の" }, { t: "近", f: "ちか", g: { romaji: "chikaku", text: "blízko", textEn: "near / nearby" } }, { t: "く" }, { t: "で" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べます" }], romaji: "hirugohan wa kaisha no chikaku de tabemasu", english: "I eat lunch near my office." },
      { segments: [{ t: "昼", f: "ひる", hl: true }, { t: "ご", hl: true }, { t: "飯", f: "はん", hl: true }, { t: "の" }, { t: "あとで", g: { romaji: "ato de", text: "potom, po (něčem)", textEn: "later, after (something)" } }, { t: "、" }, { t: "少", f: "すこ", g: { romaji: "sukoshi", text: "trochu", textEn: "a little" } }, { t: "し" }, { t: "寝", f: "ね", g: { romaji: "neru", text: "spát", textEn: "sleep" } }, { t: "ます" }], romaji: "hirugohan no ato de, sukoshi nemasu", english: "After lunch, I sleep a little." },
    ] },
  { emoji: "🍽️", segments: [{ t: "晩", f: "ばん" }, { t: "ご" }, { t: "飯", f: "はん" }], romaji: "bangohan", english: "dinner",
    example: { segments: [{ t: "晩", f: "ばん", hl: true }, { t: "ご", hl: true }, { t: "飯", f: "はん", hl: true }, { t: "を" }, { t: "作", f: "つく" }, { t: "ります" }], romaji: "bangohan o tsukurimasu", english: "I make dinner." },
    examples: [
      { segments: [{ t: "晩", f: "ばん", hl: true }, { t: "ご", hl: true }, { t: "飯", f: "はん", hl: true }, { t: "は" }, { t: "七時", f: "しちじ", g: { romaji: "shichiji", text: "sedm hodin", textEn: "seven o'clock" } }, { t: "に" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べます" }], romaji: "bangohan wa shichiji ni tabemasu", english: "I eat dinner at seven o'clock." },
      { segments: [{ t: "今夜", f: "こんや", g: { romaji: "kon'ya", text: "dnes večer", textEn: "tonight" } }, { t: "の" }, { t: "晩", f: "ばん", hl: true }, { t: "ご", hl: true }, { t: "飯", f: "はん", hl: true }, { t: "は" }, { t: "カレー", g: { romaji: "karee", text: "kari", textEn: "curry" } }, { t: "です" }], romaji: "kon'ya no bangohan wa karee desu", english: "Tonight's dinner is curry." },
    ] },
  { emoji: "🍱", segments: [{ t: "お" }, { t: "弁当", f: "べんとう" }], romaji: "obentou", english: "bento box",
    example: { segments: [{ t: "お", hl: true }, { t: "弁当", f: "べんとう", hl: true }, { t: "を" }, { t: "買", f: "か" }, { t: "います" }], romaji: "obentou o kaimasu", english: "I buy a bento box." },
    examples: [
      { segments: [{ t: "母", f: "はは", g: { romaji: "haha", text: "(moje) matka", textEn: "(my) mother" } }, { t: "が" }, { t: "毎朝", f: "まいあさ", g: { romaji: "maiasa", text: "každé ráno", textEn: "every morning" } }, { t: "お", hl: true }, { t: "弁当", f: "べんとう", hl: true }, { t: "を" }, { t: "作", f: "つく", g: { romaji: "tsukuru", text: "dělat / vařit", textEn: "make / cook" } }, { t: "って" }, { t: "くれます", g: { romaji: "kureru", text: "(udělat) pro mě", textEn: "(do) for me" } }], romaji: "haha ga maiasa obentou o tsukutte kuremasu", english: "My mother makes me a bento every morning." },
      { segments: [{ t: "公園", f: "こうえん", g: { romaji: "kouen", text: "park", textEn: "park" } }, { t: "で" }, { t: "お", hl: true }, { t: "弁当", f: "べんとう", hl: true }, { t: "を" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べましょう" }], romaji: "kouen de obentou o tabemashou", english: "Let's eat our bento boxes in the park." },
    ] },
  { emoji: "🥤", segments: [{ t: "飲", f: "の" }, { t: "み" }, { t: "物", f: "もの" }], romaji: "nomimono", english: "drink",
    example: { segments: [{ t: "飲", f: "の", hl: true }, { t: "み", hl: true }, { t: "物", f: "もの", hl: true }, { t: "を" }, { t: "買", f: "か" }, { t: "います" }], romaji: "nomimono o kaimasu", english: "I buy a drink." },
    examples: [
      { segments: [{ t: "飲", f: "の", hl: true }, { t: "み", hl: true }, { t: "物", f: "もの", hl: true }, { t: "は" }, { t: "何", f: "なに", g: { romaji: "nani", text: "co", textEn: "what" } }, { t: "が" }, { t: "いい", g: { romaji: "ii", text: "dobrý", textEn: "good" } }, { t: "です" }, { t: "か" }], romaji: "nomimono wa nani ga ii desu ka", english: "What would you like to drink?" },
      { segments: [{ t: "冷", f: "つめ", g: { romaji: "tsumetai", text: "studený", textEn: "cold" } }, { t: "たい" }, { t: "飲", f: "の", hl: true }, { t: "み", hl: true }, { t: "物", f: "もの", hl: true }, { t: "が" }, { t: "欲", f: "ほ", g: { romaji: "hoshii", text: "chtít (mít)", textEn: "want (to have)" } }, { t: "しいです" }], romaji: "tsumetai nomimono ga hoshii desu", english: "I want a cold drink." },
    ] },
  { emoji: "🍴", segments: [{ t: "食", f: "た" }, { t: "べ" }, { t: "物", f: "もの" }], romaji: "tabemono", english: "food",
    example: { segments: [{ t: "食", f: "た", hl: true }, { t: "べ", hl: true }, { t: "物", f: "もの", hl: true }, { t: "が" }, { t: "好", f: "す" }, { t: "きです" }], romaji: "tabemono ga suki desu", english: "I like food." },
    examples: [
      { segments: [{ t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "の" }, { t: "食", f: "た", hl: true }, { t: "べ", hl: true }, { t: "物", f: "もの", hl: true }, { t: "は" }, { t: "おいしいです", g: { romaji: "oishii desu", text: "je chutný", textEn: "is tasty" } }], romaji: "nihon no tabemono wa oishii desu", english: "Japanese food is delicious." },
      { segments: [{ t: "好", f: "す", g: { romaji: "suki", text: "oblíbený", textEn: "favorite" } }, { t: "きな" }, { t: "食", f: "た", hl: true }, { t: "べ", hl: true }, { t: "物", f: "もの", hl: true }, { t: "は" }, { t: "何", f: "なん", g: { romaji: "nan", text: "co", textEn: "what" } }, { t: "です" }, { t: "か" }], romaji: "suki na tabemono wa nan desu ka", english: "What is your favorite food?" },
    ] },

  // Study & communication
  { emoji: "❓", segments: [{ t: "質問", f: "しつもん" }], romaji: "shitsumon", english: "question",
    example: { segments: [{ t: "質問", f: "しつもん", hl: true }, { t: "が" }, { t: "あります", g: { romaji: "arimasu", text: "mít / být", textEn: "have / be" } }], romaji: "shitsumon ga arimasu", english: "I have a question." },
    examples: [
      { segments: [{ t: "先生", f: "せんせい", g: { romaji: "sensei", text: "učitel(ka)", textEn: "teacher" } }, { t: "に" }, { t: "質問", f: "しつもん", hl: true }, { t: "を" }, { t: "しました", g: { romaji: "suru", text: "dělat", textEn: "do" } }], romaji: "sensei ni shitsumon o shimashita", english: "I asked the teacher a question." },
      { segments: [{ t: "質問", f: "しつもん", hl: true }, { t: "が" }, { t: "ある", g: { romaji: "aru", text: "mít / být", textEn: "have / be" } }, { t: "人", f: "ひと", g: { romaji: "hito", text: "člověk", textEn: "person" } }, { t: "は" }, { t: "手", f: "て", g: { romaji: "te", text: "ruka", textEn: "hand" } }, { t: "を" }, { t: "上", f: "あ", g: { romaji: "ageru", text: "zvednout", textEn: "raise" } }, { t: "げてください" }], romaji: "shitsumon ga aru hito wa te o agete kudasai", english: "Anyone with a question, please raise your hand." },
    ] },
  { emoji: "✅", segments: [{ t: "答", f: "こた" }, { t: "え" }], romaji: "kotae", english: "answer",
    example: { segments: [{ t: "答", f: "こた", hl: true }, { t: "え", hl: true }, { t: "を" }, { t: "言", f: "い" }, { t: "います" }], romaji: "kotae o iimasu", english: "I say the answer." },
    examples: [
      { segments: [{ t: "答", f: "こた", hl: true }, { t: "え", hl: true }, { t: "は" }, { t: "三番", f: "さんばん", g: { romaji: "sanban", text: "číslo tři", textEn: "number three" } }, { t: "です" }], romaji: "kotae wa sanban desu", english: "The answer is number three." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "問題", f: "もんだい", g: { romaji: "mondai", text: "úloha / problém", textEn: "problem" } }, { t: "の" }, { t: "答", f: "こた", hl: true }, { t: "え", hl: true }, { t: "が" }, { t: "分", f: "わ", g: { romaji: "wakaru", text: "rozumět / vědět", textEn: "understand / know" } }, { t: "かりません" }], romaji: "kono mondai no kotae ga wakarimasen", english: "I don't know the answer to this problem." },
    ] },
  { emoji: "💬", segments: [{ t: "言葉", f: "ことば" }], romaji: "kotoba", english: "word / language",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tohle", textEn: "this" } }, { t: "言葉", f: "ことば", hl: true }, { t: "を" }, { t: "覚", f: "おぼ" }, { t: "えます" }], romaji: "kono kotoba o oboemasu", english: "I memorize this word." },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "言葉", f: "ことば", hl: true }, { t: "の" }, { t: "意味", f: "いみ", g: { romaji: "imi", text: "význam", textEn: "meaning" } }, { t: "は" }, { t: "何", f: "なん", g: { romaji: "nan", text: "co", textEn: "what" } }, { t: "です" }, { t: "か" }], romaji: "kono kotoba no imi wa nan desu ka", english: "What is the meaning of this word?" },
      { segments: [{ t: "言葉", f: "ことば", hl: true }, { t: "が" }, { t: "分", f: "わ", g: { romaji: "wakaru", text: "rozumět", textEn: "understand" } }, { t: "からなくて" }, { t: "困", f: "こま", g: { romaji: "komaru", text: "mít potíže", textEn: "be in trouble" } }, { t: "りました" }], romaji: "kotoba ga wakaranakute komarimashita", english: "I couldn't understand the language, so I had trouble." },
    ] },
  { segments: [{ t: "意味", f: "いみ" }], romaji: "imi", english: "meaning",
    example: { segments: [{ t: "意味", f: "いみ", hl: true }, { t: "が" }, { t: "分", f: "わ", g: { romaji: "wakaru", text: "rozumět", textEn: "understand" } }, { t: "かりません" }], romaji: "imi ga wakarimasen", english: "I don't understand the meaning." },
    examples: [
      { segments: [{ t: "辞書", f: "じしょ", g: { romaji: "jisho", text: "slovník", textEn: "dictionary" } }, { t: "で" }, { t: "意味", f: "いみ", hl: true }, { t: "を" }, { t: "調", f: "しら", g: { romaji: "shiraberu", text: "vyhledat / zjistit", textEn: "look up / find out" } }, { t: "べます" }], romaji: "jisho de imi o shirabemasu", english: "I look up the meaning in a dictionary." },
      { segments: [{ t: "それ", g: { romaji: "sore", text: "to", textEn: "that" } }, { t: "は" }, { t: "どういう", g: { romaji: "dou iu", text: "jaký", textEn: "what kind of" } }, { t: "意味", f: "いみ", hl: true }, { t: "です" }, { t: "か" }], romaji: "sore wa dou iu imi desu ka", english: "What does that mean?" },
    ] },

  // Question words
  { segments: [{ t: "何", f: "なに" }], romaji: "nani", english: "what",
    example: { segments: [{ t: "何", f: "なに", hl: true }, { t: "を" }, { t: "食", f: "た", g: { romaji: "taberu", text: "jíst", textEn: "eat" } }, { t: "べます" }, { t: "か" }], romaji: "nani o tabemasu ka", english: "What do you eat?" },
    examples: [
      { segments: [{ t: "週末", f: "しゅうまつ", g: { romaji: "shuumatsu", text: "víkend", textEn: "weekend" } }, { t: "は" }, { t: "何", f: "なに", hl: true }, { t: "を" }, { t: "しました", g: { romaji: "suru", text: "dělat", textEn: "do" } }, { t: "か" }], romaji: "shuumatsu wa nani o shimashita ka", english: "What did you do on the weekend?" },
      { segments: [{ t: "誕生日", f: "たんじょうび", g: { romaji: "tanjoubi", text: "narozeniny", textEn: "birthday" } }, { t: "に" }, { t: "何", f: "なに", hl: true }, { t: "が" }, { t: "欲", f: "ほ", g: { romaji: "hoshii", text: "chtít (mít)", textEn: "want (to have)" } }, { t: "しいです" }, { t: "か" }], romaji: "tanjoubi ni nani ga hoshii desu ka", english: "What do you want for your birthday?" },
    ] },
  { segments: [{ t: "誰", f: "だれ" }], romaji: "dare", english: "who",
    example: { segments: [{ t: "あの", g: { romaji: "ano", text: "tamten", textEn: "that (over there)" } }, { t: "人", f: "ひと", g: { romaji: "hito", text: "člověk", textEn: "person" } }, { t: "は" }, { t: "誰", f: "だれ", hl: true }, { t: "です" }, { t: "か" }], romaji: "ano hito wa dare desu ka", english: "Who is that person?" },
    examples: [
      { segments: [{ t: "これ", g: { romaji: "kore", text: "tohle", textEn: "this" } }, { t: "は" }, { t: "誰", f: "だれ", hl: true }, { t: "の" }, { t: "傘", f: "かさ", g: { romaji: "kasa", text: "deštník", textEn: "umbrella" } }, { t: "です" }, { t: "か" }], romaji: "kore wa dare no kasa desu ka", english: "Whose umbrella is this?" },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "、" }, { t: "誰", f: "だれ", hl: true }, { t: "に" }, { t: "会", f: "あ", g: { romaji: "au", text: "potkat", textEn: "meet" } }, { t: "いました" }, { t: "か" }], romaji: "kinou, dare ni aimashita ka", english: "Who did you meet yesterday?" },
    ] },
  { segments: [{ t: "どこ" }], romaji: "doko", english: "where",
    example: { segments: [{ t: "トイレ", g: { romaji: "toire", text: "toaleta", textEn: "toilet" } }, { t: "は" }, { t: "どこ", hl: true }, { t: "です" }, { t: "か" }], romaji: "toire wa doko desu ka", english: "Where is the toilet?" },
    examples: [
      { segments: [{ t: "本屋", f: "ほんや", g: { romaji: "hon'ya", text: "knihkupectví", textEn: "bookstore" } }, { t: "は" }, { t: "どこ", hl: true }, { t: "に" }, { t: "あります", g: { romaji: "aru", text: "být (věc)", textEn: "be (thing)" } }, { t: "か" }], romaji: "hon'ya wa doko ni arimasu ka", english: "Where is the bookshop?" },
      { segments: [{ t: "夏休", f: "なつやす", g: { romaji: "natsuyasumi", text: "letní prázdniny", textEn: "summer vacation" } }, { t: "み" }, { t: "は" }, { t: "どこ", hl: true }, { t: "へ" }, { t: "行", f: "い", g: { romaji: "iku", text: "jet / jít", textEn: "go" } }, { t: "きました" }, { t: "か" }], romaji: "natsuyasumi wa doko e ikimashita ka", english: "Where did you go for the summer holidays?" },
    ] },
  { segments: [{ t: "いつ" }], romaji: "itsu", english: "when",
    example: { segments: [{ t: "テスト", g: { romaji: "tesuto", text: "test", textEn: "test" } }, { t: "は" }, { t: "いつ", hl: true }, { t: "です" }, { t: "か" }], romaji: "tesuto wa itsu desu ka", english: "When is the test?" },
    examples: [
      { segments: [{ t: "いつ", hl: true }, { t: "日本", f: "にほん", g: { romaji: "nihon", text: "Japonsko", textEn: "Japan" } }, { t: "へ" }, { t: "来", f: "き", g: { romaji: "kuru", text: "přijet", textEn: "come" } }, { t: "ました" }, { t: "か" }], romaji: "itsu nihon e kimashita ka", english: "When did you come to Japan?" },
      { segments: [{ t: "いつ", hl: true }, { t: "から" }, { t: "日本語", f: "にほんご", g: { romaji: "nihongo", text: "japonština", textEn: "Japanese (language)" } }, { t: "を" }, { t: "勉強", f: "べんきょう", g: { romaji: "benkyou", text: "studium", textEn: "study" } }, { t: "しています", g: { romaji: "suru", text: "dělat", textEn: "do" } }, { t: "か" }], romaji: "itsu kara nihongo o benkyou shite imasu ka", english: "Since when have you been studying Japanese?" },
    ] },
  { segments: [{ t: "なぜ" }], romaji: "naze", english: "why",
    example: { segments: [{ t: "なぜ", hl: true }, { t: "日本語", f: "にほんご", g: { romaji: "nihongo", text: "japonština", textEn: "Japanese (language)" } }, { t: "を" }, { t: "勉強", f: "べんきょう", g: { romaji: "benkyou", text: "studovat", textEn: "study" } }, { t: "します" }, { t: "か" }], romaji: "naze nihongo o benkyou shimasu ka", english: "Why do you study Japanese?" },
    examples: [
      { segments: [{ t: "なぜ", hl: true }, { t: "遅", f: "おく", g: { romaji: "okureru", text: "zpozdit se", textEn: "be late" } }, { t: "れたんです" }, { t: "か" }], romaji: "naze okureta n desu ka", english: "Why were you late?" },
      { segments: [{ t: "彼", f: "かれ", g: { romaji: "kare", text: "on", textEn: "he" } }, { t: "は" }, { t: "なぜ", hl: true }, { t: "怒", f: "おこ", g: { romaji: "okoru", text: "zlobit se", textEn: "get angry" } }, { t: "っているのです" }, { t: "か" }], romaji: "kare wa naze okotte iru no desu ka", english: "Why is he angry?" },
    ] },
  { segments: [{ t: "いくら" }], romaji: "ikura", english: "how much",
    example: { segments: [{ t: "これ", g: { romaji: "kore", text: "tohle", textEn: "this" } }, { t: "は" }, { t: "いくら", hl: true }, { t: "です" }, { t: "か" }], romaji: "kore wa ikura desu ka", english: "How much is this?" },
    examples: [
      { segments: [{ t: "この", g: { romaji: "kono", text: "tyto", textEn: "these" } }, { t: "りんご", g: { romaji: "ringo", text: "jablko", textEn: "apple" } }, { t: "は" }, { t: "一", f: "ひと", g: { romaji: "hitotsu", text: "jeden (kus)", textEn: "one (item)" } }, { t: "つ" }, { t: "いくら", hl: true }, { t: "です" }, { t: "か" }], romaji: "kono ringo wa hitotsu ikura desu ka", english: "How much is one of these apples?" },
      { segments: [{ t: "東京", f: "とうきょう", g: { romaji: "toukyou", text: "Tokio", textEn: "Tokyo" } }, { t: "まで" }, { t: "の" }, { t: "切符", f: "きっぷ", g: { romaji: "kippu", text: "jízdenka", textEn: "ticket" } }, { t: "は" }, { t: "いくら", hl: true }, { t: "でした" }, { t: "か" }], romaji: "toukyou made no kippu wa ikura deshita ka", english: "How much was the ticket to Tokyo?" },
    ] },
  { segments: [{ t: "いくつ" }], romaji: "ikutsu", english: "how many",
    example: { segments: [{ t: "りんご", g: { romaji: "ringo", text: "jablko", textEn: "apple" } }, { t: "は" }, { t: "いくつ", hl: true }, { t: "あります" }, { t: "か" }], romaji: "ringo wa ikutsu arimasu ka", english: "How many apples are there?" },
    examples: [
      { segments: [{ t: "卵", f: "たまご", g: { romaji: "tamago", text: "vejce", textEn: "egg" } }, { t: "は" }, { t: "いくつ", hl: true }, { t: "要", f: "い", g: { romaji: "iru", text: "potřebovat", textEn: "need" } }, { t: "ります" }, { t: "か" }], romaji: "tamago wa ikutsu irimasu ka", english: "How many eggs do you need?" },
      { segments: [{ t: "弟", f: "おとうと", g: { romaji: "otouto", text: "mladší bratr", textEn: "younger brother" } }, { t: "さん", g: { romaji: "san", text: "pan / paní (zdvořile)", textEn: "Mr. / Ms. (polite)" } }, { t: "は" }, { t: "いくつ", hl: true }, { t: "です" }, { t: "か" }], romaji: "otouto-san wa ikutsu desu ka", english: "How old is your younger brother?" },
    ] },

  // Everyday expressions
  { emoji: "✅", segments: [{ t: "はい" }], romaji: "hai", english: "yes",
    example: { segments: [{ t: "はい", hl: true }, { t: "、" }, { t: "そうです", g: { romaji: "sou desu", text: "je to tak", textEn: "that's right" } }], romaji: "hai, sou desu", english: "Yes, that's right." },
    examples: [
      { segments: [{ t: "はい", hl: true }, { t: "、" }, { t: "分", f: "わ", g: { romaji: "wakaru", text: "rozumět", textEn: "understand" } }, { t: "かりました" }], romaji: "hai, wakarimashita", english: "Yes, I understand." },
      { segments: [{ t: "はい", hl: true }, { t: "、" }, { t: "お願", f: "ねが", g: { romaji: "onegai shimasu", text: "prosím", textEn: "please" } }, { t: "いします" }], romaji: "hai, onegai shimasu", english: "Yes, please." },
    ] },
  { emoji: "❌", segments: [{ t: "いいえ" }], romaji: "iie", english: "no",
    example: { segments: [{ t: "いいえ", hl: true }, { t: "、" }, { t: "ちがいます", g: { romaji: "chigaimasu", text: "není tak / mýlíte se", textEn: "that's not right" } }], romaji: "iie, chigaimasu", english: "No, that's wrong." },
    examples: [
      { segments: [{ t: "いいえ", hl: true }, { t: "、" }, { t: "まだ", g: { romaji: "mada", text: "ještě (ne)", textEn: "(not) yet" } }, { t: "です" }], romaji: "iie, mada desu", english: "No, not yet." },
      { segments: [{ t: "いいえ", hl: true }, { t: "、" }, { t: "私", f: "わたし", g: { romaji: "watashi", text: "já", textEn: "I" } }, { t: "は" }, { t: "学生", f: "がくせい", g: { romaji: "gakusei", text: "student", textEn: "student" } }, { t: "じゃありません", g: { romaji: "ja arimasen", text: "nejsem / není", textEn: "am not / is not" } }], romaji: "iie, watashi wa gakusei ja arimasen", english: "No, I'm not a student." },
    ] },
  { emoji: "🌅", segments: [{ t: "おはよう" }], romaji: "ohayou", english: "good morning",
    example: { segments: [{ t: "おはよう", hl: true }, { t: "、" }, { t: "元気", f: "げんき", g: { romaji: "genki", text: "v pohodě", textEn: "well" } }, { t: "です" }, { t: "か" }], romaji: "ohayou, genki desu ka", english: "Good morning, how are you?" },
    examples: [
      { segments: [{ t: "おはよう", hl: true }, { t: "ございます", g: { romaji: "gozaimasu", text: "zdvořilá přípona", textEn: "polite suffix" } }, { t: "、" }, { t: "先生", f: "せんせい", g: { romaji: "sensei", text: "učiteli", textEn: "teacher (address)" } }], romaji: "ohayou gozaimasu, sensei", english: "Good morning, teacher." },
      { segments: [{ t: "おはよう", hl: true }, { t: "、" }, { t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "も" }, { t: "暑", f: "あつ", g: { romaji: "atsui", text: "horko", textEn: "hot" } }, { t: "い" }, { t: "ね" }], romaji: "ohayou, kyou mo atsui ne", english: "Morning! Hot again today, isn't it?" },
    ] },
  { emoji: "🌆", segments: [{ t: "こんばんは" }], romaji: "konbanwa", english: "good evening",
    example: { segments: [{ t: "先生", f: "せんせい", g: { romaji: "sensei", text: "učiteli", textEn: "teacher (address)" } }, { t: "、" }, { t: "こんばんは", hl: true }], romaji: "sensei, konbanwa", english: "Good evening, teacher." },
    examples: [
      { segments: [{ t: "こんばんは", hl: true }, { t: "、" }, { t: "お" }, { t: "元気", f: "げんき", g: { romaji: "genki", text: "v pohodě / zdravý", textEn: "well / healthy" } }, { t: "です" }, { t: "か" }], romaji: "konbanwa, ogenki desu ka", english: "Good evening, how are you?" },
      { segments: [{ t: "こんばんは", hl: true }, { t: "、" }, { t: "今夜", f: "こんや", g: { romaji: "kon'ya", text: "dnes večer", textEn: "tonight" } }, { t: "は" }, { t: "月", f: "つき", g: { romaji: "tsuki", text: "měsíc", textEn: "moon" } }, { t: "が" }, { t: "きれい", g: { romaji: "kirei", text: "krásný", textEn: "beautiful" } }, { t: "です" }, { t: "ね" }], romaji: "konbanwa, kon'ya wa tsuki ga kirei desu ne", english: "Good evening. The moon is beautiful tonight, isn't it?" },
    ] },
  { emoji: "🌙", segments: [{ t: "おやすみ" }], romaji: "oyasumi", english: "good night",
    example: { segments: [{ t: "おやすみ", hl: true }, { t: "、" }, { t: "また", g: { romaji: "mata", text: "zase", textEn: "again" } }, { t: "明日", f: "あした", g: { romaji: "ashita", text: "zítra", textEn: "tomorrow" } }], romaji: "oyasumi, mata ashita", english: "Good night, see you tomorrow." },
    examples: [
      { segments: [{ t: "おやすみ", hl: true }, { t: "なさい", g: { romaji: "nasai", text: "zdvořilá koncovka", textEn: "polite ending" } }, { t: "、" }, { t: "お" }, { t: "父", f: "とう", g: { romaji: "otousan", text: "tatínku", textEn: "dad (address)" } }, { t: "さん" }], romaji: "oyasumi nasai, otousan", english: "Good night, Dad." },
      { segments: [{ t: "もう", g: { romaji: "mou", text: "už", textEn: "already" } }, { t: "遅", f: "おそ", g: { romaji: "osoi", text: "pozdě", textEn: "late" } }, { t: "い" }, { t: "から" }, { t: "、" }, { t: "おやすみ", hl: true }], romaji: "mou osoi kara, oyasumi", english: "It's late, so good night." },
    ] },
  { emoji: "👋", segments: [{ t: "さようなら" }], romaji: "sayounara", english: "goodbye",
    example: { segments: [{ t: "さようなら", hl: true }, { t: "、" }, { t: "また", g: { romaji: "mata", text: "zase", textEn: "again" } }, { t: "来週", f: "らいしゅう", g: { romaji: "raishuu", text: "příští týden", textEn: "next week" } }], romaji: "sayounara, mata raishuu", english: "Goodbye, see you next week." },
    examples: [
      { segments: [{ t: "みなさん", g: { romaji: "minasan", text: "všichni (oslovení)", textEn: "everyone (address)" } }, { t: "、" }, { t: "さようなら", hl: true }], romaji: "minasan, sayounara", english: "Goodbye, everyone." },
      { segments: [{ t: "駅", f: "えき", g: { romaji: "eki", text: "nádraží", textEn: "station" } }, { t: "で" }, { t: "友達", f: "ともだち", g: { romaji: "tomodachi", text: "kamarád", textEn: "friend" } }, { t: "に" }, { t: "さようなら", hl: true }, { t: "を" }, { t: "言", f: "い", g: { romaji: "iu", text: "říct", textEn: "say" } }, { t: "いました" }], romaji: "eki de tomodachi ni sayounara o iimashita", english: "I said goodbye to my friend at the station." },
    ] },
  { emoji: "🙇", segments: [{ t: "すみません" }], romaji: "sumimasen", english: "excuse me / sorry",
    example: { segments: [{ t: "すみません", hl: true }, { t: "、" }, { t: "トイレ", g: { romaji: "toire", text: "toaleta", textEn: "toilet" } }, { t: "は" }, { t: "どこ", g: { romaji: "doko", text: "kde", textEn: "where" } }, { t: "です" }, { t: "か" }], romaji: "sumimasen, toire wa doko desu ka", english: "Excuse me, where is the toilet?" },
    examples: [
      { segments: [{ t: "すみません", hl: true }, { t: "、" }, { t: "遅", f: "おく", g: { romaji: "okureru", text: "zpozdit se", textEn: "be late" } }, { t: "れました" }], romaji: "sumimasen, okuremashita", english: "Sorry, I'm late." },
      { segments: [{ t: "すみません", hl: true }, { t: "、" }, { t: "もう", g: { romaji: "mou", text: "ještě", textEn: "still / more" } }, { t: "一度", f: "いちど", g: { romaji: "ichido", text: "jednou", textEn: "once" } }, { t: "言", f: "い", g: { romaji: "iu", text: "říct", textEn: "say" } }, { t: "ってください" }], romaji: "sumimasen, mou ichido itte kudasai", english: "Excuse me, could you say that again, please?" },
    ] },
  { emoji: "🙏", segments: [{ t: "ありがとう" }], romaji: "arigatou", english: "thank you",
    example: { segments: [{ t: "先生", f: "せんせい", g: { romaji: "sensei", text: "učiteli", textEn: "teacher (address)" } }, { t: "、" }, { t: "ありがとう", hl: true }], romaji: "sensei, arigatou", english: "Thank you, teacher." },
    examples: [
      { segments: [{ t: "手伝", f: "てつだ", g: { romaji: "tetsudau", text: "pomoct", textEn: "help" } }, { t: "って" }, { t: "くれて", g: { romaji: "kureru", text: "(udělat) pro mě", textEn: "(do) for me" } }, { t: "、" }, { t: "ありがとう", hl: true }], romaji: "tetsudatte kurete, arigatou", english: "Thank you for helping me." },
      { segments: [{ t: "プレゼント", g: { romaji: "purezento", text: "dárek", textEn: "present" } }, { t: "、" }, { t: "どうも", g: { romaji: "doumo", text: "moc", textEn: "very much" } }, { t: "ありがとう", hl: true }, { t: "ございます", g: { romaji: "gozaimasu", text: "zdvořilá přípona", textEn: "polite suffix" } }], romaji: "purezento, doumo arigatou gozaimasu", english: "Thank you very much for the present." },
    ] },
  { emoji: "😔", segments: [{ t: "ごめんなさい" }], romaji: "gomennasai", english: "sorry",
    example: { segments: [{ t: "ごめんなさい", hl: true }, { t: "、" }, { t: "忘", f: "わす", g: { romaji: "wasureru", text: "zapomenout", textEn: "forget" } }, { t: "れました" }], romaji: "gomennasai, wasuremashita", english: "Sorry, I forgot." },
    examples: [
      { segments: [{ t: "遅", f: "おそ", g: { romaji: "osoi", text: "pozdě", textEn: "late" } }, { t: "くなって" }, { t: "、" }, { t: "ごめんなさい", hl: true }], romaji: "osoku natte, gomennasai", english: "Sorry for being late." },
      { segments: [{ t: "ごめんなさい", hl: true }, { t: "、" }, { t: "今日", f: "きょう", g: { romaji: "kyou", text: "dnes", textEn: "today" } }, { t: "は" }, { t: "行", f: "い", g: { romaji: "iku", text: "jít", textEn: "go" } }, { t: "けません" }], romaji: "gomennasai, kyou wa ikemasen", english: "Sorry, I can't go today." },
    ] },
  { segments: [{ t: "どういたしまして" }], romaji: "douitashimashite", english: "you're welcome",
    example: { segments: [{ t: "いいえ", g: { romaji: "iie", text: "ale ne", textEn: "no, not at all" } }, { t: "、" }, { t: "どういたしまして", hl: true }], romaji: "iie, douitashimashite", english: "No, you're welcome." },
    examples: [
      { segments: [{ t: "どういたしまして", hl: true }, { t: "、" }, { t: "また", g: { romaji: "mata", text: "zase", textEn: "again" } }, { t: "いつでも", g: { romaji: "itsu demo", text: "kdykoli", textEn: "anytime" } }, { t: "どうぞ", g: { romaji: "douzo", text: "prosím (nabízím)", textEn: "please (offering)" } }], romaji: "douitashimashite, mata itsu demo douzo", english: "You're welcome, anytime." },
      { segments: [{ t: "どういたしまして", hl: true }, { t: "、" }, { t: "お" }, { t: "役", f: "やく", g: { romaji: "yaku", text: "užitek", textEn: "use" } }, { t: "に" }, { t: "立", f: "た", g: { romaji: "tatsu", text: "být (k užitku)", textEn: "be (of use)" } }, { t: "てて" }, { t: "うれしい", g: { romaji: "ureshii", text: "rád / šťastný", textEn: "glad / happy" } }, { t: "です" }], romaji: "douitashimashite, oyaku ni tatete ureshii desu", english: "You're welcome. I'm glad I could help." },
    ] },

  // Adverbs & common words
  { segments: [{ t: "とても" }], romaji: "totemo", english: "very",
    example: { segments: [{ t: "この", g: { romaji: "kono", text: "tohle", textEn: "this" } }, { t: "料理", f: "りょうり", g: { romaji: "ryouri", text: "jídlo", textEn: "food" } }, { t: "は" }, { t: "とても", hl: true }, { t: "美味", f: "おい", g: { romaji: "oishii", text: "chutný", textEn: "tasty" } }, { t: "しいです" }], romaji: "kono ryouri wa totemo oishii desu", english: "This food is very delicious." },
    examples: [
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "の" }, { t: "映画", f: "えいが", g: { romaji: "eiga", text: "film", textEn: "movie" } }, { t: "は" }, { t: "とても", hl: true }, { t: "面白", f: "おもしろ", g: { romaji: "omoshiroi", text: "zajímavý", textEn: "interesting" } }, { t: "かったです" }], romaji: "kinou no eiga wa totemo omoshirokatta desu", english: "Yesterday's movie was very interesting." },
      { segments: [{ t: "東京", f: "とうきょう", g: { romaji: "toukyou", text: "Tokio", textEn: "Tokyo" } }, { t: "は" }, { t: "人", f: "ひと", g: { romaji: "hito", text: "lidé", textEn: "people" } }, { t: "が" }, { t: "とても", hl: true }, { t: "多", f: "おお", g: { romaji: "ooi", text: "mnoho", textEn: "many" } }, { t: "いです" }], romaji: "toukyou wa hito ga totemo ooi desu", english: "There are very many people in Tokyo." },
    ] },
  { segments: [{ t: "少", f: "すこ" }, { t: "し" }], romaji: "sukoshi", english: "a little",
    example: { segments: [{ t: "少", f: "すこ", hl: true }, { t: "し", hl: true }, { t: "疲", f: "つか", g: { romaji: "tsukareru", text: "unavit se", textEn: "get tired" } }, { t: "れました" }], romaji: "sukoshi tsukaremashita", english: "I am a little tired." },
    examples: [
      { segments: [{ t: "日本語", f: "にほんご", g: { romaji: "nihongo", text: "japonština", textEn: "Japanese (language)" } }, { t: "が" }, { t: "少", f: "すこ", hl: true }, { t: "し", hl: true }, { t: "話", f: "はな", g: { romaji: "hanasu", text: "mluvit", textEn: "speak" } }, { t: "せます" }], romaji: "nihongo ga sukoshi hanasemasu", english: "I can speak a little Japanese." },
      { segments: [{ t: "砂糖", f: "さとう", g: { romaji: "satou", text: "cukr", textEn: "sugar" } }, { t: "を" }, { t: "少", f: "すこ", hl: true }, { t: "し", hl: true }, { t: "入", f: "い", g: { romaji: "ireru", text: "dát dovnitř", textEn: "put inside" } }, { t: "れてください" }], romaji: "satou o sukoshi irete kudasai", english: "Please add a little sugar." },
    ] },
  { segments: [{ t: "たくさん" }], romaji: "takusan", english: "a lot",
    example: { segments: [{ t: "本", f: "ほん", g: { romaji: "hon", text: "kniha", textEn: "book" } }, { t: "を" }, { t: "たくさん", hl: true }, { t: "読", f: "よ" }, { t: "みます" }], romaji: "hon o takusan yomimasu", english: "I read a lot of books." },
    examples: [
      { segments: [{ t: "公園", f: "こうえん", g: { romaji: "kouen", text: "park", textEn: "park" } }, { t: "に" }, { t: "人", f: "ひと", g: { romaji: "hito", text: "lidé", textEn: "people" } }, { t: "が" }, { t: "たくさん", hl: true }, { t: "います", g: { romaji: "iru", text: "být (živé)", textEn: "be (living thing)" } }], romaji: "kouen ni hito ga takusan imasu", english: "There are a lot of people in the park." },
      { segments: [{ t: "昨日", f: "きのう", g: { romaji: "kinou", text: "včera", textEn: "yesterday" } }, { t: "は" }, { t: "たくさん", hl: true }, { t: "歩", f: "ある", g: { romaji: "aruku", text: "chodit", textEn: "walk" } }, { t: "きました" }], romaji: "kinou wa takusan arukimashita", english: "I walked a lot yesterday." },
    ] },
  { segments: [{ t: "いつも" }], romaji: "itsumo", english: "always",
    example: { segments: [{ t: "いつも", hl: true }, { t: "早", f: "はや", g: { romaji: "hayaku", text: "brzy", textEn: "early / soon" } }, { t: "く" }, { t: "起", f: "お", g: { romaji: "okiru", text: "vstávat", textEn: "get up" } }, { t: "きます" }], romaji: "itsumo hayaku okimasu", english: "I always wake up early." },
    examples: [
      { segments: [{ t: "父", f: "ちち", g: { romaji: "chichi", text: "(můj) otec", textEn: "(my) father" } }, { t: "は" }, { t: "いつも", hl: true }, { t: "新聞", f: "しんぶん", g: { romaji: "shinbun", text: "noviny", textEn: "newspaper" } }, { t: "を" }, { t: "読", f: "よ", g: { romaji: "yomu", text: "číst", textEn: "read" } }, { t: "んでいます" }], romaji: "chichi wa itsumo shinbun o yonde imasu", english: "My father is always reading the newspaper." },
      { segments: [{ t: "いつも", hl: true }, { t: "ありがとう", g: { romaji: "arigatou", text: "děkuji", textEn: "thank you" } }, { t: "ございます", g: { romaji: "gozaimasu", text: "zdvořilá přípona", textEn: "polite suffix" } }], romaji: "itsumo arigatou gozaimasu", english: "Thank you, as always." },
    ] },
  { segments: [{ t: "時々", f: "ときどき" }], romaji: "tokidoki", english: "sometimes",
    example: { segments: [{ t: "時々", f: "ときどき", hl: true }, { t: "、" }, { t: "映画", f: "えいが", g: { romaji: "eiga", text: "film", textEn: "movie" } }, { t: "を" }, { t: "見", f: "み" }, { t: "ます" }], romaji: "tokidoki, eiga o mimasu", english: "I sometimes watch movies." },
    examples: [
      { segments: [{ t: "時々", f: "ときどき", hl: true }, { t: "、" }, { t: "母", f: "はは", g: { romaji: "haha", text: "(moje) matka", textEn: "(my) mother" } }, { t: "に" }, { t: "電話", f: "でんわ", g: { romaji: "denwa", text: "telefon", textEn: "phone" } }, { t: "します", g: { romaji: "suru", text: "dělat", textEn: "do" } }], romaji: "tokidoki, haha ni denwa shimasu", english: "I sometimes call my mother." },
      { segments: [{ t: "東京", f: "とうきょう", g: { romaji: "toukyou", text: "Tokio", textEn: "Tokyo" } }, { t: "は" }, { t: "時々", f: "ときどき", hl: true }, { t: "雪", f: "ゆき", g: { romaji: "yuki", text: "sníh", textEn: "snow" } }, { t: "が" }, { t: "降", f: "ふ", g: { romaji: "furu", text: "padá (déšť/sníh)", textEn: "falls (rain/snow)" } }, { t: "ります" }], romaji: "toukyou wa tokidoki yuki ga furimasu", english: "It sometimes snows in Tokyo." },
    ] },
  { segments: [{ t: "全部", f: "ぜんぶ" }], romaji: "zenbu", english: "all / everything",
    example: { segments: [{ t: "全部", f: "ぜんぶ", hl: true }, { t: "食", f: "た" }, { t: "べました" }], romaji: "zenbu tabemashita", english: "I ate everything." },
    examples: [
      { segments: [{ t: "宿題", f: "しゅくだい", g: { romaji: "shukudai", text: "domácí úkol", textEn: "homework" } }, { t: "は" }, { t: "全部", f: "ぜんぶ", hl: true }, { t: "終", f: "お", g: { romaji: "owaru", text: "skončit", textEn: "end" } }, { t: "わりました" }], romaji: "shukudai wa zenbu owarimashita", english: "I've finished all my homework." },
      { segments: [{ t: "全部", f: "ぜんぶ", hl: true }, { t: "で" }, { t: "三千円", f: "さんぜんえん", g: { romaji: "sanzen en", text: "tři tisíce jenů", textEn: "three thousand yen" } }, { t: "です" }], romaji: "zenbu de sanzen en desu", english: "That's three thousand yen in all." },
    ] },
  { segments: [{ t: "一緒", f: "いっしょ" }, { t: "に" }], romaji: "issho ni", english: "together",
    example: { segments: [{ t: "友達", f: "ともだち", g: { romaji: "tomodachi", text: "kamarád", textEn: "friend" } }, { t: "と" }, { t: "一緒", f: "いっしょ", hl: true }, { t: "に", hl: true }, { t: "行", f: "い" }, { t: "きます" }], romaji: "tomodachi to issho ni ikimasu", english: "I go together with a friend." },
    examples: [
      { segments: [{ t: "一緒", f: "いっしょ", hl: true }, { t: "に", hl: true }, { t: "写真", f: "しゃしん", g: { romaji: "shashin", text: "fotka", textEn: "photo" } }, { t: "を" }, { t: "撮", f: "と", g: { romaji: "toru", text: "fotit", textEn: "take a photo" } }, { t: "りましょう" }], romaji: "issho ni shashin o torimashou", english: "Let's take a photo together." },
      { segments: [{ t: "家族", f: "かぞく", g: { romaji: "kazoku", text: "rodina", textEn: "family" } }, { t: "と" }, { t: "一緒", f: "いっしょ", hl: true }, { t: "に", hl: true }, { t: "住", f: "す", g: { romaji: "sumu", text: "bydlet", textEn: "live" } }, { t: "んでいます" }], romaji: "kazoku to issho ni sunde imasu", english: "I live together with my family." },
    ] },
  { segments: [{ t: "本当", f: "ほんとう" }], romaji: "hontou", english: "really / true",
    example: { segments: [{ t: "本当", f: "ほんとう", hl: true }, { t: "です" }, { t: "か" }], romaji: "hontou desu ka", english: "Really?" },
    examples: [
      { segments: [{ t: "その", g: { romaji: "sono", text: "ten", textEn: "that" } }, { t: "話", f: "はなし", g: { romaji: "hanashi", text: "příběh / řeč", textEn: "story / talk" } }, { t: "は" }, { t: "本当", f: "ほんとう", hl: true }, { t: "です" }], romaji: "sono hanashi wa hontou desu", english: "That story is true." },
      { segments: [{ t: "この", g: { romaji: "kono", text: "tento", textEn: "this" } }, { t: "ケーキ", g: { romaji: "keeki", text: "dort", textEn: "cake" } }, { t: "は" }, { t: "本当", f: "ほんとう", hl: true }, { t: "に", hl: true }, { t: "おいしいです", g: { romaji: "oishii desu", text: "je chutný", textEn: "is tasty" } }], romaji: "kono keeki wa hontou ni oishii desu", english: "This cake is really delicious." },
    ] },
  { segments: [{ t: "多分", f: "たぶん" }], romaji: "tabun", english: "maybe / probably",
    example: { segments: [{ t: "多分", f: "たぶん", hl: true }, { t: "、" }, { t: "明日", f: "あした", g: { romaji: "ashita", text: "zítra", textEn: "tomorrow" } }, { t: "は" }, { t: "雨", f: "あめ", g: { romaji: "ame", text: "déšť", textEn: "rain" } }, { t: "です" }], romaji: "tabun, ashita wa ame desu", english: "Maybe it will rain tomorrow." },
    examples: [
      { segments: [{ t: "多分", f: "たぶん", hl: true }, { t: "、" }, { t: "彼", f: "かれ", g: { romaji: "kare", text: "on", textEn: "he" } }, { t: "は" }, { t: "来", f: "こ", g: { romaji: "kuru", text: "přijít", textEn: "come" } }, { t: "ないでしょう" }], romaji: "tabun, kare wa konai deshou", english: "He probably won't come." },
      { segments: [{ t: "田中", f: "たなか", g: { romaji: "tanaka", text: "Tanaka (příjmení)", textEn: "Tanaka (surname)" } }, { t: "さん" }, { t: "は" }, { t: "多分", f: "たぶん", hl: true }, { t: "家", f: "いえ", g: { romaji: "ie", text: "dům / doma", textEn: "house / at home" } }, { t: "に" }, { t: "います", g: { romaji: "iru", text: "být (živé)", textEn: "be (living thing)" } }], romaji: "tanaka-san wa tabun ie ni imasu", english: "Tanaka-san is probably at home." },
    ] },
];

// Grammar/particle reference for the sentence-structure section.
// Each entry: { particle, name, role, example: [hiragana, romaji, english] }
const PARTICLES = [
  {
    particle: "は",
    reading: "wa (jako téma věty)",
    readingEn: "wa (as the topic)",
    role: "Označuje TÉMA věty — 'co se týče...'. Čte se jako 'wa', ne 'ha'.",
    roleEn: "Marks the TOPIC of the sentence — 'as for...'. Read as 'wa', not 'ha'.",
    example: ["わたしは がくせいです", "watashi WA gakusei desu", "I am a student. (as for me, [I am] a student)"]
  },
  {
    particle: "が",
    reading: "ga",
    role: "Označuje PODMĚT, hlavně u nových informací nebo u sloves/pocitů jako 'suki' (mít rád).",
    roleEn: "Marks the SUBJECT, mainly for new information or with verbs/feelings like 'suki' (to like).",
    example: ["いぬが すきです", "inu GA suki desu", "I like dogs. (dogs are likeable)"]
  },
  {
    particle: "を",
    reading: "o",
    role: "Označuje PŘEDMĚT slovesa — na co/koho směřuje děj. Čte se jako 'o', ne 'wo'.",
    roleEn: "Marks the OBJECT of the verb — what/whom the action is aimed at. Read as 'o', not 'wo'.",
    example: ["おんがくを ききます", "ongaku O kikimasu", "I listen to music."]
  },
  {
    particle: "に",
    reading: "ni",
    role: "Označuje MÍSTO/ČAS děje, směr nebo cíl ('kam', 'kdy', 'komu').",
    roleEn: "Marks the PLACE/TIME of an action, a direction or a goal ('where to', 'when', 'to whom').",
    example: ["ここに すわっても いいですか", "koko NI suwattemo ii desu ka", "May I sit here?"]
  },
  {
    particle: "で",
    reading: "de",
    role: "Označuje MÍSTO, kde se děj odehrává, nebo prostředek ('čím').",
    roleEn: "Marks the PLACE where an action happens, or the means ('with what').",
    example: ["がっこうで べんきょうします", "gakkou DE benkyou shimasu", "I study at school."]
  },
  {
    particle: "の",
    reading: "no",
    role: "Přivlastňovací částice — spojuje dvě podstatná jména jako 'X's Y'.",
    roleEn: "Possessive particle — links two nouns like 'X's Y'.",
    example: ["わたしの なまえは たなかです", "watashi NO namae wa tanaka desu", "My name is Tanaka."]
  },
  {
    particle: "か",
    reading: "ka",
    role: "Na konci věty mění větu na OTÁZKU.",
    roleEn: "At the end of a sentence it turns the sentence into a QUESTION.",
    example: ["これは いくらですか", "kore wa ikura desu KA", "How much is this?"]
  },
  {
    particle: "へ",
    reading: "e",
    role: "Označuje SMĚR pohybu ('kam jdu/jedu'). Čte se jako 'e', ne 'he'.",
    roleEn: "Marks the DIRECTION of movement ('where I'm going'). Read as 'e', not 'he'.",
    example: ["にほんへ いきたいです", "nihon E ikitai desu", "I want to go to Japan."]
  },
];

// Short glosses for particles (Czech `text`, English `textEn`), shown when a
// particle in a flashcard example sentence is clicked. First eight mirror
// PARTICLES[].role (condensed); the rest are added for the example sentences.
const PARTICLE_GLOSS = {
  "は": { romaji: "wa", text: "téma věty", textEn: "topic of the sentence" },
  "が": { romaji: "ga", text: "podmět (nová informace)", textEn: "subject (new information)" },
  "を": { romaji: "o",  text: "předmět slovesa", textEn: "object of the verb" },
  "に": { romaji: "ni", text: "cíl / místo / čas (kam, kdy, komu)", textEn: "target / place / time (where to, when, to whom)" },
  "で": { romaji: "de", text: "místo děje / prostředek / příčina", textEn: "place of action / means / cause" },
  "の": { romaji: "no", text: "přivlastnění (X-ovo Y)", textEn: "possession (X's Y)" },
  "か": { romaji: "ka", text: "otázka (na konci věty)", textEn: "question (at the end)" },
  "へ": { romaji: "e",  text: "směr (kam)", textEn: "direction (where to)" },
  "と": { romaji: "to", text: "a / s (kým)", textEn: "and / with (whom)" },
  "も": { romaji: "mo", text: "také / i", textEn: "also / too" },
  "から": { romaji: "kara", text: "od / protože", textEn: "from / because" },
  "まで": { romaji: "made", text: "až do", textEn: "until / up to" },
  "ね": { romaji: "ne", text: "že? / viď (hledá souhlas)", textEn: "right? (seeks agreement)" },
  "よ": { romaji: "yo", text: "důraz (sděluji novinku)", textEn: "emphasis (telling something new)" },
};

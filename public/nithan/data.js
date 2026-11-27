/* Nithan — content data.
 * Words: "syllables|romanization|tones|meaning". Syllables and their
 * romanizations are split by "·". Tones: M mid, L low, F falling, H high, R rising.
 * Stories: each sentence is Thai words separated by spaces (word segmentation is
 * done by hand, since written Thai has no spaces between words).
 */
window.NITHAN_WORDS = (function () {
  const raw = `
ผม|phǒm|R|I, me (male speaker)
ฉัน|chǎn|R|I, me
เขา|khǎo|R|he, she, they
เธอ|thəə|M|she, her; you
เรา|rao|M|we, us
คุณ|khun|M|you
แม่|mɛ̂ɛ|F|mother
พ่อ|phɔ̂ɔ|F|father
ลูก|lûuk|F|child (son/daughter)
เด็ก|dèk|L|child, kid
ยาย|yaai|M|grandmother (mother's mother)
พี่|phîi|F|older sibling
น้อง|nɔ́ɔng|H|younger sibling
เพื่อน|phʉ̂an|F|friend
ครู|khruu|M|teacher
คน|khon|M|person, people
ผู้·หญิง|phûu·yǐng|FR|woman, girl
แม่·ค้า|mɛ̂ɛ·kháa|FH|vendor, market seller
ครอบ·ครัว|khrɔ̂ɔp·khrua|FM|family
พ·นัก·งาน|phá·nák·ngaan|HHM|staff, employee
คน·ขับ|khon·khàp|ML|driver
ทุก·คน|thúk·khon|HM|everyone
มะ·ลิ|má·lí|HH|Mali (name; means "jasmine")
โต|too|M|To (name; means "big")
ภูมิ|phuum|M|Phum (name)
แอน|ɛɛn|M|Ann (name)
เจ|jee|M|Jay (name)
หมา|mǎa|R|dog
แมว|mɛɛo|M|cat
ไก่|kài|L|chicken
ปลา|plaa|M|fish
นก|nók|H|bird
ช้าง|cháang|H|elephant
เต่า|tào|L|turtle
กระ·ต่าย|krà·tàai|LL|rabbit
กบ|kòp|L|frog
ปู|puu|M|crab
กุ้ง|kûng|F|shrimp
ชื่อ|chʉ̂ʉ|F|name; to be named
กิน|kin|M|to eat
ดื่ม|dʉ̀ʉm|L|to drink
ไป|pai|M|to go
มา|maa|M|to come
ชอบ|chɔ̂ɔp|F|to like
อยาก|yàak|L|to want to
มี|mii|M|to have; there is
เป็น|pen|M|to be (something)
คือ|khʉʉ|M|is, equals
อยู่|yùu|L|to live, to be (at)
ดู|duu|M|to look, to watch
เห็น|hěn|R|to see
นอน|nɔɔn|M|to sleep, to lie down
ตื่น|tʉ̀ʉn|L|to wake up
ซื้อ|sʉ́ʉ|H|to buy
ขาย|khǎai|R|to sell
เล่น|lên|F|to play
วิ่ง|wîng|F|to run
เดิน|dəən|M|to walk
ว่าย|wâai|F|to swim
พูด|phûut|F|to speak
ถาม|thǎam|R|to ask
ตอบ|tɔ̀ɔp|L|to answer
บอก|bɔ̀ɔk|L|to tell
ว่า|wâa|F|that (introduces speech)
ช่วย|chûay|F|to help
หา|hǎa|R|to look for
เจอ|jəə|M|to find, to meet
หาย|hǎai|R|to be lost, to disappear
ร้อง·ไห้|rɔ́ɔng·hâi|HF|to cry
ยิ้ม|yím|H|to smile
หัว·เราะ|hǔa·rɔ́|RH|to laugh
ทำ|tham|M|to do, to make
ให้|hâi|F|to give; to let
รับ|ráp|H|to receive, to take
เรียก|rîak|F|to call
เที่ยว|thîaw|F|to travel, to visit
ขึ้น|khʉ̂n|F|to go up, to board; to rise
ลง|long|M|to go down
ถึง|thʉ̌ng|R|to arrive, to reach
แข่ง|khɛ̀ng|L|to race, to compete
หยุด|yùt|L|to stop
ชนะ|chá·ná|HH|to win
กอด|kɔ̀ɔt|L|to hug
ได้·ยิน|dâi·yin|FM|to hear
ใส่|sài|L|to put in; to wear
ตัด|tàt|L|to cut
ชิม|chim|M|to taste
ลอง|lɔɔng|M|to try
ระ·วัง|rá·wang|HM|to be careful
สาด|sàat|L|to splash
รด|rót|H|to pour water on
ลอย|lɔɔy|M|to float
จุด|jùt|L|to light (a candle)
ขอ·พร|khɔ̌ɔ·phɔɔn|RM|to make a wish
ขอ|khɔ̌ɔ|R|to ask for; may…
พร|phɔɔn|M|blessing
เรียน|rian|M|to study, to learn
ได้|dâi|F|can, be able to
ร้อน|rɔ́ɔn|H|hot
หนาว|nǎao|R|cold (weather)
เย็น|yen|M|cool, cold (drink); evening
ใหญ่|yài|L|big
เล็ก|lék|H|small
น้อย|nɔ́ɔy|H|little
สวย|sǔay|R|beautiful
ดี|dii|M|good
อร่อย|à·rɔ̀y|LL|delicious
สนุก|sà·nùk|LL|fun
เปียก|pìak|L|wet
หวาน|wǎan|R|sweet
เผ็ด|phèt|L|spicy
เร็ว|reo|M|fast
ช้า|cháa|H|slow
มาก|mâak|F|very, a lot
เยอะ|yə́|H|lots, many
นิด·หน่อย|nít·nɔ̀y|HL|a little
หมด|mòt|L|completely, all used up
สว่าง|sà·wàang|LL|bright
ไกล|klai|M|far
ดี·ใจ|dii·jai|MM|glad, happy
เสีย·ใจ|sǐa·jai|RM|sad, sorry
ความ·สุข|khwaam·sùk|ML|happiness
สี|sǐi|R|color
แดง|dɛɛng|M|red
เหลือง|lʉ̌ang|R|yellow
ฟ้า|fáa|H|sky; light blue
เขียว|khǐaw|R|green
เทา|thao|M|grey
ดำ|dam|M|black
บ้าน|bâan|F|house, home
ตลาด|tà·làat|LL|market
โรง·เรียน|roong·rian|MM|school
ทะ·เล|thá·lee|HM|sea
ภู·เขา|phuu·khǎo|MR|mountain
แม่·น้ำ|mɛ̂ɛ·náam|FH|river
ป่า|pàa|L|forest, jungle
ต้น·ไม้|tôn·máai|FH|tree
ดอก·ไม้|dɔ̀ɔk·máai|LH|flower
ใบ·ตอง|bai·tɔɔng|MM|banana leaf
ทราย|saai|M|sand
คลื่น|khlʉ̂ʉn|F|wave
ฝน|fǒn|R|rain
ฝน·ตก|fǒn·tòk|RL|to rain
ตก|tòk|L|to fall; to set (sun)
หมอก|mɔ̀ɔk|L|fog, mist
อา·กาศ|aa·kàat|ML|weather, air
พระ·อา·ทิตย์|phrá·aa·thít|HMH|sun
ดวง·จันทร์|duang·jan|MM|moon
ดาว|daao|M|star
ไฟ|fai|M|fire, light
น้ำ|náam|H|water
ข้าว·เหนียว|khâao·nǐaw|FR|sticky rice
มะ·ม่วง|má·mûang|HF|mango
ส้ม|sôm|F|orange (fruit); Som (name)
ไข่|khài|L|egg
ผัก|phàk|L|vegetable
ผัด·ไทย|phàt·thai|LM|pad thai
น้ำ·ปลา|náam·plaa|HM|fish sauce
พริก|phrík|H|chili pepper
กระ·ทะ|krà·thá|LH|wok, frying pan
อา·หาร|aa·hǎan|MR|food
กา·แฟ|kaa·fɛɛ|MM|coffee
ร้าน·กา·แฟ|ráan·kaa·fɛɛ|HMM|coffee shop
แก้ว|kɛ̂ɛw|F|glass (classifier for drinks)
เงิน|ngən|M|money; silver
บาท|bàat|L|baht (Thai currency)
ร่ม|rôm|F|umbrella
เสื้อ|sʉ̂a|F|shirt, top
มือ|mʉʉ|M|hand
เสียง|sǐang|R|sound, voice
เมี้ยว|míaw|H|meow
ห้อง|hɔ̂ng|F|room
สวน|sǔan|R|garden
ถนน|thà·nǒn|LR|road, street
วัด|wát|H|temple
เมือง|mʉang|M|city, town
กรุง·เทพ|krung·thêep|MF|Bangkok
เชียง·ใหม่|chiang·mài|ML|Chiang Mai
ตุ๊ก·ตุ๊ก|túk·túk|HH|tuk-tuk
รถ·ไฟ|rót·fai|HM|train
กระ·ทง|krà·thong|LM|krathong (floating offering)
เทียน|thian|M|candle
สง·กรานต์|sǒng·kraan|RM|Songkran (Thai New Year)
ภา·ษา·ไทย|phaa·sǎa·thai|MRM|Thai language
เดือน|dʉan|M|month
เม·ษา·ยน|mee·sǎa·yon|MRM|April
ปี|pii|M|year
หน้า|nâa|F|next; face; front
ครั้ง|khráng|H|time, occasion
วัน·นี้|wan·níi|MH|today
คืน·นี้|khʉʉn·níi|MH|tonight
พรุ่ง·นี้|phrûng·níi|FH|tomorrow
ทุก·วัน|thúk·wan|HM|every day
ตอน|tɔɔn|M|at (time), period
ตอน·เย็น|tɔɔn·yen|MM|in the evening
เช้า|cháao|H|morning
นี้|níi|H|this (after a noun)
กลาง·คืน|klaang·khʉʉn|MM|night, at night
ทั้ง|tháng|H|whole, entire
ทั้ง·หมด|tháng·mòt|HL|altogether, in total
ไม่|mâi|F|not
และ|lɛ́|H|and
กับ|kàp|L|with
ที่|thîi|F|at; place; that
ใน|nai|M|in
บน|bon|M|on
ใต้|tâi|F|under
ข้าง|khâang|F|side
ของ|khɔ̌ɔng|R|of, belonging to
จาก|jàak|L|from
นี่|nîi|F|this (here)
อะ·ไร|à·rai|LM|what
ไหน|nǎi|R|where, which
ไหม|mǎi|R|question particle (yes/no)
เท่า·ไหร่|thâo·rài|FL|how much
ครับ|khráp|H|polite particle (male speaker)
ค่ะ|khâ|F|polite particle (female speaker)
คะ|khá|H|polite question particle (female speaker)
นะ|ná|H|softening particle (okay?)
แล้ว|lɛ́ɛo|H|already; and then
จะ|jà|L|will (future)
ก็|kɔ̂ɔ|F|also, then, so
แต่|tɛ̀ɛ|L|but
เพราะ|phrɔ́|H|because
ด้วย|dûay|F|too, as well
ด้วย·กัน|dûay·kan|FM|together
กัน|kan|M|each other; to protect from
ที่·สุด|thîi·sùt|FL|the most
อีก|ìik|L|again, more
ตรง·ไป|trong·pai|MM|straight ahead
เลี้ยว|líaw|H|to turn
ซ้าย|sáai|H|left
ตัว|tua|M|classifier for animals; body
หนึ่ง|nʉ̀ng|L|one
ห้า|hâa|F|five
หก|hòk|L|six
สิบ|sìp|L|ten
สวัส·ดี|sà·wàt·dii|LLM|hello, goodbye
ขอบ·คุณ|khɔ̀ɔp·khun|LM|thank you
กระ·โดด|krà·dòot|LL|to jump
วัน|wan|M|day
ใหม่|mài|L|new
ไทย|thai|M|Thai
ทุก|thúk|H|every
คืน|khʉʉn|M|night
ลอย·กระ·ทง|lɔɔy·krà·thong|MLM|Loy Krathong (festival of floating lights)
`;
  const out = {};
  raw.trim().split("\n").forEach((line) => {
    const [syl, rom, tones, en] = line.split("|");
    const s = syl.split("·");
    const r = rom.split("·");
    const t = tones.split("");
    out[s.join("")] = {
      th: s.join(""),
      syl: s.map((x, i) => ({ th: x, rom: r[i], tone: t[i] })),
      rom: r.join("-"),
      en,
    };
  });
  return out;
})();

/* Illustration: scene = backdrop preset; art = emoji sprites [emoji, x%, y%, size, flip?] */
window.NITHAN_STORIES = [
  {
    id: "market", level: 1, title: "มะลิ ไป ตลาด", en: "Mali Goes to the Market", cover: "🥭", scene: "market",
    pages: [
      { scene: "morning", art: [["🏠", 22, 58, 34], ["👧", 62, 70, 22], ["👵", 78, 68, 24]],
        s: [["นี่ คือ มะลิ", "This is Mali."], ["มะลิ อยู่ กับ ยาย", "Mali lives with Grandma."]] },
      { scene: "morning", art: [["👵", 40, 70, 24], ["👧", 58, 72, 20], ["🧺", 30, 78, 12]],
        s: [["วันนี้ ยาย ไป ตลาด", "Today Grandma is going to the market."], ["มะลิ ไป ด้วย", "Mali goes too."]] },
      { scene: "market", art: [["🏪", 25, 55, 30], ["🧑", 55, 70, 18], ["👩", 70, 72, 18], ["🧓", 85, 70, 18]],
        s: [["ตลาด ใหญ่ มาก", "The market is very big."], ["มี คน เยอะ", "There are lots of people."]] },
      { scene: "market", art: [["👩‍🌾", 30, 64, 26], ["🥭", 58, 76, 12], ["🥭", 66, 78, 12], ["🥭", 74, 76, 12]],
        s: [["แม่ค้า ขาย มะม่วง", "The vendor sells mangoes."], ["มะม่วง สี เหลือง", "The mangoes are yellow."]] },
      { scene: "market", art: [["👵", 30, 68, 24], ["💬", 44, 38, 14], ["👩‍🌾", 70, 66, 24], ["🪙", 56, 80, 9]],
        s: [["ยาย ถาม ว่า เท่าไหร่ คะ", "Grandma asks, “How much?”"], ["แม่ค้า ตอบ ว่า ห้า สิบ บาท ค่ะ", "The vendor answers, “Fifty baht.”"]] },
      { scene: "market", art: [["👵", 35, 68, 24], ["🛍️", 55, 76, 14], ["🍚", 70, 78, 12]],
        s: [["ยาย ซื้อ มะม่วง และ ข้าวเหนียว", "Grandma buys mangoes and sticky rice."]] },
      { scene: "evening", art: [["👧", 40, 68, 24], ["🥭", 60, 78, 12], ["🍚", 70, 79, 11], ["😋", 25, 40, 12]],
        s: [["ตอนเย็น มะลิ กิน ข้าวเหนียว มะม่วง", "In the evening, Mali eats mango sticky rice."], ["อร่อย มาก", "Very delicious!"]] },
    ],
  },
  {
    id: "elephant", level: 1, title: "ช้าง น้อย", en: "The Little Elephant", cover: "🐘", scene: "forest",
    pages: [
      { scene: "forest", art: [["🐘", 50, 70, 30], ["🌳", 15, 55, 30], ["🌴", 85, 55, 30]],
        s: [["ช้าง น้อย ชื่อ โต", "The little elephant is named To."]] },
      { scene: "forest", art: [["🐘", 38, 66, 40], ["🐘", 62, 74, 22], ["🌳", 85, 52, 30]],
        s: [["โต อยู่ ใน ป่า กับ แม่", "To lives in the forest with his mother."]] },
      { scene: "river", art: [["🐘", 45, 64, 28], ["💦", 62, 58, 12], ["💦", 30, 56, 10]],
        s: [["โต ชอบ เล่น น้ำ", "To likes to play in the water."], ["โต เล่น ที่ แม่น้ำ ทุกวัน", "To plays at the river every day."]] },
      { scene: "river", art: [["🐘", 30, 66, 26], ["🐢", 68, 76, 14], ["👀", 30, 40, 10]],
        s: [["วันนี้ โต เห็น เต่า", "Today To sees a turtle."], ["เต่า เดิน ช้า มาก", "The turtle walks very slowly."]] },
      { scene: "river", art: [["🐘", 30, 66, 26], ["💬", 48, 40, 14], ["🐢", 68, 76, 14]],
        s: [["โต ถาม ว่า เล่น ด้วยกัน ไหม", "To asks, “Shall we play together?”"], ["เต่า ยิ้ม", "The turtle smiles."]] },
      { scene: "forest", art: [["🐘", 38, 68, 26], ["🐢", 60, 78, 14], ["❤️", 50, 40, 12]],
        s: [["โต และ เต่า เป็น เพื่อน กัน", "To and the turtle become friends."]] },
      { scene: "night", art: [["🐘", 40, 66, 38], ["🐘", 62, 74, 20], ["💤", 72, 50, 12]],
        s: [["กลางคืน โต นอน กับ แม่", "At night, To sleeps next to his mother."], ["โต มี ความสุข มาก", "To is very happy."]] },
    ],
  },
  {
    id: "beach", level: 1, title: "เรา ไป ทะเล", en: "A Day at the Sea", cover: "🏖️", scene: "beach",
    pages: [
      { scene: "beach", art: [["👨‍👩‍👧‍👦", 45, 70, 28], ["⛱️", 78, 66, 24]],
        s: [["เรา ไป ทะเล", "We go to the sea."], ["ทะเล สี ฟ้า", "The sea is blue."]] },
      { scene: "beach", art: [["👦", 30, 72, 20], ["🏰", 45, 80, 14], ["🏊", 75, 58, 20]],
        s: [["น้อง เล่น ทราย", "Little brother plays in the sand."], ["พี่ ว่าย น้ำ", "Big sister swims."]] },
      { scene: "beach", art: [["🦀", 50, 78, 16], ["👧", 28, 66, 22]],
        s: [["ฉัน เห็น ปู ตัว เล็ก", "I see a small crab."], ["ปู เดิน ข้าง ข้าง", "The crab walks sideways."]] },
      { scene: "beach", art: [["🌊", 70, 58, 36], ["🏃", 30, 72, 18], ["🏃‍♀️", 42, 74, 18]],
        s: [["คลื่น ใหญ่ มา", "A big wave comes!"], ["ทุกคน วิ่ง", "Everyone runs."]] },
      { scene: "sunset", art: [["🐟", 38, 78, 14], ["🦐", 54, 80, 12], ["🍽️", 46, 82, 18]],
        s: [["ตอนเย็น เรา กิน ปลา และ กุ้ง", "In the evening we eat fish and shrimp."], ["พระอาทิตย์ ตก", "The sun sets."]] },
      { scene: "sunset", art: [["👨‍👩‍👧‍👦", 50, 70, 28], ["😄", 50, 40, 12]],
        s: [["วันนี้ สนุก มาก", "Today was so much fun."]] },
    ],
  },
  {
    id: "rain", level: 1, title: "วัน ฝนตก", en: "The Rainy Day", cover: "☔", scene: "rain",
    pages: [
      { scene: "rain", art: [["🌧️", 30, 30, 22], ["🌧️", 70, 26, 22], ["🏠", 50, 62, 30]],
        s: [["วันนี้ ฝนตก", "Today it's raining."], ["ฟ้า สี เทา", "The sky is grey."]] },
      { scene: "rain", art: [["👦", 45, 68, 26], ["😞", 62, 44, 12]],
        s: [["ภูมิ ไม่ อยาก ไป โรงเรียน", "Phum doesn't want to go to school"], ["เพราะ ฝนตก", "because it's raining."]] },
      { scene: "rain", art: [["👩", 35, 66, 26], ["🌂", 60, 70, 18], ["🧥", 75, 72, 16]],
        s: [["แม่ ให้ ร่ม สี แดง", "Mom gives him a red umbrella"], ["และ เสื้อ กัน ฝน", "and a raincoat."]] },
      { scene: "rain", art: [["☂️", 40, 54, 20], ["👦", 40, 72, 20], ["🐸", 70, 80, 14]],
        s: [["ภูมิ เดิน ใน ฝน", "Phum walks in the rain."], ["เขา เห็น กบ", "He sees a frog."]] },
      { scene: "rain", art: [["🐸", 50, 68, 22], ["💦", 38, 78, 12], ["💦", 62, 78, 12]],
        s: [["กบ กระโดด ใน น้ำ", "The frog jumps in the water."], ["กบ ชอบ ฝน", "Frogs like the rain."]] },
      { scene: "rain", art: [["👦", 45, 68, 24], ["😂", 62, 44, 12], ["🐸", 72, 80, 12]],
        s: [["ภูมิ หัวเราะ", "Phum laughs."], ["ฝน ก็ สนุก", "Rain is fun too."]] },
      { scene: "morning", art: [["🏫", 30, 56, 34], ["👨‍🏫", 62, 68, 22], ["👦", 78, 72, 18]],
        s: [["ภูมิ ถึง โรงเรียน", "Phum arrives at school."], ["ครู ยิ้ม และ พูด ว่า สวัสดี ครับ", "The teacher smiles and says, “Hello!”"]] },
    ],
  },
  {
    id: "race", level: 2, title: "กระต่าย กับ เต่า", en: "The Rabbit and the Turtle", cover: "🐇", scene: "meadow",
    pages: [
      { scene: "meadow", art: [["🐇", 30, 70, 24], ["🐢", 68, 76, 20]],
        s: [["กระต่าย วิ่ง เร็ว", "The rabbit runs fast."], ["เต่า เดิน ช้า", "The turtle walks slowly."]] },
      { scene: "meadow", art: [["🐇", 30, 70, 24], ["😆", 30, 44, 12], ["🐢", 68, 76, 20], ["💬", 74, 50, 12]],
        s: [["กระต่าย หัวเราะ เต่า", "The rabbit laughs at the turtle."], ["เต่า บอก ว่า มา แข่ง กัน", "The turtle says, “Let's race!”"]] },
      { scene: "meadow", art: [["🌳", 70, 54, 36], ["🐇", 66, 76, 18], ["💤", 76, 62, 10]],
        s: [["กระต่าย วิ่ง ไป ไกล", "The rabbit runs far ahead,"], ["แล้ว นอน ใต้ ต้นไม้", "then sleeps under a tree."]] },
      { scene: "meadow", art: [["🐢", 40, 76, 20], ["➡️", 60, 76, 12]],
        s: [["เต่า เดิน ไม่ หยุด", "The turtle walks without stopping."]] },
      { scene: "sunset", art: [["🐇", 25, 72, 22], ["😱", 25, 46, 12], ["🏁", 75, 66, 20], ["🐢", 68, 78, 16]],
        s: [["กระต่าย ตื่น", "The rabbit wakes up."], ["เต่า ถึง แล้ว", "The turtle has already arrived."]] },
      { scene: "sunset", art: [["🐢", 50, 72, 26], ["🏆", 50, 44, 16]],
        s: [["เต่า ชนะ", "The turtle wins."], ["ช้า แต่ ไม่ หยุด ก็ ชนะ ได้", "Slow, but never stopping, you can still win."]] },
    ],
  },
  {
    id: "padthai", level: 2, title: "พ่อ ทำ ผัดไทย", en: "Dad Makes Pad Thai", cover: "🍜", scene: "kitchen",
    pages: [
      { scene: "kitchen", art: [["👨‍🍳", 45, 66, 30], ["🍳", 70, 78, 14]],
        s: [["พ่อ ชอบ ทำ อาหาร", "Dad likes to cook."], ["วันนี้ พ่อ จะ ทำ ผัดไทย", "Today Dad will make pad thai."]] },
      { scene: "kitchen", art: [["🍳", 50, 74, 26], ["🦐", 38, 60, 12], ["🥚", 62, 60, 12]],
        s: [["พ่อ ใส่ กุ้ง และ ไข่ ใน กระทะ", "Dad puts shrimp and egg in the wok."]] },
      { scene: "kitchen", art: [["👧", 40, 68, 24], ["🔪", 60, 78, 12], ["🥬", 70, 80, 12]],
        s: [["น้อง ช่วย ตัด ผัก", "Little sister helps cut vegetables."], ["น้อง ระวัง มาก", "She is very careful."]] },
      { scene: "kitchen", art: [["🍳", 50, 76, 22], ["🫗", 34, 56, 14], ["🌶️", 66, 56, 14]],
        s: [["พ่อ ใส่ น้ำปลา นิดหน่อย", "Dad adds a little fish sauce,"], ["แล้ว ใส่ พริก", "then adds chili."]] },
      { scene: "kitchen", art: [["👧", 42, 66, 26], ["🥵", 58, 42, 14], ["🥛", 66, 78, 12]],
        s: [["น้อง ลอง ชิม", "Little sister tastes it."], ["เผ็ด มาก", "Very spicy!"], ["น้อง ดื่ม น้ำ", "She drinks water."]] },
      { scene: "kitchen", art: [["👨‍🍳", 40, 66, 26], ["😂", 56, 42, 12], ["🚫", 66, 74, 12], ["🌶️", 66, 74, 9]],
        s: [["พ่อ หัวเราะ", "Dad laughs."], ["ครั้ง หน้า ไม่ ใส่ พริก", "“Next time, no chili.”"]] },
      { scene: "evening", art: [["👨‍👩‍👧", 45, 68, 28], ["🍜", 70, 78, 14]],
        s: [["ทุกคน กิน ด้วยกัน", "Everyone eats together."], ["ผัดไทย ของ พ่อ อร่อย ที่สุด", "Dad's pad thai is the most delicious."]] },
    ],
  },
  {
    id: "tuktuk", level: 2, title: "แอน ขึ้น ตุ๊กตุ๊ก", en: "Ann Takes a Tuk-Tuk", cover: "🛺", scene: "city",
    pages: [
      { scene: "city", art: [["👩", 40, 70, 24], ["🎒", 54, 74, 12], ["🏙️", 75, 54, 30]],
        s: [["แอน มา เที่ยว กรุงเทพ", "Ann comes to visit Bangkok."]] },
      { scene: "city", art: [["👩", 30, 70, 22], ["🛕", 75, 54, 30], ["🗺️", 46, 54, 12]],
        s: [["แอน อยาก ไป วัด", "Ann wants to go to the temple,"], ["แต่ วัด อยู่ ไกล", "but the temple is far away."]] },
      { scene: "city", art: [["🙋‍♀️", 30, 68, 24], ["🛺", 66, 74, 26]],
        s: [["แอน เรียก ตุ๊กตุ๊ก", "Ann calls a tuk-tuk."]] },
      { scene: "city", art: [["🛺", 50, 72, 30], ["💬", 36, 42, 12], ["💬", 64, 42, 12]],
        s: [["คนขับ ถาม ว่า ไป ไหน ครับ", "The driver asks, “Where to?”"], ["แอน ตอบ ว่า ไป วัด ค่ะ", "Ann answers, “To the temple.”"]] },
      { scene: "city", art: [["🛺", 40, 74, 26, 1], ["⬆️", 70, 50, 12], ["⬅️", 82, 64, 12]],
        s: [["ตรงไป แล้ว เลี้ยว ซ้าย", "Straight ahead, then turn left."], ["ตุ๊กตุ๊ก วิ่ง เร็ว มาก", "The tuk-tuk goes really fast."]] },
      { scene: "temple", art: [["🛕", 50, 52, 40], ["👩", 30, 74, 18], ["🙏", 42, 76, 10]],
        s: [["แอน ถึง วัด", "Ann arrives at the temple."], ["วัด สวย มาก", "The temple is very beautiful."], ["แอน พูด ว่า ขอบคุณ ค่ะ", "Ann says, “Thank you.”"]] },
      { scene: "evening", art: [["👩", 40, 68, 24], ["📖", 60, 76, 14], ["🇹🇭", 70, 40, 14]],
        s: [["แอน เรียน ภาษาไทย ทุกวัน", "Ann studies Thai every day."], ["วันนี้ แอน พูด ภาษาไทย ได้ นิดหน่อย", "Today Ann can speak a little Thai."]] },
    ],
  },
  {
    id: "coffee", level: 2, title: "ที่ ร้านกาแฟ", en: "At the Coffee Shop", cover: "☕", scene: "cafe",
    pages: [
      { scene: "cafe", art: [["🧑", 35, 70, 24], ["☕", 70, 60, 26]],
        s: [["เจ ไป ร้านกาแฟ", "Jay goes to a coffee shop."]] },
      { scene: "cafe", art: [["👩‍💼", 60, 66, 26], ["💬", 44, 40, 14]],
        s: [["พนักงาน พูด ว่า สวัสดี ค่ะ", "The staff member says, “Hello!”"], ["รับ อะไร คะ", "“What would you like?”"]] },
      { scene: "cafe", art: [["🧑", 35, 70, 24], ["🧋", 62, 72, 18], ["☝️", 48, 50, 12]],
        s: [["เจ ตอบ ว่า กาแฟ เย็น หนึ่ง แก้ว ครับ", "Jay answers, “One iced coffee, please.”"]] },
      { scene: "cafe", art: [["👩‍💼", 60, 66, 26], ["🍯", 38, 72, 14]],
        s: [["หวาน ไหม คะ", "“Sweet?”"], ["หวาน นิดหน่อย ครับ", "“A little sweet, please.”"]] },
      { scene: "cafe", art: [["🧾", 50, 66, 24], ["6️⃣", 36, 40, 12], ["0️⃣", 50, 40, 12]],
        s: [["ทั้งหมด หก สิบ บาท ค่ะ", "“That's sixty baht altogether.”"]] },
      { scene: "cafe", art: [["🧑", 35, 70, 22], ["💵", 50, 74, 12], ["👩‍💼", 68, 66, 22]],
        s: [["เจ ให้ เงิน", "Jay hands over the money."], ["พนักงาน พูด ว่า ขอบคุณ ค่ะ", "The staff member says, “Thank you.”"]] },
      { scene: "cafe", art: [["🧑", 40, 68, 24], ["🧋", 62, 74, 16], ["😋", 40, 42, 12]],
        s: [["กาแฟ เย็น อร่อย มาก", "The iced coffee is delicious."], ["พรุ่งนี้ เจ จะ มา อีก", "Jay will come again tomorrow."]] },
    ],
  },
  {
    id: "songkran", level: 2, title: "สงกรานต์", en: "Songkran", cover: "💦", scene: "street",
    pages: [
      { scene: "noon", art: [["☀️", 70, 26, 26], ["🥵", 40, 66, 24]],
        s: [["เดือน เมษายน ร้อน มาก", "April is very hot."]] },
      { scene: "street", art: [["🔫", 30, 70, 16], ["💦", 46, 64, 14], ["🧑", 68, 70, 22], ["🪣", 82, 78, 12]],
        s: [["ทุกคน เล่น สงกรานต์", "Everyone plays Songkran."], ["คน สาด น้ำ บน ถนน", "People splash water on the street."]] },
      { scene: "street", art: [["🏃", 30, 70, 20], ["😂", 50, 46, 12], ["👕", 66, 72, 18], ["💧", 70, 60, 10]],
        s: [["เด็ก วิ่ง และ หัวเราะ", "Children run and laugh."], ["เสื้อ ของ ฉัน เปียก หมด", "My shirt is soaking wet."]] },
      { scene: "temple", art: [["👵", 60, 66, 26], ["👧", 36, 70, 20], ["🫗", 48, 56, 12]],
        s: [["ฉัน ไป วัด กับ ยาย", "I go to the temple with Grandma."], ["เรา รด น้ำ มือ ยาย", "We pour water over Grandma's hands."]] },
      { scene: "temple", art: [["👵", 50, 64, 30], ["✨", 34, 40, 12], ["✨", 66, 40, 12]],
        s: [["ยาย ให้ พร", "Grandma gives a blessing."], ["ยาย บอก ว่า ขอ ให้ มี ความสุข", "Grandma says, “May you be happy.”"]] },
      { scene: "street", art: [["🎉", 30, 44, 16], ["🎊", 70, 44, 16], ["🇹🇭", 50, 66, 26]],
        s: [["สงกรานต์ คือ ปี ใหม่ ไทย", "Songkran is Thai New Year."]] },
    ],
  },
  {
    id: "cat", level: 3, title: "แมว หาย", en: "The Lost Cat", cover: "🐈", scene: "home",
    pages: [
      { scene: "home", art: [["🐈", 50, 72, 26], ["🍊", 70, 78, 10]],
        s: [["แมว ของ ฉัน ชื่อ ส้ม", "My cat's name is Som (Orange)."]] },
      { scene: "home", art: [["👧", 40, 68, 24], ["❓", 60, 42, 14], ["🧺", 70, 80, 12]],
        s: [["เช้า นี้ ส้ม หาย", "This morning Som disappeared."], ["ฉัน หา ส้ม ทุก ที่", "I look for Som everywhere."]] },
      { scene: "garden", art: [["👧", 30, 70, 22], ["🔍", 46, 60, 12], ["🌷", 70, 80, 12], ["🌻", 82, 78, 14]],
        s: [["ฉัน หา ใน ห้อง", "I look in my room."], ["ฉัน หา ใน สวน", "I look in the garden."], ["ไม่ เจอ", "I can't find her."]] },
      { scene: "evening", art: [["👧", 50, 68, 28], ["😢", 50, 40, 14]],
        s: [["ฉัน เสียใจ มาก", "I'm very sad."], ["ฉัน ร้องไห้", "I cry."]] },
      { scene: "garden", art: [["👧", 30, 70, 22], ["👂", 34, 48, 10], ["🌳", 70, 48, 44], ["💬", 62, 30, 10]],
        s: [["แล้ว ฉัน ได้ยิน เสียง เมี้ยว", "Then I hear a “meow.”"]] },
      { scene: "garden", art: [["🌳", 55, 48, 52], ["🐈", 60, 32, 14], ["😿", 72, 22, 10]],
        s: [["ส้ม อยู่ บน ต้นไม้", "Som is up in the tree."], ["ส้ม ลง มา ไม่ ได้", "Som can't get down."]] },
      { scene: "home", art: [["👨", 30, 66, 26], ["👧", 54, 70, 22], ["🐈", 66, 74, 14], ["❤️", 60, 44, 12]],
        s: [["พ่อ ช่วย ส้ม ลง มา", "Dad helps Som get down."], ["ฉัน กอด ส้ม", "I hug Som."], ["ฉัน ดีใจ มาก", "I'm so happy."]] },
    ],
  },
  {
    id: "chiangmai", level: 3, title: "ไป เชียงใหม่", en: "The Night Train to Chiang Mai", cover: "🚂", scene: "mountain",
    pages: [
      { scene: "evening", art: [["🚆", 50, 70, 36], ["👫", 25, 74, 18]],
        s: [["พี่ และ ฉัน ขึ้น รถไฟ ไป เชียงใหม่", "My big brother and I board the train to Chiang Mai."]] },
      { scene: "night", art: [["🚆", 50, 70, 36], ["💤", 60, 50, 12], ["⭐", 30, 26, 10]],
        s: [["รถไฟ วิ่ง ทั้ง คืน", "The train runs all night."], ["เรา นอน บน รถไฟ", "We sleep on the train."]] },
      { scene: "mountain", art: [["🚉", 30, 66, 26], ["🥶", 64, 66, 20]],
        s: [["ตอน เช้า เรา ถึง เชียงใหม่", "In the morning we arrive in Chiang Mai."], ["อากาศ หนาว นิดหน่อย", "The weather is a little cold."]] },
      { scene: "mountain", art: [["🌫️", 40, 40, 30], ["🌲", 30, 70, 22], ["🌲", 50, 72, 26], ["🌲", 70, 70, 22]],
        s: [["บน ภูเขา มี หมอก", "There is mist on the mountains."], ["ต้นไม้ เขียว มาก", "The trees are so green."]] },
      { scene: "dawn", art: [["☕", 35, 74, 16], ["☕", 50, 76, 14], ["🌄", 65, 50, 34]],
        s: [["เรา ดื่ม กาแฟ ร้อน", "We drink hot coffee"], ["และ ดู พระอาทิตย์ ขึ้น", "and watch the sun rise."]] },
      { scene: "mountain", art: [["👫", 50, 68, 28], ["💬", 64, 40, 12]],
        s: [["พี่ บอก ว่า ปี หน้า มา อีก นะ", "My brother says, “Let's come again next year, okay?”"]] },
    ],
  },
  {
    id: "krathong", level: 3, title: "ลอยกระทง", en: "The Festival of Floating Lights", cover: "🪷", scene: "night",
    pages: [
      { scene: "night", art: [["🌕", 70, 26, 28], ["👧", 40, 70, 24]],
        s: [["คืนนี้ ดวงจันทร์ สว่าง มาก", "Tonight the moon is very bright."]] },
      { scene: "home", art: [["👧", 35, 68, 24], ["🍃", 56, 76, 14], ["🪷", 70, 76, 16]],
        s: [["มะลิ ทำ กระทง จาก ใบตอง", "Mali makes a krathong from banana leaves."]] },
      { scene: "home", art: [["🪷", 50, 70, 30], ["🌼", 38, 56, 12], ["🕯️", 60, 54, 14]],
        s: [["เธอ ใส่ ดอกไม้ และ เทียน", "She puts in flowers and a candle."]] },
      { scene: "night", art: [["👨‍👩‍👧", 40, 66, 28], ["🌊", 75, 76, 22]],
        s: [["ครอบครัว เดิน ไป ที่ แม่น้ำ", "The family walks to the river."]] },
      { scene: "night", art: [["👧", 35, 66, 24], ["🕯️", 55, 74, 12], ["🙏", 35, 46, 10], ["✨", 60, 56, 10]],
        s: [["มะลิ จุด เทียน และ ขอพร", "Mali lights the candle and makes a wish."]] },
      { scene: "riverNight", art: [["🪷", 45, 72, 18], ["🪷", 62, 78, 12], ["🪷", 78, 70, 10]],
        s: [["กระทง ลอย ไป ช้า ช้า", "The krathong floats slowly away."]] },
      { scene: "riverNight", art: [["⭐", 20, 20, 10], ["⭐", 50, 14, 8], ["⭐", 80, 22, 10], ["🕯️", 30, 76, 10], ["🕯️", 55, 80, 10], ["🕯️", 75, 74, 10]],
        s: [["บน ฟ้า มี ดาว", "In the sky there are stars."], ["ใน น้ำ มี ไฟ", "On the water there are lights."], ["สวย มาก", "So beautiful."]] },
    ],
  },
];

window.NITHAN_LEVELS = { 1: "Beginner", 2: "Elementary", 3: "Pre-intermediate" };

/* Alphabet */
window.NITHAN_CONSONANTS = `
ก|ก ไก่|kɔɔ kài|chicken|mid|k|k|🐔
ข|ข ไข่|khɔ̌ɔ khài|egg|high|kh|k|🥚
ฃ|ฃ ขวด|khɔ̌ɔ khùat|bottle (obsolete)|high|kh|k|🍾
ค|ค ควาย|khɔɔ khwaai|water buffalo|low|kh|k|🐃
ฅ|ฅ คน|khɔɔ khon|person (obsolete)|low|kh|k|🧍
ฆ|ฆ ระฆัง|khɔɔ rá-khang|bell|low|kh|k|🔔
ง|ง งู|ngɔɔ nguu|snake|low|ng|ng|🐍
จ|จ จาน|jɔɔ jaan|plate|mid|j|t|🍽️
ฉ|ฉ ฉิ่ง|chɔ̌ɔ chìng|small cymbals|high|ch|–|🎶
ช|ช ช้าง|chɔɔ cháang|elephant|low|ch|t|🐘
ซ|ซ โซ่|sɔɔ sôo|chain|low|s|t|⛓️
ฌ|ฌ เฌอ|chɔɔ chəə|tree|low|ch|–|🌳
ญ|ญ หญิง|yɔɔ yǐng|woman|low|y|n|👩
ฎ|ฎ ชฎา|dɔɔ chá-daa|dancer's headdress|mid|d|t|👑
ฏ|ฏ ปฏัก|tɔɔ pà-tàk|goad, spear|mid|t|t|🔱
ฐ|ฐ ฐาน|thɔ̌ɔ thǎan|pedestal|high|th|t|🗿
ฑ|ฑ มณโฑ|thɔɔ mon-thoo|Montho (a character in the Ramakien)|low|th|t|👸
ฒ|ฒ ผู้เฒ่า|thɔɔ phûu-thâo|elder|low|th|t|👴
ณ|ณ เณร|nɔɔ neen|novice monk|low|n|n|🧘
ด|ด เด็ก|dɔɔ dèk|child|mid|d|t|🧒
ต|ต เต่า|tɔɔ tào|turtle|mid|t|t|🐢
ถ|ถ ถุง|thɔ̌ɔ thǔng|bag|high|th|t|👜
ท|ท ทหาร|thɔɔ thá-hǎan|soldier|low|th|t|💂
ธ|ธ ธง|thɔɔ thong|flag|low|th|t|🚩
น|น หนู|nɔɔ nǔu|mouse|low|n|n|🐭
บ|บ ใบไม้|bɔɔ bai-máai|leaf|mid|b|p|🍃
ป|ป ปลา|pɔɔ plaa|fish|mid|p|p|🐟
ผ|ผ ผึ้ง|phɔ̌ɔ phʉ̂ng|bee|high|ph|–|🐝
ฝ|ฝ ฝา|fɔ̌ɔ fǎa|lid|high|f|–|🫙
พ|พ พาน|phɔɔ phaan|offering tray|low|ph|p|🏺
ฟ|ฟ ฟัน|fɔɔ fan|tooth|low|f|p|🦷
ภ|ภ สำเภา|phɔɔ sǎm-phao|junk (sailing ship)|low|ph|p|⛵
ม|ม ม้า|mɔɔ máa|horse|low|m|m|🐴
ย|ย ยักษ์|yɔɔ yák|giant|low|y|y|👹
ร|ร เรือ|rɔɔ rʉa|boat|low|r|n|🚣
ล|ล ลิง|lɔɔ ling|monkey|low|l|n|🐒
ว|ว แหวน|wɔɔ wɛ̌ɛn|ring|low|w|w|💍
ศ|ศ ศาลา|sɔ̌ɔ sǎa-laa|pavilion|high|s|t|⛩️
ษ|ษ ฤๅษี|sɔ̌ɔ rʉʉ-sǐi|hermit|high|s|t|🧙
ส|ส เสือ|sɔ̌ɔ sʉ̌a|tiger|high|s|t|🐅
ห|ห หีบ|hɔ̌ɔ hìip|chest, box|high|h|–|🧰
ฬ|ฬ จุฬา|lɔɔ jù-laa|star-shaped kite|low|l|n|🪁
อ|อ อ่าง|ɔɔ àang|basin|mid|ʔ (silent)|–|🛁
ฮ|ฮ นกฮูก|hɔɔ nók-hûuk|owl|low|h|–|🦉
`.trim().split("\n").map((l) => {
  const [ch, name, rom, en, cls, ini, fin, emoji] = l.split("|");
  return { ch, name, rom, en, cls, ini, fin, emoji };
});

window.NITHAN_VOWELS = `
ะ|กะ|a|short
า|กา|aa|long
ิ|กิ|i|short
ี|กี|ii|long
ึ|กึ|ʉ|short
ื|กือ|ʉʉ|long
ุ|กุ|u|short
ู|กู|uu|long
เ◌ะ|เกะ|e|short
เ◌|เก|ee|long
แ◌ะ|แกะ|ɛ|short
แ◌|แก|ɛɛ|long
โ◌ะ|โกะ|o|short
โ◌|โก|oo|long
เ◌าะ|เกาะ|ɔ|short
◌อ|กอ|ɔɔ|long
เ◌อะ|เกอะ|ə|short
เ◌อ|เกอ|əə|long
เ◌ียะ|เกียะ|ia|short
เ◌ีย|เกีย|iia|long
เ◌ือะ|เกือะ|ʉa|short
เ◌ือ|เกือ|ʉʉa|long
◌ัวะ|กัวะ|ua|short
◌ัว|กัว|uua|long
◌ำ|กำ|am|short
ใ◌|ใก|ai|short
ไ◌|ไก|ai|short
เ◌า|เกา|ao|short
ฤ|ฤ|rʉ|short
ฤๅ|ฤๅ|rʉʉ|long
ฦ|ฦ|lʉ|short
ฦๅ|ฦๅ|lʉʉ|long
`.trim().split("\n").map((l) => {
  const [form, sample, rom, len] = l.split("|");
  return { form: form.includes("◌") ? form : "◌" + form, sample, rom, len };
}).map((v) => (v.form === "◌ฤ" || v.form === "◌ฤๅ" || v.form === "◌ฦ" || v.form === "◌ฦๅ" ? { ...v, form: v.form.slice(1) } : v));

window.NITHAN_NUMERALS = [
  ["๐", "0", "ศูนย์", "sǔun"], ["๑", "1", "หนึ่ง", "nʉ̀ng"], ["๒", "2", "สอง", "sɔ̌ɔng"],
  ["๓", "3", "สาม", "sǎam"], ["๔", "4", "สี่", "sìi"], ["๕", "5", "ห้า", "hâa"],
  ["๖", "6", "หก", "hòk"], ["๗", "7", "เจ็ด", "jèt"], ["๘", "8", "แปด", "pɛ̀ɛt"],
  ["๙", "9", "เก้า", "kâo"], ["๑๐", "10", "สิบ", "sìp"], ["๒๐", "20", "ยี่สิบ", "yîi-sìp"],
  ["๑๐๐", "100", "ร้อย", "rɔ́ɔy"], ["๑,๐๐๐", "1,000", "พัน", "phan"],
];

window.NITHAN_TONES = [
  { code: "M", name: "Mid", mark: "none", desc: "Level, in the middle of your normal voice.", ex: ["นา", "naa", "rice field"] },
  { code: "L", name: "Low", mark: "่ (mai ek)", desc: "Level and a little lower than normal.", ex: ["หน่า", "nàa", "(as in น้อยหน่า, custard apple)"] },
  { code: "F", name: "Falling", mark: "้ (mai tho)", desc: "Starts high and drops, like a firm “No!”", ex: ["หน้า", "nâa", "face"] },
  { code: "H", name: "High", mark: "๊ (mai tri)", desc: "High and rising slightly at the end.", ex: ["น้า", "náa", "aunt/uncle (parent's younger sibling)"] },
  { code: "R", name: "Rising", mark: "๋ (mai jattawa)", desc: "Dips low then rises, like asking “Really?”", ex: ["หนา", "nǎa", "thick"] },
];

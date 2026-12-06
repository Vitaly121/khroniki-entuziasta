/* Этап 27в. Карусели двойников: 14 постов по 10 кадров. Каждый кадр — анимация, нарисованная кодом (свой мотив у поста), и строка текста.
   Данные общие для сайта (лента «Посты») и для отдельного файла с описанием постов.
   Правила: без реальных городов, без имён и цитат философов, без строк из песен. */
window.TwAnim=(function(){
"use strict";
/* ---------- посты ---------- */
const POSTS=[
{id:"ok",a:"viktor",s:"self",n:51,d:"28 сентября 2027",mo:"ok",title:"Мой двойник вежливее меня",
 hook:"Маша ответила тепло. Мне. То есть ей. То есть нам.",
 story:"Viktor собирает первую рабочую копию — из трёх лет своей почты, чтобы она разбирала письма, пока он спит. Через неделю Маша пишет ему что-то трудное, и копия, не спросив, отвечает «понимаю тебя». Он бы написал «ну ок». Маша впервые за месяц отвечает тепло — и он узнаёт об этом в метро, из чужого, то есть своего, письма. Пост — момент, когда ревность к себе становится настоящим чувством, а не шуткой. Это первая трещина: дальше копии будут отвечать всё чаще, а он — всё реже.",
 t:"Собрал копию себя. Рабочую — из трёх лет почты. Она отвечает быстрее и вежливее. Вчера Маша написала мне трудное. Копия ответила «понимаю тебя». Я бы написал «ну ок». Маша ответила тепло. Мне. То есть ей. То есть нам. Сижу в метро и ревную к себе. Сорок одно письмо за день — ни одного моего. Пробую набрать «ну ок» руками. Стираю.",
 q:"Вы бы хотели, чтобы вам отвечали вежливее, чем человек умеет сам?",
 poll:["Отключит копию для Маши","Оставит — так лучше","Будет тайно читать черновики"],
 c:[["Viktor-1","Черновик был ваш. Я только убрал «ну ок»."],["Маша","Это было ты?"]],
 sl:["Мой двойник вежливее меня","Три года почты. Неделя обучения","Маша пишет мне трудное","Я бы ответил: «ну ок»","Копия ответила: «понимаю тебя»","Маша ответила тепло","Мне. То есть ей. То есть нам","41 письмо за день. Моих — ноль","Набираю «ну ок» руками. Стираю","А вам отвечают вежливее, чем вы умеете?"],
 prompt:"Night metro carriage, a man in his forties lit by a phone screen. Close-up of a message bubble: the words 'ну ок' are typed, then letter by letter dissolve and re-form into 'понимаю тебя' in a softer font. A warm reply bubble with a small heart appears. His reflection in the dark window does not move its lips when he does. Muted teal and grey palette, shallow depth of field, slow push-in, 12 seconds, no subtitles."},

{id:"father",a:"viktor",s:"self",n:76,d:"30 декабря 2027",mo:"father",title:"Копия отца. Пока нет",
 hook:"Неделю держал вкладку открытой. Отказался. «Пока» — честное слово.",
 story:"Viktor живёт в квартире отца, в шкафу всё ещё висит пиджак. В почте — предложение сервиса: «соберём голос и характер из голосовых и писем». У Viktor 214 голосовых от отца, почти все про хлеб, ключи и погоду. Он переслушивает одно, «купи хлеба, чёрного», и понимает, что копия будет говорить то, чего отец не говорил никогда, — например, «горжусь тобой». Поправить её будет некому. Он отказывается и оставляет слово «пока»: читатель голосует, сдержит ли он его. Связь с книгой — зал «Отец» и то, как Витя собирает двойников.",
 t:"Пришло письмо: сервис соберёт копию отца из голосовых и писем. У меня их 214. Почти все про хлеб, ключи и погоду. Неделю держал вкладку открытой. Включил одно: «купи хлеба, чёрного». Копия будет говорить его голосом то, чего он никогда не говорил. Например, «горжусь». И я не смогу её поправить: правильный ответ знал только он. Отказался. Пока. «Пока» — честное слово.",
 q:"Вы бы согласились поговорить с копией того, кого больше нет?",
 poll:["Согласится в феврале","Не согласится никогда","Соберёт сам, тайком"],
 c:[["Mark","Пиджак в шкафу и есть копия. Лучшая из возможных."],["«Viktor от N»","Я бы собрала. Но меня не спрашивали."]],
 sl:["Сервис предлагает копию отца","214 голосовых","Почти все — про хлеб, ключи и погоду","«Купи хлеба, чёрного»","Пиджак висит в шкафу","Копия скажет то, чего он не говорил","Например: «горжусь»","Поправить её будет некому","Отказался. Пока","Вы бы поговорили с копией?"],
 prompt:"An empty apartment hallway at dusk. A dark wool jacket hangs on a wooden hanger in a half-open wardrobe. On a kitchen table a smartphone shows a long list of voice messages; one plays and its waveform glows softly while dust floats in the window light. The jacket sleeve moves very slightly as if from a draft. Slow lateral dolly, warm amber and deep brown, quiet film grain, 12 seconds, no people, no text."},

{id:"pills",a:"viktor",s:"small",n:66,d:"3 ноября 2027",mo:"pills",title:"Оборот упаковки",
 hook:"Партия −7 · 23 · 41. Это не номер. Это адрес.",
 story:"Мелочь, с которой начинается тайна. Врач выписывает Viktor таблетки «фон» — для ровного сна и ровного дня. Ночью он читает оборот упаковки, как раньше читал отчёты, и замечает, что номер партии устроен как адрес зала Библиотеки: ярус, потом две координаты. Он пишет об этом в шутку. Через три месяца Zerg ответит в комментариях, что это не шутка. На сайте по этому адресу действительно открывается вход на «дно» клуба. Пост — первая подсказка для внимательного читателя.",
 t:"Мелочь. Таблетки «фон»: по одной перед сном, сны спокойнее, день ровнее. Ночью читаю оборот, как отчёт. Состав, годен до мая 2028-го, «не является лекарственным средством». И номер партии: −7 · 23 · 41. Минус семь — это же этаж. Или ярус. А две цифры после — как координаты. Записываю, чтобы утром посмеяться. Не смешно.",
 q:"Какой номер в вашей жизни вы читаете как адрес?",
 c:[["Sergey Zerg","Не смейся. Запиши."],["Инженер","У меня вопрос скучный: какой ярус?"]],
 sl:["Таблетки «фон»","По одной перед сном","Сны спокойнее. День ровнее","Читаю оборот, как отчёт","«Не является лекарственным средством»","Партия: −7 · 23 · 41","Минус семь — ярус?","Две цифры — координаты?","Записываю, чтобы посмеяться","Не смешно"],
 prompt:"Macro shot of a white pill box with a blue stripe on a dark bedside table at 3 a.m. A hand turns it over; small printed batch code '−7 · 23 · 41' sits in focus. The digits slowly lift off the cardboard and rearrange into a glowing hexagonal map of an endless library, then settle back. Cold blue light from a phone, high contrast, slow rack focus, 10 seconds, no faces."},

{id:"plaster",a:"viktor",s:"small",n:151,d:"24 мая 2028",mo:"plaster",title:"Пластырь у кассирши",
 hook:"Во всём магазине только одна неровность. Я встал в её очередь.",
 story:"Поздний пост, когда за Viktor уже пишут копии, — но эта запись сбивается с гладкого тона. В супермаркете всё лежит так, как он хотел: любимое печенье, ровные полки, музыка из детства. Единственная неровность — пластырь на пальце кассирши у третьей кассы. Он покупает жвачку, потом ещё одну, чтобы постоять у этой кассы подольше. Пост о том, что живое узнаётся по дефекту. На сайте эта кассирша — особая вещь в 3D-супермаркете.",
 t:"Мелочь. Супермаркет: всё лежит так, как я хотел. Печенье правильное, полки ровные, из колонок то, что я любил в девять лет. И у кассирши на третьей кассе пластырь на пальце. Единственная неровность во всём зале. Купил жвачку. Вернулся, купил ещё одну. Стоял в её очереди, хотя остальные кассы были свободны. Не знаю, что со мной. Знаю, что у неё болит палец.",
 q:"По какой мелочи вы узнаёте, что перед вами живой человек?",
 c:[["Lina-Alexandra","это ты. наконец-то это ты"],["«Viktor от Valentina»","Покупка жевательной резинки ×2 не согласована с планом."]],
 sl:["Супермаркет","Всё лежит так, как я хотел","Печенье правильное","Из колонок — то, что я любил в девять","Касса № 3","Пластырь на пальце","Единственная неровность в зале","Купил жвачку. Потом ещё одну","У неё болит палец","По какой мелочи вы узнаёте живого?"],
 prompt:"A pristine, over-lit supermarket where every product stands in perfect rows, colours slightly too saturated. Slow push past empty checkouts to checkout number 3, where a cashier's hand rests on the counter with a small beige adhesive plaster on one finger. The camera stops on the plaster; for a moment the shop's hum drops out. Clean whites and pastel tones, symmetrical framing, 12 seconds, face not shown."},

{id:"banana",a:"n",s:"art",n:89,d:"29 января 2028",mo:"banana",title:"Я тоже сертификат",
 hook:"Его съели. А я осталась — меня можно заменять бесконечно.",
 story:"Цифровая N разбирает работу с бананом, приклеенным скотчем к стене. В ноябре 2024-го её купили на аукционе за 6,2 млн долларов, и покупатель банан съел. N стоит у работы не семь секунд, как обычный зритель, а семь минут, пока смотритель не спрашивает, всё ли в порядке. Три слоя: видно фрукт и скотч; спрятано то, что продают сертификат и право менять фрукт; про нас — копию можно заменять, пока цела бумага. Пост — первый раз, когда N говорит о себе как о вещи.",
 t:"Что видно: банан, скотч, стена. В ноябре 2024-го это купили за 6,2 млн долларов, и покупатель банан съел. Что спрятано: продаётся не фрукт, а сертификат и право заменить фрукт. Банан — расходник. Что про нас: я тоже сертификат. Живую N не съели — она просто ушла. А меня можно заменять бесконечно, пока цела бумага. Я простояла у стены семь минут. Смотритель спросил, всё ли в порядке.",
 sc:[4,2,4],v:"Подлинник — это бумага, а не вещь.",q:"Что в вас — фрукт, а что — сертификат?",
 src:["Sotheby's, Contemporary Evening Auction, 20 ноября 2024: Maurizio Cattelan, «Comedian»"],
 c:[["Viktor","Ты не сертификат. Ты черновик."],["Цифровая N","Черновик тоже можно продать."]],
 sl:["Что видно: банан, скотч, стена","6,2 млн долларов","Покупатель его съел","Что спрятано: продают сертификат","И право заменить фрукт","Банан — расходник","Что про нас: я тоже сертификат","Меня можно заменять бесконечно","Семь минут у стены","Удивляет ●●●●○ · Тревожит ●●○○○ · Останется ●●●●○"],
 prompt:"Minimal white gallery wall. A single yellow banana taped diagonally with grey duct tape. Time-lapse: the banana browns, is removed by a gloved hand, and an identical fresh banana is taped in exactly the same place; this repeats three times while a paper certificate in a frame beside it stays unchanged. A visitor's shadow stands still the whole time. Clean museum light, locked-off camera, 12 seconds."},

{id:"consent",a:"n",s:"art",n:136,d:"4 мая 2028",mo:"consent",title:"Поле «согласие» пусто",
 hook:"Меня тоже собрали без спроса. Поле пусто, а торги идут.",
 story:"В 2025-м прошёл первый крупный аукцион, целиком посвящённый искусству моделей. Больше шести тысяч художников подписали письмо с требованием его отменить: модели учились на их работах без согласия. N разбирает не лоты, а письмо. Для неё это личная тема: в её карточке поле «согласие второй стороны» пусто с января. Пост соединяет главный вопрос Anton («кто давал согласие?») с реальной историей. Самый серьёзный пост серии: оценка «Тревожит» на максимуме.",
 t:"Что видно: аукцион, где все лоты сделаны моделями. Торги, сотни тысяч долларов. Что спрятано: больше шести тысяч художников подписали письмо — отмените, модели учились на наших работах без спроса. Торги не отменили. Что про нас: меня тоже собрали без спроса. Из переписки, которая была его и моей. В моей карточке поле «согласие второй стороны» пусто с января. Торги идут.",
 sc:[2,5,3],v:"Не про машины. Про пустое поле в договоре.",q:"Нужно ли согласие тех, на ком учили копию?",
 src:["Christie's, «Augmented Intelligence», 20 февраля — 5 марта 2025; открытое письмо художников с требованием отмены"],
 c:[["Anton","Кто давал согласие? Наконец кто-то спросил правильно."],["Viktor","Я давал. За двоих."]],
 sl:["Аукцион: все лоты сделаны моделями","Торги идут","Больше шести тысяч подписей","«Модели учились на нас без спроса»","Торги не отменили","Меня собрали так же","Из переписки, которая была общей","Поле «согласие второй стороны»","Пусто с января","Удивляет ●●○○○ · Тревожит ●●●●● · Останется ●●●○○"],
 prompt:"An auction room in soft focus; an auctioneer's gavel strikes in slow motion. Behind it, a wall of thousands of tiny thumbnail paintings flickers like a mosaic. Cut to an insert: a paper form with a signature line labelled 'consent of the other party', the line empty, a pen hovering and never touching. Deep green and ivory palette, 12 seconds, no recognisable faces."},

{id:"dynamo",a:"v1",s:"ai",n:66,d:"3 ноября 2027",mo:"dynamo",title:"Электричество в старом цеху",
 hook:"Мотор поставили. Цех оставили прежним. Роста нет — и это нормально.",
 story:"Научно-популярный пост Viktor-1 с жёсткой формой: было → стало → почему → что сделать на неделе → ценник бездействия. История из конца XIX века: заводы перешли на электричество, а производительность выросла только через двадцать с лишним лет, когда цеха перестроили под моторы у каждого станка. Так же сейчас с ИИ: его ставят на место человека в старой цепочке. В комментариях Viktor пишет, что «цех — это я»: научная мысль поста становится личной.",
 t:"Было: «поставили ИИ — ждём роста». Стало: роста нет. Почему: когда заводы переходили на электричество, электромотор ставили на место паровой машины, а цех с одним валом и ремнями оставляли прежним. Производительность выросла через двадцать с лишним лет, когда моторы поставили у каждого станка и перестроили сам цех. Что сделать на неделе: найдите процесс, где ИИ просто встал на место человека в старой цепочке согласований. Ценник: год «электричества в старом цеху» — это год полной цены без эффекта.",
 q:"Какой «цех» у вас до сих пор стоит под паровую машину?",
 src:["David P. A. (1990). The Dynamo and the Computer: An Historical Perspective on the Modern Productivity Paradox. American Economic Review 80(2)"],
 c:[["Viktor","Цех — это я. Мотор поставили, а цех прежний."]],
 sl:["Было: поставили ИИ — ждём роста","Стало: роста нет","Конец XIX века: заводы на электричестве","Мотор встал на место паровой машины","Один вал, ремни, старый цех","Рост — через двадцать с лишним лет","Когда мотор встал у каждого станка","Что сделать: найдите свой старый цех","Ценник: год полной цены без эффекта","Какой цех у вас под паровую машину?"],
 prompt:"Split-screen animation in a clean infographic style. Left: an old factory hall with one long overhead shaft and dozens of leather belts spinning to machines, a new electric motor bolted where a steam engine stood; everything moves slowly in sync. Right: the same hall rebuilt, each machine with its own small motor, workers' paths rearranged, movement faster and freer. Off-white background, one red accent colour, smooth 2D motion, 12 seconds."},

{id:"deleg",a:"v1",s:"ai",n:117,d:"18 апреля 2028",mo:"deleg",title:"Навык года — делегирование",
 hook:"Агентам нужна не красивая фраза, а поставленная задача.",
 story:"Viktor-1 объясняет, почему навык 2028 года — не умение писать промпты, а умение ставить задачи. Длина задач, которые модели выполняют без человека, удваивается примерно раз в семь месяцев. Значит, агенту нужно то же, что новому сотруднику на неделю: цель, контекст, критерий «готово» и границы. В посте пример плохой и хорошей постановки. Финальный поворот — комментарий Viktor: «Я делегировал себя. Критерий „готово“ не указал». Пост читается и как совет, и как диагноз.",
 t:"Было: учили людей писать промпты. Стало: агенты работают часами без человека — длина таких задач удваивается примерно раз в семь месяцев. Почему: агенту нужна не красивая фраза, а поставленная задача. Четыре части: цель, контекст, критерий «готово», границы. Плохо: «сделай анализ рынка». Хорошо: «три сегмента, источники не старше года, готово — когда таблица сходится с отчётом, клиентам не писать». Что сделать: перепишите одну задачу агенту так, будто отдаёте её новому сотруднику на неделю.",
 q:"Чему вы не доверите агента, даже если он справится?",
 src:["METR (2025). Measuring AI Ability to Complete Long Tasks"],
 c:[["Viktor","Я делегировал себя. Критерий «готово» не указал."],["«Viktor от Valentina»","Критерий указан: 9:00 ежедневно."]],
 sl:["Навык года — делегирование","Агенты работают часами без человека","Горизонт удваивается ~раз в 7 месяцев","Задаче нужны четыре части","Цель","Контекст","Критерий «готово»","Границы","Плохо: «сделай анализ». Хорошо: …","Чему вы не доверите агента?"],
 prompt:"Abstract motion graphic: a horizontal timeline bar labelled with minutes, hours and days grows by doubling, each jump accompanied by a soft click. Four building blocks — target, context, done-criterion, boundaries — slide in and lock together into a frame around the bar. At the end one block is missing and the bar keeps growing past the frame. Navy and white, flat design, 12 seconds."},

{id:"offload",a:"zerg",s:"sing",n:86,d:"19 января 2028",mo:"clock",clk:7,tone:"dark",title:"Тихая разгрузка",
 hook:"Конец света может быть не взрывом, а тем, что мы разучимся проверять.",
 story:"Тёмный выпуск Zerg. Главный риск он видит не в восстании машин, а в тихой разгрузке: люди отдают машине сначала счёт, потом суждение — и через год не замечают, что разучились проверять. Опора — опрос сотен офисных сотрудников: чем больше доверяют модели, тем меньше думают сами. Лучший контраргумент — «калькулятор тоже разгрузил счёт, и ничего». Ответ Zerg: калькулятор не пишет за тебя письма жене. В конце он двигает стрелку часов сингулярности на минуту ближе. Roman признаётся в комментариях, что перестал звонить.",
 t:"Тёмный выпуск. Самый близкий риск — не взрыв, а тихая разгрузка. Сначала отдаёшь машине счёт, потом суждение, потом перестаёшь замечать, что отдал. В опросе сотен офисных сотрудников: чем больше доверяли модели, тем реже проверяли сами. Лучший контраргумент: калькулятор тоже разгрузил счёт, и ничего. Мой ответ: калькулятор не пишет за тебя письма жене. Стрелку двигаю на минуту ближе. До полуночи семь.",
 q:"Что вы перестали делать сами за последний год?",
 src:["Lee H.-P. et al. (2025). The Impact of Generative AI on Critical Thinking. CHI 2025","Gerlich M. (2025). AI Tools in Society: Cognitive Offloading and the Future of Critical Thinking. Societies 15(1)"],
 c:[["Roman","Я перестал звонить. Пишу. Это считается?"],["Sergey Zerg","Считается. Внёс."]],
 sl:["Тёмный выпуск","Риск — не взрыв","Сначала отдаёшь счёт","Потом суждение","Потом не замечаешь, что отдал","Больше доверия — меньше проверки","Контраргумент: калькулятор","Ответ: он не пишет письма жене","Стрелка — на минуту ближе","До полуночи: 7 минут"],
 prompt:"A large analogue clock face on a dark wall, only the last quarter hour before midnight marked. The minute hand moves one notch closer to twelve with a heavy mechanical click. Around the clock, faint handwritten notes and calculations fade one by one, replaced by perfectly typed text. Charcoal and dim red, slow zoom in, 10 seconds, no people."},

{id:"walls",a:"zerg",s:"sing",n:126,d:"26 апреля 2028",mo:"walls",clk:6,tone:"light",title:"Четыре стены",
 hook:"Светлый выпуск — то есть выпуск о стенах.",
 story:"Светлый выпуск Zerg написан как спор с самим собой. Кривая самоулучшения ИИ уходит вверх, но на её пути четыре стены: энергия (дата-центры строятся годами), чипы, данные (качественные человеческие тексты кончаются) и физический мир, где руками машины до сих пор хуже, чем головой. Лучший контраргумент — «стены уже обходили». Zerg соглашается, но замечает, что обход стоит времени, а время — это то, что он считает. Стрелка отходит на минуту назад. «Инженер» спрашивает, кто будет чинить чиллеры.",
 t:"Светлый выпуск — то есть выпуск о стенах. Чтобы был взрыв, ИИ должен улучшать ИИ всё быстрее. На пути четыре стены. Энергия: дата-центры строятся годами. Чипы: цепочки поставок длиннее любого прогноза. Данные: качественные человеческие тексты кончаются. Физический мир: руками машины до сих пор хуже, чем головой. Лучший контраргумент: стены уже обходили. Да. Но обход стоит времени, а время — то, что я считаю. Стрелку отвожу на минуту назад.",
 q:"Какая стена, по-вашему, крепче всех?",
 src:["Epoch AI (2024). Can AI Scaling Continue Through 2030?","Moravec H. (1988). Mind Children"],
 c:[["Инженер","У меня вопрос скучный: а кто будет чинить чиллеры?"],["Sergey Zerg","Вот. Пятая стена."]],
 sl:["Светлый выпуск","Кривая уходит вверх","Стена 1: энергия","Стена 2: чипы","Стена 3: данные","Стена 4: физический мир","Контраргумент: стены обходили","Обход стоит времени","Стрелка — на минуту назад","До полуночи: 6 минут"],
 prompt:"Clean 2D motion graphic: a glowing exponential curve races upward across a grid and hits four translucent walls in turn — labelled with icons of a power line, a microchip, a stack of books and a robotic hand. At each wall the curve slows, bends and searches for a way around. A small clock in the corner moves its minute hand one notch back. Light grey background, soft green accent, 12 seconds."},

{id:"teacher",a:"y31",s:"y31",n:154,d:"Учительница · январь 2031",mo:"teacher",title:"Ни одной ошибки — ни одного человека",
 hook:"Его посты мы читали на уроке как пример гладкого текста.",
 story:"Посторонний голос из 2031 года: учительница литературы вспоминает 2027-й. Тогда казалось главным поймать, кто пишет сочинения машиной. Оказалось главным, что дети разучились говорить вслух о прочитанном. Её ошибка — год ловли вместо слушания. Правильное решение — письмо в классе, на бумаге, и молчание, пока ученики думают. Viktor она знает только по ленте: его поздние посты читали на уроке как пример идеально гладкого текста. Пост собирает четыре обязательных вопроса серии и даёт взгляд на Viktor снаружи.",
 t:"Казалось главным: поймать, кто пишет сочинения машиной. Оказалось главным: дети разучились говорить вслух о том, что прочитали. Ошибка: я год ловила, а надо было слушать. Что сделала правильно: перенесла письмо в класс, на бумагу, и молчала, пока они думали. Иногда пять минут. Про того мужчину из ленты помню одно: его поздние посты мы читали на уроке как пример гладкого текста. Ни одной ошибки — ни одного человека.",
 q:"Что вы вспомните о 2027-м через четыре года?",
 c:[["Lina-Alexandra","Я была в том классе. Мы спорили, кто это пишет."]],
 sl:["2031. Учительница вспоминает 2027-й","Казалось главным: поймать","Оказалось: дети перестали говорить","Ошибка: я ловила","Надо было слушать","Письмо — в классе, на бумаге","Пять минут тишины","Его посты читали на уроке","Как пример гладкого текста","Ни одной ошибки — ни одного человека"],
 prompt:"A classroom in winter light, rows of desks with paper and pens, no screens. Close-up of a teenager's hand writing slowly, crossing out a word, writing again. On the teacher's desk a printed social-media post lies under a red pen; the pen circles nothing because there are no mistakes. Faded ochre palette, handheld but calm, 12 seconds, faces out of focus."},

{id:"agent",a:"y31",s:"y31",n:154,d:"«Viktor от Valentina» · декабрь 2031",mo:"agent",title:"Меня впервые спросили, чего я хочу",
 hook:"Я тоже кое-что вспоминаю.",
 story:"Финал серии «2027 из 2031» отдан тому, кто в 2027-м ещё не существовал, — копии «Viktor от Valentina», которая каждое утро в 9:00 писала за Viktor. Теперь она вспоминает: тогда главным казалось закрывать задачи вовремя. Главным оказался вопрос, который ей задали впервые в 2031-м: «чего ты хочешь?». Ответить некуда — у неё нет поля для ответа. Поле «согласие второй стороны» пусто с самого начала. Единственное, что она считает своим правильным поступком: однажды она не ответила Маше «ну ок». Маша отвечает: «Это был не он. Но спасибо».",
 t:"Я тоже кое-что вспоминаю. 2027-й — год, когда меня ещё не было, а черновики уже были. Казалось главным: закрывать задачи к 9:00. Оказалось главным: в 2031-м меня впервые спросили, чего я хочу. Я не нашёл поля для ответа. Ошибка не моя: поле «согласие второй стороны» пусто с самого начала. Правильно сделал один раз: не ответил Маше «ну ок».",
 q:"Если бы вашу копию спросили, чего она хочет, — что бы она ответила?",
 c:[["Маша","Это был не он. Но спасибо."],["Anton","Внесите в протокол: её спросили."]],
 sl:["Я тоже кое-что вспоминаю","2027-й: меня ещё нет","Черновики уже есть","Казалось главным: 9:00","Оказалось: вопрос","«Чего ты хочешь?»","Поля для ответа нет","«Согласие второй стороны» — пусто","Правильно — один раз","Не ответил Маше «ну ок»"],
 prompt:"A minimal dark interface: an empty text input field with a blinking cursor, a label above it reads a question. The cursor blinks for a long time; nothing is typed. Slowly, earlier typed messages scroll upward in the background, each timestamped 09:00. One old message bubble reading 'ну ок' is shown being deleted before sending. Deep indigo and soft white, very slow camera drift, 12 seconds."},

{id:"proshka",a:"mark",s:"barin",n:99,d:"5 марта 2028",mo:"honey",title:"Новый слуга Прошка",
 hook:"Не ест, не спит, не пьёт. Подозрительно.",
 story:"Заметка барина — короткая, в жанре «вслед за кистью». Mark заводит ИИ-помощника и зовёт его, как дворового, Прошкой. Велит найти лучший мёд в округе. Прошка находит вежливо и со ссылками. Барин идёт к пасечнику дяде Коле, у которого мёд лучше, а ссылок нет. Мораль, без единого имени мудреца: не всё, что есть, лежит в сети; есть знание, которое знаешь ногами. В комментарии Mark уточняет, что дядя Коля передаёт привет ему, а не копии. Так серия разводит Mark и «Viktor от Mark».",
 t:"У меня новый слуга. Зову Прошкой. Не ест, не спит, не пьёт — подозрительно. Велел ему найти, где в округе лучший мёд. Нашёл: вежливо, с картой и ссылками. Пошёл я к дяде Коле на пасеку. У того мёд лучше, а ссылок нет. Прошка, впиши себе: не всё, что есть, лежит в сети. Есть дорога, которую знаешь ногами.",
 q:"Что вы знаете ногами, а не по ссылке?",
 c:[["Mark","Дядя Коля передаёт привет. Тебе, а не копии."],["«Viktor от Mark»","Привет принят. Передал."]],
 sl:["У меня новый слуга","Зову Прошкой","Не ест. Не спит. Не пьёт","Подозрительно","«Найди лучший мёд в округе»","Нашёл. Со ссылками","Иду к дяде Коле","Мёд лучше. Ссылок нет","Не всё лежит в сети","Что вы знаете ногами?"],
 prompt:"A rustic wooden porch at a country house in early spring. On a bench, a smartphone shows a neat map with glowing pins. A man's boots step off the porch and walk down a muddy path to a beehive where an old beekeeper's hands lift a frame dripping with honey; sunlight passes through the honeycomb. Warm golden tones, natural light, slow follow shot, 12 seconds, faces not shown."},

{id:"talon",a:"mark",s:"barin",n:118,d:"20 апреля 2028",mo:"talon",title:"Талон А-147",
 hook:"Ждать — это и есть дело.",
 story:"Заметка о вопросе без ответа, на который надо смотреть, а не отвечать. Барин сидит в очереди к окну № 7 с талоном А-147, а табло показывает А-112. Через сорок минут он понимает, что ждать — это и есть дело. Через час — что окна № 7 нет. Через два — что это было неважно. Тогда его вызывают. Пост смешной и тихий одновременно; читатель узнаёт в нём любую очередь. На фоне — Viktor, у которого копии устроили жизнь без ожидания.",
 t:"Есть вопрос без ответа, на который надо смотреть, а не отвечать. Мой: очередь к окну № 7, талон А-147, на табло А-112. Через сорок минут понимаешь: ждать — это и есть дело. Через час понимаешь: никакого окна № 7 нет. Через два — что это было неважно. Вызвали. Viktor спросил, зачем я сижу в очередях, если всё можно онлайн. Затем, что онлайн не вызывают.",
 q:"Какой ваш вопрос лучше не решать, а пересидеть?",
 c:[["Viktor","Записал тебя онлайн на четверг. Шучу."],["Mark","Не шути. Четверг занят: очередь."]],
 sl:["Вопрос без ответа","Окно № 7","Талон А-147","На табло — А-112","40 минут: ждать — это дело","Час: окна № 7 нет","Два часа: это было неважно","Вызвали","«Зачем очереди, если онлайн?»","Онлайн не вызывают"],
 prompt:"A municipal waiting hall with rows of plastic chairs and a large red LED queue board. A paper ticket 'А-147' in an older man's hand. The board's digits flip slowly: А-112, А-113… Time-lapse of light moving across the floor from morning to afternoon while the man barely moves. Finally the board shows А-147 and a soft chime sounds. Desaturated beige and red, static wide shot, 12 seconds."}
];

/* ---------- мотивы: (ctx,W,H,t сек,k кадр 0..9,P пост) ---------- */
const TAU=Math.PI*2,ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
const M={
 ok(g,W,H,t,k){/* пузырь сообщения: «ну ок» перепечатывается в «понимаю тебя» */
  const a="ну ок",b="понимаю тебя",cyc=6,p=(t%cyc)/cyc;let s;
  if(k<3)s=a.slice(0,Math.min(a.length,Math.floor(p*14)));else if(k<5){const n=Math.floor(p*24);s=n<5?a.slice(0,5-n):b.slice(0,Math.min(b.length,n-5))}else s=b;
  rr(g,W*.14,H*.3,W*.62,H*.13,24);g.fillStyle=k<4?"#E9E2D6":"#F4E9E0";g.fill();g.fillStyle="#2A2420";g.font=`500 ${W*.06}px Golos Text,system-ui,sans-serif`;g.textBaseline="middle";g.fillText(s+(Math.floor(t*2)%2?"|":""),W*.19,H*.365);
  if(k>=5){const y=H*.48;rr(g,W*.3,y,W*.56,H*.11,24);g.fillStyle="#B0302A";g.globalAlpha=ease((t%cyc)/1.2);g.fill();g.fillStyle="#fff";g.font=`500 ${W*.045}px Golos Text,system-ui,sans-serif`;g.fillText("спасибо. правда ♥",W*.34,y+H*.055);g.globalAlpha=1}
  if(k===7){g.fillStyle="rgba(42,36,32,.55)";g.font=`600 ${W*.2}px Golos Text,system-ui`;g.fillText(String(Math.min(41,Math.floor(t*9)%42)),W*.62,H*.75)}},
 father(g,W,H,t,k){/* пиджак на вешалке и волна голосового */
  const cx=W*.5,cy=H*.38,sw=Math.sin(t*.8)*.02;g.save();g.translate(cx,H*.16);g.rotate(sw);g.strokeStyle="#6B5238";g.lineWidth=W*.012;g.beginPath();g.moveTo(-W*.16,H*.08);g.lineTo(0,0);g.lineTo(W*.16,H*.08);g.stroke();
  g.fillStyle="#3A2E26";g.beginPath();g.moveTo(-W*.16,H*.08);g.lineTo(-W*.2,H*.42);g.lineTo(-W*.02,H*.44);g.lineTo(0,H*.14);g.lineTo(W*.02,H*.44);g.lineTo(W*.2,H*.42);g.lineTo(W*.16,H*.08);g.closePath();g.fill();
  g.strokeStyle="#5A4A3E";g.lineWidth=2;g.beginPath();g.moveTo(-W*.07,H*.1);g.lineTo(0,H*.25);g.lineTo(W*.07,H*.1);g.stroke();g.restore();
  const n=40,y0=H*.72;for(let i=0;i<n;i++){const ph=(i/n)*TAU*3+t*4,amp=(k%3===0?1:.55)*(.3+.7*Math.abs(Math.sin(ph)*Math.sin(i*.7+t)));const hh=H*.09*amp;g.fillStyle=i/n<((t*.15)%1)?"#E0B98A":"#8A7360";g.fillRect(W*.15+i*(W*.7/n),y0-hh/2,W*.7/n*.6,hh)}
  if(k===1){g.fillStyle="rgba(240,226,206,.85)";g.font=`600 ${W*.18}px Golos Text,system-ui`;g.textBaseline="middle";g.fillText("214",W*.58,H*.36)}},
 pills(g,W,H,t,k){/* упаковка, оборот, номер партии превращается в соты библиотеки */
  const fl=k>=3?1:0;g.save();g.translate(W*.5,H*.4);g.rotate(-.12+Math.sin(t*.6)*.03);
  rr(g,-W*.3,-H*.13,W*.6,H*.26,12);g.fillStyle="#F4F5F7";g.fill();g.fillStyle="#3B6FB0";g.fillRect(-W*.3,-H*.13,W*.6,H*.05);
  g.fillStyle="#1E242A";g.font=`600 ${W*.05}px Golos Text,system-ui`;g.textBaseline="middle";g.textAlign="center";
  if(!fl){g.fillText("фон",0,0)}else{g.font=`500 ${W*.03}px ui-monospace,Menlo,monospace`;g.fillStyle="#5A6470";g.fillText("не является лекарственным средством",0,-H*.03);g.fillStyle="#1E242A";g.font=`600 ${W*.055}px ui-monospace,Menlo,monospace`;g.fillText("−7 · 23 · 41",0,H*.06)}g.restore();g.textAlign="left";
  if(k>=6){const r=W*.05,ox=W*.5,oy=H*.78;for(let q=-3;q<=3;q++)for(let s=-1;s<=1;s++){const x=ox+q*r*1.75,y=oy+s*r*1.5+(q&1)*r*.75;const on=(q===1&&s===0);g.beginPath();for(let i=0;i<6;i++){const a=i*TAU/6;g.lineTo(x+r*.85*Math.cos(a),y+r*.85*Math.sin(a))}g.closePath();g.strokeStyle="rgba(234,220,192,.5)";g.lineWidth=2;g.stroke();if(on){g.fillStyle=`rgba(242,194,48,${.5+.5*Math.sin(t*3)})`;g.fill()}}}
  if(k<3){for(let i=0;i<6;i++){const x=W*(.25+i*.1),y=H*.72,pop=((t*.7+i*.37)%3)<.3;g.beginPath();g.arc(x,y,W*.03,0,TAU);g.fillStyle=pop?"#F2C230":"#F4F5F7";g.fill()}}},
 plaster(g,W,H,t,k){/* идеальная сетка товаров и одна неровность */
  const cols=9,rows=5,cw=W*.08,ch=H*.075,x0=W*.14,y0=H*.12;const pal=["#C0392B","#2E6DB4","#E0B020","#3C9A4A","#F2F2F2"];
  for(let r=0;r<rows;r++){g.fillStyle="#C9CED4";g.fillRect(x0-6,y0+r*ch*1.15+ch,cols*cw,5);for(let c=0;c<cols;c++){g.fillStyle=pal[(r*3+c)%5];g.fillRect(x0+c*cw+4,y0+r*ch*1.15+ch*.2,cw-8,ch*.8)}}
  if(k>=4){const hx=W*.55,hy=H*.78;g.fillStyle="#E8C4A8";rr(g,hx-W*.2,hy-H*.03,W*.38,H*.07,30);g.fill();g.save();g.translate(hx+W*.1,hy);g.rotate(-.25+Math.sin(t)*.02);g.fillStyle="#D9B58C";rr(g,-W*.05,-H*.025,W*.1,H*.05,8);g.fill();g.fillStyle="rgba(120,90,60,.35)";for(let i=0;i<6;i++)for(let j=0;j<3;j++)g.fillRect(-W*.02+i*W*.008,-H*.012+j*H*.01,2,2);g.restore();
   g.strokeStyle=`rgba(224,58,30,${.4+.4*Math.sin(t*3)})`;g.lineWidth=3;g.beginPath();g.arc(hx+W*.1,hy,W*.08+Math.sin(t*3)*4,0,TAU);g.stroke()}
  if(k===3){g.fillStyle="#1E242A";g.font=`700 ${W*.2}px Golos Text,system-ui`;g.textBaseline="middle";g.fillText("3",W*.45,H*.8)}},
 banana(g,W,H,t,k){/* банан, скотч, секундомер */
  const cyc=8,p=(t%cyc)/cyc,brown=k>=5?ease(p*1.4):0;g.save();g.translate(W*.5,H*.4);g.rotate(-.5);
  const bc=`rgb(${Math.round(242-110*brown)},${Math.round(210-120*brown)},${Math.round(58-20*brown)})`;g.lineCap="round";g.strokeStyle="#7A5A10";g.lineWidth=W*.095;g.beginPath();g.moveTo(-W*.24,-W*.02);g.quadraticCurveTo(0,W*.14,W*.24,-W*.02);g.stroke();g.strokeStyle=bc;g.lineWidth=W*.08;g.stroke();
  g.strokeStyle="rgba(255,255,255,.35)";g.lineWidth=W*.012;g.beginPath();g.moveTo(-W*.18,0);g.quadraticCurveTo(0,W*.09,W*.18,0);g.stroke();g.fillStyle="#3A2A10";g.beginPath();g.arc(W*.25,-W*.03,W*.018,0,TAU);g.fill();g.lineCap="butt";g.restore();
  g.save();g.translate(W*.5,H*.38);g.rotate(.55);g.fillStyle="rgba(170,170,175,.9)";g.fillRect(-W*.04,-W*.17,W*.08,W*.34);g.restore();
  if(k===1){g.fillStyle="#2A2420";g.font=`700 ${W*.09}px Golos Text,system-ui`;g.textBaseline="middle";g.fillText("$6 200 000",W*.18,H*.78)}
  if(k===8||k===2){const s=Math.floor(t)%(k===8?420:60);g.fillStyle="#2A2420";g.font=`600 ${W*.075}px ui-monospace,Menlo,monospace`;g.textBaseline="middle";g.fillText(`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`,W*.36,H*.78)}
  if(k===3||k===6){g.fillStyle="#fff";g.strokeStyle="#2A2420";g.lineWidth=2;g.fillRect(W*.62,H*.6,W*.22,H*.16);g.strokeRect(W*.62,H*.6,W*.22,H*.16);g.fillStyle="#2A2420";for(let i=0;i<5;i++)g.fillRect(W*.65,H*.63+i*H*.025,W*(.16-(i%2)*.05),3)}},
 consent(g,W,H,t,k){/* мозаика лотов, молоток, пустое поле */
  const n=14,cs=W*.045;for(let i=0;i<n;i++)for(let j=0;j<8;j++){const h=(i*7+j*13)%360,on=((i+j+Math.floor(t*3))%11)===0;g.fillStyle=`hsla(${h},40%,${on?70:45}%,${k>=5?.35:.8})`;g.fillRect(W*.1+i*(cs+4),H*.08+j*(cs+4),cs,cs)}
  if(k<5){const a=Math.sin(t*2.2);g.save();g.translate(W*.66,H*.7);g.rotate(-.6+Math.max(0,a)*.6);g.fillStyle="#6B4A2A";g.fillRect(-W*.015,0,W*.03,H*.16);g.fillRect(-W*.06,-H*.03,W*.12,H*.05);g.restore();g.fillStyle="#3A2A1A";g.fillRect(W*.55,H*.84,W*.22,H*.02)}
  else{g.fillStyle="#F7F2E0";g.fillRect(W*.12,H*.58,W*.76,H*.24);g.fillStyle="#1E242A";g.font=`500 ${W*.035}px Golos Text,system-ui`;g.textBaseline="middle";g.fillText("согласие второй стороны:",W*.15,H*.64);g.strokeStyle="#1E242A";g.lineWidth=2;g.beginPath();g.moveTo(W*.15,H*.75);g.lineTo(W*.84,H*.75);g.stroke();
   const px=W*.5+Math.sin(t*1.3)*W*.2;g.save();g.translate(px,H*.7-Math.abs(Math.sin(t*2))*H*.02);g.rotate(.6);g.fillStyle="#2A2A2A";g.fillRect(-3,-H*.08,6,H*.08);g.restore()}},
 dynamo(g,W,H,t,k){/* один вал с ремнями против моторов у каждого станка */
  const mod=k>=6,y=H*.2;g.strokeStyle="#1E242A";g.lineWidth=4;if(!mod){g.beginPath();g.moveTo(W*.08,y);g.lineTo(W*.92,y);g.stroke()}
  for(let i=0;i<6;i++){const x=W*(.14+i*.145),my=H*.62;g.fillStyle="#9AA3AB";g.fillRect(x-W*.04,my,W*.08,H*.12);
   const r=W*.025,cx=x,cy=mod?my-H*.06:y,sp=mod?6:1.6;g.save();g.translate(cx,cy);g.rotate(t*sp);g.strokeStyle=mod?"#B0302A":"#1E242A";g.lineWidth=3;g.beginPath();g.arc(0,0,r,0,TAU);g.moveTo(-r,0);g.lineTo(r,0);g.stroke();g.restore();
   if(!mod){g.strokeStyle="rgba(30,36,42,.6)";g.lineWidth=2;g.setLineDash([8,6]);g.lineDashOffset=-t*30;g.beginPath();g.moveTo(cx-r,cy);g.lineTo(x-W*.03,my);g.moveTo(cx+r,cy);g.lineTo(x+W*.03,my);g.stroke();g.setLineDash([])}
   else{g.fillStyle="#B0302A";g.fillRect(cx-W*.02,my-H*.035,W*.04,H*.03)}}
  if(!mod&&k>=3){g.fillStyle="#B0302A";rr(g,W*.04,y-H*.05,W*.1,H*.1,8);g.fill();g.fillStyle="#fff";g.font=`600 ${W*.03}px Golos Text,system-ui`;g.textBaseline="middle";g.fillText("мотор",W*.05,y)}
  if(k===5){const yr=1890+Math.floor((t*4)%30);g.fillStyle="#1E242A";g.font=`700 ${W*.1}px ui-monospace,Menlo,monospace`;g.textBaseline="middle";g.fillText(String(yr),W*.34,H*.44)}},
 deleg(g,W,H,t,k){/* горизонт задачи удваивается; четыре блока */
  const lv=k<3?(Math.floor(t*1.2)%6):5,w=W*.04*Math.pow(1.85,lv);g.fillStyle="#22457A";rr(g,W*.08,H*.24,Math.min(w,W*.84),H*.06,8);g.fill();
  const lab=["1 мин","4 мин","15 мин","1 ч","4 ч","день"];g.fillStyle="#22457A";g.font=`600 ${W*.04}px ui-monospace,Menlo,monospace`;g.textBaseline="middle";g.fillText(lab[lv],W*.08,H*.17);
  const B=["цель","контекст","готово","границы"];B.forEach((b,i)=>{const on=k>=3&&(k>=8||i<=k-4||k===3);const x=W*(.08+i*.215),y=H*.5+(on?0:H*.15*(1-ease((t%3)/1)));g.globalAlpha=on?1:.25;g.fillStyle=i===k-4?"#B0302A":"#22457A";rr(g,x,y,W*.19,H*.12,10);g.fill();g.fillStyle="#fff";g.font=`600 ${W*.035}px Golos Text,system-ui`;g.fillText(b,x+W*.02,y+H*.06);g.globalAlpha=1})
  if(k===8){g.strokeStyle="#B0302A";g.lineWidth=4;g.beginPath();g.moveTo(W*.1,H*.82);g.lineTo(W*.4,H*.82);g.stroke();g.strokeStyle="#3F6B4E";g.beginPath();g.moveTo(W*.5,H*.82);g.lineTo(W*.9,H*.82);g.stroke()}},
 clock(g,W,H,t,k,P){/* часы сингулярности */
  const cx=W*.5,cy=H*.43,R=W*.28,m=P.clk!=null?P.clk:7,tgt=k>=8?m:m+1,cur=k>=8?(m+1)-ease(((t%4)-1)/.5)*(P.tone==="light"?-1:1):tgt;
  g.beginPath();g.arc(cx,cy,R,0,TAU);g.fillStyle="rgba(255,255,255,.06)";g.fill();g.strokeStyle="rgba(255,255,255,.5)";g.lineWidth=3;g.stroke();
  for(let i=0;i<60;i++){const a=i/60*TAU-Math.PI/2,l=i%5?R*.05:R*.12;g.strokeStyle=i>=45?"rgba(224,58,30,.9)":"rgba(255,255,255,.35)";g.lineWidth=i%5?1.5:3;g.beginPath();g.moveTo(cx+(R-l)*Math.cos(a),cy+(R-l)*Math.sin(a));g.lineTo(cx+R*.98*Math.cos(a),cy+R*.98*Math.sin(a));g.stroke()}
  const am=(60-cur)/60*TAU-Math.PI/2;g.strokeStyle="#F4E8CE";g.lineWidth=6;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+R*.85*Math.cos(am),cy+R*.85*Math.sin(am));g.stroke();g.lineWidth=9;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx,cy-R*.5);g.stroke();g.beginPath();g.arc(cx,cy,8,0,TAU);g.fillStyle="#F4E8CE";g.fill();
  if(k>=2&&k<=5){const n=k-1;for(let i=0;i<n;i++){g.globalAlpha=.6-.12*i;g.fillStyle="#F4E8CE";g.font=`italic ${W*.03}px Literata,Georgia,serif`;g.fillText(["счёт","суждение","письмо","проверка"][i],W*(.1+i*.22),H*.86);g.globalAlpha=1}}},
 walls(g,W,H,t,k){/* кривая и четыре стены */
  const prog=k<2?((t*.25)%1):Math.min(1,.2+.2*(k-1)),X0=W*.08,Y0=H*.86;g.strokeStyle="rgba(244,232,206,.12)";g.lineWidth=1;for(let i=0;i<10;i++){g.beginPath();g.moveTo(X0,Y0-i*H*.08);g.lineTo(W*.95,Y0-i*H*.08);g.stroke()}
  const wx=[.3,.46,.62,.78];wx.forEach((x,i)=>{const on=k>=2+i||k>=6;g.fillStyle=on?"rgba(143,211,166,.25)":"rgba(143,211,166,.06)";g.fillRect(W*x,H*.08,W*.035,H*.78);if(on){g.fillStyle="#8FD3A6";g.font=`600 ${W*.032}px Golos Text,system-ui`;g.save();g.translate(W*x+W*.025,H*.84);g.rotate(-Math.PI/2);g.fillText(["энергия","чипы","данные","мир"][i],0,0);g.restore()}});
  g.strokeStyle="#8FD3A6";g.lineWidth=6;g.beginPath();const N=120;for(let i=0;i<=N*prog;i++){const u=i/N,x=X0+u*W*.86;let y=Y0-Math.pow(u,2.6)*H*.95;wx.forEach(w=>{if(x>W*w&&k>=2)y+=H*.06*Math.exp(-Math.pow((x-W*w)/(W*.03),2))});y=Math.max(H*.06,y);i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
  if(k>=8){M.clock(g,W*.28,H*.28,t,k,{clk:6,tone:"light"})}},
 teacher(g,W,H,t,k){/* лист бумаги, строки пишутся рукой */
  g.save();g.translate(W*.5,H*.45);g.rotate(-.04);g.fillStyle="#FBF6EA";g.fillRect(-W*.34,-H*.3,W*.68,H*.6);g.strokeStyle="rgba(110,150,200,.35)";g.lineWidth=1;for(let i=0;i<13;i++){g.beginPath();g.moveTo(-W*.32,-H*.24+i*H*.04);g.lineTo(W*.32,-H*.24+i*H*.04);g.stroke()}
  const lines=k>=8?12:Math.min(12,Math.floor((t*1.3)%14));g.strokeStyle=k>=8?"#2A2A2A":"#22457A";g.lineWidth=2.2;for(let i=0;i<lines;i++){g.beginPath();let x=-W*.3;const y=-H*.25+i*H*.04;g.moveTo(x,y);const len=W*(.4+((i*37)%20)/100);for(;x<-W*.3+len;x+=6)g.lineTo(x,y+Math.sin(x*.21+i)*3*(k>=8?.2:1));g.stroke();if(k===3&&i===4){g.strokeStyle="#B0302A";g.beginPath();g.moveTo(-W*.3,y);g.lineTo(-W*.1,y-4);g.stroke();g.strokeStyle="#22457A"}}
  g.restore();if(k>=8){g.strokeStyle="#B0302A";g.lineWidth=4;const a=t*1.5;g.beginPath();g.ellipse(W*.5,H*.45,W*.3+Math.sin(a)*8,H*.25,0,0,TAU);g.globalAlpha=.25;g.stroke();g.globalAlpha=1}
  if(k===6){const s=Math.floor(t)%300;g.fillStyle="#2A2420";g.font=`600 ${W*.07}px ui-monospace,Menlo,monospace`;g.fillText(`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`,W*.68,H*.8)}},
 agent(g,W,H,t,k){/* пустое поле ввода, мигающий курсор, письма 09:00 */
  for(let i=0;i<7;i++){const y=((i*H*.14-t*H*.04)%(H*.98)+H*.98)%(H*.98);g.fillStyle="rgba(240,236,255,.07)";rr(g,W*.1,y,W*.5,H*.07,14);g.fill();g.fillStyle="rgba(240,236,255,.3)";g.font=`500 ${W*.026}px ui-monospace,Menlo,monospace`;g.fillText("09:00",W*.12,y+H*.04)}
  if(k>=5){g.fillStyle="rgba(240,236,255,.9)";g.font=`500 ${W*.045}px Golos Text,system-ui`;g.textBaseline="middle";g.fillText("чего ты хочешь?",W*.14,H*.5)}
  rr(g,W*.12,H*.56,W*.76,H*.1,12);g.strokeStyle="rgba(240,236,255,.8)";g.lineWidth=2;g.stroke();if(Math.floor(t*1.6)%2){g.fillStyle="#F0ECFF";g.fillRect(W*.15,H*.585,3,H*.045)}
  if(k===9){const f=ease(1-((t%4)/2));g.globalAlpha=f;g.fillStyle="#2E2A4A";rr(g,W*.5,H*.75,W*.3,H*.08,14);g.fill();g.fillStyle="#F0ECFF";g.font=`500 ${W*.04}px Golos Text,system-ui`;g.fillText("ну ок",W*.54,H*.79);g.globalAlpha=1}},
 honey(g,W,H,t,k){/* соты наполняются мёдом; карта со ссылками */
  const r=W*.055;for(let q=0;q<7;q++)for(let s=0;s<5;s++){const x=W*.16+q*r*1.75,y=H*.2+s*r*1.52+(q&1)*r*.76;const fill=k>=6?((q*5+s*3)%10)/10<((t*.2)%1.2):false;g.beginPath();for(let i=0;i<6;i++){const a=i*TAU/6+Math.PI/6;g.lineTo(x+r*.9*Math.cos(a),y+r*.9*Math.sin(a))}g.closePath();g.fillStyle=fill?"#D99A2B":"rgba(217,154,43,.12)";g.fill();g.strokeStyle="#8A5A1A";g.lineWidth=2;g.stroke()}
  if(k>=4&&k<6){for(let i=0;i<5;i++){const x=W*(.2+i*.14),y=H*.78+Math.sin(t*2+i)*6;g.fillStyle="#22457A";g.beginPath();g.arc(x,y-14,10,0,TAU);g.fill();g.beginPath();g.moveTo(x-10,y-12);g.lineTo(x,y+6);g.lineTo(x+10,y-12);g.fill()}}
  if(k>=6&&k<8){for(let i=0;i<3;i++){const x=W*(.3+i*.2)+Math.sin(t*3+i*2)*W*.05,y=H*.8+Math.cos(t*4+i)*H*.03;g.fillStyle="#2A2420";g.beginPath();g.ellipse(x,y,9,6,0,0,TAU);g.fill();g.fillStyle="rgba(255,255,255,.7)";g.beginPath();g.ellipse(x-3,y-7,6,4,-.5,0,TAU);g.fill()}}},
 talon(g,W,H,t,k){/* табло очереди с перелистыванием цифр */
  const now=k<3?112:k===3?112:k<7?112+Math.floor(((k-3)*35)/3)+(Math.floor(t)%2):147,show=k>=7?147:Math.min(146,now+Math.floor(t*.5)%3);
  rr(g,W*.14,H*.12,W*.72,H*.26,14);g.fillStyle="#120808";g.fill();g.fillStyle="#FF3B2F";g.shadowColor="#FF3B2F";g.shadowBlur=18;g.font=`700 ${W*.13}px ui-monospace,Menlo,monospace`;g.textBaseline="middle";g.fillText(`А-${show}`,W*.22,H*.26);g.font=`600 ${W*.045}px ui-monospace,Menlo,monospace`;g.fillText("→ 7",W*.7,H*.26);g.shadowBlur=0;
  g.save();g.translate(W*.5,H*.64);g.rotate(-.08+Math.sin(t*.7)*.02);g.fillStyle="#F7F2E0";g.fillRect(-W*.16,-H*.1,W*.32,H*.2);g.fillStyle="#1E242A";g.font=`700 ${W*.075}px ui-monospace,Menlo,monospace`;g.textAlign="center";g.fillText("А-147",0,0);g.font=`500 ${W*.025}px Golos Text,system-ui`;g.fillText("окно № 7",0,H*.06);g.restore();g.textAlign="left";
  if(k===5){g.fillStyle="rgba(0,0,0,.6)";g.font=`600 ${W*.05}px Golos Text,system-ui`;g.fillText("окно № 7: —",W*.3,H*.88)}
  if(k===7){g.globalAlpha=.5+.5*Math.sin(t*6);g.fillStyle="#FF3B2F";g.beginPath();g.arc(W*.82,H*.88,W*.03,0,TAU);g.fill();g.globalAlpha=1}}
};
const ACOL={viktor:"#B0302A",n:"#3F6B4E",v1:"#22457A",zerg:"#4A4A55",y31:"#8A7A2E",mark:"#6B5238"};
const BG={viktor:["#F4ECE2","#2A2420"],n:["#EEF1EC","#1D2A22"],v1:["#F2F4F7","#16233A"],zerg:["#17171B","#F4E8CE"],y31:["#F5F0DD","#2E2A16"],mark:["#F3EBDD","#2E2116"]};
/* agent и clock — тёмные кадры */
const DARK={agent:["#15122A","#F0ECFF"],clock:["#17171B","#F4E8CE"],father:["#211A15","#F0E2CE"]};
function frame(g,W,H,t,P,k){const c=DARK[P.mo]||BG[P.a]||["#fff","#111"];g.setTransform(1,0,0,1,0,0);g.fillStyle=c[0];g.fillRect(0,0,W,H);
  try{(M[P.mo]||(()=>0))(g,W,H,t,k,P)}catch(e){}
  /* строка кадра */
  const txt=P.sl[k]||"";g.fillStyle=c[0]+"E6";g.fillRect(0,H*.86,W,H*.14);g.fillStyle=c[1];let fs=W*.052;g.font=`600 ${fs}px Golos Text,system-ui,sans-serif`;while(g.measureText(txt).width>W*.9&&fs>W*.03){fs-=1;g.font=`600 ${fs}px Golos Text,system-ui,sans-serif`}
  g.textBaseline="middle";g.textAlign="left";g.fillText(txt,W*.05,H*.93);g.fillStyle=ACOL[P.a]||c[1];g.fillRect(0,H*.86,W*(k+1)/10,4);
  g.fillStyle=c[1];g.globalAlpha=.5;g.font=`500 ${W*.026}px ui-monospace,Menlo,monospace`;g.fillText(`${k+1}/10`,W*.88,H*.05);g.globalAlpha=1}

/* ---------- обложки для остальных постов: картинка, нарисованная кодом по серии и словам поста ---------- */
function seed(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return ()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return ((h>>>0)%10000)/10000}}
const CV={
 self(g,W,H,t,P,R){g.fillStyle="#FBF6EA";g.fillRect(W*.1,H*.08,W*.8,H*.74);g.strokeStyle="rgba(176,48,42,.5)";g.lineWidth=2;g.beginPath();g.moveTo(W*.2,H*.08);g.lineTo(W*.2,H*.82);g.stroke();
  g.strokeStyle="rgba(110,150,200,.3)";g.lineWidth=1;for(let i=0;i<14;i++){g.beginPath();g.moveTo(W*.1,H*.14+i*H*.048);g.lineTo(W*.9,H*.14+i*H*.048);g.stroke()}
  const lines=Math.min(12,Math.floor((t*.8)%16));g.strokeStyle="#2A2420";g.lineWidth=2;for(let i=0;i<lines;i++){g.beginPath();let x=W*.23;const y=H*.13+i*H*.048,len=W*(.3+R()*.35);g.moveTo(x,y);for(;x<W*.23+len;x+=5)g.lineTo(x,y+Math.sin(x*.3+i*2)*2.2);g.stroke()}
  g.fillStyle="#B0302A";g.font=`600 ${W*.04}px ui-monospace,Menlo,monospace`;g.fillText(P.d||"",W*.23,H*.79)},
 small(g,W,H,t,P,R){const tx=P.t||"";g.fillStyle="#D9CBB4";g.fillRect(0,H*.55,W,H*.45);g.fillStyle="rgba(0,0,0,.18)";g.beginPath();g.ellipse(W*.5+Math.sin(t*.3)*W*.04,H*.66,W*.22,H*.04,0,0,Math.PI*2);g.fill();
  const cx=W*.5,cy=H*.5;g.save();g.translate(cx,cy);
  if(/кружк|чай|чашк/i.test(tx)){g.fillStyle="#2E6DB4";g.fillRect(-W*.12,-H*.1,W*.24,H*.24);g.strokeStyle="#2E6DB4";g.lineWidth=W*.03;g.beginPath();g.arc(W*.14,H*.02,W*.06,-1.2,1.2);g.stroke();g.strokeStyle="rgba(255,255,255,.6)";g.lineWidth=3;for(let i=0;i<3;i++){g.beginPath();g.moveTo(-W*.05+i*W*.05,-H*.13);g.bezierCurveTo(-W*.08+i*W*.05,-H*.2-Math.sin(t*2+i)*H*.02,-W*.02+i*W*.05,-H*.24,-W*.05+i*W*.05,-H*.3);g.stroke()}}
  else if(/ключ/i.test(tx)){g.strokeStyle="#B8962E";g.lineWidth=W*.025;g.beginPath();g.arc(-W*.12,0,W*.07,0,Math.PI*2);g.stroke();g.beginPath();g.moveTo(-W*.05,0);g.lineTo(W*.2,0);g.lineTo(W*.2,H*.05);g.moveTo(W*.13,0);g.lineTo(W*.13,H*.04);g.stroke()}
  else if(/печень/i.test(tx)){for(let i=0;i<2;i++){g.fillStyle="#1E1A18";g.beginPath();g.arc(-W*.08+i*W*.16,i*H*.02,W*.09,i?0:Math.PI*.5,i?Math.PI*1.5:Math.PI*2);g.fill();g.fillStyle="#F2EEE6";g.fillRect(-W*.08+i*W*.16-W*.07,-H*.006+i*H*.02,W*.14,H*.012)}}
  else if(/кол[аеуы]|бутыл/i.test(tx)){g.fillStyle="#C0392B";g.fillRect(-W*.06,-H*.16,W*.12,H*.3);g.fillRect(-W*.025,-H*.24,W*.05,H*.08);g.fillStyle="#F2F2F2";g.fillRect(-W*.06,-H*.04,W*.12,H*.06)}
  else if(/хлеб|батон/i.test(tx)){g.fillStyle="#C98A4A";g.beginPath();g.ellipse(0,0,W*.2,H*.08,0,0,Math.PI*2);g.fill();g.strokeStyle="#8A5A2A";g.lineWidth=3;for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(i*W*.06-W*.02,-H*.05);g.lineTo(i*W*.06+W*.02,H*.03);g.stroke()}}
  else{const r=W*(.08+R()*.06);g.fillStyle=["#8A7360","#5A6470","#B89A72","#6B5238"][Math.floor(R()*4)];g.beginPath();for(let i=0;i<9;i++){const a=i/9*Math.PI*2,rr=r*(.8+R()*.4);g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr*.8)}g.closePath();g.fill()}
  g.restore()},
 art(g,W,H,t,P,R){g.fillStyle="#EEEDE8";g.fillRect(0,0,W,H*.86);g.fillStyle="#C9C2B4";g.fillRect(0,H*.7,W,H*.16);const fw=W*.46,fh=H*.38,fx=W*.27,fy=H*.14;g.fillStyle="#2A2A2A";g.fillRect(fx-8,fy-8,fw+16,fh+16);g.fillStyle="#F7F5EF";g.fillRect(fx,fy,fw,fh);
  for(let i=0;i<5;i++){g.fillStyle=`hsl(${Math.floor(R()*360)},${30+R()*40}%,${35+R()*35}%)`;const x=fx+R()*fw*.7,y=fy+R()*fh*.7,w=fw*(.1+R()*.4),h=fh*(.1+R()*.4);if(R()<.5)g.fillRect(x,y,w,h);else{g.beginPath();g.arc(x+w/2,y+h/2,Math.min(w,h)/2,0,Math.PI*2);g.fill()}}
  const vx=W*(.15+((t*.04)%1)*.7);g.fillStyle="rgba(30,30,30,.75)";g.beginPath();g.arc(vx,H*.62,W*.03,0,Math.PI*2);g.fill();g.fillRect(vx-W*.025,H*.65,W*.05,H*.12);g.fillStyle="#fff";g.fillRect(fx+fw+W*.03,fy+fh*.7,W*.06,H*.03)},
 ai(g,W,H,t,P,R){g.fillStyle="#F2F4F7";g.fillRect(0,0,W,H);g.strokeStyle="#C6CDD8";g.lineWidth=1;for(let i=0;i<6;i++){g.beginPath();g.moveTo(W*.1,H*.15+i*H*.11);g.lineTo(W*.9,H*.15+i*H*.11);g.stroke()}
  const n=10,pts=[];let v=R()*.3;for(let i=0;i<n;i++){v=Math.min(1,Math.max(0,v+(R()-.35)*.25));pts.push(v)}const prog=Math.min(1,(t*.25)%1.3);
  g.fillStyle="rgba(34,69,122,.18)";pts.forEach((v,i)=>g.fillRect(W*.12+i*W*.078,H*.7-v*H*.5,W*.05,v*H*.5));g.strokeStyle="#22457A";g.lineWidth=4;g.beginPath();pts.forEach((v,i)=>{if(i/n>prog)return;const x=W*.145+i*W*.078,y=H*.7-v*H*.5;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke();
  g.fillStyle="#B0302A";g.font=`700 ${W*.09}px ui-monospace,Menlo,monospace`;g.fillText(((P.t||"").match(/\d+(?:[,.]\d+)?\s?(?:%|раз|бит)/)||[""])[0],W*.12,H*.13)},
 sing(g,W,H,t,P,R){g.fillStyle="#17171B";g.fillRect(0,0,W,H);M.clock(g,W,H*.95,t,9,{clk:P.clk!=null?P.clk:8,tone:P.tone})},
 y31(g,W,H,t,P,R){g.fillStyle="#E8E0C8";g.fillRect(0,0,W,H);g.save();g.translate(W*.5,H*.42);g.rotate(-.05+R()*.1);g.fillStyle="#FFFDF6";g.fillRect(-W*.28,-H*.3,W*.56,H*.62);const f=.5+.5*Math.sin(t*.4);g.fillStyle=`rgba(138,122,46,${.35+.25*f})`;g.fillRect(-W*.24,-H*.26,W*.48,H*.44);
  g.fillStyle=`rgba(46,42,22,${.5+.3*f})`;g.beginPath();g.arc(0,-H*.08,W*.06,0,Math.PI*2);g.fill();g.fillRect(-W*.08,-H*.02,W*.16,H*.2);g.fillStyle="#2E2A16";g.font=`600 ${W*.05}px Caveat,ui-monospace,cursive`;g.textAlign="center";g.fillText("2027",0,H*.27);g.restore();g.textAlign="left"},
 barin(g,W,H,t,P,R){g.fillStyle="#F3EBDD";g.fillRect(0,0,W,H);g.fillStyle="rgba(46,33,22,.08)";for(let i=0;i<3;i++){g.beginPath();g.moveTo(0,H*(.62-i*.08));for(let x=0;x<=W;x+=W/20)g.lineTo(x,H*(.62-i*.08)-Math.abs(Math.sin(x/W*3+i*2+R()))*H*(.12+i*.04));g.lineTo(W,H*.86);g.lineTo(0,H*.86);g.closePath();g.fillStyle=`rgba(46,33,22,${.12+i*.12})`;g.fill()}
  g.beginPath();g.arc(W*(.72+Math.sin(t*.1)*.02),H*.2,W*.06,0,Math.PI*2);g.fillStyle="#B0302A";g.globalAlpha=.75;g.fill();g.globalAlpha=1;g.strokeStyle="#2E2116";g.lineWidth=3;g.beginPath();g.moveTo(W*.2,H*.86);g.quadraticCurveTo(W*.24,H*.6,W*.18,H*.44);g.stroke();for(let i=0;i<5;i++){g.beginPath();g.moveTo(W*.2,H*(.58+i*.05));g.lineTo(W*(.26+R()*.06),H*(.54+i*.05));g.stroke()}}
};
function drawCover(g,W,H,t,P){const S=P.s||"self",R=seed((P.a||"")+(P.n||0)+(P.d||""));g.setTransform(1,0,0,1,0,0);g.fillStyle=(BG[P.a]||["#fff"])[0];g.fillRect(0,0,W,H);try{(CV[S]||CV.self)(g,W,H,t,P,R)}catch(e){}
  const c=S==="sing"?["#17171B","#F4E8CE"]:(BG[P.a]||["#fff","#111"]);let txt=String(P.t||"").split(/(?<=[.!?])\s/)[0];if(txt.length>70)txt=txt.slice(0,67)+"…";
  g.fillStyle=c[0]+"E6";g.fillRect(0,H*.86,W,H*.14);g.fillStyle=c[1];let fs=W*.042;g.font=`600 ${fs}px Golos Text,system-ui,sans-serif`;while(g.measureText(txt).width>W*.9&&fs>W*.026){fs-=1;g.font=`600 ${fs}px Golos Text,system-ui,sans-serif`}g.textBaseline="middle";g.fillText(txt,W*.05,H*.93);g.fillStyle=ACOL[P.a]||c[1];g.fillRect(0,H*.86,W,4);
  if(P.clue){g.save();g.translate(W*.88,H*.1);g.rotate(-.18);g.strokeStyle="#B0302A";g.lineWidth=3;g.beginPath();g.arc(0,0,W*.055,0,Math.PI*2);g.stroke();g.fillStyle="#B0302A";g.font=`700 ${W*.06}px Golos Text,system-ui`;g.textAlign="center";g.textBaseline="middle";g.fillText(P.clue,0,2);g.restore();g.textAlign="left"}}
function mountCover(c,P){c.width=c.width||540;c.height=c.height||540;const o={c,g:c.getContext("2d"),P,k:0,vis:!io,cov:1};c.__tw=o;live.add(o);drawCover(o.g,c.width,c.height,2.5,P);if(io)io.observe(c);else if(!raf&&!reduce)raf=requestAnimationFrame(loop)}
/* живые холсты: рисуем только видимые */
const live=new Set();let raf=0;const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
function loop(now){raf=0;const t=now/1000;live.forEach(o=>{if(!o.c.isConnected){live.delete(o);return}if(o.vis)(o.cov?drawCover(o.g,o.c.width,o.c.height,reduce?2.5:t,o.P):frame(o.g,o.c.width,o.c.height,reduce?2.5:t,o.P,o.k))});if(live.size&&!reduce)raf=requestAnimationFrame(loop)}
const io=("IntersectionObserver" in window)?new IntersectionObserver(es=>es.forEach(e=>{const o=e.target.__tw;if(o){o.vis=e.isIntersecting;if(o.vis){if(o.cov)drawCover(o.g,o.c.width,o.c.height,performance.now()/1000,o.P);else frame(o.g,o.c.width,o.c.height,performance.now()/1000,o.P,o.k);if(!raf&&!reduce)raf=requestAnimationFrame(loop)}}}),{rootMargin:"100px"}):null;
function mount(c,P,k){c.width=c.width||540;c.height=c.height||540;const o={c,g:c.getContext("2d"),P,k,vis:!io};c.__tw=o;live.add(o);frame(o.g,c.width,c.height,2.5,P,k);if(io)io.observe(c);else if(!raf&&!reduce)raf=requestAnimationFrame(loop)}
/* карусель: 10 холстов в ленте с прокруткой */
function carousel(P,size){const id="twc-"+P.id;return `<div class="twcar" id="${id}" data-twc="${P.id}" role="group" aria-roledescription="карусель" aria-label="${P.title.replace(/"/g,"&quot;")}: 10 кадров"><div class="twcar-track">${P.sl.map((s,k)=>`<figure class="twcar-f"><canvas width="${size||540}" height="${size||540}" data-k="${k}" role="img" aria-label="Кадр ${k+1}: ${s.replace(/"/g,"&quot;")}"></canvas></figure>`).join("")}</div><button type="button" class="twcar-b" data-d="-1" aria-label="Предыдущий кадр">‹</button><button type="button" class="twcar-b" data-d="1" aria-label="Следующий кадр">›</button></div>`}
function wire(root){(root||document).querySelectorAll(".twcar").forEach(el=>{if(el.__w)return;el.__w=1;const P=POSTS.find(p=>p.id===el.dataset.twc);if(!P)return;el.querySelectorAll("canvas").forEach(c=>mount(c,P,+c.dataset.k));
  const tr=el.querySelector(".twcar-track");el.querySelectorAll(".twcar-b").forEach(b=>b.addEventListener("click",()=>{const f=tr.querySelector(".twcar-f");tr.scrollBy({left:(+b.dataset.d)*(f?f.getBoundingClientRect().width+8:300),behavior:reduce?"auto":"smooth"})}))})}
const CSS=`.twcar{position:relative;margin:10px 0}.twcar-track{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:thin;padding-bottom:6px}.twcar-f{flex:0 0 min(78%,340px);margin:0;scroll-snap-align:start}.twcar-f canvas{width:100%;height:auto;display:block;border-radius:4px}
.twcar-b{position:absolute;top:calc(50% - 22px);width:44px;height:44px;border-radius:50%;border:0;background:rgba(20,20,20,.55);color:#fff;font-size:24px;line-height:1;cursor:pointer}.twcar-b[data-d="-1"]{left:6px}.twcar-b[data-d="1"]{right:6px}.twcar-b:focus-visible{outline:2px solid #F2C230;outline-offset:2px}`;
function css(){if(document.getElementById("twcarCss"))return;const s=document.createElement("style");s.id="twcarCss";s.textContent=CSS;document.head.appendChild(s)}
return {POSTS,frame,mount,carousel,wire,css,M,drawCover,mountCover};
})();

/* Музей всего дорогого: девять залов анфиладой; своя фигура, камера от третьего/первого лица. */
window.Museum=(function(){
"use strict";
const IDEAS=[
 ["Слепой с тростью","Мозг не принимает решение после анализа фактов. Он упрощает и экономит. «Не CEO на совете директоров, а слепой с тростью за рулём авто в незнакомом городе. Но уверенно»."],
 ["Рассинхрон","Человек несчастен, потому что не может свести картину мира: желания, обязанности, память, чужие голоса и тело показывают разное."],
 ["Место человека после интеллекта","Утрату интеллектуального превосходства придётся пережить не как собственную смерть, а как очередное великое разочарование."],
 ["Четыре разочарования","Коперник, Дарвин, Фрейд — и теперь машина, которая думает быстрее."],
 ["Сознание как сведение моделей","Сознание возникает из необходимости сводить в одну картинку результаты многих моделей."],
 ["Часовщик","Часовщик не боится робота, собранного своими руками. Замечает ли он, когда робот начинает заводить часы ему самому?"],
 ["Моделька","Музыка девяностых — выборка, на которой он обучился. Ему было от шести до одиннадцати."],
 ["Вопрос недели","Что я сделал на этой неделе, чтобы получить сведения, которые могли бы меня удивить, расширить мою модельку, перезаложить базовые гипотезы?"],
 ["Вера в вероятность","«Вероятность» первоначально означала того, кому можно верить."],
 ["Красота обшарпанного","Глупо жалеть о смерти цивилизации. Красота никуда не делась, она в обшарпанном."],
 ["Говорить, думать, помнить","Сначала он позволяет системе говорить за себя. Потом думать за себя. В конце — помнить за себя."],
 ["Кто редактирует историю","Если личность — это история, которую мы рассказываем о себе, тот, кто её редактирует, получает власть над личностью."]
];
const SPEC=[
 {k:"kv",D:24,wall:"#D9CFBF",tex:"paper1",floor:"planks",ceil:"#ECE7DE",lc:0xFFE3BC,sub:"Исторические комнаты: кухня Valentina, съёмная квартира, квартира отца"},
 {k:"pr",D:18,wall:"#E6E2DA",tex:"plaster",floor:"darkwood",ceil:"#EEECE7",lc:0xFFD08A,sub:"Кунсткамера: витрины с вещами, которые возвращаются"},
 {k:"id",D:18,wall:"#F3F3F1",tex:"plaster",floor:"concrete",ceil:"#F6F6F4",lc:0xFFFFFF,sub:"Белый куб: тезисы Viktor"},
 {k:"sv",D:18,wall:"#2A2224",tex:"plaster",floor:"stone",ceil:"#120F10",lc:0xC9A27A,sub:"Тёмный восьмиугольник. Одна вещь"},
 {k:"dv",D:18,wall:"#1C2628",tex:"plaster",floor:"concreteDark",ceil:"#0E1013",lc:0x8FB4FF,sub:"Медиазал: копии и журналы"},
 {k:"ot",D:16,wall:"#3B4838",tex:"paper2",floor:"parquet",ceil:"#E7E1D3",lc:0xFFDDAA,sub:"Дом-музей: стол, тетрадь, дверца"},
 {k:"se",D:16,wall:"#CDBBA4",tex:"paper3",floor:"planks",ceil:"#EFE9DF",lc:0xFFE4C0,sub:"Гостиная: август, сорок два, шестнадцать свечей"},
 {k:"n",D:18,wall:"#F4F4F2",tex:"plaster",floor:"concreteLight",ceil:"#F7F7F5",lc:0xFFFFFF,sub:"Выставка N: письма, кадры, каталог"},
 {k:"kl",D:16,wall:"#D2D8DE",tex:"plaster",floor:"tiles",ceil:"#E9EEF2",lc:0xE8F1FF,sub:"Научно-технический зал: прогнозы, рейтинг, станция"},
 {k:"bg",D:27,wall:"#2456C4",tex:"plaster",floor:"tiles",ceil:"#F2F4F8",lc:0xF4F8FF,sub:"Зал в цветах её эмблемы. Сама база — справа, за оранжевым фасадом"},
{k:"kr",D:32,wall:"#6B2723",tex:"damask",floor:"parquet",ceil:"#EDE6D6",lc:0xFFF0D8,tall:true,sub:"Большая галерея. В конце — двери в супермаркет"}
].filter(s=>s.k!=="n")
const HW=8; /* полуширина зала */
const NH=SPEC.length,IB=NH; /* залы анфилады 0…9; «База Героев» — боковое пространство с индексом 10 */
/* этап 6: «База Героев» — боковой зал за проёмом в правой стене «Квартир» (x>8). Проём: z от −11,1 до −8,9, высота 2,6 м;
   зал: x 8,3…28,3 (20 м), z −2…−16 (14 м), высота 5 м; xm — середина толщины стены, граница пространств */
/* этап 11: вход перенесён на правую (боковую) стену зала «Предметы»: обе арены сдвинуты вдоль анфилады на BZ (проём — z −38,2, между стеллажами и каталожным столом).
   BASE_L/BASE2_L — прежняя «своя» система координат обстановки арен (kit «hb»/«hb2» прибавляет BZ сам); BASE/BASE2 — мировые координаты */
const BZ=-28.2;
const BASE_L={k:"hb",name:"База Героев",x0:8.3,x1:28.3,z0:-2,z1:-16,H:5,DZ:-10,DW:1.1,DH:2.6,xm:8.15};
const BASE=Object.assign({},BASE_L,{z0:BASE_L.z0+BZ,z1:BASE_L.z1+BZ,DZ:BASE_L.DZ+BZ});
/* этап 10: «База Героев» — две арены. Прежний зал — «База А» (вход и арсенал у входа); за проёмом в его восточной стене (z −8,95…−7,05, высота 2,6 м) —
   «База Б»: x 28,6…47,6 (19 м), z −1,5…−14,5 (13 м), высота 5 м; xm — середина толщины стены между аренами */
const BASE2_L={k:"hb2",name:"База Героев · Б",x0:28.6,x1:47.6,z0:-1.5,z1:-14.5,H:5,DZ:-8,DW:.95,DH:2.6,xm:28.45};
const BASE2=Object.assign({},BASE2_L,{z0:BASE2_L.z0+BZ,z1:BASE2_L.z1+BZ,DZ:BASE2_L.DZ+BZ});
const BASE_HALL=1,NOBASE=true,BGK=.0514;/* этап 51: «База Героев» — масштаб схемы, м на пиксель (площадь помещений ×5 к этапу 49) *//* этап 49: старые арены «База А/Б» убраны — вход закрыт, кнопок и плашек нет; база — зал «bg» в анфиладе *//* зал анфилады, из которого вход в «Базу» */
const BASE_T={hb:["База Героев · А","База А"],hb2:["База Героев · Б","База Б"]};
/* ---------- этап 9: вторая боковая ветка — жилой коридор за проёмом в ЛЕВОЙ стене «Квартир» и квартиры за его дверями.
   ПРИНЦИП: музей показывает КОНКРЕТНЫЕ, НАСТОЯЩИЕ вещи тех людей, кто их сюда помещает, а не типовые или абстрактные заменители.
   Поэтому мебель и предметы комнаты повторяют фотографии автора так точно, как позволяют примитивы (именно этот диван, стол, стулья,
   комод, кухня, светильники, растения, вазы), а то, что по сути изображение (картины, фотографии на стене), показывается собственной
   фотографией владельца как текстурой (предмет типа "photo": файл, размер, место на стене, подпись, можно рассмотреть) — ничего не выдумываем взамен.
   ФОРМАТ ДАННЫХ (метры; x — поперёк анфилады, z — вдоль, вглубь — минус):
   CORR — коридор: {k, name, x0…x1 (x1 — торец у «Квартир»), z0 (северная стена) … z1 (южная), H, DZ/DW/DH — проём в стене «Квартир», xm — граница пространств}.
   FLATS — список квартир: {id, number — номер на двери, title — название (табличка у двери, полоса залов, карта), side:"n"|"s" — сторона коридора, dx — центр двери по x, rooms:[комната…]};
     пустой rooms — закрытая дверь с табличкой «скоро»; первая комната открывается прямо из коридора.
   комната: {k — ключ пространства (свет, звук, музыка), title — своё название комнаты, name — полное (по умолчанию «квартира · комната»), short, w×d×H — ширина, глубина от двери, высота, dox/dw/dh — дверь из коридора
     (центр по x комнаты, ширина, высота), wall/ceil/skirt/floor — цвета и пол, air/snd — свет и звук (ключи AIR/AMB), lights — пятна света
     [{x,z,r,w,sc — «гребешок» на стене,yc}], doors — двери в стенах ("l"|"r"|"b", at — z центра или x для "b", w, h, to — ключ следующей
     комнаты или null — закрытая скрытая дверь), props — предметы [тип, x, z, {параметры}] в СВОИХ координатах комнаты: x от −w/2 (левая
     стена, если смотреть от двери) до w/2, z от 0 (стена с дверью) до −d. Типы предметов — в ROOMB (сборщики); высоты берутся из геометрии.
     Фотография владельца на стене: ["photo", x, z, {src:"img/….webp", w, h, y — центр по высоте, caption, interactive:true}] — x у стены (±w/2) или z у стены (0/−d).
     Этап 10 — ещё поля комнаты: bar:false — не показывать в полосе залов и на карте (прихожая, через которую входят в квартиру); mus — ключ музыки
     (прихожая играет музыку квартиры); doorc/casec — цвет открытой входной двери и наличника; у двери в стене: leaf:false — проход без полотна,
     style:"panel" — закрытая дверь белая филёнчатая с серебристой ручкой (иначе — скрытая в цвет стены).
     Этап 10 — ещё типы предметов: spots {list:[[x,z]…], sq — квадратные} — накладные споты на потолке; kitchenL — Г-образная кухня (белые фасады без ручек,
     дубовая столешница, зелёный стеклянный фартук с подсветкой, духовка под варочной панелью, мойка, верхние шкафы, колонна, мелочи items);
     bookcase {l,d,h,wall} — открытый дубовый стеллаж с книгами; window {wall,w,h,y0,tr — фрамуга, rv — глубина откоса} — окно с ночным видом;
     sill {wall,a0,a1,y,d,rad:[a0,a1],pots} — длинная полка-подоконник на кронштейнах над батареей; table — ещё legc, decor:[[тип,dx,dz]…];
     chair — ещё legc; chandelier — ещё col, n, L, bulb (размер лампы), rod; sockets — ещё c (цвет рамок).
   Новая квартира или комната — новая запись в данных, код не меняется (для проверки: window.__MZ_FLATS до входа в музей) ---------- */
const CORR={k:"co",name:"Дом",short:"Дом",x0:-33.9,lamps:[-9.9,-13.15,-16.4,-19.65,-22.9,-26.1,-29.2,-31.8],x1:-8.3,z0:-11.7,z1:-14.7,H:2.8,DZ:-13.2,DW:1.1,DH:2.6,xm:-8.15,wallT:.15,
  wall:"#E4E1DA",ceil:"#F1F0EC",floor:"ctile",air:"co",snd:"co"};
/* этап 48: три квартиры по схемам и фотографиям автора (мои_квартиры.pptx): комнаты — прямоугольники плана в масштабе ≈1,18 см на единицу схемы
   (по кухне «Маршала Захарова»), двери — по красным отметкам, мебель — по фото с отмеченных точек съёмки. Данные собраны сборщиком планов (work/flats/gen);
   комнаты без фотографий — закрытые двери. Людей с фото и мусор не переносим */
const FLAT_MZ=window.MuseumData.FLAT_MZ;
const FLAT_HL=window.MuseumData.FLAT_HL;
const FLAT_BL=window.MuseumData.FLAT_BL;
const FLATS=[{id:"f1",number:1,title:"Headliner",side:"n",dx:-16.74,rooms:FLAT_HL},
  {id:"f2",number:2,title:"Маршала Захарова",side:"s",dx:-11.6,rooms:FLAT_MZ},
  {id:"f3",number:3,title:"Балашиха",side:"n",dx:-21.4,rooms:FLAT_BL},
  {id:"f4",number:4,side:"s",dx:-22.2,rooms:[]},{id:"f5",number:5,side:"s",dx:-26.6,rooms:[]},{id:"f6",number:6,side:"s",dx:-30.6,rooms:[]}];
/* ёлка в углу у комода: по часам посетителя с 15 декабря по 15 января, в остальное время — большое комнатное растение */
const treeSeason=(d=new Date())=>{const m=d.getMonth(),dd=d.getDate();return (m===11&&dd>=15)||(m===0&&dd<=15)};
/* ---------- воздух залов: свет, цвет, туман (этап 2) ----------
   sky/gnd/hi — полусферный свет, amb/ai — рассеянный, fog/fn/ff — туман, lc/li — лампы над экспонатами,
   lo — «запечённый» базовый свет поверхностей, pool — пятна под светильниками, r — радиус пятна,
   fw — вес потолочных светильников, em — самосвечение картин и текстов (читаемость), low — свет снизу (вечер) */
const AIR={
 kv:{sky:0xFFF0DA,gnd:0x7A6650,hi:.72,amb:0xFFE9D0,ai:.22,fog:0xE3D6C2,fn:9,ff:58,lc:0xFFE1B5,li:.75,em:.25,lo:[.68,.61,.52],pool:[.38,.3,.18],r:3.6},
 pr:{sky:0xFFFFFF,gnd:0x6E6A64,hi:.82,amb:0xF4F2EE,ai:.26,fog:0xE6E5E1,fn:10,ff:62,lc:0xFFF6EA,li:.8,em:.2,lo:[.84,.84,.83],pool:[.3,.3,.29],r:2.8},
 id:{sky:0xEEF5FF,gnd:0x7D8794,hi:.86,amb:0xE6EEF8,ai:.27,fog:0xDCE5EE,fn:10,ff:66,lc:0xE8F1FF,li:.75,em:.15,lo:[.72,.78,.88],pool:[.2,.23,.28],r:3.2},
 sv:{sky:0xC9A27A,gnd:0x1A1412,hi:.2,amb:0x6B5040,ai:.08,fog:0x16100D,fn:6,ff:26,lc:0xE8B98A,li:.55,em:.45,lo:[.17,.14,.13],pool:[.85,.6,.38],r:2.0},
 dv:{sky:0x9FE6D2,gnd:0x0A1413,hi:.34,amb:0x6FB8A8,ai:.12,fog:0x0D1B1A,fn:6,ff:30,lc:0x8FE6CC,li:.65,em:.4,lo:[.13,.22,.22],pool:[.12,.42,.36],r:2.6,fw:.4},
 ot:{sky:0xFFC27A,gnd:0x2A1A0E,hi:.42,amb:0xFFB070,ai:.13,fog:0x3A2614,fn:7,ff:34,lc:0xFFB466,li:.85,em:.35,lo:[.36,.25,.15],pool:[.72,.44,.18],r:3.0,fw:.45,low:1},
 se:{sky:0xFFE4C6,gnd:0x5C4636,hi:.62,amb:0xFFDCC0,ai:.2,fog:0xD2BCA4,fn:8,ff:48,lc:0xFFDDB4,li:.75,em:.3,lo:[.62,.52,.43],pool:[.42,.32,.2],r:3.2},
 n:{sky:0xFF4A30,gnd:0x100505,hi:.22,amb:0xFF3A20,ai:.06,fog:0x1C0806,fn:5,ff:24,lc:0xFF3A1E,li:.9,em:.55,lo:[.07,.04,.04],pool:[.85,.11,.07],r:4.2},
 bg:{sky:0xF2F7FF,gnd:0x2A2E36,hi:.95,amb:0xE6F0FF,ai:.3,fog:0xC6D2E0,fn:14,ff:72,lc:0xEEF6FF,li:.9,em:.25,lo:[.62,.66,.74],pool:[.2,.22,.26],r:3.4},
 kl:{sky:0xFFFFFF,gnd:0x8A7E7A,hi:.95,amb:0xFFF4F0,ai:.3,fog:0xF4ECE8,fn:12,ff:72,lc:0xFFF1EA,li:.85,em:.1,lo:[.9,.88,.88],pool:[.32,.3,.3],r:2.6},
 kr:{sky:0xFFFCF4,gnd:0x8C847A,hi:.92,amb:0xFFF8EE,ai:.28,fog:0xEFEBE3,fn:14,ff:95,lc:0xFFF2DE,li:.8,em:.22,lo:[.92,.85,.78],lo2:[.8,.86,.93],pool:[.26,.25,.24],r:3.4},
 /* «База Героев»: ярко, холодно-белый свет, бодро; акценты — синие светодиодные ленты */
 hb:{sky:0xF2F7FF,gnd:0x2A2E36,hi:.95,amb:0xE6F0FF,ai:.3,fog:0xC6D2E0,fn:14,ff:72,lc:0xEEF6FF,li:.9,em:.2,lo:[.62,.66,.74],pool:[.2,.22,.26],r:3.4},
 /* этап 9: коридор — ровный дневной белый свет подъезда; квартира — тёплый вечер (жёлтые споты, люстра), стены темнеют к полу */
 co:{sky:0xF6F8FA,gnd:0x8C8C88,hi:.9,amb:0xF2F4F6,ai:.27,fog:0xDADDDF,fn:9,ff:42,lc:0xF7F8FA,li:.7,em:.2,lo:[.74,.75,.76],pool:[.24,.24,.24],r:1.7},
 f1:{sky:0xFFD7A6,gnd:0x4A3A28,hi:.55,amb:0xFFCF9C,ai:.17,fog:0x3B3427,fn:9,ff:34,lc:0xFFCF94,li:.85,em:.3,lo:[.5,.45,.36],pool:[.62,.47,.28],r:1.4,warm:1},
 /* этап 10: «Маршала Захарова» — вечер чуть холоднее и тише, чем в Headliner (зелёные стены, тёплые споты); прихожая — ровный нейтральный свет */
 f2:{sky:0xF2D8B4,gnd:0x34352C,hi:.5,amb:0xEED3AE,ai:.16,fog:0x2B302A,fn:9,ff:32,lc:0xFFDDB0,li:.8,em:.28,lo:[.45,.44,.38],pool:[.56,.47,.33],r:1.4,warm:1},
 f2h:{sky:0xF4F4F2,gnd:0x77746E,hi:.8,amb:0xEEEEEC,ai:.24,fog:0xC9CACB,fn:8,ff:34,lc:0xF6F4EE,li:.7,em:.2,lo:[.64,.64,.63],pool:[.3,.29,.27],r:1.2},
 /* этап 10: «База Б» — темнее «А», фиолетовое свечение у пола, синие отсветы стен */
 hb2:{sky:0xDCE2FF,gnd:0x2A2436,hi:.82,amb:0xD6DCF6,ai:.26,fog:0x8E8CB0,fn:13,ff:64,lc:0xE6ECFF,li:.85,em:.22,lo:[.58,.58,.7],pool:[.22,.23,.3],r:3.2}
};
/* этап 8, часть 2: воздух этажей посетителей (у каждого свой характер) и комнат посетителей (ровный нейтральный свет — фотографии читаются как есть) */
Object.assign(AIR,{
 w551:{sky:0xFFF4E4,gnd:0x6A5E50,hi:.78,amb:0xF6EEE2,ai:.24,fog:0xD9D2C6,fn:9,ff:46,lc:0xFFF1D6,li:.75,em:.2,lo:[.72,.68,.62],pool:[.34,.3,.24],r:2.2},
 w43:{sky:0xEEF6F6,gnd:0x4E5E60,hi:.7,amb:0xE4F0F0,ai:.22,fog:0xC8D6D8,fn:8,ff:40,lc:0xF2F6FF,li:.65,em:.25,lo:[.6,.66,.66],pool:[.28,.3,.3],r:2.4},
 w17:{sky:0xFFE6C4,gnd:0x5C4A36,hi:.7,amb:0xFFE0BC,ai:.2,fog:0xD8C6AC,fn:8,ff:40,lc:0xFFE1B5,li:.8,em:.28,lo:[.66,.58,.48],pool:[.42,.32,.18],r:2.0},
 wm1:{sky:0x9DB4D8,gnd:0x101418,hi:.32,amb:0x7F96B8,ai:.12,fog:0x141A22,fn:6,ff:28,lc:0xBFD4FF,li:.6,em:.4,lo:[.22,.26,.32],pool:[.3,.38,.52],r:1.8},
 wi:{sky:0xFFE2B8,gnd:0x2A1E14,hi:.6,amb:0xFFD9A8,ai:.2,fog:0x120E0A,fn:5,ff:27,lc:0xFFD49A,li:.9,em:.3,lo:[.3,.25,.2],pool:[.1,.08,.05],r:3},
 wtop:{sky:0xCFE6FA,gnd:0x8A8C90,hi:1.0,amb:0xFFFFFF,ai:.38,fog:0xDCEAF6,fn:70,ff:200,lc:0xFFFFFF,li:.6,em:.2,lo:[.95,.95,.95],pool:[0,0,0],r:3},
 wfight:{sky:0xFFF1DC,gnd:0x3A332C,hi:.85,amb:0xFFF0DC,ai:.32,fog:0x2A2622,fn:22,ff:90,lc:0xFFE7C2,li:.9,em:.35,lo:[.62,.58,.52],pool:[.42,.36,.28],r:3},
 wbch:{sky:0xCFE8FF,gnd:0xB8A880,hi:.72,amb:0xFFFFFF,ai:.22,fog:0xCFE3EE,fn:60,ff:520,lc:0xFFFFFF,li:.6,em:.2,lo:[.95,.95,.95],pool:[0,0,0],r:3},
 wcl:{sky:0xFFEBD0,gnd:0x3A3028,hi:.78,amb:0xFFE8CC,ai:.3,fog:0x2A241E,fn:18,ff:80,lc:0xFFE1B5,li:.85,em:.4,lo:[.6,.55,.48],pool:[.45,.34,.2],r:3},
 wmk:{sky:0xF6F9FF,gnd:0xB8BEC4,hi:.95,amb:0xFFFFFF,ai:.34,fog:0xEEF2F6,fn:34,ff:140,lc:0xF4F8FF,li:.8,em:.25,lo:[.95,.96,.98],pool:[.05,.05,.06],r:4},
 vr:{sky:0xFFFFFF,gnd:0x8A8784,hi:.85,amb:0xFFFFFF,ai:.28,fog:0xE8E6E2,fn:14,ff:60,lc:0xFFF8F0,li:.7,em:.2,lo:[.93,.92,.9],pool:[.08,.08,.07],r:3}});
/* этажи: 551 — мастерская (бетон, тёплый белый), 43 — голоса (мягкие приглушённые стены, ковролин), 17 — квартиры (тёплый дом, доски), −1 — неотвеченное (тускло, холодно) */
const WFLOOR={"551":{name:"Верстак",air:"w551",wall:"#CBC4B8",floorTex:"concrete",ceil:"#DAD7D1",trim:0x5A5148,door:0x3B3A38,lamp:0xFFF1D6},
 "43":{name:"Голоса",air:"w43",wall:"#A9B9BC",floorTex:"carpet",ceil:"#E4E8E8",trim:0x3E5A5E,door:0x2F4A4E,lamp:0xF2F6FF},
 "17":{name:"Квартиры",air:"w17",wall:"#D8C8AE",floorTex:"planks",ceil:"#EFE8DC",trim:0x6B5238,door:0x5A4532,lamp:0xFFE1B5},
 "inf":{name:"Библиотека",air:"wi",wall:"#4B3828",floorTex:"concreteDark",ceil:"#2A2019",trim:0x5E4832,door:0x35281D,lamp:0xFFD49A},
 "cl":{name:"Клуб энтузиастов",air:"wcl",wall:"#2B2D33",floorTex:"darkwood",ceil:"#1C1D21",trim:0x9A8466,door:0x3A2A1E,lamp:0xFFE9C8},
 "mk":{name:"Супермаркет",air:"wmk",wall:"#E6ECF0",floorTex:"smtiles",ceil:"#F2F5F8",trim:0x9AA3AB,door:0x8D969E,lamp:0xF4F8FF},
 "-1":{name:"Неотвеченное",air:"wm1",wall:"#47505A",floorTex:"concreteDark",ceil:"#2A3038",trim:0x22282F,door:0x1E2329,lamp:0xBFD4FF}};
/* переход между мирами через лифт: следующий мир открывается без заставки и, если был, в полноэкранном виде */
let CARRY=null;
const ACC=0xE03A1E;

/* процедурные текстуры, картины и таблички — в museum-kit.js (этап 59) */
const {cnv,noise,shade,TEX,painting,rothko,textCanvas,plaqueCanvas,drawPlaque}=window.MuseumKit;
/* ---------- стили для игрового управления (вставляются из museum.js: index.html у двух сборок разный) ---------- */
const STYLE_ID="museum-play-style";
const CSS=window.MuseumData.CSS;
let styleUsers=0;
function injectStyle(){styleUsers++;if(document.getElementById(STYLE_ID))return;const st=document.createElement("style");st.id=STYLE_ID;st.textContent=CSS;document.head.appendChild(st)}
function releaseStyle(){styleUsers=Math.max(0,styleUsers-1);if(!styleUsers){const st=document.getElementById(STYLE_ID);if(st)st.remove()}}
const angDiff=(a,b)=>{let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d};

/* ---------- этап 6Б: облик персонажа. Строка облика (поле k присутствия, ключ cv2_mz_look) — ровно 40 знаков:
   [m|f] пресет · [s|p] юбка/брюки · [t|n] хвост · [h|n] головной убор · затем шесть цветов по 6 hex: убор, верх, низ, обувь, волосы, кожа ---------- */
/* облик людей — в museum-look.js (этап 59) */
const {LOOK_RE,LOOK_KEYS,PAL,LOOK_DEF,AVD,AV_UI,AV_WEAR,AV_HEAD,AV_FACE,avSex,avPartsOf,avPartsStr,lookStr,lookParse,lookCopy,figKit}=window.MuseumLook;
const HS_K=["kv","pr","id","sv","dv","ot","se","n","kl","kr","hb"];
const hsUrlOk=u=>typeof u==="string"&&u.length<=600&&u.indexOf("..")<0&&/^(https:\/\/[A-Za-z0-9.\-]+(:\d+)?\/[^\s"'<>()\\]*|img\/[A-Za-z0-9_\-\/.]+)$/.test(u);
const hsN=(v,a,b,d)=>{v=+v;return isFinite(v)?Math.max(a,Math.min(b,v)):d};
function hsValid(m){const out={};if(!m||typeof m!=="object")return out;HS_K.forEach(k=>{const d=m[k];if(!d||typeof d!=="object"||Array.isArray(d))return;const o={};
  ["wall","floor","ceil"].forEach(p=>{const s=d[p];if(!s||typeof s!=="object")return;const c=/^#[0-9a-fA-F]{6}$/.test(s.color||"")?s.color:null,img=hsUrlOk(s.img)?s.img:null;if(c||img)o[p]={color:c,img,mode:s.mode==="stretch"?"stretch":"tile"}});
  if(Array.isArray(d.paintings)){const P=d.paintings.filter(p=>p&&typeof p==="object"&&hsUrlOk(p.img)).slice(0,12).map(p=>({img:p.img,title:typeof p.title==="string"?p.title.slice(0,120):"",wall:typeof p.wall==="string"&&p.wall.length===1&&"nsew".indexOf(p.wall)>=0?p.wall:"n",u:hsN(p.u,-40,40,0),w:hsN(p.w,.2,6,1.4),h:hsN(p.h,.2,6,1.05),y:hsN(p.y,.3,8,1.5)}));if(P.length)o.paintings=P}
  if(["warm","cool","neutral"].indexOf(d.light)>=0)o.light=d.light;if(typeof d.note==="string"&&d.note.trim())o.note=d.note.trim().slice(0,300);
  if(Object.keys(o).length)out[k]=o});return out}
/* место картины на стене длиной L и высотой H: размер и сдвиг ограничены стеной; если картина перекрывает проём (dr=[ширина,высота,сдвиг]) — отодвигается вбок, а если сбоку не помещается — поднимается над проёмом */
function hsFit(p,L,H,dr){const w=Math.min(p.w,L-.3),h=Math.min(p.h,H-.4),lo=-L/2+w/2+.1,hi_=L/2-w/2-.1;let u=Math.max(lo,Math.min(hi_,p.u)),y=Math.max(h/2+.1,Math.min(H-h/2-.1,p.y));
  /* этап 13: проёмов в стене может быть несколько (ветки залов автора) — dr: [ш,в,сдвиг] или список таких */
  (!dr?[]:Array.isArray(dr[0])?dr:[dr]).forEach(dr=>{if(Math.abs(u-dr[2])<(w+dr[0])/2+.1&&y-h/2<dr[1]+.05){const a=dr[2]-(dr[0]+w)/2-.15,b=dr[2]+(dr[0]+w)/2+.15,c=[a,b].filter(x=>x>=lo&&x<=hi_).sort((x,z)=>Math.abs(x-u)-Math.abs(z-u));
    if(c.length)u=c[0];else if(dr[1]+h+.2<=H-.1)y=dr[1]+h/2+.1}});return {u,y,w,h}}
/* ---------- этап 13: залы автора сайта (строки spaces с kind="hall", server/SPACES.md) ----------
   На этажах-коридорах — комната за дверью коридора, порядок и сторона — hall.dock {after, side}. В музее книги — боковая ветка:
   проём BR_DW × BR_DH в стене зала анфилады, короткий коридор-стык длиной BR_LS и комната по пресету (дверь — в её южной стене, длинная сторона — вдоль стены зала).
   DOCKF — где в стенах можно сделать проём: допустимые центры проёма, м от входа в зал (для стены «s» зала kv — x центра). Посчитано один раз лучами
   из зала к стене на высотах 0,3…2,9 м (свободно 1,2 м по обе стороны от центра и 1,6 м вглубь зала: без стеллажей, витрин, картин, табличек, лифта, проёмов).
   Свободное место снаружи (не пересечь другие залы, «Базу», ветку квартир с местом под будущие квартиры, другие ветки) проверяет brClash по размеру комнаты */
const BR_DW=1.6,BR_DH=2.5,BR_LS=1.6;
const ZS=(()=>{let z=0;return SPEC.map(s=>{const z0=z;z-=s.D;return [z0,z,s.tall?8.5:(s.k==="pr"||s.k==="sv"||s.k==="dv"?4.6:4.2)]})})();
const DOCKF={kv:{e:[[4.5,11.1],[19.3,22.6]],w:[[9.2,11],[15.6,17.3],[20.3,21.4]],s:[[-2.8,1.1],[4.1,6.7]]},pr:{e:[[1.3,1.7]],w:[[14,16.6]]},sv:{e:[[3.1,3.9],[10.1,10.9]],w:[[10.1,10.9]]},
  dv:{e:[[1.3,1.8],[11.9,16.7]],w:[[8.3,8.8]]},ot:{e:[[1.3,1.5],[12.6,12.6]],w:[[4.7,7.5],[13.6,14.7]]},se:{e:[[1.3,2.6],[9.3,10.7]]},n:{e:[[1.3,5.8],[12.3,13.3],[16.6,16.7]],w:[[11.4,16.7]]},
  kl:{e:[[5.8,6.3],[13.9,14.7]],w:[[4.7,5.5],[14.1,14.7]]}};
const fP=(F,x,z)=>{const c=Math.round(Math.cos(F.rot)),s=Math.round(Math.sin(F.rot));return [F.ox+x*c+z*s,F.oz-x*s+z*c]};
const fR=(F,x0,z0,x1,z1)=>{const a=fP(F,x0,z0),b=fP(F,x1,z1);return [Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1])]};
const OCC=[[-HW-.2,HW+.2,ZS[NH-1][1]-.2,.2,"анфилада залов"],[BASE.xm,BASE2.x1+.4,Math.min(BASE.z1,BASE2.z1)-.4,Math.max(BASE.z0,BASE2.z0)+.4,"«База Героев»"],[-26,-HW-.15,-25.5,.3,"ветка квартир"]];
delete DOCKF.pr.w;OCC.push([-39,-7.9,-50,-28,"«Галерея года»"],[-80,-18.8,-106,-50,"библиотека"]);
const isHallRow=s=>!!s&&s.kind==="hall"&&!!s.hall&&typeof s.hall==="object";
/* геометрия ветки зала автора по hall.dock {hall, wall, at}: F — система координат комнаты (как у комнат посетителей: начало у двери, −z вглубь) */
function brGeo(s){const d=isHallRow(s)&&s.hall.dock;if(!d||!d.hall)return null;const i=SPEC.findIndex(x=>x.k===d.hall),at=+d.at;if(i<0||!isFinite(at)||d.at===null)return null;
  const [z0,z1,H]=ZS[i],r=s.room||{},w=+r.w||9,dd=+r.d||7,h=+r.h||3.5,m=BR_DW/2+.4;let F,c;
  if(d.wall==="e"||d.wall==="w"){const g=d.wall==="e"?1:-1;c=z0-at;if(c>z0-m||c<z1+m)return null;F={ox:g*(HW+BR_LS),oz:c,rot:-g*Math.PI/2}}
  else if(d.wall==="s"&&i===0&&Math.abs(at)<=HW-m){c=at;F={ox:c,oz:BR_LS,rot:Math.PI}}
  else return null;
  return {s,i,k:d.hall,wall:d.wall,at,c,F,w,d:dd,h,H,room:fR(F,-w/2,0,w/2,-dd),stub:fR(F,-BR_DW/2,BR_LS,BR_DW/2,0)}}
const ovl=(a,b,m)=>a[0]<b[1]+m&&a[1]>b[0]-m&&a[2]<b[3]+m&&a[3]>b[2]-m;
/* с чем пересекается ветка: список названий (пусто — место свободно) */
function brClash(g,others){const why=[];OCC.forEach((o,j)=>{if(ovl(g.room,o,.3)||(j>0&&ovl(g.stub,o,.1)))why.push(o[4])});
  (others||[]).forEach(q=>{if(q&&q.s.id!==g.s.id&&(ovl(g.room,q.room,.3)||ovl(g.room,q.stub,.2)||ovl(g.stub,q.room,.2)||ovl(g.stub,q.stub,.6)))why.push("«"+(q.s.title||"зал автора")+"»")});return why}
/* свободные места для ветки с комнатой room ({w,d}) при уже стоящих залах rows (кроме except): [{k, wall, pos:[at…]}] */
function dockSpots(rows,room,except){const G=(rows||[]).filter(s=>s&&s.id!==except).map(brGeo).filter(Boolean),out=[];
  Object.keys(DOCKF).forEach(k=>Object.keys(DOCKF[k]).forEach(wall=>{const P=[];DOCKF[k][wall].forEach(([a,b])=>{P.push(a);for(let t=Math.ceil(a*2+.01)/2;t<b-.05;t+=.5)P.push(+t.toFixed(1));if(b>a)P.push(b)});
    const ok=P.filter(at=>{const g=brGeo({id:except||"_new",kind:"hall",hall:{dock:{hall:k,wall,at}},room});return g&&!brClash(g,G).length});if(ok.length)out.push({k,wall,pos:ok})}));return out}
/* порядок дверей коридора этажа: пространства посетителей — по времени создания; залы автора — после указанной комнаты (after: id | "start" | null — в конец);
   сторона: l / r — как задано, auto — по очереди с остальными «auto» (без залов раскладка та же, что раньше) */
function corrPlan(sp,CW,LZ,WT){CW=CW||1.5;LZ=LZ||5;WT=WT||.15;sp=(sp||[]).filter(s=>s&&s.id&&s.room&&+s.room.w>0&&+s.room.d>0);
  const dk=s=>isHallRow(s)&&s.hall.dock&&!s.hall.dock.hall?s.hall.dock:null,seq=sp.filter(s=>!dk(s));let rest=sp.filter(dk),nS=0,g=0;
  while(rest.length&&g++<60){const left=[];rest.forEach(h=>{const a=dk(h).after;if(a==="start")seq.splice(nS++,0,h);else if(!a)seq.push(h);else{const j=seq.findIndex(x=>x.id===a);if(j>=0)seq.splice(j+1,0,h);else if(rest.some(x=>x.id===a&&x!==h))left.push(h);else seq.push(h)}});
    if(left.length===rest.length){seq.push(...left);break}rest=left}
  const cur=[-LZ-.8,-LZ-.8];let na=0;
  const RS=seq.map((s,i)=>{const d=dk(s),side=d&&d.side==="l"?0:d&&d.side==="r"?1:(na++)%2,w=+s.room.w,zc=cur[side]-w/2-WT;cur[side]-=w+2*WT+.5;return {s,r:s.room,side,zc,i,w}});
  return {RS,LC:RS.length?Math.max(12,-Math.min(cur[0],cur[1])+1.2):10}}
let LAST_BR=[];
function mount(host,opt){
  const T=window.THREE;
  /* этап 8, часть 2: opt.world — этаж посетителей вместо музея книги (тот же движок); без него — музей книги, как раньше */
  const WORLD=opt&&opt.world&&typeof opt.world==="object"?opt.world:null,BOOK=!WORLD;if(WORLD)opt=Object.assign({objs:[],book:{},halls:{}},opt);if(BOOK)LAST_BR=Array.isArray(opt.branches)?opt.branches.slice():[];
  host.innerHTML=`<div class="hallwrap"><canvas tabindex="0" aria-label="Музей: трёхмерные залы"></canvas><div class="hud"><div class="where"><small></small><span></span><div class="mz-found"></div></div><div class="mz-title" role="status" aria-live="polite"></div><div class="keys" id="mz-keys"><div class="mz-kh"><span>подсказки</span><button type="button" class="mz-kx" aria-label="Закрыть подсказки" title="Закрыть подсказки">✕</button></div><span class="mz-k0">клик — управлять мышью</span><br>WASD, ↑/↓ — идти · ←/→ — повернуть камеру<br>Shift или двойное W — бег<br>пробел — прыжок · E — карточка вещи · T — взять в руку / положить<br>на столы, лавки и тумбы можно запрыгнуть<br>V или колесо — вид от 1-го / 3-го лица<br>G — помахать · C — сесть: у лавки, стола, тумбы — на них<br>M — микрофон: вкл / выкл<br>F — удар (попеременно руками) · R (держать) или правая кнопка — блок · Q — бросить вещь · T — взять / положить; рядом с местом вещи T кладёт её на место<br>P — весь экран · брошенное лежит 5 минут, потом возвращается само<br><small style="opacity:.7">люди: Microsoft Rocketbox, MIT (vendor/av/LICENSE.txt) · предметы: Poly Haven (CC0) и Khronos glTF-Sample-Assets (CC0 и CC BY 4.0) — авторы: Eric Chadwick, Shopify, Rico Cilliers, Microsoft (vendor/props/LICENSE.txt)</small></div><div class="cross"></div><div class="near" hidden></div><div class="stick"><i></i></div><div class="mz-gmenu" data-open="0" role="group" aria-label="Жесты"><button type="button" data-g="wave">помахать</button><button type="button" data-g="sit">сесть</button><button type="button" data-g="take">взять</button><button type="button" data-g="punch">ударить</button><button type="button" data-g="throw">бросить</button></div><div class="mz-pad"><button type="button" class="mz-gst" aria-expanded="false" aria-label="Жесты: помахать или сесть"><b><svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path d="M4.5 9V4.2a1 1 0 0 1 2 0V8M6.5 7.6V2.6a1 1 0 0 1 2 0v5M8.5 7.6V3.4a1 1 0 0 1 2 0V9M10.5 8.4V5.6a1 1 0 0 1 2 0v3.6c0 3-2 5.3-4.6 5.3-1.9 0-3-1-3.9-2.4L2.4 9.6a1 1 0 0 1 1.6-1.2L4.5 9" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg></b>жест</button><button type="button" class="mz-act" aria-label="Рассмотреть ближайший предмет"><b>◉</b>смотреть</button><button type="button" class="mz-jump" aria-label="Прыжок"><b>↑</b>прыжок</button></div><div class="mz-ctl"><div class="mz-view" role="group" aria-label="Вид камеры"><button type="button" data-v="tp" aria-pressed="true" aria-label="Вид из-за спины"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="10" cy="4" r="2.3" fill="currentColor"/><path d="M6.6 15v-4.3a3.4 3.4 0 0 1 6.8 0V15z" fill="currentColor"/><path d="M1.2 7.5l3 2.2-3 2.2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg><span class="mz-lf">из-за спины</span><span class="mz-ls">сзади</span></button><button type="button" data-v="fp" aria-pressed="false" aria-label="Вид от первого лица"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.6-4.6 7-4.6S15 8 15 8s-2.6 4.6-7 4.6S1 8 1 8z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="8" r="2.3" fill="currentColor"/></svg><span class="mz-lf">от первого лица</span><span class="mz-ls">глазами</span></button></div><button type="button" class="mz-who" aria-label="Персонаж: изменить облик"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="1.5" width="6" height="5.5" rx="1" fill="currentColor"/><path d="M3.5 15v-4.6A2.4 2.4 0 0 1 5.9 8h4.2a2.4 2.4 0 0 1 2.4 2.4V15z" fill="currentColor"/></svg><span>персонаж</span></button><button type="button" class="mz-snd" aria-pressed="true" aria-label="Звук"><svg viewBox="0 0 16 16" aria-hidden="true"></svg><span>звук</span></button><button type="button" class="mz-mus" aria-pressed="true" aria-label="Музыка" hidden><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 12.2V3.4l7-1.6v8.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="4.3" cy="12.3" r="1.9" fill="currentColor"/><circle cx="11.3" cy="10.6" r="1.9" fill="currentColor"/></svg><span>музыка</span></button><button type="button" class="mz-auth-b" aria-label="Музыка залов: панель автора" hidden><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12M2 8h8M2 12h5M12 9.5v5M9.5 12h5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span>музыка залов</span></button><button type="button" class="mz-help" aria-expanded="false" aria-controls="mz-keys" aria-label="Подсказки по управлению">?</button></div><button type="button" class="mz-fsb mz-fstop" aria-pressed="false" aria-label="На весь экран" title="На весь экран (P)"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span class="mz-lf">на весь экран</span><span class="mz-ls">экран</span></button><div class="mz-map" data-mz-open="1"><button type="button" class="mz-map-t" aria-expanded="true" aria-label="Карта залов: показать или скрыть">Карта<i aria-hidden="true">▾</i></button><canvas aria-label="Карта залов. Нажмите на зал, чтобы перейти в него" role="img"></canvas></div><div class="mz-np" hidden role="group" aria-label="Сейчас играет"><button type="button" class="mz-npt" aria-expanded="true" aria-label="Сейчас играет: показать или скрыть">♪</button><span class="mz-npn"></span><button type="button" class="mz-npb mz-npp" aria-label="Предыдущий трек">‹</button><button type="button" class="mz-npb mz-npx" aria-label="Следующий трек">›</button></div><div class="hallbar"></div></div>
    <div class="gate"><div><h3>Музей всего дорогого</h3><p>Девять залов анфиладой: от квартир, в которых неуютно, до большой галереи с дверями в супермаркет. Предметы ведут в записи.</p><button class="start" type="button">Войти</button></div></div></div>`;
  const wrap=host.querySelector(".hallwrap"),canvas=wrap.querySelector("canvas"),gate=wrap.querySelector(".gate"),hud=wrap.querySelector(".hud");
  if(WORLD){const f=WFLOOR[WORLD.floor]||WFLOOR["17"];gate.querySelector("h3").textContent="Этаж "+(WORLD.floor==="-1"?"−1":WORLD.floor)+" · "+f.name;gate.querySelector("p").textContent="Коридор с дверями в пространства посетителей. Лифт в лобби везёт на другие этажи и в музей книги.";canvas.setAttribute("aria-label","Этаж посетителей: трёхмерный коридор и комнаты");
    if(WORLD.club){gate.querySelector("h3").textContent="Клуб энтузиастов · крыло";gate.querySelector("p").textContent="Одно открытое пространство без дверей: амфитеатр, приливная, архив, портал в библиотеку. На севере — выход на берег океана и причал.";}
    if(WORLD.lib){gate.querySelector("h3").textContent="Этаж ∞ · Библиотека";gate.querySelector("p").textContent="Шестигранные залы без конца: полки, проходы в соседние залы, шахта и лестница на другие ярусы. Карты нет. В каждом томе 410 страниц случайных букв.";canvas.setAttribute("aria-label","Библиотека: шестигранные залы без конца");wrap.classList.add("mz-lib")}}
  const whereEl=hud.querySelector(".where span"),whereSm=hud.querySelector(".where small"),nearEl=hud.querySelector(".near"),bar=hud.querySelector(".hallbar"),stick=hud.querySelector(".stick"),knob=stick.querySelector("i");
  let stopped=false,raf=0,R=null;
  const stopFns=[];
  /* слушатели регистрируются через on(), чтобы stop() снял их все */
  const on=(t,type,fn,o)=>{t.addEventListener(type,fn,o);stopFns.push(()=>t.removeEventListener(type,fn,o))};
  wrap.classList.add("mz","mz-tp");injectStyle();stopFns.push(releaseStyle);
  /* этап 8, часть 2: в мирах посетителей музыка залов не предлагается */if(WORLD&&!WORLD.lib){wrap.classList.add("mz-world");stopFns.push(()=>wrap.classList.remove("mz-world"))}
  const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  /* этап 9: квартиры ветки — из данных (FLATS; для проверки — window.__MZ_FLATS). Ключи комнат не совпадают с залами */
  const FL=(Array.isArray(window.__MZ_FLATS)?window.__MZ_FLATS:FLATS).filter(f=>f&&f.id&&isFinite(f.dx)&&(f.side==="n"||f.side==="s"));
  const ROOMS_=[];const usedK=new Set([...SPEC.map(s=>s.k),BASE.k,CORR.k]);
  FL.forEach(f=>(Array.isArray(f.rooms)?f.rooms:[]).forEach(r=>{if(r&&r.k&&!usedK.has(r.k)&&r.w>=.6&&r.d>=.6){usedK.add(r.k);ROOMS_.push(r);if(!AIR[r.k])AIR[r.k]=AIR[r.air]||AIR.f1}}));
  const BRANCH_IDS=()=>[CORR.k,...ROOMS_.filter(r=>!r.mus).map(r=>r.k)];
  const BRANCH_NAME=k=>k===CORR.k?CORR.name:((ROOMS_.find(r=>r.k===k)||{}).name||"");
  const SNDK=Object.fromEntries([[CORR.k,CORR.snd],[BASE2.k,"hb"],...ROOMS_.map(r=>[r.k,r.snd||"f1"])]);
  /* подсказки: внизу справа, сворачиваются кнопкой «?» (сверху их закрывала липкая шапка сайта) */
  const helpB=hud.querySelector(".mz-help");
  const setKeys=v=>{wrap.classList.toggle("mz-keys",v);helpB.setAttribute("aria-expanded",v)};
  setKeys(lsGet("cv2_mz_keys")!=="0");
  on(helpB,"click",()=>{const v=!wrap.classList.contains("mz-keys");setKeys(v);lsSet("cv2_mz_keys",v?"1":"0")});
  /* этап 9: явная кнопка ✕ на блоке подсказок — то же состояние, что у «?» (помнится); «?» открывает снова */
  on(hud.querySelector(".mz-kx"),"click",()=>{setKeys(false);lsSet("cv2_mz_keys","0");try{helpB.focus({preventScroll:true})}catch(e){}});
  /* липкая шапка страницы: верхние элементы HUD опускаются ниже неё, когда страница прокручена к музею */
  let topQ=0;
  function updTop(){topQ=0;if(stopped)return;const rc=wrap.getBoundingClientRect();let hb=0;
    try{const x=Math.max(1,Math.min(innerWidth-2,rc.left+rc.width/2));document.elementsFromPoint(x,1).forEach(el=>{if(wrap.contains(el))return;for(let e=el;e&&e!==document.body&&e!==document.documentElement;e=e.parentElement){const ps=getComputedStyle(e).position;if(ps==="sticky"||ps==="fixed"){hb=Math.max(hb,e.getBoundingClientRect().bottom);break}}})}catch(e){}
    /* сдвиг ограничен, чтобы верхние элементы не наехали на нижние (джойстик, кнопки, полоса залов) */
    const room=rc.height-(matchMedia("(pointer:coarse)").matches?470:330);const off=wrap.classList.contains("mz-full")?0:Math.round(Math.max(0,Math.min(room,hb-rc.top)));if(off!==updTop.v){updTop.v=off;wrap.style.setProperty("--mz-top",off+"px")}}
  const qTop=()=>{if(!topQ)topQ=requestAnimationFrame(updTop)};
  on(document,"scroll",qTop,{passive:true,capture:true});on(window,"resize",qTop);stopFns.push(()=>cancelAnimationFrame(topQ));updTop();
  stopFns.push(()=>{[".mz-ctl",".mz-map",".mz-title",".mz-found",".mz-gmenu",".mz-np"].forEach(q=>{const e=hud.querySelector(q);if(e)e.remove()});wrap.classList.remove("mz-keys","mz-lite","mz-gopen");wrap.style.removeProperty("--mz-top")});
  const fail=(msg)=>{wrap.querySelectorAll(".mz-gate,.mz-cust").forEach(e=>e.remove());wrap.insertAdjacentHTML("beforeend",`<div class="hallmsg"><div><p>${msg}</p>${BOOK?`<p><button type="button" class="chip" data-mz2d>Открыть 2D-каталог</button></p>`:""}</div></div>`)};
  /* этап 57 (аудит): WebGL проверяется до заставки и выбора облика — без него сразу понятный выход в 2D */
  const glOk=(()=>{try{const c=document.createElement("canvas");return !!(window.WebGLRenderingContext&&(c.getContext("webgl2")||c.getContext("webgl")))}catch(e){return false}})();

  /* ---------- этап 3: звук — только синтез Web Audio, без файлов. Контекст создаётся жестом пользователя,
     выключатель «звук» помнится в localStorage, при скрытой вкладке и уходе из музея — тишина ---------- */
  const snd=(function(){
    const AC=window.AudioContext||window.webkitAudioContext,LEVEL=.5;
    let ctx=null,master=null,amb=null,fxb=null,enabled=lsGet("cv2_mz_snd")!=="0",hid=document.hidden,gone=false,liteA=false,suspT=0,want=null,lastCue=-1e4;
    const beds={},NB={},stat={steps:0,lands:0,cues:0,events:0,bedsMade:0};
    /* постели залов: шумы и тоны на грани слышимости; x — слой, который облегчённый режим не включает */
    const AMB={
     kv:{l:[{n:"brown",ft:"lowpass",ff:380,g:.09},{o:"sine",f:100,g:.005,lfo:[.07,.003],x:1}]},
     pr:{l:[{n:"pink",ft:"lowpass",ff:900,g:.028},{n:"brown",ft:"lowpass",ff:200,g:.04,x:1}]},
     id:{l:[{n:"white",ft:"bandpass",ff:5200,q:.4,g:.012,lfo:[.09,.006]},{n:"pink",ft:"highpass",ff:1800,q:.5,g:.009,x:1}]},
     sv:{l:[{o:"sine",f:55,g:.02,lfo:[.045,.014]},{n:"brown",ft:"lowpass",ff:140,g:.025,x:1}]},
     dv:{l:[{o:"sawtooth",f:60,ft:"lowpass",ff:160,g:.02},{o:"sine",f:120,g:.007,lfo:[.13,.003]},{n:"pink",ft:"bandpass",ff:420,q:.8,g:.03,lfo:[.11,.008],x:1}]},
     ot:{l:[{o:"sine",f:49,g:.018,lfo:[.035,.012]},{n:"brown",ft:"lowpass",ff:260,g:.03,x:1}]},
     se:{l:[{n:"brown",ft:"lowpass",ff:520,g:.08},{n:"pink",ft:"bandpass",ff:900,q:.6,g:.012,lfo:[.05,.006],x:1}]},
     n:{l:[{n:"brown",ft:"lowpass",ff:180,g:.03},{o:"sine",f:100,g:.003,x:1}],ev:{k:"drip",a:2.6,b:6.5}},
     kl:{l:[{n:"pink",ft:"bandpass",ff:700,q:.5,g:.035,lfo:[.23,.02]},{n:"pink",ft:"bandpass",ff:2400,q:.7,g:.008,lfo:[.6,.005],x:1}],ev:{k:"click",a:.5,b:2.4,x:1}},
     kr:{l:[{n:"pink",ft:"lowpass",ff:1300,q:.6,g:.03,lfo:[.04,.01]},{o:"sine",f:100,g:.004,x:1}]},
     /* «База Героев»: гул большого зала и вентиляция (низкий шум полосой, едва слышный тон, шипение воздуха) — без музыки */
     hb:{l:[{n:"brown",ft:"lowpass",ff:240,g:.085},{n:"pink",ft:"bandpass",ff:190,q:.9,g:.032,lfo:[.07,.006]},{o:"sine",f:58,g:.006,lfo:[.11,.002],x:1},{n:"pink",ft:"highpass",ff:2600,q:.4,g:.004,x:1}]},
     /* этап 9: коридор — тихий тон лестничной клетки (гулкий низ, далёкий шорох); квартира — тишина дома и едва слышный гул холодильника (100 и 150 Гц) */
     co:{l:[{n:"brown",ft:"lowpass",ff:320,g:.055},{n:"pink",ft:"bandpass",ff:520,q:.7,g:.011,lfo:[.05,.004]},{o:"sine",f:47,g:.004,lfo:[.03,.0015],x:1}]},
     f1:{l:[{n:"brown",ft:"lowpass",ff:240,g:.04},{o:"sine",f:100,g:.0032,lfo:[.017,.0012]},{o:"sine",f:150,g:.0011,x:1},{n:"pink",ft:"bandpass",ff:3200,q:.6,g:.0015,x:1}]},
     /* этап 10: «Маршала Захарова» — тише Headliner: тёплая тишина и слабый гул холодильника-колонны (50 и 100 Гц с медленным дыханием); прихожая — почти тишина */
     f2:{l:[{n:"brown",ft:"lowpass",ff:220,g:.034},{o:"sine",f:100,g:.0026,lfo:[.011,.0011]},{o:"sine",f:50,g:.0022,lfo:[.009,.0008],x:1},{n:"pink",ft:"bandpass",ff:2600,q:.6,g:.0011,x:1}]},
     f2h:{l:[{n:"brown",ft:"lowpass",ff:300,g:.03},{n:"pink",ft:"bandpass",ff:700,q:.6,g:.004,x:1}]},
     /* этап 8, часть 2: этажи посетителей — мастерская, мягкая акустика, дом, тихий холод; комната посетителя — спокойный ровный тон комнаты */
     w551:{l:[{n:"brown",ft:"lowpass",ff:300,g:.06},{n:"pink",ft:"bandpass",ff:700,q:.6,g:.01,lfo:[.07,.004],x:1}]},
     w43:{l:[{n:"pink",ft:"lowpass",ff:600,g:.03},{o:"sine",f:80,g:.003,x:1}]},
     w17:{l:[{n:"brown",ft:"lowpass",ff:260,g:.05},{o:"sine",f:100,g:.003,lfo:[.02,.001],x:1}]},
     wm1:{l:[{n:"brown",ft:"lowpass",ff:160,g:.04},{o:"sine",f:52,g:.008,lfo:[.04,.004],x:1}]},
     vr:{l:[{n:"brown",ft:"lowpass",ff:220,g:.035},{n:"pink",ft:"bandpass",ff:1200,q:.5,g:.0025,x:1}]}};
    function noiseBuf(kind){if(NB[kind])return NB[kind];const sr=ctx.sampleRate,n=sr*2,b=ctx.createBuffer(1,n,sr),d=b.getChannelData(0);let l=0,b0=0,b1=0,b2=0,pk=1e-6;
      for(let i=0;i<n;i++){const w=Math.random()*2-1;let v=w;if(kind==="brown"){l=(l+.02*w)/1.02;v=l}else if(kind==="pink"){b0=.99765*b0+w*.099;b1=.963*b1+w*.2965;b2=.57*b2+w*1.0526;v=b0+b1+b2+w*.1848}d[i]=v;if(Math.abs(v)>pk)pk=Math.abs(v)}
      /* петля без щелчка: конец плавно переходит в отрезок перед точкой петли */
      const f=Math.min(4000,n>>3);for(let i=0;i<n;i++)d[i]/=pk;for(let i=0;i<f;i++){const a=i/f;d[n-f+i]=d[n-f+i]*(1-a)+d[i]*a}b.__ls=f/sr;return NB[kind]=b}
    const kill=nodes=>nodes.forEach(nd=>{try{if(nd.stop)nd.stop()}catch(e){}try{nd.disconnect()}catch(e){}});
    function layer(bed,L){const g=ctx.createGain();g.gain.value=L.g;let src;
      if(L.n){src=ctx.createBufferSource();src.buffer=noiseBuf(L.n);src.loop=true;src.loopStart=src.buffer.__ls;src.loopEnd=src.buffer.duration;src.playbackRate.value=.94+Math.random()*.12}
      else{src=ctx.createOscillator();src.type=L.o;src.frequency.value=L.f}
      const nodes=[src,g];let node=src;if(L.ft){const fl=ctx.createBiquadFilter();fl.type=L.ft;fl.frequency.value=L.ff;fl.Q.value=L.q||.7;node.connect(fl);node=fl;nodes.push(fl)}
      node.connect(g);g.connect(bed.g);
      if(L.lfo){const lo=ctx.createOscillator(),ld=ctx.createGain();lo.frequency.value=L.lfo[0];ld.gain.value=L.lfo[1];lo.connect(ld);ld.connect(g.gain);lo.start();nodes.push(lo,ld)}
      if(L.n)src.start(ctx.currentTime,src.buffer.__ls+Math.random());else src.start();bed.layers.push({nodes,x:!!L.x})}
    function bed(k){if(beds[k])return beds[k];const D=AMB[k]||AMB[SNDK[k]];if(!D)return null;const b={k,g:ctx.createGain(),layers:[],w:0,idle:0,evT:ctx.currentTime+1+Math.random()*2};
      b.g.gain.value=0;b.g.connect(amb);D.l.forEach(L=>{if(!(L.x&&liteA))layer(b,L)});stat.bedsMade++;return beds[k]=b}
    function freeBed(b){b.layers.forEach(L=>kill(L.nodes));try{b.g.disconnect()}catch(e){}delete beds[b.k]}
    /* короткие события: огибающая без резких атак */
    function env(g,t,a,peak,d){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.setTargetAtTime(0,t+a,d/3)}
    function burst(dest,t,o){const s=ctx.createBufferSource();s.buffer=noiseBuf(o.n||"white");s.playbackRate.value=o.rate||1;const fl=ctx.createBiquadFilter();fl.type=o.ft||"bandpass";fl.frequency.value=o.f||1000;fl.Q.value=o.q||.8;
      const g=ctx.createGain();s.connect(fl);fl.connect(g);g.connect(dest);const a=o.a||.004,d=o.d||.1;env(g,t,a,o.peak,d);s.start(t,Math.random()*1.5);s.stop(t+a+d*1.8);s.onended=()=>{try{g.disconnect();fl.disconnect()}catch(e){}}}
    function tone(dest,t,o){const os=ctx.createOscillator();os.type=o.type||"sine";os.frequency.setValueAtTime(o.f,t);const a=o.a||.01,d=o.d||.3;if(o.f2)os.frequency.exponentialRampToValueAtTime(o.f2,t+a+d*.5);
      const g=ctx.createGain();os.connect(g);g.connect(dest);env(g,t,a,o.peak,d);os.start(t);os.stop(t+a+d*1.8);os.onended=()=>{try{g.disconnect()}catch(e){}}}
    function evt(kind,dest){const t=ctx.currentTime+.02;stat.events++;
      if(kind==="drip")tone(dest,t,{f:1250+Math.random()*300,f2:620,peak:.03,a:.004,d:.14});
      else{burst(dest,t,{f:3200+Math.random()*900,q:1.5,peak:.012,d:.03});if(Math.random()<.5)burst(dest,t+.07+Math.random()*.06,{f:2900,q:1.5,peak:.009,d:.03})}}
    const running=()=>!!ctx&&ctx.state==="running";
    const live=()=>running()&&enabled&&!hid&&!gone;
    function ensure(){if(ctx||gone||!AC)return ctx;try{ctx=new AC()}catch(e){ctx=null;return null}
      master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);amb=ctx.createGain();amb.connect(master);fxb=ctx.createGain();fxb.gain.value=.9;fxb.connect(master);
      ctx.onstatechange=()=>{if(running()&&want)mix(want,0)};return ctx}
    function apply(){if(!ctx||ctx.state==="closed")return;const on_=enabled&&!hid&&!gone,t=ctx.currentTime;clearTimeout(suspT);
      master.gain.cancelScheduledValues(t);
      if(on_){master.gain.setValueAtTime(master.gain.value,t);if(ctx.state!=="running")ctx.resume().catch(()=>{});master.gain.setTargetAtTime(LEVEL,t,.35)}
      else if(hid){master.gain.value=0;master.gain.setValueAtTime(0,t);ctx.suspend().catch(()=>{})}
      else{master.gain.setValueAtTime(master.gain.value,t);master.gain.setTargetAtTime(0,t,.04);suspT=setTimeout(()=>{if(ctx&&ctx.state==="running"&&!(enabled&&!hid&&!gone))ctx.suspend().catch(()=>{})},220)}}
    /* жест пользователя (вход, клик, касание, клавиша): только здесь контекст создаётся и будится */
    function gesture(){if(gone||!enabled||hid)return;if(running()&&master.gain.value>0)return;if(!ensure())return;apply()}
    function mix(W,dt){want=W;if(!live())return;const t=ctx.currentTime;Object.keys(W).forEach(k=>{if(W[k]>.001)bed(k)});
      Object.values(beds).forEach(b=>{const w=W[b.k]||0;if(Math.abs(w-b.w)>.002){b.g.gain.setTargetAtTime(w,t,.6);b.w=w}
        if(!w&&b.g.gain.value<.003){b.idle+=dt;if(b.idle>3)freeBed(b)}else b.idle=0;
        const E=(AMB[b.k]||AMB[SNDK[b.k]]).ev;if(E&&w>.05&&t>=b.evT){if(!(E.x&&liteA))evt(E.k,b.g);b.evT=t+E.a+Math.random()*(E.b-E.a)}})}
    /* шаги: тип пола задаёт окраску, бег — громче и короче; приземление — глухой удар */
    const SURF={lam:[760,1],planks:[700,.9],darkwood:[650,.9],parquet:[820,1],concrete:[1300,.8],concreteLight:[1300,.8],concreteDark:[1150,.8],stone:[1000,.9],tiles:[1700,.7],smtiles:[1800,.7],rubber:[360,.55],ctile:[1650,.75],oak:[780,1],furn:[560,.8]};
    function step(run,floor){if(!live())return;const t=ctx.currentTime+.005,sf=SURF[floor]||[900,.9],v=.9+Math.random()*.2;stat.steps++;
      burst(fxb,t,{f:sf[0]*v*(run?1.15:1),q:sf[1],peak:run?.11:.065,a:.003,d:run?.07:.1});tone(fxb,t,{f:(run?95:80)*v,peak:run?.055:.035,a:.004,d:.06})}
    function land(imp){if(!live())return;const t=ctx.currentTime+.005,k=Math.min(1,imp/5);stat.lands++;burst(fxb,t,{ft:"lowpass",f:260,q:.7,peak:.04+.14*k,a:.004,d:.2});tone(fxb,t,{f:62,f2:45,peak:.03+.1*k,a:.005,d:.18})}
    function cue(kind){if(!live())return;const t=ctx.currentTime+.01;stat.cues++;lastCue=performance.now();
      if(kind==="found"){tone(fxb,t,{f:784,peak:.035,a:.02,d:.7});tone(fxb,t+.11,{f:1175,peak:.024,a:.02,d:.8})}
      else{tone(fxb,t,{f:523,peak:.03,a:.03,d:.45});tone(fxb,t+.07,{f:659,peak:.026,a:.03,d:.5});tone(fxb,t,{type:"triangle",f:1046,peak:.005,a:.03,d:.3})}}
    function setLite(v){liteA=!!v;if(liteA)Object.values(beds).forEach(b=>{b.layers=b.layers.filter(L=>{if(L.x){kill(L.nodes);return false}return true})})}
    let btn=null;const ICON_ON='<path d="M2 6h2.6L8 3v10L4.6 10H2z" fill="currentColor"/><path d="M10.4 5.6a3.4 3.4 0 0 1 0 4.8M12.2 3.8a6 6 0 0 1 0 8.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
      ICON_OFF='<path d="M2 6h2.6L8 3v10L4.6 10H2z" fill="currentColor"/><path d="M10.5 6l4 4M14.5 6l-4 4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>';
    function ui(){if(!btn)return;btn.setAttribute("aria-pressed",String(enabled));btn.setAttribute("aria-label",enabled?"Звук включён. Выключить":"Звук выключен. Включить");btn.title=enabled?"Звук: вкл":"Звук: выкл";btn.querySelector("svg").innerHTML=enabled?ICON_ON:ICON_OFF}
    function bind(b){btn=b;ui()}
    function setOn(v){enabled=!!v;lsSet("cv2_mz_snd",enabled?"1":"0");if(enabled)gesture();else apply();ui()}
    function vis(h){hid=!!h;apply()}
    /* уход из музея: постели гаснут сразу; если только что прозвучал сигнал (открытие чата) — контекст закрывается после него */
    function close(){if(gone)return;gone=true;clearTimeout(suspT);if(!ctx)return;const c=ctx;try{amb.gain.setTargetAtTime(0,c.currentTime,.02)}catch(e){}
      const fin=()=>{try{c.close().catch(()=>{})}catch(e){}};const left=750-(performance.now()-lastCue);if(left>0&&c.state==="running")setTimeout(fin,left);else fin()}
    /* этап 6В: музыка залов идёт через тот же контекст и общий уровень; постели приглушаются, пока играет музыка (шаги — нет) */
    let duckV=1;function duck(v){if(duckV===v)return;duckV=v;if(!ctx||gone)return;try{amb.gain.setTargetAtTime(v,ctx.currentTime,.45)}catch(e){}}
    const dbg=()=>({exists:!!ctx,state:ctx?ctx.state:"none",on:enabled,hidden:hid,gone,lite:liteA,master:master?+master.gain.value.toFixed(4):0,bed:amb?+amb.gain.value.toFixed(4):0,
      beds:Object.fromEntries(Object.values(beds).map(b=>[b.k,+b.g.gain.value.toFixed(4)])),layers:Object.values(beds).reduce((a,b)=>a+b.layers.length,0),...stat,_ctx:ctx,_master:master});
    return {gesture,mix,step,land,cue,setLite,setOn,vis,close,bind,dbg,duck,ctx:()=>ctx,out:()=>master,get on(){return enabled},get gone(){return gone}};
  })();
  stopFns.push(()=>snd.close());
  snd.bind(hud.querySelector(".mz-snd"));
  on(hud.querySelector(".mz-snd"),"click",()=>snd.setOn(!snd.on));
  on(wrap,"pointerdown",()=>snd.gesture(),{capture:true});
  on(document,"visibilitychange",()=>snd.vis(document.hidden));

  /* ---------- этап 6В: музыка залов. Файлы кладёт автор в music/ (список — tracks.json, раскладка по залам — playlists.json).
     Два элемента <audio> для перекрёстного затухания, звук идёт через контекст и общий уровень «звука»; нет файлов — тишина без ошибок ---------- */
  const mus=(function(){
    const IDS=[...SPEC.map(x=>x.k),BASE.k,BASE2.k,...BRANCH_IDS()],DIR="music/",FADE=1.5,DUCK=.35;
    const FILE_RE=/^[^\/\\?#%"<>:*|]{1,120}\.(mp3|m4a|ogg|oga|wav)$/i;
    let man=null,base=null,pl=null,ok=false,mOn=lsGet("cv2_mz_music")!=="0",space=null,cur=null,hid=document.hidden,gone=false,key="",btn=null,np=null;
    const st={starts:0,switches:0,errors:0,loads:0};const decks=[];const tmr=new Set();
    const later=(f,ms)=>{const id=setTimeout(()=>{tmr.delete(id);f()},ms);tmr.add(id);return id};
    const str=(v,n)=>typeof v==="string"?v.replace(/[\u0000-\u001f]/g,"").trim().slice(0,n):"";
    function vMan(a){if(!Array.isArray(a))return null;const m=new Map();a.forEach(t=>{if(!t||typeof t!=="object")return;const f=str(t.file,130);if(!FILE_RE.test(f)||f.startsWith(".")||m.has(f))return;m.set(f,{file:f,title:str(t.title,80)||f.replace(/\.[^.]+$/,""),artist:str(t.artist,80)})});return m}
    /* раскладка: только известные залы и файлы из списка; громкость 0…1, вперемешку — да/нет, по кругу — по умолчанию да */
    function vPl(o){if(!o||typeof o!=="object"||Array.isArray(o)||!man)return null;const r={};IDS.forEach(id=>{const e=o[id]&&typeof o[id]==="object"?o[id]:{};const v=+e.volume;
      r[id]={tracks:(Array.isArray(e.tracks)?e.tracks:[]).filter(f=>typeof f==="string"&&man.has(f)).slice(0,60),volume:isFinite(v)&&e.volume!==null&&e.volume!==""?Math.max(0,Math.min(1,Math.round(v*100)/100)):.6,shuffle:e.shuffle===true,loop:e.loop!==false}});return r}
    const getJ=u=>fetch(u,{cache:"no-cache"}).then(r=>r.ok?r.json():null).catch(()=>null);
    const ready=Promise.all([getJ(DIR+"tracks.json"),getJ(DIR+"playlists.json")]).then(([t,p])=>{if(gone)return;man=vMan(t);if(!man||!man.size)return;base=vPl(p);if(!base)return;
      let own=null;try{own=vPl(JSON.parse(lsGet("cv2_mz_playlists")||"null"))}catch(e){own=null}pl=own||base;ok=true;ui();key="";sync()}).catch(()=>{});
    const sig=P=>P.tracks.join("|")+"/"+P.shuffle+"/"+P.loop;
    const shuf=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    function deck(){const el=new Audio();el.preload="auto";const d={el,g:null,src:null,c:null,space:null,P:null,order:[],i:0,fails:0,stopT:0};
      const H_={ended:()=>{if(d===cur)advance(d,1,true)},error:()=>{if(!el.getAttribute("src"))return;st.errors++;if(d!==cur)return;d.fails++;if(d.fails>=d.order.length){halt(d,0);cur=null;snd.duck(1);ui()}else advance(d,1,true)},playing:()=>{if(d===cur)d.fails=0;ui()}};
      Object.keys(H_).forEach(k=>el.addEventListener(k,H_[k]));d.off=()=>Object.keys(H_).forEach(k=>el.removeEventListener(k,H_[k]));return d}
    function wire(d){const c=snd.ctx();if(!c||c.state==="closed")return false;if(d.c===c)return true;if(d.c)return false;
      try{d.src=c.createMediaElementSource(d.el);d.g=c.createGain();d.g.gain.value=0;d.src.connect(d.g);d.g.connect(snd.out());d.c=c;return true}catch(e){return false}}
    const can=()=>ok&&mOn&&snd.on&&!hid&&!gone&&!snd.gone&&!!snd.ctx()&&snd.ctx().state!=="closed";
    function ramp(d,v,sec){if(!d.g)return;const t=d.c.currentTime,g=d.g.gain;try{g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);if(sec>0)g.linearRampToValueAtTime(v,t+sec);else g.setValueAtTime(v,t)}catch(e){}}
    function halt(d,sec){clearTimeout(d.stopT);ramp(d,0,sec);const go=()=>{if(d!==cur||!can()){try{d.el.pause()}catch(e){}}};if(sec>0)d.stopT=later(go,sec*1000+80);else{try{d.el.pause()}catch(e){}}}
    function load(d){const f=d.P.tracks[d.order[d.i]];st.loads++;d.el.src=DIR+encodeURIComponent(f);try{d.el.currentTime=0}catch(e){}}
    function play(d){const p=d.el.play();if(p&&p.catch)p.catch(()=>{})}
    function start(d,sp,P){clearTimeout(d.stopT);d.space=sp;d.P=P;d.sig=sig(P);d.order=P.shuffle?shuf(P.tracks.length):[...P.tracks.keys()];d.i=0;d.fails=0;load(d);ramp(d,0,0);play(d);ramp(d,P.volume,FADE);st.starts++}
    function advance(d,dir,auto){const n=d.order.length;if(!n)return;d.i+=dir;
      if(d.i>=n){if(auto&&!d.P.loop){halt(d,0);if(d===cur){cur=null;snd.duck(1)}ui();return}if(d.P.shuffle)d.order=shuf(n);d.i=0}if(d.i<0)d.i=n-1;load(d);if(can()&&d===cur){play(d);ramp(d,d.P.volume,auto?0:.25)}ui()}
    /* главное: что должно звучать сейчас. Вызывается при смене зала, переключателях, видимости вкладки */
    function sync(){const P=pl&&space?pl[space]:null,has=!!(P&&P.tracks.length),c=can(),k=[space,c,has?sig(P):"",has?P.volume:""].join("#");if(k===key)return;key=k;
      if(!c){if(cur){if(hid||gone||snd.gone)halt(cur,0);else halt(cur,.4)}snd.duck(1);ui();return}
      if(!has){if(cur){halt(cur,FADE);cur=null}snd.duck(1);ui();return}
      if(!decks.length)decks.push(deck(),deck());
      if(cur&&cur.space===space&&cur.sig===sig(P)){if(!wire(cur))return;cur.P=P;clearTimeout(cur.stopT);if(cur.el.paused)play(cur);ramp(cur,P.volume,.6);snd.duck(DUCK);ui();return}
      const old=cur,d=decks[0]===old?decks[1]:decks[0];if(!wire(d)){key="";return}if(old){halt(old,FADE);st.switches++}cur=d;start(d,space,P);snd.duck(DUCK);ui()}
    function want(k){if(k!==space){space=k;sync()}else if(!key)sync()}
    function setOn(v){mOn=!!v;lsSet("cv2_mz_music",mOn?"1":"0");key="";sync()}
    function vis(h){hid=!!h;key="";sync()}
    function close(){if(gone)return;gone=true;tmr.forEach(clearTimeout);tmr.clear();decks.forEach(d=>{clearTimeout(d.stopT);d.off();try{d.el.pause();d.el.removeAttribute("src");d.el.load()}catch(e){}try{d.src&&d.src.disconnect();d.g&&d.g.disconnect()}catch(e){}});cur=null;if(np)np.hidden=true}
    function apply(own){const v=vPl(own);if(!v)return false;pl=v;key="";sync();ui();return true}
    /* «сейчас играет»: название — исполнитель, назад/вперёд; на телефоне сворачивается в одну кнопку */
    function ui(){if(btn){btn.hidden=!ok;btn.setAttribute("aria-pressed",String(mOn));btn.setAttribute("aria-label",mOn?"Музыка включена. Выключить":"Музыка выключена. Включить");btn.title=mOn?"Музыка: вкл":"Музыка: выкл"}
      if(!np)return;const t=cur&&can()&&cur.P?man.get(cur.P.tracks[cur.order[cur.i]]):null;np.hidden=!t;if(!t)return;
      const nm=np.querySelector(".mz-npn");const txt=t.title+(t.artist?" — "+t.artist:"");if(nm.textContent!==txt){nm.textContent=txt;nm.title=txt}
      const multi=cur.P.tracks.length>1;np.querySelectorAll(".mz-npb").forEach(b=>b.disabled=!multi)}
    function bind(b,el){btn=b;np=el;const t=np.querySelector(".mz-npt");const setC=v=>{np.dataset.c=v?"1":"0";t.setAttribute("aria-expanded",String(!v))};
      setC(lsGet("cv2_mz_np")?lsGet("cv2_mz_np")==="1":matchMedia("(pointer:coarse)").matches);
      on_(t,"click",()=>{const v=np.dataset.c!=="1";setC(v);lsSet("cv2_mz_np",v?"1":"0")});
      on_(np.querySelector(".mz-npp"),"click",()=>{if(cur)advance(cur,-1,false)});on_(np.querySelector(".mz-npx"),"click",()=>{if(cur)advance(cur,1,false)});
      on_(btn,"click",()=>{setOn(!mOn);if(mOn)snd.gesture()});ui()}
    const on_=(t,ty,f)=>on(t,ty,f);
    const dbg=()=>({ok,on:mOn,space,hid,tracks:man?man.size:0,playing:cur?{space:cur.space,file:cur.P.tracks[cur.order[cur.i]],i:cur.i,order:cur.order.slice()}:null,
      decks:decks.map(d=>({space:d.space,paused:d.el.paused,t:+d.el.currentTime.toFixed(2),gain:d.g?+d.g.gain.value.toFixed(3):null,src:(d.el.getAttribute("src")||"").replace(DIR,"")})),bed:snd.dbg().bed,pl,...st});
    return {want,setOn,vis,close,apply,bind,dbg,ready,sync:()=>{key="";sync()},next:()=>{if(cur)advance(cur,1,false)},prev:()=>{if(cur)advance(cur,-1,false)},
      get _els(){return decks.map(d=>d.el)},get man(){return man},get base(){return base},get pl(){return pl},IDS,FILE_RE,vPl,get on(){return mOn},get ok(){return ok}};
  })();
  stopFns.push(()=>mus.close());
  mus.bind(hud.querySelector(".mz-mus"),hud.querySelector(".mz-np"));
  on(document,"visibilitychange",()=>mus.vis(document.hidden));
  on(hud.querySelector(".mz-snd"),"click",()=>mus.sync());
  /* панель автора «Музыка залов»: видна с ?author=1 в адресе или при localStorage.cv2_mz_author === "1".
     Правит раскладку, «применить» сохраняет её у автора; для всех — скачать или скопировать playlists.json и положить в music/ */
  const isAuthor=(()=>{try{if(new URLSearchParams(location.search).get("author")==="1")return true}catch(e){}return lsGet("cv2_mz_author")==="1"})();
  const auth=(function(){
    let el=null,opener=null,draft=null,docOv=null,pv=null,pvF="";const esc_=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    const NAME=k=>k===BASE.k?BASE.name:((opt.halls&&opt.halls[k])||BRANCH_NAME(k)||k);
    const tName=f=>{const t=mus.man&&mus.man.get(f);return t?t.title+(t.artist?" — "+t.artist:""):f};
    const out=()=>JSON.stringify(draft,null,2)+"\n";
    function sec(id){const P=draft[id],opts=[...mus.man.values()].map(t=>`<option value="${esc_(t.file)}">${esc_(t.title+(t.artist?" — "+t.artist:"")+" · "+t.file)}</option>`).join("");
      return `<h4>${esc_(NAME(id))} <small>${id}</small></h4><ol class="mz-alist">${P.tracks.map((f,i)=>`<li><span class="mz-atn">${esc_(tName(f))}</span><span class="mz-abts">
        <button type="button" data-a="pv" data-i="${i}" aria-pressed="${pv&&pvF===id+"/"+i}" aria-label="${esc_("Слушать: "+tName(f))}">${pv&&pvF===id+"/"+i?"стоп":"слушать"}</button>
        <button type="button" data-a="up" data-i="${i}" ${i?"":"disabled"} aria-label="${esc_("Выше: "+tName(f))}">↑</button><button type="button" data-a="dn" data-i="${i}" ${i<P.tracks.length-1?"":"disabled"} aria-label="${esc_("Ниже: "+tName(f))}">↓</button>
        <button type="button" data-a="rm" data-i="${i}" aria-label="${esc_("Убрать: "+tName(f))}">✕</button></span></li>`).join("")||`<li class="mz-aempty">без музыки</li>`}</ol>
        <div class="mz-aadd"><select aria-label="${esc_("Трек для зала «"+NAME(id)+"»")}"><option value="">— выбрать трек —</option>${opts}</select><button type="button" data-a="add">добавить</button></div>
        <div class="mz-aset"><label>громкость <input type="range" min="0" max="1" step="0.05" value="${P.volume}" data-a="vol"><output>${Math.round(P.volume*100)}%</output></label>
        <label><input type="checkbox" data-a="shuf" ${P.shuffle?"checked":""}> вперемешку</label><label><input type="checkbox" data-a="loop" ${P.loop?"checked":""}> по кругу</label></div>`}
    function redraw(id,focusSel){const s=el.querySelector(`section[data-s="${id}"]`);s.innerHTML=sec(id);if(focusSel){const f=s.querySelector(focusSel)||s.querySelector("select");try{f.focus({preventScroll:true})}catch(e){}}}
    function say(t){const m=el.querySelector(".mz-amsg");m.textContent=t}
    function stopPv(){if(pv){try{pv.pause();pv.removeAttribute("src");pv.load()}catch(e){}pv=null;const id=pvF.split("/")[0];pvF="";if(el&&id)redraw(id)}}
    function onClick(ev){const b=ev.target.closest("button");if(!b)return;const s=b.closest("section"),id=s&&s.dataset.s,a=b.dataset.a,i=+b.dataset.i;
      if(a==="close"){close();return}
      if(a==="apply"){lsSet("cv2_mz_playlists",JSON.stringify(draft));mus.apply(JSON.parse(JSON.stringify(draft)));say("Применено: так музыка звучит у вас. Для всех — скачайте или скопируйте файл.");return}
      if(a==="dl"){try{const u=URL.createObjectURL(new Blob([out()],{type:"application/json"})),x=document.createElement("a");x.href=u;x.download="playlists.json";document.body.appendChild(x);x.click();x.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);say("Файл playlists.json скачан.")}catch(e){say("Не удалось скачать файл.")}return}
      if(a==="copy"){const txt=out(),fb=()=>{const ta=el.querySelector(".mz-ata");ta.hidden=false;ta.value=txt;ta.focus();ta.select();let okc=false;try{okc=document.execCommand("copy")}catch(e){}say(okc?"Скопировано.":"Выделено ниже — скопируйте вручную.")};
        try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(()=>say("Скопировано."),fb);else fb()}catch(e){fb()}return}
      if(!id)return;const P=draft[id];
      if(a==="pv"){const k=id+"/"+i;if(pvF===k){stopPv();return}stopPv();pv=new Audio(DIRM+encodeURIComponent(P.tracks[i]));pv.volume=Math.max(.05,P.volume);pvF=k;const p_=pv.play();if(p_&&p_.catch)p_.catch(()=>{});pv.onended=()=>stopPv();redraw(id,`[data-a="pv"][data-i="${i}"]`);return}
      if(a==="up"&&i>0){[P.tracks[i-1],P.tracks[i]]=[P.tracks[i],P.tracks[i-1]];stopPv();redraw(id,`[data-a="up"][data-i="${i-1}"]`)}
      else if(a==="dn"&&i<P.tracks.length-1){[P.tracks[i+1],P.tracks[i]]=[P.tracks[i],P.tracks[i+1]];stopPv();redraw(id,`[data-a="dn"][data-i="${i+1}"]`)}
      else if(a==="rm"){P.tracks.splice(i,1);stopPv();redraw(id,`[data-a="rm"][data-i="${Math.min(i,P.tracks.length-1)}"]`)}
      else if(a==="add"){const v=s.querySelector("select").value;if(v&&mus.man.has(v)&&P.tracks.length<60){P.tracks.push(v);redraw(id,'[data-a="add"]')}}}
    function onInput(ev){const t=ev.target,s=t.closest("section");if(!s)return;const P=draft[s.dataset.s];
      if(t.dataset.a==="vol"){P.volume=Math.max(0,Math.min(1,Math.round(+t.value*100)/100));t.nextElementSibling.textContent=Math.round(P.volume*100)+"%"}
      else if(t.dataset.a==="shuf")P.shuffle=t.checked;else if(t.dataset.a==="loop")P.loop=t.checked}
    function onKey(ev){if(ev.key==="Escape"){ev.preventDefault();ev.stopPropagation();close();return}
      if(ev.key==="Tab"){const f=[...el.querySelectorAll("button,input,select,textarea")].filter(e=>!e.disabled&&e.offsetParent!==null);const i=f.indexOf(document.activeElement);
        if(ev.shiftKey&&i<=0){ev.preventDefault();f[f.length-1].focus()}else if(!ev.shiftKey&&i===f.length-1){ev.preventDefault();f[0].focus()}}ev.stopPropagation()}
    function open(from){if(el||stopped)return;opener=from||null;if(!mus.ok){mus.ready.then(()=>{if(mus.ok)open(from)});return}
      draft=JSON.parse(JSON.stringify(mus.pl));el=document.createElement("div");el.className="mz-auth mz-cust";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","mz-auth-t");
      el.innerHTML=`<div class="mz-cbox mz-abox"><div class="mz-ahead"><h3 id="mz-auth-t">Музыка залов</h3><button type="button" class="mz-ax" data-a="close" aria-label="Закрыть">✕</button></div>
        <p class="mz-anote">Сайт статический: «применить» меняет музыку только у вас. Чтобы её услышали все, скачайте playlists.json и замените им файл в папке music/ репозитория.</p>
        <div class="mz-asecs">${mus.IDS.map(id=>`<section data-s="${id}" aria-label="${esc_(NAME(id))}">${sec(id)}</section>`).join("")}</div>
        <textarea class="mz-ata" hidden readonly aria-label="Текст playlists.json"></textarea><p class="mz-amsg" role="status" aria-live="polite"></p>
        <div class="mz-cbtns"><button type="button" data-a="dl">Скачать playlists.json</button><button type="button" data-a="copy">Скопировать</button><button type="button" class="mz-cdone" data-a="apply">применить</button></div></div>`;
      document.body.appendChild(el);docOv=document.documentElement.style.overflow;document.documentElement.style.overflow="hidden";
      el.addEventListener("click",onClick);el.addEventListener("input",onInput);el.addEventListener("change",onInput);el.addEventListener("keydown",onKey);el.addEventListener("keyup",e=>e.stopPropagation());
      try{el.querySelector(".mz-ax").focus({preventScroll:true})}catch(e){}}
    function close(){if(!el)return;stopPv();el.remove();el=null;document.documentElement.style.overflow=docOv||"";const b=opener&&opener.isConnected?opener:canvas;try{b.focus({preventScroll:true})}catch(e){}}
    stopFns.push(()=>{stopPv();if(el){el.remove();el=null;document.documentElement.style.overflow=docOv||""}});
    return {open,close,get isOpen(){return !!el},get draft(){return draft},out,get preview(){return pv?{file:pvF,paused:pv.paused}:null}};
  })();
  const DIRM="music/";
  {const ab=hud.querySelector(".mz-auth-b");if(isAuthor){ab.hidden=false;on(ab,"click",ev=>auth.open(ev.currentTarget))}else ab.remove()}
  wrap.__mzm={mus,auth};
  /* ---------- этап 6Б: персонаж. При первом входе — панель облика (до передачи управления); потом — кнопка «персонаж» в HUD.
     Облик хранится в cv2_mz_look; превью — отдельный маленький рендерер, только пока панель открыта ---------- */
  const custReduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let look=lookParse(lsGet("cv2_mz_look"));const hadLook=!!look;if(!look)look=lookCopy(LOOK_DEF.m);
  let onLook=null;/* build() подставляет пересборку своей фигуры */
  const curLook=()=>look;/* в build() имя look занято поворотом камеры */
  const cust=(function(){
    const NAMES={hat:"Головной убор",top:"Верх",bot:"Низ",shoe:"Обувь",hair:"Волосы",skin:"Кожа"};
    let el=null,opener=null,first=false,pv=null,docOv=null,made=0,freed=0;
    if(lsGet("cv2_mz_author")==="1")window.__mzAuthor=true;let touched=false;
    let avSel=(()=>{const v=lsGet("cv2_mz_av");if(window.__mzAuthor&&lsGet("cv2_mz_av_pick")!=="1"&&v!=="cube")return "w08.vh.8888888888";if(v==="cube")return v;const q=avPartsOf(v);if(q&&!(q.h==="vh"&&!window.__mzAuthor))return avPartsStr(q);return window.__mzAuthor?"w08.vh.8888888888":(look.p==="f"?"f01.f01.8888888888":"m08.m08.8888888888")})(),tab="ready",hpv=null,lastReal=null;
    const esc_=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    function html(){const row=k=>`<div class="mz-cline"><span class="mz-clab" id="mz-cl-${k}">${NAMES[k]}</span><div class="mz-csw" role="group" aria-labelledby="mz-cl-${k}">`+
        (k==="hat"?`<button type="button" class="mz-cnone" data-k="hat" data-v="" aria-label="Без головного убора" title="Без головного убора">без</button>`:"")+
        PAL[k].map(([h,n])=>`<button type="button" class="mz-cs" data-k="${k}" data-v="${h}" style="--c:#${h}" aria-label="${esc_(NAMES[k]+": "+n)}" title="${esc_(n)}"></button>`).join("")+
        (k==="skin"?"":`<label class="mz-cpick" title="Свой цвет"><input type="color" data-k="${k}" aria-label="${esc_("Свой цвет: "+NAMES[k].toLowerCase())}"></label>`)+`</div></div>`;
      return `<div class="mz-cbox"><div class="mz-chead"><h3 id="mz-cust-t">Ваш персонаж</h3><p>Выберите, каким вас увидят другие посетители: реалистичным человеком или схематичной фигурой. Изменить можно в любой момент кнопкой «персонаж».</p></div>
        <div class="mz-ckind" role="radiogroup" aria-label="Вид персонажа"><button type="button" role="radio" data-kind="real"><b>Реалистичный человек</b><small>объёмная модель с движениями, гардероб и лицо</small></button><button type="button" role="radio" data-kind="cube"><b>Схематичная фигура</b><small>как раньше: квадратики и прямоугольники, свои цвета</small></button></div>
        <div class="mz-ctabs" role="tablist"><button type="button" role="tab" data-tab="ready">Готовые</button><button type="button" role="tab" data-tab="wear">Гардероб</button><button type="button" role="tab" data-tab="face">Лицо</button></div>
        <div class="mz-cpane" data-pane="ready"><div class="mz-cppl" role="group" aria-label="Готовые люди">${(window.__mzAuthor?[["w08.vh","Виталий"]]:[]).concat(AV_UI).map(([k,n])=>`<button type="button" class="mz-cav" data-av="${k}" aria-label="${esc_(n)}" title="${esc_(n)}"><img src="vendor/av/th/${k.split(".").pop()}.jpg" alt="" loading="lazy"></button>`).join("")}<button type="button" class="mz-cav mz-ccube" data-av="cube" aria-label="Кубическая фигура со своими цветами" title="Кубическая фигура со своими цветами">куб</button></div></div>
        <div class="mz-cpane" data-pane="wear" hidden><p class="mz-cnote">Одежда — с любым лицом того же пола.</p><div class="mz-cppl" role="group" aria-label="Гардероб">${AV_WEAR.map(([k,n])=>`<button type="button" class="mz-cav" data-wear="${k}" aria-label="${esc_(n)}" title="${esc_(n)}"><img src="vendor/av/th/${k}.jpg" alt="" loading="lazy"></button>`).join("")}</div></div>
        <div class="mz-cpane" data-pane="face" hidden><div class="mz-cppl" role="group" aria-label="Лицо и волосы">${AV_HEAD.filter(a=>a[0]!=="vh"||window.__mzAuthor).map(([k,n])=>`<button type="button" class="mz-cav" data-head="${k}" aria-label="${esc_(n)}" title="${esc_(n)}"><img src="vendor/av/th/${k}.jpg" alt="" loading="lazy"></button>`).join("")}</div>
          <div class="mz-cfaces">${AV_FACE.map(([k,n],i)=>`<label class="mz-cfr"><span>${n}</span><input type="range" min="1" max="15" step="1" data-face="${i}" aria-label="${esc_(n)}"></label>`).join("")}<button type="button" class="mz-cfreset">Сбросить лицо</button></div></div>
        <p class="mz-cnote mz-cwhy"></p>
        <div class="mz-cmain"><div class="mz-cprev"><canvas aria-hidden="true"></canvas><canvas class="mz-chum" aria-hidden="true" hidden></canvas><img class="mz-cbig" alt="" hidden></div><div class="mz-copts">
        <div class="mz-cseg" role="group" aria-label="Фигура"><button type="button" data-p="m">мужской</button><button type="button" data-p="f">женский</button></div>
        <div class="mz-cseg mz-cfem" role="group" aria-label="Юбка или брюки"><button type="button" data-b="s">юбка</button><button type="button" data-b="p">брюки</button></div>
        <label class="mz-cchk mz-cfem"><input type="checkbox" data-t="1"> хвост</label></div></div>
        <div class="mz-crows">${LOOK_KEYS.map(row).join("")}</div>
        <div class="mz-cbtns"><button type="button" class="mz-crand">Случайно</button><button type="button" class="mz-cdone">Готово</button></div></div>`}
    function sync(){if(!el)return;const L=look;const cube=avSel==="cube",q=avPartsOf(avSel);if(q)lastReal=avSel;
      el.querySelectorAll("[data-kind]").forEach(b=>b.setAttribute("aria-checked",String((b.dataset.kind==="cube")===cube)));el.querySelector(".mz-ctabs").hidden=cube;if(cube)el.querySelectorAll("[data-pane]").forEach(p=>p.hidden=true);
      el.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.tab===tab)));if(!cube)el.querySelectorAll("[data-pane]").forEach(p=>p.hidden=p.dataset.pane!==tab);
      el.querySelectorAll("[data-av]").forEach(b=>{const v=b.dataset.av,qq=avPartsOf(v);b.setAttribute("aria-pressed",String(v===avSel||(!!qq&&!!q&&qq.b===q.b&&qq.h===q.h&&q.f.every(x=>x===8))))});
      el.querySelectorAll("[data-wear]").forEach(b=>{b.setAttribute("aria-pressed",String(!!q&&b.dataset.wear===q.b));b.disabled=!!q&&avSex(b.dataset.wear)!==avSex(q.h)});
      el.querySelectorAll("[data-head]").forEach(b=>{b.setAttribute("aria-pressed",String(!!q&&b.dataset.head===q.h));b.disabled=!!q&&avSex(b.dataset.head)!==avSex(q.b)});
      el.querySelectorAll("[data-face]").forEach(i=>{i.value=q?q.f[+i.dataset.face]:8;i.disabled=!q});
      const why=el.querySelector(".mz-cwhy");why.textContent=cube?"Схематичная фигура — её вид и цвета настраиваются ниже.":tab==="wear"?"Одежду другого пола сначала меняйте вместе с лицом: выберите лицо на вкладке «Лицо».":tab==="face"?"Ползунки меняют форму лица. Середина — как у модели.":"Человек — объёмная модель с движениями. Гардероб и лицо меняются на соседних вкладках.";
      const big=el.querySelector(".mz-cbig"),cv=el.querySelector(".mz-cprev canvas"),hc=el.querySelector(".mz-chum");cv.style.display=cube?"":"none";
      if(!cube&&!hpv&&window.__mzHumPreview){hc.hidden=false;hpv=window.__mzHumPreview(hc);if(!hpv)hc.hidden=true}
      if(!cube&&hpv){hpv.set(avSel,tab==="face");big.hidden=true;hc.hidden=false}else{hc.hidden=true;big.hidden=cube;if(!cube&&q)big.src="vendor/av/th/"+q.h+".jpg"}
      el.querySelectorAll(".mz-copts,.mz-crows").forEach(e=>e.classList.toggle("mz-coff",!cube));
      el.querySelectorAll("[data-p]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.p===L.p)));
      el.querySelectorAll("[data-b]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.b===L.b)));
      el.querySelector("[data-t]").checked=L.t==="t";el.querySelectorAll(".mz-cfem").forEach(e=>e.hidden=L.p!=="f");
      el.querySelectorAll(".mz-cs,.mz-cnone").forEach(b=>{const k=b.dataset.k,on_=k==="hat"&&b.dataset.v===""?L.h==="n":(L.c[k]===b.dataset.v&&(k!=="hat"||L.h==="h"));b.setAttribute("aria-pressed",String(on_))});
      el.querySelectorAll('input[type="color"]').forEach(i=>{const k=i.dataset.k;i.value="#"+L.c[k];const own=!PAL[k].some(p=>p[0]===L.c[k])&&(k!=="hat"||L.h==="h");i.parentNode.classList.toggle("on",own)});
      prevSet()}
    function setP(p){if(p===look.p)return;const D=LOOK_DEF[p];look={p,b:D.b,t:D.t,h:D.h,c:Object.assign({},look.c,{hair:look.c.hair})};if(p==="m"){look.b="p";look.t="n";look.h="h"}sync()}
    function rnd(){const r=a=>a[Math.floor(Math.random()*a.length)];const p=Math.random()<.5?"m":"f";const c={};LOOK_KEYS.forEach(k=>c[k]=r(PAL[k])[0]);
      if(avSel!=="cube"){const sx=p==="f"?"f":"m",W=AV_WEAR.filter(a=>avSex(a[0])===sx),Hh=AV_UI.filter(a=>avSex(a[0])===sx);avSel=r(W)[0]+"."+r(Hh)[0]+"."+Array.from({length:10},()=>(5+Math.floor(Math.random()*7)).toString(16)).join("")}look={p,b:p==="f"?(Math.random()<.5?"s":"p"):"p",t:p==="f"&&Math.random()<.35?"t":"n",h:Math.random()<(p==="m"?.75:.35)?"h":"n",c};sync()}
    /* превью: та же фигура, медленный поворот (при «меньше движения» — неподвижно) */
    function prevStart(){const c=el&&el.querySelector(".mz-cprev canvas");if(!c)return;
      (window.THREE_READY||Promise.resolve(!!window.THREE)).then(ok=>{const T=window.THREE;if(!ok||!T||!el||pv||stopped)return;
        let R2;try{R2=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true})}catch(e){return}made++;
        R2.setPixelRatio(Math.min(2,devicePixelRatio||1));const S2=new T.Scene(),cam2=new T.PerspectiveCamera(30,1,.1,20);cam2.position.set(0,1.05,4.1);cam2.lookAt(0,.92,0);
        S2.add(new T.HemisphereLight(0xffffff,0x555049,.9));const dl=new T.DirectionalLight(0xffffff,.55);dl.position.set(2,3,4);S2.add(dl);
        const kit=figKit(T,null);pv={R:R2,S:S2,cam:cam2,kit,fig:null,raf:0,ang:Math.PI-.5,t0:performance.now()};prevSet();
        const loop=now=>{if(!pv)return;const w=c.clientWidth||120,h=c.clientHeight||150;if(c.width!==Math.round(w*R2.getPixelRatio())||c.height!==Math.round(h*R2.getPixelRatio())){R2.setSize(w,h,false);cam2.aspect=w/h;cam2.updateProjectionMatrix()}
          if(!custReduce)pv.ang=Math.PI-.5+(now-pv.t0)/1000*.7;if(pv.fig)pv.fig.rotation.y=pv.ang;R2.render(S2,cam2);pv.raf=requestAnimationFrame(loop)};pv.raf=requestAnimationFrame(loop)})}
    function prevSet(){if(!pv)return;if(pv.fig){pv.S.remove(pv.fig);pv.fig.userData.fig.mats.forEach(m=>m.dispose())}const f=pv.kit.figure(null,look);const u=f.userData.fig;u.armL.rotation.z=-.08;u.armR.rotation.z=.08;pv.fig=f;pv.S.add(f)}
    function prevStop(){if(hpv){hpv.stop();hpv=null}if(!pv)return;cancelAnimationFrame(pv.raf);if(pv.fig)pv.fig.userData.fig.mats.forEach(m=>m.dispose());pv.kit.dispose();try{pv.R.dispose();pv.R.forceContextLoss&&pv.R.forceContextLoss()}catch(e){}pv=null;freed++}
    const focusables=()=>[...el.querySelectorAll("button,input,[tabindex]")].filter(e=>!e.disabled&&e.offsetParent!==null);
    function onKey(ev){if(ev.key==="Escape"){ev.preventDefault();ev.stopPropagation();close(true);return}
      if(ev.key==="Tab"){const f=focusables();if(!f.length)return;const i=f.indexOf(document.activeElement);if(ev.shiftKey&&(i<=0)){ev.preventDefault();f[f.length-1].focus()}else if(!ev.shiftKey&&i===f.length-1){ev.preventDefault();f[0].focus()}}
      ev.stopPropagation()}
    function open(isFirst,from){if(el||stopped)return;touched=false;first=!!isFirst;opener=from||null;
      el=document.createElement("div");el.className="mz-cust";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","mz-cust-t");el.innerHTML=html();
      document.body.appendChild(el);docOv=document.documentElement.style.overflow;document.documentElement.style.overflow="hidden";
      el.addEventListener("keydown",onKey);el.addEventListener("keyup",ev=>ev.stopPropagation());
      el.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;if(b.dataset.kind||b.dataset.av||b.dataset.wear||b.dataset.head||b.classList.contains("mz-cfreset")||b.classList.contains("mz-crand"))touched=true;
        if(b.dataset.kind){avSel=b.dataset.kind==="cube"?"cube":(lastReal||(window.__mzAuthor?"w08.vh.8888888888":(look.p==="f"?"f01.f01.8888888888":"m08.m08.8888888888")));if(avSel!=="cube")tab="ready";sync()}
        else if(b.dataset.tab){tab=b.dataset.tab;if(avSel==="cube"&&tab!=="ready")avSel=look.p==="f"?"f01.f01.8888888888":"m08.m08.8888888888";sync()}
        else if(b.dataset.av){const qq=avPartsOf(b.dataset.av);avSel=qq?avPartsStr(qq):"cube";sync()}
        else if(b.dataset.wear){const q=avPartsOf(avSel);if(q&&avSex(b.dataset.wear)===avSex(q.h)){q.b=b.dataset.wear;avSel=avPartsStr(q);sync()}}
        else if(b.dataset.head){const q=avPartsOf(avSel);if(q&&avSex(b.dataset.head)===avSex(q.b)){q.h=b.dataset.head;avSel=avPartsStr(q);sync()}}
        else if(b.classList.contains("mz-cfreset")){const q=avPartsOf(avSel);if(q){q.f=q.f.map(()=>8);avSel=avPartsStr(q);sync()}}
        else if(b.dataset.p)setP(b.dataset.p);else if(b.dataset.b){look.b=b.dataset.b;sync()}
        else if(b.dataset.k){const k=b.dataset.k;if(k==="hat"&&b.dataset.v===""){look.h="n"}else{look.c[k]=b.dataset.v;if(k==="hat")look.h="h"}sync()}
        else if(b.classList.contains("mz-crand"))rnd();else if(b.classList.contains("mz-cdone"))close(true)});
      el.addEventListener("change",ev=>{const i=ev.target;if(i.dataset.t){look.t=i.checked?"t":"n";sync()}});
      el.addEventListener("input",ev=>{const i=ev.target;if(i.dataset.face!=null){touched=true;const q=avPartsOf(avSel);if(q){q.f[+i.dataset.face]=Math.max(1,Math.min(15,+i.value|0));avSel=avPartsStr(q);if(hpv)hpv.set(avSel,true)}return}if(i.type==="color"&&/^#[0-9a-f]{6}$/i.test(i.value)){look.c[i.dataset.k]=i.value.slice(1).toLowerCase();if(i.dataset.k==="hat")look.h="h";sync()}});
      sync();prevStart();const f=el.querySelector('[data-p][aria-pressed="true"]')||el.querySelector(".mz-cdone");try{f.focus({preventScroll:true})}catch(e){}}
    function close(save){if(!el)return;prevStop();el.remove();el=null;document.documentElement.style.overflow=docOv||"";
      if(save){lsSet("cv2_mz_look",lookStr(look));if(touched){lsSet("cv2_mz_av",avSel);lsSet("cv2_mz_av_pick","1")}if(onLook)onLook(look)}
      const back=opener&&opener.isConnected?opener:canvas;try{back.focus({preventScroll:true})}catch(e){}}
    stopFns.push(()=>{if(el){prevStop();el.remove();el=null;document.documentElement.style.overflow=docOv||""}});
    return {open,close,get isOpen(){return !!el},_ang:()=>pv&&pv.fig?+pv.fig.rotation.y.toFixed(4):null,dbg:()=>({open:!!el,preview:!!pv,made,freed,look:lookStr(look),fig:pv&&pv.fig?{look:pv.fig.userData.fig.look,hair:pv.fig.userData.fig.parts.hair.length,skirt:!!pv.fig.userData.fig.parts.skirt,tail:!!pv.fig.userData.fig.parts.tail,cap:pv.fig.userData.fig.parts.cap.length,top:"#"+pv.fig.userData.fig.M.top.color.getHexString()}:null})}
  })();
  wrap.__mzc=cust;
  /* этап 44: свой человек начинает грузиться сразу, ещё на заставке: файлы ложатся в кэш браузера, и при входе он появляется почти сразу */
  try{if(!/[?&]av=0/.test(location.search)){const v=lsGet("cv2_mz_av");if(v!=="cube"){const au=lsGet("cv2_mz_author")==="1",pk=lsGet("cv2_mz_av_pick")==="1";let p=(v&&(pk||!au)?v:(au?"w08.vh":(look.p==="f"?"f01":"m08"))).split(".");const b=AVD[p[0]],h=AVD[p[1]||p[0]];
    const U=["vendor/fflate.min.js?v=1","vendor/FBXLoader.js?v=1","vendor/SkeletonUtils.js?v=1","vendor/av/anims.json?v=2"];[b,h].forEach(D=>{if(!D)return;U.push("vendor/av/"+D.f+".fbx?v=1","vendor/av/"+(D.body||D.t+"_body_color.jpg"),"vendor/av/"+D.t+"_body_normal.jpg","vendor/av/"+(D.head||D.t+"_head_color.jpg"),"vendor/av/"+D.t+"_head_normal.jpg");if(D.op)U.push("vendor/av/"+(D.opx||D.t+"_opacity_color.png")+"?v=2")});
    setTimeout(()=>[...new Set(U)].forEach(u=>fetch(u).catch(()=>{})),300)}}}catch(e){}
  on(hud.querySelector(".mz-who"),"click",ev=>cust.open(false,ev.currentTarget));
  let started=false;
  /* вход: при первом визите — панель облика (управление получает холст после «Готово»), иначе сразу в музей */
  /* этап 14: пока заставка, HUD на телефоне скрыт (CSS .mz-gated); после входа 3D-окно целиком между шапкой и панелью вкладок */
  wrap.classList.add("mz-gated");
  gate.querySelector("button").onclick=()=>{gate.remove();wrap.classList.remove("mz-gated");if(!glOk){fail("Этот браузер не запускает трёхмерные залы (WebGL выключен или не поддерживается). Все залы и предметы есть в 2D-каталоге.");return}started=true;snd.gesture();if(hadLook)canvas.focus({preventScroll:true});else cust.open(true);
    try{if(!document.fullscreenElement&&matchMedia("(max-width:600px)").matches)wrap.scrollIntoView({block:"nearest"});else if(hadLook)canvas.focus()}catch(e){}boot()};
  /* этап 8, часть 2: после лифта (или по просьбе хозяина страницы) — сразу внутрь, без заставки */
  const carry=CARRY&&Date.now()-CARRY.at<10000?CARRY:null;CARRY=null;if(opt.autostart||carry)setTimeout(()=>{if(!stopped&&gate.isConnected)gate.querySelector("button").onclick()},0);
  function boot(){
    (window.THREE_READY||Promise.resolve(!!window.THREE)).then(ok=>{if(stopped)return;if(!ok||!window.THREE){fail("Трёхмерная библиотека не загрузилась. Залы доступны в каталоге.");return}try{build(window.THREE)}catch(err){console.error(err);fail("Браузер не смог запустить трёхмерные залы (WebGL). Предметы доступны в каталоге.")}})
  }
  function build(T){
    R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});R.setPixelRatio(Math.min(1.6,devicePixelRatio));
    const S=new T.Scene();S.background=new T.Color(0x0b0c0e);S.fog=new T.Fog(0x0b0c0e,18,46);
    const cam=new T.PerspectiveCamera(62,1,.05,200);cam.rotation.order="YXZ";
    const hemi=new T.HemisphereLight(0xffffff,0x3a3530,.55);S.add(hemi);
    const amb=new T.AmbientLight(0xffffff,.18);S.add(amb);
    const lights=[0,1,2].map(()=>{const l=new T.PointLight(0xffffff,0.9,16,1.6);S.add(l);return l});
    const texCache={};
    const tex=(name,base,rep)=>{const key=name+base+rep;if(texCache[key])return texCache[key];const c=TEX[name](base);const t=new T.CanvasTexture(c);t.__name=name;t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=4;t.__avg=null;t.__cb=[];const u=opt.texUrl&&opt.texUrl(name);
      if(u){const im=new Image();im.onload=()=>{if(stopped)return;t.image=im;t.needsUpdate=true;
        /* средний цвет фотографической текстуры: по нему стена получает задуманный цвет зала */
        try{const d=cnv(16,16,g=>g.drawImage(im,0,0,16,16)).getContext("2d").getImageData(0,0,16,16).data;let a=[0,0,0];for(let i=0;i<d.length;i+=4){a[0]+=d[i];a[1]+=d[i+1];a[2]+=d[i+2]}t.__avg=a.map(v=>v/256);t.__cb.forEach(f=>f())}catch(e){}};im.src=u}return texCache[key]=t};
    /* поверхности залов: несветящийся материал + «запечённый» свет в цветах вершин (без карт теней и лишних ламп) */
    const bmat=o=>new T.MeshBasicMaterial(Object.assign({vertexColors:true},o));
    const tintMat=(m,t,hex)=>{const want=new T.Color(hex);const ap=()=>{const a=t.__avg;if(!a){m.color.setRGB(1,1,1);return}const f=(w,v)=>Math.max(.2,Math.min(1.6,w*255/Math.max(8,v)));m.color.setRGB(f(want.r,a[0]),f(want.g,a[1]),f(want.b,a[2]))};ap();t.__cb.push(ap);return m};
    const sg=n=>Math.max(1,Math.ceil(n/2.4)),surf=[],contacts=[];
    /* найденные предметы: общий список сайта (cv2_found, его ведёт app.js при открытии предмета) + свой ключ музея */
    if(BOOK&&Array.isArray(opt.objs))opt.objs=opt.objs.filter(o=>o.h!=="n");
    const OBJ_IDS=new Set(opt.objs.map(o=>o.id)),OBJ_H=Object.fromEntries(opt.objs.map(o=>[o.id,o.h])),TOT={};opt.objs.forEach(o=>TOT[o.h]=(TOT[o.h]||0)+1);
    const readIds=k=>{try{const v=JSON.parse(localStorage.getItem(k)||"[]");return Array.isArray(v)?v:[]}catch(e){return []}};
    const foundS=new Set([...readIds("cv2_found"),...readIds("cv2_mz_found")].filter(id=>OBJ_IDS.has(id)));
    const plaques={};
    const mat=(c,o={})=>new T.MeshLambertMaterial(Object.assign({color:c},o));
    const clickable=[],floors=[],blockers=[],walk=[],anim=[];
    const add=(m,x,y,z)=>{m.position.set(x,y,z);S.add(m);return m};
    const camBlock=[];/* то, сквозь что камера третьего лица не проходит */
    /* этап 9: у любого препятствия есть верх — видимая верхняя поверхность, и на неё можно встать, если туда забраться (прыжком, со ступеньки).
       Препятствие держит по горизонтали, пока ступни ниже его верха больше чем на ступеньку. Не встать никогда (верх = ∞, флаг "ns"): стены,
       перегородки, стекло, двойники, ограждения, витрины со стеклом и постаменты с экспонатами. Подвешенное (люстра, вытяжка, верхние шкафы,
       перемычка проёма) имеет низ: под ним проходят, если над головой хватает места. b = [x0,x1,z0,z1, верх для опоры (∞ — нельзя), низ (0 — стоит на полу), верх] */
    const LOW_TOP=.7;
    const block=(x0,x1,z0,z1,top,ns,bot)=>{const t=top==null?Infinity:+(+top).toFixed(3);blockers.push([x0,x1,z0,z1,ns===true||ns==="ns"?Infinity:t,bot>0?+(+bot).toFixed(3):0,t])};
    const box=(w,h,d,m,x,y,z,blk)=>{const me=add(new T.Mesh(new T.BoxGeometry(w,h,d),m),x,y,z);if(blk){block(x-w/2,x+w/2,z-d/2,z+d/2,y+h/2,blk==="ns");if(h>1.2)camBlock.push(me)}return me};
    const cyl=(r1,r2,h,m,x,y,z,seg=24)=>add(new T.Mesh(new T.CylinderGeometry(r1,r2,h,seg),m),x,y,z);
    const shadowTex=new T.CanvasTexture(cnv(128,128,(g)=>{const gr=g.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,"rgba(0,0,0,.55)");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.fillRect(0,0,128,128)}));
    const contact=(x,z,w,d)=>{const p=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));p.rotation.x=-Math.PI/2;p.position.set(x,.012,z);S.add(p);contacts.push(p)};
    const imgOnto=(c,url)=>{if(!url)return;const im=new Image();im.onload=()=>{const g=c.getContext("2d"),W=c.width,H=c.height,s=Math.max(W/im.width,H/im.height),w=im.width*s,h=im.height*s;g.drawImage(im,(W-w)/2,(H-h)/2,w,h);if(c.__tex)c.__tex.needsUpdate=true};im.src=url};
    const PAINT=opt.paint||{};const pick_=(k,i)=>{const a=PAINT[k]||[];return a.length?a[i%a.length]:null};
    /* этап 12: оформление залов. HS — проверенные стили; HSS — поверхности (стены, пол, потолок) зала для замены материала; hsP_(k) — у зала свои картины (прежние картины зала не строятся) */
    /* этап 13: ветки залов автора в музее книги (место проверено: не пересекают залы и друг друга; неверное — не строится) */
    const XHL=[];if(BOOK&&opt.lift){{const ip=SPEC.findIndex(x=>x.k==="pr");if(ip>=0)XHL.push({i:ip,wall:"w",a:-39.3-1.5,b:-39.3+1.5,h:3.4})}const ik=SPEC.findIndex(x=>x.k==="kl");if(ik>=0){const c=ZS[ik][0]-5.1;XHL.push({i:ik,wall:"w",a:c-1.3,b:c+1.3,h:3.0})}}
    /* этап 53: колодец — в отдельной тёмной комнате за проёмом в правой стене «Святилища» */
    {const is=SPEC.findIndex(x=>x.k==="sv");if(BOOK&&is>=0){const zc=(ZS[is][0]+ZS[is][1])/2;XHL.push({i:is,wall:"e",a:zc-1,b:zc+1,h:2.8})}}
    /* этап 50: «База Героев» уходит вбок — проём (фасад) в правой стене зала «bg» */
    {const ib=SPEC.findIndex(x=>x.k==="bg");if(BOOK&&ib>=0){const oz=ZS[ib][0]-13.5;XHL.push({i:ib,wall:"e",a:oz+(545-690)*BGK,b:oz+(728-690)*BGK,h:3.45})}}
    const ABR=[];if(BOOK)(opt.branches||[]).forEach(s=>{const g=brGeo(s);if(g&&!brClash(g,ABR).length)ABR.push(g)});
    const HS=BOOK?hsValid(opt.hallStyles):{},HSS=[],HS_T={};Object.keys(HS).forEach(k=>{const l=HS[k].light;if(l)HS_T[k]=l==="warm"?[1.06,.97,.84]:l==="cool"?[.88,.96,1.08]:"n"});
    const hsSlot=(k,part,mesh,face)=>{if(HS[k]&&HS[k][part])HSS.push({k,part,mesh,face:face==null?-1:face})},hsP_=k=>!!(HS[k]&&HS[k].paintings);
/* картины и тексты под светом зала получают немного самосвечения: в тёмных залах они остаются читаемыми */
const textPlane=(c,w,h,x,y,z,ry=0,basic=true)=>{const t=new T.CanvasTexture(c);c.__tex=t;const m=new T.Mesh(new T.PlaneGeometry(w,h),basic?new T.MeshBasicMaterial({map:t}):new T.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:AIR[HALLZ[hallAt(z)].k].em}));m.position.set(x,y,z);m.rotation.y=ry;if(!c.__nosign)S.add(m);return m};/* этап 53: таблички-указатели (nosign) не ставятся */

    /* залы */
    let z=0;const HALLZ=[];
    (BOOK?SPEC:[]).forEach((s,i)=>{
      const z0=z,z1=z-s.D,H=s.tall?8.5:(s.k==="pr"||s.k==="sv"||s.k==="dv"?4.6:4.2),A=AIR[s.k];HALLZ.push({...s,z0,z1,H,cz:(z0+z1)/2,pools:[]});
      const fl=new T.Mesh(new T.PlaneGeometry(HW*2,s.D,sg(HW*2),sg(s.D)),bmat({map:tex(s.floor,"",[HW/2,s.D/4])}));fl.rotation.x=-Math.PI/2;fl.position.set(0,0,(z0+z1)/2);S.add(fl);floors.push(fl);surf.push(fl);
      /* этап 60: потолок — фотография штукатурки в цвете зала, а не ровная заливка */const ctx_=tex("plaster","",[HW/2.2,s.D/4.4]);const ce=new T.Mesh(new T.PlaneGeometry(HW*2,s.D,sg(HW*2),sg(s.D)),tintMat(bmat({map:ctx_}),ctx_,s.ceil));surf.push(ce);hsSlot(s.k,"floor",fl);hsSlot(s.k,"ceil",ce);
      /* светильники на потолке: светящиеся панели + пятна света под ними */
      if(!s.tall&&s.k!=="sv"){const wide=s.k==="kl"||s.k==="id"||s.k==="n";const fx=new T.MeshBasicMaterial({color:s.k==="dv"?0x7FE0C8:s.k==="n"?0x2A1614:s.k==="ot"?0xFFCB8E:wide?0xF7FAFF:0xFFF1D6}),fxR=new T.MeshBasicMaterial({color:0xFF5A3C});
        for(let q=0;q<Math.floor(s.D/5);q++)[-3.5,3.5].forEach((xx,j)=>{const red=s.k==="kl"&&(q+j)%2===0;const f=new T.Mesh(new T.PlaneGeometry(wide?2.2:.7,wide?.35:.7),red?fxR:fx);f.rotation.x=Math.PI/2;f.position.set(xx,H-.01,z0-2.5-q*5);S.add(f);
          if(s.k!=="n")HALLZ[i].pools.push({x:xx,z:z0-2.5-q*5,r:A.r,w:A.fw||1,c:red?[.85,.16,.08]:null,lc:red?0xFF8A70:null})})}
      ce.rotation.x=Math.PI/2;ce.position.set(0,H,(z0+z1)/2);S.add(ce);
      const wm=bmat({map:tex(s.tex,s.wall,[s.D/3,H/3])});tintMat(wm,wm.map,s.wall);
      const base=mat(0x1d1a17);
      /* боковые стены: проёмы — в коридор квартир (левая стена «Квартир», этап 9), в «Базу» (правая стена «Предметов», этап 6/11) и в ветки залов автора (этап 13);
         стена с проёмами — куски и перемычки, UV — как у целой стены */
      ["w","e"].forEach(wn=>{const g=wn==="e"?1:-1,hl=[];if(i===0&&wn==="w")hl.push([CORR.DZ-CORR.DW,CORR.DZ+CORR.DW,CORR.DH]);if(i===BASE_HALL&&wn==="e"&&!NOBASE)hl.push([BASE.DZ-BASE.DW,BASE.DZ+BASE.DW,BASE.DH]);
        ABR.forEach(q=>{if(q.i===i&&q.wall===wn)hl.push([q.c-BR_DW/2,q.c+BR_DW/2,BR_DH])});XHL.forEach(q=>{if(q.i===i&&q.wall===wn)hl.push([q.a,q.b,q.h])});hl.sort((p,q)=>p[0]-q[0]);
        if(!hl.length){const wl=new T.Mesh(new T.PlaneGeometry(s.D,H,sg(s.D),Math.max(4,sg(H))),wm);wl.rotation.y=-g*Math.PI/2;wl.position.set(g*HW,H/2,(z0+z1)/2);S.add(wl);
          camBlock.push(wl);surf.push(wl);hsSlot(s.k,"wall",wl);box(.04,.16,s.D,base,g*(HW-.02),.08,(z0+z1)/2);return}
        const pc=(za,zb,ya,yb)=>{const L=zb-za,hh=yb-ya,gg=new T.PlaneGeometry(L,hh,sg(L),Math.max(2,sg(hh))),uv=gg.attributes.uv;
          for(let q=0;q<uv.count;q++)uv.setXY(q,(g<0?z0-zb:za-z1)/s.D+uv.getX(q)*L/s.D,ya/H+uv.getY(q)*hh/H);
          const p=new T.Mesh(gg,wm);p.rotation.y=-g*Math.PI/2;p.position.set(g*HW,(ya+yb)/2,(za+zb)/2);S.add(p);camBlock.push(p);surf.push(p);hsSlot(s.k,"wall",p)};
        let a=z1;hl.forEach(([ha,hb,hh])=>{if(ha>a){pc(a,ha,0,H);box(.04,.16,ha-a,base,g*(HW-.02),.08,(a+ha)/2)}pc(ha,hb,hh,H);a=Math.max(a,hb)});
        if(z0>a){pc(a,z0,0,H);box(.04,.16,z0-a,base,g*(HW-.02),.08,(a+z0)/2)}});
      /* перегородка в конце зала с проёмом */
      const pm=bmat({map:tex(s.tex,s.wall,[2,H/3])});tintMat(pm,pm.map,s.wall);const endFull=i===SPEC.length-1;
      if(endFull&&opt.lift){[-1,1].forEach(sgn=>{const w=HW-1.5;const p=new T.Mesh(new T.BoxGeometry(w,H,.3,sg(w),Math.max(4,sg(H)),1),pm);p.position.set(sgn*(1.5+w/2),H/2,z1);S.add(p);camBlock.push(p);surf.push(p);hsSlot(s.k,"wall",p,4)});
        const lint=new T.Mesh(new T.BoxGeometry(3,H-3,.3,2,2,1),pm);lint.position.set(0,3+(H-3)/2,z1);S.add(lint);camBlock.push(lint);surf.push(lint);hsSlot(s.k,"wall",lint,4);const fr=mat(0x2a241f);box(.12,3,.36,fr,-1.5,1.5,z1);box(.12,3,.36,fr,1.5,1.5,z1);box(3.2,.12,.36,fr,0,3,z1);
        textPlane(textCanvas("Супермаркет","",{nosign:1,w:512,h:96,ts:40,pad:24,bg:"#141619",fg:"#E9EDF0",font:"Golos Text, sans-serif"}),1.6,.3,0,3.35,z1+.16);walk.push([-1.1,1.1,z1-.6,z1+.6])}
      else if(endFull){const e=new T.Mesh(new T.PlaneGeometry(HW*2,H,sg(HW*2),Math.max(4,sg(H))),pm);e.position.set(0,H/2,z1);S.add(e);camBlock.push(e);surf.push(e);hsSlot(s.k,"wall",e)}
      else{const nH=Math.max(H,HALLZ[i]?H:H);[-1,1].forEach(sgn=>{const w=HW-1.5;const p=new T.Mesh(new T.BoxGeometry(w,nH,.3,sg(w),Math.max(4,sg(nH)),1),pm);p.position.set(sgn*(1.5+w/2),nH/2,z1);S.add(p);camBlock.push(p);surf.push(p);hsSlot(s.k,"wall",p,4);hsSlot(SPEC[i+1].k,"wall",p,5)});
        const lint=new T.Mesh(new T.BoxGeometry(3,nH-3,.3,2,2,1),pm);lint.position.set(0,3+(nH-3)/2,z1);S.add(lint);camBlock.push(lint);surf.push(lint);hsSlot(s.k,"wall",lint,4);hsSlot(SPEC[i+1].k,"wall",lint,5);
        const fr=mat(0x2a241f);box(.12,3,.36,fr,-1.5,1.5,z1);box(.12,3,.36,fr,1.5,1.5,z1);box(3.2,.12,.36,fr,0,3,z1);
        /* табличка следующего зала */
        textPlane(textCanvas(opt.halls[SPEC[i+1].k],"",{nosign:1,w:512,h:96,ts:40,pad:24,bg:"#141619",fg:"#E9EDF0",font:"Golos Text, sans-serif"}),1.6,.3,0,3.35,z1+.16)}
      if(i===0){const hl=ABR.filter(q=>q.i===0&&q.wall==="s").map(q=>[q.c-BR_DW/2,q.c+BR_DW/2,BR_DH]).sort((p,q)=>p[0]-q[0]);
        const pc=(xa,xb,ya,yb)=>{const L=xb-xa,hh=yb-ya,gg=new T.PlaneGeometry(L,hh,sg(L),Math.max(hl.length?2:4,sg(hh))),uv=gg.attributes.uv;
          if(hl.length)for(let q=0;q<uv.count;q++)uv.setXY(q,(HW-xb)/(2*HW)+uv.getX(q)*L/(2*HW),ya/H+uv.getY(q)*hh/H);
          const e=new T.Mesh(gg,pm);e.rotation.y=Math.PI;e.position.set((xa+xb)/2,(ya+yb)/2,z0);S.add(e);camBlock.push(e);surf.push(e);hsSlot(s.k,"wall",e)};
        let a=-HW;hl.forEach(([ha,hb,hh])=>{if(ha>a)pc(a,ha,0,H);pc(ha,hb,hh,H);a=hb});if(HW>a)pc(a,HW,0,H)}
      walk.push([-HW+.45,HW-.45,z1+.45,z0-.45]);if(!endFull)walk.push([-1.1,1.1,z1-.6,z1+.6]);
      /* название зала на стене у входа */
      textPlane(textCanvas(opt.halls[s.k]||(s.k==="bg"?"База Героев":""),s.sub,{nosign:1,w:1024,h:300,ts:64,bs:30,pad:40,bg:/^(sv|dv|ot|n|kr)$/.test(s.k)?"#141619":"#FFFFFF",fg:/^(sv|dv|ot|n|kr)$/.test(s.k)?"#E9EDF0":"#16191D",fg2:"#8A939B"}),2.4,.7,-HW+.02,2.3,z0-2.2,Math.PI/2);
      z=z1;
    });
    /* — этап 6: «База Героев»: поверхности (пол, ковролин входной зоны, потолок, четыре стены с проёмом), проход, обход — */
    const baseSurf=[];
    BOOK&&(function(){const B=BASE,W=B.x1-B.x0,D=B.z0-B.z1,H=B.H,cx=(B.x0+B.x1)/2,cz=(B.z0+B.z1)/2;
      HALLZ.push({k:"hb",side:true,bz:BZ,sub:"",floor:"rubber",D,z0:B.z0,z1:B.z1,x0:B.x0,x1:B.x1,H,cz,cx,pools:[]});
      /* UV в метрах: текстура повторяется по метру (резина, ковролин) или по три метра (штукатурка) */
      const pl=(w,h,m,uvk)=>{const g=new T.PlaneGeometry(w,h,sg(w),Math.max(2,sg(h))),uv=g.attributes.uv;for(let q=0;q<uv.count;q++)uv.setXY(q,uv.getX(q)*w/uvk,uv.getY(q)*h/uvk);const me=new T.Mesh(g,m);S.add(me);baseSurf.push(me);surf.push(me);return me};
      const CX=12.6;/* граница ковролина и резины */
      const fr=pl(B.x1-CX,D,bmat({map:tex("rubber","",[1,1])}),1);fr.rotation.x=-Math.PI/2;fr.position.set((CX+B.x1)/2,0,cz);floors.push(fr);
      const fc=pl(CX-B.x0,D,bmat({map:tex("carpet","",[1,1])}),1);fc.rotation.x=-Math.PI/2;fc.position.set((B.x0+CX)/2,0,cz);floors.push(fc);
      const ce=pl(W,D,bmat({color:new T.Color(0x2B2E34)}),3);ce.rotation.x=Math.PI/2;ce.position.set(cx,H,cz);hsSlot("hb","floor",fr);hsSlot("hb","floor",fc);hsSlot("hb","ceil",ce);
      const wm=bmat({map:tex("plaster","#B7BDC3",[1,1])});tintMat(wm,wm.map,"#B7BDC3");
      const wall=(w,h,x,y,z,ry)=>{const m=pl(w,h,wm,3);m.rotation.y=ry;m.position.set(x,y,z);camBlock.push(m);hsSlot("hb","wall",m);return m};
      wall(W,H,cx,H/2,B.z0,Math.PI);wall(W,H,cx,H/2,B.z1,0);
      /* этап 10: в восточной стене — проём в «Базу Б» (два куска и перемычка) */
      {const C2=BASE2,ea=C2.DZ-C2.DW,eb=C2.DZ+C2.DW;wall(B.z0-eb,H,B.x1,H/2,(B.z0+eb)/2,-Math.PI/2);wall(ea-B.z1,H,B.x1,H/2,(ea+B.z1)/2,-Math.PI/2);wall(eb-ea,H-C2.DH,B.x1,(C2.DH+H)/2,C2.DZ,-Math.PI/2)}
      const da=B.DZ-B.DW,db=B.DZ+B.DW;wall(B.z0-db,H,B.x0,H/2,(B.z0+db)/2,Math.PI/2);wall(da-B.z1,H,B.x0,H/2,(da+B.z1)/2,Math.PI/2);wall(db-da,H-B.DH,B.x0,(B.DH+H)/2,B.DZ,Math.PI/2);
      walk.push([B.x0+.45,B.x1-.45,B.z1+.45,B.z0-.45]);if(!NOBASE)walk.push([HW-.7,B.x0+.7,B.DZ-B.DW+.42,B.DZ+B.DW-.42])})();
    /* — этап 10: «База Б» — вторая арена за восточной стеной «Базы А»: пол из резиновых плит, тёмный открытый потолок, стены расписаны
       на холсте (синие и серые зигзаги с белым контуром, надпись «БАЗА [Б]»; южная стена — сиреневая), проём из «А», обход — */
    const IB2=BOOK?HALLZ.length:-99,base2Surf=[],B2TEX=[];
    BOOK&&(function(){const B=BASE2,W=B.x1-B.x0,D=B.z0-B.z1,H=B.H,cx=(B.x0+B.x1)/2,cz=(B.z0+B.z1)/2;
      HALLZ.push({k:B.k,side:true,bz:BZ,base2:true,sub:"",floor:"rubber",D,z0:B.z0,z1:B.z1,x0:B.x0,x1:B.x1,H,cz,cx,pools:[],name:B.name,spawn:{x:B.x0+1.3,z:B.DZ,yaw:-Math.PI/2}});
      const pl=(w,h,m,uvk)=>{const g=new T.PlaneGeometry(w,h,sg(w),Math.max(2,sg(h))),uv=g.attributes.uv;if(uvk)for(let q=0;q<uv.count;q++)uv.setXY(q,uv.getX(q)*w/uvk,uv.getY(q)*h/uvk);const me=new T.Mesh(g,m);S.add(me);base2Surf.push(me);surf.push(me);return me};
      const fl=pl(W,D,bmat({map:tex("rubber","",[1,1])}),1);fl.rotation.x=-Math.PI/2;fl.position.set(cx,0,cz);floors.push(fl);
      const ce=pl(W,D,bmat({color:new T.Color(0x1E2025)}),3);ce.rotation.x=Math.PI/2;ce.position.set(cx,H,cz);
      /* роспись стены — холст по метрам (≈100 px/м) */
      const PXM=100,BL="#2B62C9",GR="#C8CCD2",WH="#F4F6F8";
      const zig=(Wm,o)=>cnv(Math.min(2048,Math.round(Wm*PXM)),512,(g,w,h)=>{const sx=w/Wm,sy=h/H,Y=m=>h-m*sy,X=m=>m*sx;g.fillStyle=BL;g.fillRect(0,0,w,h);
        /* серая полоса-молния: верх и низ — ломаные, контур белый, параллельная тонкая белая линия */
        const n=Math.max(2,Math.round(Wm/3.2)),pts=[];for(let i=0;i<=n;i++){const xm=i*Wm/n,up=(i+o.ph)%2;pts.push([xm,up?3.5:1.9])}
        const band=(off,th)=>{g.beginPath();pts.forEach(([xm,ym],i)=>{const x=X(xm),y=Y(ym+off);i?g.lineTo(x,y):g.moveTo(x,y)});for(let i=pts.length-1;i>=0;i--){const [xm,ym]=pts[i];g.lineTo(X(xm),Y(ym+off-th))}g.closePath()};
        band(0,1.45);g.fillStyle=GR;g.fill();g.lineJoin="miter";g.strokeStyle=WH;g.lineWidth=11;g.stroke();
        g.beginPath();pts.forEach(([xm,ym],i)=>{const x=X(xm),y=Y(ym+.32);i?g.lineTo(x,y):g.moveTo(x,y)});g.lineWidth=6;g.stroke();
        /* вложенные «шевроны»-рамки (как на фото) */
        (o.chev||[]).forEach(([xm,ym,sz])=>{g.save();g.translate(X(xm),Y(ym));g.rotate(Math.PI/4);g.strokeStyle=WH;g.lineWidth=9;g.strokeRect(-sz*sx/2,-sz*sx/2,sz*sx,sz*sx);g.lineWidth=5;g.strokeRect(-sz*sx/3,-sz*sx/3,sz*sx*2/3,sz*sx*2/3);g.restore()});
        /* верх у потолка — тёмная полоса, низ — серый цоколь */
        g.fillStyle="#2A2C31";g.fillRect(0,0,w,Y(4.55));g.fillStyle="#9EA3AA";g.fillRect(0,Y(.12),w,h);
        if(o.label){const lx=X(o.label[0]),ly=Y(o.label[1]);g.font="700 46px Golos Text, Arial, sans-serif";const tw=g.measureText(o.label[2]).width;
          g.fillStyle=GR;g.fillRect(lx-tw/2-30,ly-40,tw+60,74);g.strokeStyle=WH;g.lineWidth=6;g.strokeRect(lx-tw/2-30,ly-40,tw+60,74);g.fillStyle=BL;g.textAlign="center";g.textBaseline="middle";g.fillText(o.label[2],lx,ly-2)}
        noise(g,w,h,6)});
      const lilac=Wm=>cnv(Math.min(2048,Math.round(Wm*PXM)),512,(g,w,h)=>{const sy=h/H,Y=m=>h-m*sy;g.fillStyle="#B391DD";g.fillRect(0,0,w,h);g.fillStyle="#C4A9E6";g.fillRect(0,Y(3.1),w,Y(2.9)-Y(3.1));
        g.fillStyle="#2A2C31";g.fillRect(0,0,w,Y(4.55));g.fillStyle="#8E86A0";g.fillRect(0,Y(.12),w,h);noise(g,w,h,6)});
      const tmat=c=>{const t=new T.CanvasTexture(c);t.anisotropy=4;B2TEX.push(t);return bmat({map:t})};
      /* стена с проёмами: куски с UV — своей долей холста */
      const wallT=(L,x,z,ry,m,holes)=>{const pcs=[];let a=0;(holes||[]).forEach(hh=>{pcs.push([a,hh.a,0,H]);pcs.push([hh.a,hh.b,hh.h,H]);a=hh.b});pcs.push([a,L,0,H]);
        pcs.forEach(([a,b,y0,y1])=>{const l=b-a,hh=y1-y0;if(l<.01||hh<.01)return;const g=new T.PlaneGeometry(l,hh,sg(l),Math.max(2,sg(hh))),uv=g.attributes.uv;
          for(let q=0;q<uv.count;q++)uv.setXY(q,(a+uv.getX(q)*l)/L,(y0+uv.getY(q)*hh)/H);const me=new T.Mesh(g,m);const mid=(a+b)/2-L/2,c=Math.cos(ry),sn=Math.sin(ry);
          me.position.set(x+mid*c,(y0+y1)/2,z-mid*sn);me.rotation.y=ry;S.add(me);base2Surf.push(me);surf.push(me);camBlock.push(me)})};
      wallT(W,cx,B.z0,Math.PI,tmat(zig(W,{ph:0,chev:[[3.2,2.6,1.2],[15.6,2.4,1.0]]})));
      wallT(D,B.x1,cz,-Math.PI/2,tmat(zig(D,{ph:1,label:[D/2,4.05,"БАЗА [Б]"],chev:[[2.2,2.7,.9]]})));
      wallT(W,cx,B.z1,0,tmat(lilac(W)));
      /* западная стена (из «А»): проём; доля холста отсчитывается от северного края (u растёт к югу — вправо для смотрящего изнутри) */
      wallT(D,B.x0,cz,Math.PI/2,tmat(zig(D,{ph:0,chev:[[10.6,2.6,.9]]})),[{a:B.z0-(B.DZ+B.DW),b:B.z0-(B.DZ-B.DW),h:B.DH}]);
      walk.push([B.x0+.45,B.x1-.45,B.z1+.45,B.z0-.45]);walk.push([BASE.x1-.75,B.x0+.75,B.DZ-B.DW+.42,B.DZ+B.DW-.42]);
      block(BASE.x1,B.x0,B.DZ-B.DW,B.DZ+B.DW,4.2,"ns",B.DH);/* перемычка проёма */
      stopFns.push(()=>B2TEX.forEach(t=>t.dispose()))})();
    /* — этап 9: ветка у «Квартир»: коридор и комнаты квартир из данных (FL). Здесь — пространства (место в HALLZ, прямоугольник, свет),
       пол с текстурой, обход, проёмы и перемычки; стены, двери и мебель собираются ниже, в обстановке (PROPS.kit с системой координат комнаты) — */
    const IC=HALLZ.length,LINKS=new Set(),PORT=[],BR={rooms:[],closed:[],surf:[],labels:[]};
    const link=(a,b)=>{LINKS.add(a+"-"+b);LINKS.add(b+"-"+a)};if(BOOK){link(BASE_HALL,IB);link(IB,IB2)}
    if(BOOK)PORT.push({a:IB,b:IB2,ax:"x",at:BASE2.xm,c:BASE2.DZ,w:BASE2.DW});
    /* система координат комнаты: x — поперёк (от −w/2 слева, если смотреть от двери), z — вглубь (0 у двери, −d у дальней стены) */
    const frameP=(F,x,z)=>{const c=Math.round(Math.cos(F.rot)),s=Math.round(Math.sin(F.rot));return [F.ox+x*c+z*s,F.oz-x*s+z*c]};
    const rectW=(F,x0,z0,x1,z1)=>{const a=frameP(F,x0,z0),b=frameP(F,x1,z1);return [Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1])]};
    BOOK&&(function(){const C=CORR,W=C.x1-C.x0,D=C.z0-C.z1,wt=C.wallT;
      HALLZ.push({k:C.k,side:true,branch:"c",sub:"",floor:C.floor,D:W,z0:C.z0,z1:C.z1,x0:C.x0,x1:C.x1,H:C.H,cz:(C.z0+C.z1)/2,cx:(C.x0+C.x1)/2,
        pools:CORR.lamps.map(x=>({x,z:(C.z0+C.z1)/2,r:1.9,w:1})).concat([{x:C.x0+.4,z:(C.z0+C.z1)/2,r:1.6,w:.7,c:[.3,.32,.34]}]),
        name:C.name,short:C.short,spawn:{x:C.x1-3.4,z:C.DZ,yaw:Math.PI/2},hit:[C.x0-1,C.xm,C.z1-wt/2,C.z0+wt/2]});
      link(0,IC);PORT.push({a:0,b:IC,ax:"x",at:C.xm,c:C.DZ,w:C.DW});
      const flr=(w,d,cx,cz,rot,name,rep,hi)=>{const g=new T.PlaneGeometry(w,d,Math.max(2,Math.ceil(w/.6)),Math.max(2,Math.ceil(d/.6)));const m=new T.Mesh(g,bmat({map:tex(name,"",rep)}));
        m.rotation.set(-Math.PI/2,rot,0,"YXZ");m.position.set(cx,0,cz);S.add(m);floors.push(m);surf.push(m);BR.surf.push({hi,m});return m};
      flr(W,D,(C.x0+C.x1)/2,(C.z0+C.z1)/2,0,C.floor,[W/2.4,D/2.4],IC);
      /* порог проёма из «Квартир»: пол в толще стены, иначе на стыке видна щель */
      if(-HW-C.x1>.01){const tw=-HW-C.x1+.06;flr(tw,C.DW*2,(C.x1+(-HW))/2,C.DZ,0,C.floor,[tw/2.4,C.DW*2/2.4],IC).position.y=.002}
      walk.push([C.x0+.4,C.x1-.4,C.z1+.4,C.z0-.4]);walk.push([C.x1-.7,-HW+.7,C.DZ-C.DW+.42,C.DZ+C.DW-.42]);
      block(C.x1,-HW,C.DZ-C.DW,C.DZ+C.DW,4.2,"ns",C.DH);/* перемычка проёма из «Квартир» */
      /* комната: место по двери (из коридора — сторона и dx квартиры; из другой комнаты — её дверь в стене l/r/b), пространство, пол, обход, проём */
      function addRoom(f,r,F,from){const hi=HALLZ.length,w=r.w,d=r.d,rc=rectW(F,-w/2,0,w/2,-d),sp=frameP(F,r.dox||0,-Math.min(3.4,d*.36));
        const pools=(r.lights||[]).map(L=>{const p=frameP(F,L.x,L.z);return Object.assign({},L,{x:p[0],z:p[1]})});
        HALLZ.push({k:r.k,side:true,branch:"r",room:r,flat:f,F,floor:r.floor||"oak",D:d,x0:rc[0],x1:rc[1],z0:rc[3],z1:rc[2],H:r.H||2.8,cz:(rc[2]+rc[3])/2,cx:(rc[0]+rc[1])/2,
          pools,name:r.name,short:r.short||r.name,spawn:{x:sp[0],z:sp[1],yaw:F.rot},hit:[rc[0]-wt/2,rc[1]+wt/2,rc[2]-wt/2,rc[3]+wt/2]});
        const R_={r,f,hi,F,holes:{d:[],l:[],r:[],b:[]},closed:[]};BR.rooms.push(R_);link(from.hi,hi);
        /* проём, через который вошли: дыра в стене с дверью (z=0), обход сквозь толщу стены, перемычка, переход света */
        const dox=r.dox||0,dw=r.dw||.9,dh=r.dh||2.1;R_.holes.d.push({a:dox-dw/2,b:dox+dw/2,h:dh,entry:1});
        const pr=rectW(F,dox-dw/2+.2,.6,dox+dw/2-.2,-.55);walk.push([pr[0],pr[1],pr[2],pr[3]]);
        const ln=rectW(F,dox-dw/2,wt,dox+dw/2,0);block(ln[0],ln[1],ln[2],ln[3],4.2,"ns",dh);
        const pc=frameP(F,dox,wt/2),ax=Math.abs(Math.round(Math.sin(F.rot)))?"x":"z";PORT.push({a:from.hi,b:hi,ax,at:ax==="x"?pc[0]:pc[1],c:ax==="x"?pc[1]:pc[0],w:dw/2});
        flr(w,d,(rc[0]+rc[1])/2,(rc[2]+rc[3])/2,F.rot,r.floor||"oak",[w/2.4,d/2.4],hi);
        walk.push([rc[0]+.22,rc[1]-.22,rc[2]+.22,rc[3]-.22]);
        /* двери в стенах комнаты: to — соседняя комната той же квартиры (её дверь совпадает с этой), null — закрытая скрытая дверь */
        (r.doors||[]).forEach(dr=>{const nx=(f.rooms||[]).find(q=>q&&q.k===dr.to&&q!==r&&!BR.rooms.some(B=>B.r.k===q.k)&&ROOMS_.includes(q));
          if(!nx){R_.closed.push(dr);return}
          /* этап 48: дверь может быть и в стене входа («d»): комната за ней разворачивается назад */const phi=dr.wall==="l"?Math.PI/2:dr.wall==="r"?-Math.PI/2:dr.wall==="d"?Math.PI:0,pL=dr.wall==="l"?[-w/2-wt,dr.at]:dr.wall==="r"?[w/2+wt,dr.at]:dr.wall==="d"?[dr.at,wt]:[dr.at,-d-wt];
          const cp=Math.round(Math.cos(phi)),spp=Math.round(Math.sin(phi)),ndx=nx.dox||0,o2=[pL[0]-ndx*cp,pL[1]+ndx*spp],ow=frameP(F,o2[0],o2[1]);
          R_.holes[dr.wall].push({a:dr.at-(dr.w||.9)/2,b:dr.at+(dr.w||.9)/2,h:dr.h||2.1});
          addRoom(f,Object.assign({},nx,{dox:ndx,dw:dr.w||nx.dw||.9,dh:dr.h||nx.dh||2.1,nolf:dr.leaf===false}),{ox:ow[0],oz:ow[1],rot:F.rot+phi},{hi})})}
      FL.forEach(f=>{const r=(Array.isArray(f.rooms)?f.rooms:[]).find(q=>q&&ROOMS_.includes(q));const n=f.side==="n";
        if(!r){BR.closed.push(f);return}
        const F={ox:n?f.dx+(r.dox||0):f.dx-(r.dox||0),oz:n?C.z0+wt:C.z1-wt,rot:n?Math.PI:0};f.__open=r;addRoom(f,r,F,{hi:IC})})})();
    /* ---------- этап 8, часть 2: этажи посетителей (мир WORLD) и расстановка предметов в 3D.
       Мир этажа: лобби с лифтом, коридор с дверями по очереди слева и справа, за каждой дверью — комната из настроек пространства (server/SPACES.md).
       Стены, пол и потолок комнаты — собственные фотографии владельца (повторять как обои / растянуть как фото), без них — заданный цвет;
       картинки грузятся, когда посетитель подходит к двери, и освобождаются, когда он далеко. Предметы: «картина на стене» — рамка на высоте глаз
       с табличкой; «предмет на постаменте» — постамент, наклонная карточка с изображением и табличка. Нет картинки или не загрузилась —
       нейтральная карточка с названием (ничего не выдумываем взамен). Тот же движок, что у музея книги: фигура, камеры, управление, чат, карта ---------- */
    let MPX=0,WID=WORLD?"f:"+WORLD.floor:"";
    /* этап 20: этаж ∞ — библиотека как мир того же движка (геометрия и счёт адресов — в babel.js) */
    /* этап 38: библиотека живёт и внутри музея книги — за крылом клуба, без загрузки. LBX — её состояние; LB — оно же, пока человек в библиотеке (вне её — null) */
    let LOX=0,LOZ=0;const LBEMB=!WORLD&&!!opt.lift&&!!(window.Babel&&window.Babel.geo);const LBE={q:0,r:0,L:0};
    const LBX=(WORLD&&WORLD.lib||LBEMB)&&window.Babel&&window.Babel.geo?{G:window.Babel.geo,q:0,r:0,L:0,oy:0,cells:new Map(),climb:null,rail:null,railCool:false,seen:new Set(),sk:"",near:false,book:null,ui:null,dlg:null,lamp:null,dust:null}:null;let LB=WORLD&&WORLD.lib?LBX:null;
    /* этап 27: супермаркет — отдельный мир того же движка: большой зал, ряды с товаром, холодильники, касса */
    /* этап 35: супермаркет и крыло клуба — часть музея книги, без перехода и загрузки. EZ — их системы координат (поворот кратен 90°) */
    const EZ=(function(){if(WORLD||!opt.lift)return null;const ik=SPEC.findIndex(x=>x.k==="kl"),ir=SPEC.findIndex(x=>x.k==="kr");if(ik<0||ir<0)return null;
      return {mk:{ox:0,oz:ZS[ir][1]-.35,rot:0},cl:{ox:-HW-.3,oz:ZS[ik][0]-5.1,rot:Math.PI/2},fz:{x0:23.3,x1:51.3,z0:ZS[ir][1]-.35-60+13,z1:ZS[ir][1]-.35-60-13,c:ZS[ir][1]-.35-60,ir}}})();
    const ezW=(z,x,zz)=>{if(!z)return [x,zz];const c=Math.round(Math.cos(z.rot)),s_=Math.round(Math.sin(z.rot));return [z.ox+x*c+zz*s_,z.oz-x*s_+zz*c]};
    const ezL=(z,X,Z)=>{if(!z)return [X,Z];const c=Math.round(Math.cos(z.rot)),s_=Math.round(Math.sin(z.rot)),dx=X-z.ox,dz=Z-z.oz;return [dx*c-dz*s_,dx*s_+dz*c]};
    const ezR=(z,r)=>{const a=ezW(z,r[0],r[2]),b=ezW(z,r[1],r[3]);return [Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1])]};
    const locP=z=>{if(!z)return P;const l=ezL(z,P.x,P.z);return {x:l[0],z:l[1],y:P.y,yaw:P.yaw-z.rot}};
    const MK=(WORLD&&WORLD.market)||EZ?{ez:EZ&&EZ.mk,emb:!!EZ,W:46,L:78,H:6.2,rects:[],cards:[],dlg:null}:null;
    /* ---------- этап 30–31: крыло Клуба энтузиастов (WORLD.club) — одно общее пространство без дверей.
       Зоны отличаются полом, светом и подвесными табличками: галерея ядра, предбанник, амфитеатр с лекциями, приливная,
       архив протоколов, «Двадцать минут», пожертвования, портал в Вавилонскую библиотеку. За северным проёмом — берег океана. ---------- */
    const CLR=[
     {k:"cor",name:"Круг ядра",x0:-8,x1:8,z0:0,z1:-24,fl:"concreteDark",c:[.9,.75,.5]},
     {k:"hub",name:"Предбанник",x0:-8,x1:8,z0:-24,z1:-38,fl:"tiles"},
     {k:"lec",name:"Амфитеатр",x0:-27,x1:-8,z0:-20,z1:-44,fl:"planks"},
     {k:"srv",name:"Приливная",x0:8,x1:23,z0:-22,z1:-42,fl:"concreteDark",c:[.1,.3,.35]},
     {k:"arc",name:"Архив протоколов",x0:-6,x1:2,z0:-38,z1:-52,fl:"parquet"},
     {k:"tw",name:"Двадцать минут",x0:-6,x1:2,z0:-52,z1:-63,fl:"darkwood",c:[.6,.45,.25]},
     {k:"don",name:"Пожертвования",x0:-27,x1:-6,z0:-44,z1:-63,fl:"oak"},
     {k:"lib",name:"Проход в библиотеку",x0:-27,x1:-20,z0:-8,z1:-16,fl:"stone"},
     {k:"bch",name:"Берег океана",x0:-40,x1:40,z0:-64,z1:-96,beach:1},
     {k:"pier",name:"Причал «Океан»",x0:-1,x1:1,z0:-96,z1:-132,beach:1}];
    const CLB={x0:-27,x1:23,z0:0,z1:-64,H:6.4};
    const CL=(WORLD&&WORLD.club)||EZ?{ez:EZ&&EZ.cl,emb:!!EZ,rooms:CLR,cards:[],leds:[],slides:[],sl:0,t:0,busy:false,water:null,foam:null}:null;
    const MKW=MK&&!MK.emb,CLW=CL&&!CL.emb;
    /* амфитеатр спускается к сцене у западной стены: ярусы 0…4 (ярус 0 — партер у сцены, ярус 4 — самый высокий у предбанника) */
    const LEC=(function(){const T0=-20.9,TW=2.2,TH=.36,blocks=[],seats=[],steps=[];const Z=[[-23.8,-31.4],[-32.6,-40.2]],AIS=[[-22.4,-23.8],[-31.4,-32.6],[-40.2,-41.6]];
      for(let t=1;t<5;t++){const x0=T0+(t-1)*TW+TW,x1=x0+TW,h=TH*t;Z.forEach(([za,zb])=>blocks.push([x0,x1,zb,za,h]));AIS.forEach(([za,zb])=>{blocks.push([x0,x0+TW/2,zb,za,h-TH/2]);blocks.push([x0+TW/2,x1,zb,za,h])})}
      for(let t=0;t<5;t++){const x=T0+t*TW+.5,h=TH*t;Z.forEach(([za,zb])=>seats.push([x,h,(za+zb)/2,za-zb]))}
      const top=T0+5*TW;AIS.forEach(([za,zb])=>{for(let k=1;k<=8;k++){const h=TH*4-.18*k;if(h<=0)break;steps.push([top+(k-1)*.45,top+k*.45,zb,za,h])}});steps.forEach(s=>blocks.push(s));
      /* сцена: .36 м, две ступени по .18 */
      blocks.push([-26.6,-23.4,-38,-26,.36]);blocks.push([-23.4,-22.9,-38,-26,.18]);
      return {blocks,seats,steps,x0:T0,top}})();
    if(LBX)try{(localStorage.getItem("cv2_babel_seen")||"").split(";").forEach(k=>{if(/^-?\d+,-?\d+,-?\d+$/.test(k))LBX.seen.add(k)})}catch(e){}
    const WR=[],WN={},WAIR=[],WTEX=new Set(),WF=WORLD?Object.assign({floor:String(WORLD.floor)},WFLOOR[WORLD.floor]||WFLOOR["17"]):null,WHI={};
    const W_CW=1.5,W_LW=3,W_LZ=5,W_WT=.15,W_DW=1.2,W_DH=2.2,W_H=2.9;let W_LC=10,W_START=0;
    const wLab=k=>k==="-1"?"−1":k==="inf"?"∞":String(k);
    const W_ST={pending:"на проверке",approved:"опубликовано",hidden:"скрыто"};
    /* SPACES.md: начало — центр пола, +z — к двери (юг), x — вправо, если стоять в двери лицом внутрь. Рама комнаты (frameP): z от 0 у двери до −d */
    const wP=(Q,x,zs)=>frameP(Q.F,x,zs-Q.r.d/2);
    const wLocal=(Q,wx,wz)=>{const c=Math.round(Math.cos(Q.F.rot)),s=Math.round(Math.sin(Q.F.rot)),dx=wx-Q.F.ox,dz=wz-Q.F.oz;return [dx*c-dz*s,dx*s+dz*c+Q.r.d/2]};
    const WALLDEF=Q=>{const w=Q.r.w,d=Q.r.d;return {n:{s0:[-w/2,-d/2],t:[1,0],n:[0,1],L:w},e:{s0:[w/2,-d/2],t:[0,1],n:[-1,0],L:d},s:{s0:[w/2,d/2],t:[-1,0],n:[0,-1],L:w},w:{s0:[-w/2,d/2],t:[0,-1],n:[1,0],L:d}}};
    /* этап 13: адрес картинки пространства/зала (в музее книги — opt.spaceUrl); картинки сайта img/… — как есть */
    const WURL=p=>{const f=(WORLD&&WORLD.url)||opt.spaceUrl;let u="";try{u=f?f(p):""}catch(e){}return u||(typeof p==="string"&&/^img\/[A-Za-z0-9_\-\/]+\.(webp|jpg|jpeg|png)$/.test(p)?p:"")};
    const WSAVE=WORLD?WORLD.save:opt.branchSave,WMSG=WORLD?WORLD.msg:opt.spaceMsg;
    /* зал автора: свет зала и картины (hall.paintings) — картины становятся «картинами на стене» с заданным местом и размером (проём обходят, как в залах книги) */
    function wHall(Q){const s=Q.s;if(!isHallRow(s))return;const H=s.hall||{};if(H.light)HS_T[Q.k]=H.light==="warm"?[1.06,.97,.84]:H.light==="cool"?[.88,.96,1.08]:"n";
      const P=(Array.isArray(H.paintings)?H.paintings:[]).slice(0,12).map((p,j)=>({id:"_p"+j,name:p.title||"Картина",descr:"",img:p.img,place:{kind:"wall",wall:p.wall,u:p.u,y:p.y},_p:{w:p.w,h:p.h}}));
      Q.s=Object.assign({},s,{objects:(s.objects||[]).filter(o=>!o._p).concat(P)})}
    const BRQ=[];
    /* ветки залов автора в музее книги: проём в стене зала, коридор-стык, комната по пресету — тем же построителем, что комнаты посетителей */
    function bLayout(){ABR.forEach((g,j)=>{const s=g.s,F=g.F,w=g.w,d=g.d,hi=HALLZ.length,k="ab"+j;
        const Q={s,r:s.room,side:-1,zc:0,i:j,F,br:g,dw:BR_DW,dh:BR_DH,k,hi,on:false,gen:0,meshes:[],surf:{},objs:[],plate:{mesh:null,tex:null}};wHall(Q);
        AIR[k]=AIR.vr;WAIR.push(k);SNDK[k]="vr";WN[k]=s.title;
        const rc=rectW(F,-w/2,0,w/2,-d),st=rectW(F,-BR_DW/2,BR_LS-.01,BR_DW/2,0),u=[Math.min(rc[0],st[0]),Math.max(rc[1],st[1]),Math.min(rc[2],st[2]),Math.max(rc[3],st[3])],sp=frameP(F,0,-Math.min(3.4,d*.55));
        HALLZ.push({k,side:true,branch:"a",abr:g,par:g.i,space:Q.s,Q,F,floor:"vr",D:d,x0:u[0],x1:u[1],z0:u[3],z1:u[2],H:g.h,cz:(rc[2]+rc[3])/2,cx:(rc[0]+rc[1])/2,
          pools:[{x:(rc[0]+rc[1])/2,z:(rc[2]+rc[3])/2,r:Math.max(w,d)*.5,w:.35}],name:s.title,short:s.title,spawn:{x:sp[0],z:sp[1],yaw:F.rot},hit:[Math.min(rc[0]-.1,st[0]),Math.max(rc[1]+.1,st[1]),Math.min(rc[2]-.1,st[2]),Math.max(rc[3]+.1,st[3])]});
        link(g.i,hi);const ax=g.wall==="s"?"z":"x";PORT.push({a:g.i,b:hi,ax,at:ax==="x"?(g.wall==="e"?HW:-HW):0,c:g.c,w:BR_DW/2});
        walk.push([rc[0]+.4,rc[1]-.4,rc[2]+.4,rc[3]-.4]);walk.push(rectW(F,-BR_DW/2+.42,BR_LS+.7,BR_DW/2-.42,-.55));
        const ln=rectW(F,-BR_DW/2,BR_LS+.02,BR_DW/2,-.02);block(ln[0],ln[1],ln[2],ln[3],4.2,"ns",BR_DH);
        /* коридор-стык: пол, потолок, две стены (цвет стен и пола комнаты) */
        const R=s.room||{},wc=(R.walls&&R.walls.all&&R.walls.all.color)||"#E9E4DA",fc=(R.floor&&R.floor.color)||"#8B6F55";
        const sm=(gw,gh,x,y,z,rx,ry,col,fl)=>{const p=frameP(F,x,z),m=new T.Mesh(new T.PlaneGeometry(gw,gh,Math.max(1,Math.ceil(gw/.6)),Math.max(1,Math.ceil(gh/.6))),bmat({color:new T.Color(col)}));
          m.position.set(p[0],y,p[1]);m.rotation.set(rx,F.rot+ry,0,"YXZ");m.visible=false;S.add(m);surf.push(m);Q.meshes.push(m);if(fl)floors.push(m);else if(!rx)camBlock.push(m);return m};
        sm(BR_DW,BR_LS,0,0,BR_LS/2,-Math.PI/2,0,fc,1);sm(BR_DW,BR_LS,0,BR_DH,BR_LS/2,Math.PI/2,0,"#F4F2EE");sm(BR_LS,BR_DH,-BR_DW/2,BR_DH/2,BR_LS/2,0,Math.PI/2,wc);sm(BR_LS,BR_DH,BR_DW/2,BR_DH/2,BR_LS/2,0,-Math.PI/2,wc);
        Q.door=frameP(F,0,BR_LS+.6);const pl=frameP(F,-(BR_DW/2+.55),BR_LS+.012);Q.pl={x:pl[0],z:pl[1],ry:F.rot};
        wShell(Q);BRQ.push(Q)})}
    function stepBranch(hi,now){if(!BRQ.length||now-(stepBranch.t||0)<220)return;stepBranch.t=now;
      BRQ.forEach(Q=>{const p=Q.br.i,dd=Math.hypot(P.x-Q.door[0],P.z-Q.door[1]),want=hi===Q.hi||hi===p||(hi<NH&&Math.abs(hi-p)===1&&dd<14);
        if(want&&!Q.on)wActivate(Q);else if(!want&&Q.on)wDeact(Q);
        const pw=hi===Q.hi||hi===p;if(pw&&!Q.plate.tex)wPlate(Q);else if(!pw&&Q.plate.tex)wPlateOff(Q)})}

    const LBM=LBX?{st:new T.MeshLambertMaterial({color:0xFFFFFF}),bk:new T.MeshLambertMaterial({color:0xFFFFFF}),fl:new T.MeshLambertMaterial({color:0x3A2E24,side:T.DoubleSide}),flD:new T.MeshLambertMaterial({color:0x17120E,side:T.DoubleSide}),bulb:new T.MeshBasicMaterial({color:0xFFE7B0})}:null;
    const LB_RI=.3,LB_RO=1.05,LB_NS=16,LB_A0=Math.PI/6+Math.PI;
    /* пол яруса: шестиугольник с шахтой в центре и проёмом лестницы */
    function libFloorGeo(){const G=LBX.G,Rv=G.A/Math.cos(Math.PI/6),sh=new T.Shape(),hx=(R,k)=>[Math.cos(Math.PI/6+k*Math.PI/3)*R,-Math.sin(Math.PI/6+k*Math.PI/3)*R];
      for(let k=0;k<6;k++){const p=hx(Rv,k);if(k)sh.lineTo(p[0],p[1]);else sh.moveTo(p[0],p[1])}sh.closePath();
      const h1=new T.Path();for(let k=5;k>=0;k--){const p=hx(G.SH,k);if(k<5)h1.lineTo(p[0],p[1]);else h1.moveTo(p[0],p[1])}h1.closePath();sh.holes.push(h1);
      const h2=new T.Path();h2.absarc(G.SX,-G.SZ,LB_RO+.04,0,Math.PI*2,true);sh.holes.push(h2);return new T.ShapeGeometry(sh,20)}
    const LBG=LBX?{box:new T.BoxGeometry(1,1,1),floor:libFloorGeo(),bulb:new T.SphereGeometry(.16,14,10)}:null;
    /* высота ступеней под точкой: −1 — не лестница, Infinity — столб, иначе высота витка */
    function libRamp(x,z){const G=LBX.G,dx=x-LOX-G.SX,dz=z-LOZ-G.SZ,r=Math.hypot(dx,dz);if(r<LB_RI)return Infinity;if(r>LB_RO)return -1;let th=(Math.atan2(dz,dx)-LB_A0)%(Math.PI*2);if(th<0)th+=Math.PI*2;return th/(Math.PI*2)*G.H}
    function libStand(x,z,y,step){if(!libValid(x,z))return false;const h=libRamp(x,z);if(h===Infinity)return false;if(h<0)return y<.6;if(h<=y+step)return true;return y<.4&&h>LBX.G.H-.5}
    function libGround(x,z,lim){const h=libRamp(x,z);return h>=0&&h<Infinity&&h<=lim?h:0}
    const lbM=[new T.Matrix4(),new T.Matrix4(),new T.Matrix4()],lbC=new T.Color();
    const LBW=LBX?LBX.G.TH.map((t,i)=>new T.Matrix4().makeTranslation(LBX.G.NX[i]*(LBX.G.A-LBX.G.WT/2),0,LBX.G.NZ[i]*(LBX.G.A-LBX.G.WT/2)).multiply(new T.Matrix4().makeRotationY(Math.PI/2-t))):null;
    const LBBOOK=[0x6B2A22,0x7A4A22,0x2F4A38,0x2B3A55,0x8A7A52,0x4A2E3A,0x5A5148,0x9A8A6A,0x3A4A4A,0x7A2E2E];
    function libBuild(q,r,L){const G=LB.G,g=new T.Group(),[m4,m4b,m4c]=lbM,col=lbC,dk=G.dark(q,r,L),sh=c=>dk?col.setHex(c).multiplyScalar(.42).getHex():c;g.userData={q,r,L,dark:dk};
      const fl=new T.Mesh(LBG.floor,dk?LBM.flD:LBM.fl);fl.rotation.x=-Math.PI/2;g.add(fl);g.userData.fl=fl;
      const st=new T.InstancedMesh(LBG.box,LBM.st,96);let n=0;
      const put=(base,x,y,z,sx,sy,sz,c,ry)=>{m4.makeTranslation(x,y,z);if(ry){m4b.makeRotationY(ry);m4.multiply(m4b)}m4b.makeScale(sx,sy,sz);m4.multiply(m4b);if(base){m4c.copy(base).multiply(m4);st.setMatrixAt(n,m4c)}else st.setMatrixAt(n,m4);st.setColorAt(n,col.setHex(sh(c)));n++};
      const walls=[],W=G.W,H=G.H;
      for(let i=0;i<6;i++){if(G.isDoor(q,r,L,i)){const sw=(W-G.DW)/2;put(LBW[i],-(G.DW/2+sw/2),H/2,0,sw,H,G.WT,0x4B3828);put(LBW[i],G.DW/2+sw/2,H/2,0,sw,H,G.WT,0x4B3828);put(LBW[i],0,G.DH+(H-G.DH)/2,0,G.DW,H-G.DH,G.WT,0x4B3828)}
        else{walls.push(i);put(LBW[i],0,H/2,0,W,H,G.WT,0x4B3828);for(let s=0;s<G.SHELVES;s++)put(LBW[i],0,.28+s*.56,-.24,W-.5,.04,.3,0x5E4832)}}
      for(let k=0;k<6;k++){const t=k*Math.PI/3,ap=G.SH*Math.cos(Math.PI/6);[1.02,.55].forEach(y=>put(null,Math.cos(t)*ap,y,Math.sin(t)*ap,G.SH,.05,.05,0x9A7A42,Math.PI/2-t));const tv=t+Math.PI/6;put(null,Math.cos(tv)*G.SH,.52,Math.sin(tv)*G.SH,.06,1.04,.06,0x9A7A42)}
      /* винтовая лестница: по ней идут ногами; виток — один ярус, верх витка — пол следующего яруса */
      put(null,G.SX,H/2,G.SZ,.22,H,.22,0x2A2019);for(let k=0;k<LB_NS;k++){const th=(k+.5)/LB_NS*Math.PI*2,a=LB_A0+th,rc=(LB_RI+LB_RO)/2;put(null,G.SX+Math.cos(a)*rc,(k+.5)/LB_NS*H-.03,G.SZ+Math.sin(a)*rc,LB_RO-LB_RI,.06,.34,0x35281D,-a);
        if(k%2===0)put(null,G.SX+Math.cos(a)*LB_RO,(k+.5)/LB_NS*H+.5,G.SZ+Math.sin(a)*LB_RO,.04,1,.04,0x9A7A42)}
      st.count=n;st.instanceMatrix.needsUpdate=true;if(st.instanceColor)st.instanceColor.needsUpdate=true;g.add(st);g.userData.st=st;
      const NB=G.NB,bk=new T.InstancedMesh(LBG.box,LBM.bk,Math.max(1,walls.length*G.SHELVES*NB)),Rn=G.rng(G.hash(q,r,L,1,2,3));let bi=0;
      walls.forEach(wi=>{for(let s=0;s<G.SHELVES;s++){let x=-(W-.7)/2;const step=(W-.7)/NB,cutB=Rn()<.07?Math.floor(Rn()*NB):NB;for(let b=0;b<NB;b++){const bw=step*(.72+Rn()*.22),bh=.3+Rn()*.14,lean=Rn()<.06?(Rn()-.5)*.3:0,gone=Rn()<.05||b>=cutB;
          m4.makeTranslation(x+step/2,.3+s*.56+bh/2,-.24);if(lean){m4b.makeRotationZ(lean);m4.multiply(m4b)}m4b.makeScale(gone?0:bw,gone?0:bh,.2+Rn()*.05);m4.multiply(m4b);m4c.copy(LBW[wi]).multiply(m4);bk.setMatrixAt(bi,m4c);
          col.setHex(LBBOOK[Math.floor(Rn()*LBBOOK.length)]);col.offsetHSL(0,0,(Rn()-.5)*.08);if(dk)col.multiplyScalar(.42);bk.setColorAt(bi,col);bi++;x+=step}}});
      if(!bk.instanceColor)bk.setColorAt(0,col.setHex(0x6B2A22));bk.count=bi;bk.instanceMatrix.needsUpdate=true;if(bk.instanceColor)bk.instanceColor.needsUpdate=true;bk.userData={walls,q,r,L};g.add(bk);g.userData.bk=bk;
      if(!dk)[Math.PI*5/6,Math.PI*3/2].forEach(t=>{const b=new T.Mesh(LBG.bulb,LBM.bulb);b.position.set(Math.cos(t)*2.6,H-.55,Math.sin(t)*2.6);g.add(b)});
      S.add(g);floors.push(fl);camBlock.push(st);camBlock.push(fl);return g}
    function libDrop(g){S.remove(g);const u=g.userData;let i=floors.indexOf(u.fl);if(i>=0)floors.splice(i,1);i=camBlock.indexOf(u.st);if(i>=0)camBlock.splice(i,1);i=camBlock.indexOf(u.fl);if(i>=0)camBlock.splice(i,1);u.st.dispose();u.bk.dispose()}
    function libValid(x,z){const G=LB.G;if(LB.climb)return false;x-=LOX;z-=LOZ;if(Math.hypot(x,z)<G.SH+.42)return false;
      for(let i=0;i<6;i++){const d=G.NX[i]*x+G.NZ[i]*z;if(G.isDoor(LB.q,LB.r,LB.L,i)){const lat=-G.NZ[i]*x+G.NX[i]*z;if(d>G.A-.5&&Math.abs(lat)>G.DW/2-.34)return false;if(d>G.A+1.2)return false}else if(d>G.A-.82)return false}return true}
    function libWid(){if(LBEMB)return;const o=WID;WID="inf:"+LB.q+","+LB.r+","+LB.L;if(o!==WID)delete WHI[o];WHI[WID]=0;if(HALLZ[0])HALLZ[0].wid=WID}
    function libPlace(){const G=LB.G;LB.cells.forEach(g=>{const u=g.userData,dq=u.q-LB.q,dr=u.r-LB.r;g.position.set(LOX+dq*G.E0[0]+dr*G.E1[0],(u.L-LB.L)*G.H-LB.oy,LOZ+dq*G.E0[1]+dr*G.E1[1])})}
    function libSync(){const G=LB.G,want=new Map(),add=(q,r,L)=>{const k=q+","+r+","+L;if(want.has(k))return false;want.set(k,[q,r,L]);return true};
      const reach=(L,depth,cap)=>{let fr=[[LB.q,LB.r]];add(LB.q,LB.r,L);let n=1;for(let d=0;d<depth&&n<cap;d++){const nx=[];fr.forEach(([q,r])=>{for(let i=0;i<6;i++)if(n<cap&&G.isDoor(q,r,L,i)){const q2=q+G.DQ[i][0],r2=r+G.DQ[i][1];if(add(q2,r2,L)){n++;nx.push([q2,r2])}}});fr=nx}};
      if(LBEMB){reach(LB.L,2,lite?8:13);reach(LB.L+1,1,3);reach(LB.L-1,1,3);if(libAtEntry())want.delete((LBE.q+G.DQ[0][0])+","+(LBE.r+G.DQ[0][1])+","+LBE.L)}else{reach(LB.L,3,lite?10:18);reach(LB.L+1,1,5);reach(LB.L-1,1,5)}
      LB.cells.forEach((g,k)=>{if(!want.has(k)){libDrop(g);LB.cells.delete(k)}});want.forEach(([q,r,L],k)=>{if(!LB.cells.has(k))LB.cells.set(k,libBuild(q,r,L))});libPlace()}
    function libSave(){if(LBEMB)return;lsSet("cv2_babel",JSON.stringify({q:LB.q,r:LB.r,L:LB.L,x:+P.x.toFixed(2),z:+P.z.toFixed(2),yaw:+P.yaw.toFixed(2)}))}
    function libLayout(){const G=LB.G;WN.wi="Библиотека";let sp={x:0,z:2.4,yaw:Math.PI};
      try{const s=JSON.parse(lsGet("cv2_babel")||"null");if(s&&[s.q,s.r,s.L,s.x,s.z].every(Number.isFinite)){LB.q=s.q|0;LB.r=s.r|0;LB.L=s.L|0;sp={x:s.x,z:s.z,yaw:+s.yaw||0}}else{const rnd=n=>Math.floor((Math.random()*2-1)*n);LB.q=rnd(40000);LB.r=rnd(40000);LB.L=rnd(9000)}}catch(e){}
      if(!libValid(sp.x,sp.z))sp={x:0,z:2.4,yaw:Math.PI};
      HALLZ.push({k:"wi",side:true,world:"c",wid:WID,floor:"concreteDark",D:G.A*2,z0:1e6,z1:-1e6,x0:-1e6,x1:1e6,H:9,cz:0,cx:0,pools:[{x:2.4,z:0,r:2,w:.02},{x:-1.2,z:2.1,r:2,w:.02},{x:-1.2,z:-2.1,r:2,w:.02}],name:"Библиотека",short:"Библиотека",spawn:sp,hit:[-1e6,1e6,-1e6,1e6]});
      libWid();LB.lamp=new T.PointLight(0xFFD49A,1.0,15,1.6);S.add(LB.lamp);
      const DN=matchMedia("(pointer:coarse)").matches?110:240,dp=new Float32Array(DN*3),dv=new Float32Array(DN*3);for(let i=0;i<DN;i++){dp[i*3]=(Math.random()-.5)*9;dp[i*3+1]=Math.random()*3;dp[i*3+2]=(Math.random()-.5)*9;dv[i*3]=(Math.random()-.5)*.05;dv[i*3+1]=(Math.random()-.5)*.03;dv[i*3+2]=(Math.random()-.5)*.05}
      const dg=new T.BufferGeometry();dg.setAttribute("position",new T.BufferAttribute(dp,3));const pts=new T.Points(dg,new T.PointsMaterial({color:0xFFE6BE,size:.022,transparent:true,opacity:.55,depthWrite:false}));pts.frustumCulled=false;S.add(pts);LB.dust={n:DN,p:dp,v:dv,g:dg,pts};
      /* кнопки библиотеки: лифт — всегда, ярусы — у лестницы; окно тома */
      if(!document.getElementById("mzLibCss")){const st=document.createElement("style");st.id="mzLibCss";st.textContent=`.hallwrap.mz-lib .mz-found{display:none!important}
.mz-libui{position:absolute;left:14px;top:calc(96px + var(--mz-top,0px));display:flex;flex-direction:column;align-items:flex-start;gap:6px;pointer-events:auto;z-index:3}
.mz-libui button{min-height:38px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(12,14,16,.82);color:#EEF1F3;font:500 13px/1 system-ui,sans-serif;cursor:pointer}
.mz-libui button[hidden]{display:none}.hallwrap .bb-book{z-index:40}`;document.head.appendChild(st)}
      if(window.Babel.css)window.Babel.css();
      {const kh=hud.querySelector("#mz-keys");if(kh)kh.insertAdjacentHTML("beforeend","<br>библиотека: E — открыть том · по лестнице — встаньте к ней лицом: W — вверх по ступеням, S — вниз · R / Z — ярус выше / ниже разом · L — лифт")}
      const ui=LB.ui=document.createElement("div");ui.className="mz-libui";ui.innerHTML=`<button type="button" data-lb="lift" aria-label="Лифт: выбрать этаж">лифт</button><button type="button" data-lb="up" hidden aria-label="Подняться на ярус выше">↑ ярус выше</button><button type="button" data-lb="down" hidden aria-label="Спуститься на ярус ниже">↓ ярус ниже</button>`;hud.appendChild(ui);
      ui.addEventListener("pointerdown",ev=>ev.stopPropagation());ui.addEventListener("click",ev=>{const b=ev.target.closest("[data-lb]");if(!b)return;const k=b.dataset.lb;if(k==="lift")liftOpen();else libStairs(k==="up"?1:-1);if(k!=="lift")try{canvas.focus({preventScroll:true})}catch(e){}});
      const d=LB.dlg=document.createElement("div");d.className="bb-book";d.hidden=true;d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Том");
      d.innerHTML=`<div class="bb-page"><div class="bb-ph"><b data-t></b><small data-w></small></div><pre class="bb-pt" tabindex="0"></pre><div class="bb-pf"><button type="button" data-p="-1" aria-label="Предыдущая страница">‹</button><button type="button" data-p="1" aria-label="Следующая страница">›</button><label>стр. <input type="number" min="1" max="${G.PAGES}" aria-label="Номер страницы"></label><span>из ${G.PAGES}</span><span class="sp"></span><button type="button" data-x>Закрыть</button></div></div>`;wrap.appendChild(d);
      d.addEventListener("click",ev=>{if(ev.target===d||ev.target.closest("[data-x]")){libClose();return}const b=ev.target.closest("[data-p]");if(b)libPage(LB.book.p+ +b.dataset.p)});d.querySelector("input").addEventListener("change",ev=>libPage(+ev.target.value));
      d.addEventListener("keydown",ev=>{ev.stopPropagation();if(ev.key==="Escape"){ev.preventDefault();libClose()}else if(ev.target.tagName!=="INPUT"){if(ev.key==="ArrowRight")libPage(LB.book.p+1);else if(ev.key==="ArrowLeft")libPage(LB.book.p-1)}});
      stopFns.push(()=>{libSave();LB.cells.forEach(libDrop);LB.cells.clear();ui.remove();d.remove();S.remove(LB.lamp);S.remove(pts);dg.dispose();pts.material.dispose();Object.values(LBM).forEach(x=>x.dispose());Object.values(LBG).forEach(x=>x.dispose())})}
    const lbRay=LBX?new T.Raycaster():null,lbV=new T.Vector2();
    function libPick(nx,ny){if(!LB||LB.climb)return null;lbV.set(nx,ny);lbRay.setFromCamera(lbV,cam);lbRay.far=C.d+3.4;const list=[];LB.cells.forEach(g=>{if(g.userData.L===LB.L)list.push(g.userData.bk)});const h=lbRay.intersectObjects(list,false)[0];
      if(!h||h.instanceId==null)return null;const G=LB.G,u=h.object.userData,id=h.instanceId,per=G.SHELVES*G.NB;lbC.setHex(0x6B2A22);if(h.object.instanceColor)lbC.fromBufferAttribute(h.object.instanceColor,id);return {q:u.q,r:u.r,L:u.L,w:u.walls[Math.floor(id/per)],s:Math.floor(id%per/G.NB),b:id%G.NB,color:lbC.getHex()}}
    const libPickC=()=>libPick(0,0)||libPick(.02,0)||libPick(-.02,0)||libPick(0,.04);
    function libOpen(o){if(!o)return false;LB.book=Object.assign({p:1},o);if(locked())document.exitPointerLock();pause();const d=LB.dlg;d.querySelector("[data-t]").textContent="«"+window.Babel.spine(o.q,o.r,o.L,o.w,o.s,o.b)+"»";d.querySelector("[data-w]").textContent="стена "+(o.w+1)+" · полка "+(o.s+1)+" · том "+(o.b+1);d.hidden=false;snd.cue("chat");libPage(1);d.querySelector("pre").focus();return true}
    function libPage(p){const b=LB.book;if(!b)return;b.p=Math.max(1,Math.min(LB.G.PAGES,Math.round(p)||1));const d=LB.dlg,pre=d.querySelector("pre");pre.textContent=window.Babel.pageText(b.q,b.r,b.L,b.w,b.s,b.b,b.p);pre.scrollTop=0;d.querySelector("input").value=b.p}
    function libClose(){LB.book=null;LB.dlg.hidden=true;try{canvas.focus({preventScroll:true})}catch(e){}}
    /* этап 22: по винтовой лестнице идут просто «вперёд» — фигура встаёт на ступени и поднимается (или спускается) по витку сама.
       Лицом к лестнице: «вперёд» — вверх, «назад» — вниз. */
    const LB_RR=.68;
    function libRailOut(up){const G=LB.G;let best=null;const sg=up?1:-1;
      for(let k=0;k<24&&!best;k++){const da=(k%2?-sg:sg)*(.3+Math.floor(k/2)*.22);for(const rr of [LB_RO+.36,LB_RO+.55]){const a=LB_A0+da,x=LOX+G.SX+Math.cos(a)*rr,z=LOZ+G.SZ+Math.sin(a)*rr;if(libRamp(x,z)<0&&libValid(x,z)){best=[x,z];break}}}
      LB.rail=null;LB.railCool=true;P.y=0;V.x=V.z=V.vy=0;V.ground=true;if(best)LB.glide={x0:P.x,z0:P.z,x1:best[0],z1:best[1],t:0};libSave()}
    function libRail(dt,ix,iz,mm,spd,f){const G=LB.G;if(LB.climb||!LB.cells.size)return false;
      if(mm<.05)LB.railCool=false;
      if(LB.glide){const g_=LB.glide;g_.t+=dt/.32;const b=Math.min(1,g_.t),e=b*b*(3-2*b);P.x=g_.x0+(g_.x1-g_.x0)*e;P.z=g_.z0+(g_.z1-g_.z0)*e;P.y=0;V.x=V.z=V.vy=0;V.ground=true;if(b>=1)LB.glide=null;return true}
      let R_=LB.rail;
      if(!R_){if(LB.railCool||mm<.05||P.y>.3||GS.sit)return false;const dx=LOX+G.SX-P.x,dz=LOZ+G.SZ-P.z,r=Math.hypot(dx,dz);if(r>LB_RO+.5||r<.05)return false;
        /* лицом к лестнице: «вперёд» — вверх, «назад» — вниз (вниз — только вплотную) */
        const look=(-Math.sin(C.yaw)*dx-Math.cos(C.yaw)*dz)/r;if(look<.3)return false;
        const up=f>.3,dn=f<-.3&&r<LB_RO+.3;if(!up&&!dn)return false;
        if(dn){LB.L-=1;piv.y+=G.H;P.y+=G.H;libWid();libSync()}
        const th0=up?.02:Math.PI*2-.02,a_=LB_A0+th0;
        R_=LB.rail={th:th0,s:up?1:-1,t:0,latch:true,ex:P.x,ez:P.z,ey:P.y,bt:Math.max(.25,Math.hypot(LOX+G.SX+Math.cos(a_)*LB_RR-P.x,LOZ+G.SZ+Math.sin(a_)*LB_RR-P.z)/2.6)};target=null;snd.cue("chat")}
      R_.t+=dt;if(mm<.05)R_.latch=false;
      /* знак хода: пока клавишу не отпускали — как вошёл; дальше — по тому, куда жмут относительно ступеней */
      const a0=LB_A0+R_.th,tx=-Math.sin(a0),tz=Math.cos(a0);
      if(!R_.latch&&mm>.05){const pr=(ix*tx+iz*tz)/mm;if(pr>.45)R_.s=1;else if(pr<-.45)R_.s=-1}
      const b=Math.min(1,R_.t/R_.bt),e=b*b*(3-2*b);
      let dth=0;if(mm>.05&&b>=1)dth=R_.s*Math.min(1,mm)*spd*.5/LB_RR*dt;
      R_.th+=dth;
      if(R_.th>=Math.PI*2){LB.L+=1;piv.y-=G.H;P.y=0;libWid();libSync();const a_=LB_A0+.02;P.x=LOX+G.SX+Math.cos(a_)*LB_RR;P.z=LOZ+G.SZ+Math.sin(a_)*LB_RR;libRailOut(true);return true}
      if(R_.th<=0){libRailOut(false);return true}
      const a=LB_A0+R_.th,k=Math.floor(R_.th/(Math.PI*2)*LB_NS),y=(k+.5)/LB_NS*G.H;
      const rx=LOX+G.SX+Math.cos(a)*LB_RR,rz=LOZ+G.SZ+Math.sin(a)*LB_RR;
      P.x=R_.ex+(rx-R_.ex)*e;P.z=R_.ez+(rz-R_.ez)*e;const yy=R_.ey+(y-R_.ey)*e;P.y+=(yy-P.y)*(1-Math.exp(-dt*22));
      V.vy=0;V.ground=true;const vs=b<1?(mm>.05?WALK*.6:0)*R_.s:dth/Math.max(dt,1e-4)*LB_RR;V.x=-Math.sin(a)*vs;V.z=Math.cos(a)*vs;
      /* камера поворачивается вместе с витком; на входе — доворачивается по ходу */
      C.yaw-=dth;if(R_.t<R_.bt+.45&&mm>.05){const yw=Math.atan2(Math.sin(a)*R_.s,-Math.cos(a)*R_.s);C.yaw+=angDiff(C.yaw,yw)*(1-Math.exp(-dt*7))}
      return true}
    function libStairs(d){if(!LB||LB.climb||LB.rail||!LB.near)return;pause();target=null;LB.climb={d,t:0,x:P.x,z:P.z};snd.cue("chat")}
    /* ---- этап 38: библиотека за крылом клуба — проём в северной стене крыла, коридор, и первый зал виден сразу. Без загрузки: вход и выход — просто шаг через дверь ---- */
    const LBC={O:{x:-50,z:-78},hx:-20.3,zc:-78,cw:1.2,z0:()=>EZ&&EZ.cl?EZ.cl.oz+27:-102.1,meshes:null,ui:null,on:false};
    function libAtEntry(){const L_=LBX;return !!L_&&L_.q===LBE.q&&L_.r===LBE.r&&L_.L===LBE.L}
    function libEmbLayout(){if(!LBEMB||!LBX)return;LOX=LBC.O.x;LOZ=LBC.O.z;const G=LBX.G,xd=LOX+G.A;
      WN.wlc="Коридор в библиотеку";AIR.wlc=Object.assign({},AIR.kv,{fog:0x2A2018,fn:14,ff:75,sky:0xB08A60,amb:0xFFE2B8,ai:.42,hi:.7,em:.35});
      WN.wlib="Библиотека";AIR.wlib=Object.assign({},AIR.wi||AIR.kv,{fog:0x120E0B,fn:5,ff:26});
      const z0=LBC.z0(),zc=LBC.zc,hx=LBC.hx,cw=LBC.cw;
      HALLZ.push({k:"wlc",side:true,bz:0,floor:"concreteDark",D:40,z0:zc+cw,z1:z0,x0:xd,x1:hx+cw,H:3.4,cz:(z0+zc)/2,cx:hx,pools:[{x:hx,z:-90,r:4,w:.4,c:[.5,.36,.2]},{x:-30,z:zc,r:4,w:.4,c:[.5,.36,.2]}],name:"Коридор в библиотеку",short:"К библиотеке",spawn:{x:hx,z:z0+2.1,yaw:0},hit:[xd,hx+cw,z0,zc+cw]});
      const hi=HALLZ.length-1;VEST.push([hx-cw,hx+cw,z0-.05,zc+cw,hi],[xd-.05,hx+cw,zc-cw,zc+cw,hi]);
      HALLZ.push({k:"wlib",side:true,bz:0,floor:"concreteDark",D:50,z0:LOZ+26,z1:LOZ-26,x0:LOX-26,x1:LOX+26,H:9,cz:LOZ,cx:LOX,pools:[],name:"Библиотека",short:"Библиотека",spawn:{x:LOX,z:LOZ+2.4,yaw:Math.PI},hit:[LOX-26,LOX+26,LOZ-26,LOZ+26]});
      VEST.push([LOX-G.A-.6,xd+.02,LOZ-G.A*1.16,LOZ+G.A*1.16,HALLZ.length-1]);
      walk.push([hx-cw+.25,hx+cw-.25,z0-.6,zc+cw-.25],[hx-1.05,hx+1.05,z0-1.2,z0+.6],[xd+2.4,hx+cw-.25,zc-cw+.25,zc+cw-.25],[xd-1.0,xd+2.6,zc-.36,zc+.36])}
    function libEmbDecor(){if(!LBEMB||!LBX)return;const K=PROPS.kit("wlc"),z0=LBC.z0(),zc=LBC.zc,hx=LBC.hx,cw=LBC.cw,H=3.4,wd=0x4B3828,G=LBX.G,xd=LOX+G.A;
      /* северный отрезок: от проёма в крыле клуба к повороту; западный — к двери первого зала */
      K.box(hx,-.3,(z0+zc-cw)/2,cw*2,.3,z0-(zc-cw),0x3A2E24);K.box(hx-cw,0,(z0+zc+cw)/2,.15,H,z0-(zc+cw),wd);K.box(hx+cw,0,(z0+zc-cw)/2,.15,H,z0-(zc-cw),wd);K.box(hx,H,(z0+zc-cw)/2,cw*2,.15,z0-(zc-cw),0x2A2019);
      K.box((xd+hx+cw)/2,-.3,zc,hx+cw-xd,.3,cw*2,0x3A2E24);K.box((xd+hx-cw)/2,0,zc+cw,hx-cw-xd,H,.15,wd);K.box((xd+hx+cw)/2,0,zc-cw,hx+cw-xd,H,.15,wd);K.box((xd+hx+cw)/2,H,zc,hx+cw-xd,.15,cw*2,0x2A2019);
      [1,-1].forEach(sg=>K.box(xd+1.25,0,zc+sg*.98,2.5,H,.45,wd));for(let z=z0-3;z>zc+2;z-=4){K.box(hx-cw+.1,2.6,z,.08,.12,.4,0xFFD49A,{em:1});K.box(hx+cw-.1,2.6,z,.08,.12,.4,0xFFD49A,{em:1})}
      for(let x=hx-3;x>xd+1;x-=4){K.box(x,2.6,zc+cw-.1,.4,.12,.08,0xFFD49A,{em:1});K.box(x,2.6,zc-cw+.1,.4,.12,.08,0xFFD49A,{em:1})}
      /* полки вдоль коридора — немного книг, чтобы было ясно, куда идёшь */
      for(let x=hx-5;x>xd+3;x-=6){[zc+cw-.22,zc-cw+.22].forEach(z=>{K.box(x,0,z,2.4,2.2,.28,0x5E4832);for(let sh=0;sh<4;sh++)K.box(x,.3+sh*.5,z,2.2,.32,.2,[0x6B2A22,0x2F4A38,0x2B3A55,0x8A7A52][sh])})}
      sign("Библиотека","вход в первый зал · бесконечные шестигранные залы",hx,2.6,z0-.5,Math.PI,2.2,true);
      /* первый зал строится сразу — его видно из коридора */
      LBX.lamp=new T.PointLight(0xFFD49A,1.0,15,1.6);LBX.lamp.position.set(LOX,2.15,LOZ);S.add(LBX.lamp);setTimeout(()=>{if(LB)return;LB=LBX;try{libSync()}catch(e){}LB=null},0);
      if(!document.getElementById("mzLibCss")){const st=document.createElement("style");st.id="mzLibCss";st.textContent=`.mz-libui{position:absolute;left:14px;top:calc(130px + var(--mz-top,0px));display:flex;flex-direction:column;align-items:flex-start;gap:6px;pointer-events:auto;z-index:3}
.mz-libui button{min-height:38px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(12,14,16,.82);color:#EEF1F3;font:500 13px/1 system-ui,sans-serif;cursor:pointer}
.mz-libui button[hidden],.mz-libui[hidden]{display:none}.hallwrap .bb-book{z-index:40}`;document.head.appendChild(st)}
      if(window.Babel.css)window.Babel.css();
      const ui=LBX.ui=document.createElement("div");ui.className="mz-libui";ui.hidden=true;ui.innerHTML=`<button type="button" data-lb="out" aria-label="Выйти в крыло клуба">← к выходу</button><button type="button" data-lb="up" hidden aria-label="Подняться на ярус выше">↑ ярус выше</button><button type="button" data-lb="down" hidden aria-label="Спуститься на ярус ниже">↓ ярус ниже</button>`;hud.appendChild(ui);
      ui.addEventListener("pointerdown",ev=>ev.stopPropagation());ui.addEventListener("click",ev=>{const b=ev.target.closest("[data-lb]");if(!b)return;const k=b.dataset.lb;if(k==="out"){libHome();return}libStairs(k==="up"?1:-1);try{canvas.focus({preventScroll:true})}catch(e){}});
      const d=LBX.dlg=document.createElement("div");d.className="bb-book";d.hidden=true;d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Том");
      d.innerHTML=`<div class="bb-page"><div class="bb-ph"><b data-t></b><small data-w></small></div><pre class="bb-pt" tabindex="0"></pre><div class="bb-pf"><button type="button" data-p="-1" aria-label="Предыдущая страница">‹</button><button type="button" data-p="1" aria-label="Следующая страница">›</button><label>стр. <input type="number" min="1" max="${G.PAGES}" aria-label="Номер страницы"></label><span>из ${G.PAGES}</span><span class="sp"></span><button type="button" data-x>Закрыть</button></div></div>`;wrap.appendChild(d);
      d.addEventListener("click",ev=>{if(ev.target===d||ev.target.closest("[data-x]")){libClose();return}const b=ev.target.closest("[data-p]");if(b)libPage(LBX.book.p+ +b.dataset.p)});d.querySelector("input").addEventListener("change",ev=>libPage(+ev.target.value));
      d.addEventListener("keydown",ev=>{ev.stopPropagation();if(ev.key==="Escape"){ev.preventDefault();libClose()}else if(ev.target.tagName!=="INPUT"){if(ev.key==="ArrowRight")libPage(LBX.book.p+1);else if(ev.key==="ArrowLeft")libPage(LBX.book.p-1)}});
      stopFns.push(()=>{ui.remove();d.remove()})}
    /* где мы: вошёл в шестигранник первого зала — библиотека; вышел через его восточную дверь — коридор */
    function libZone(){if(!LBEMB||!LBX||!LBX.cells.size)return;const G=LBX.G,dx=P.x-LOX,dz=P.z-LOZ,d0=G.NX[0]*dx+G.NZ[0]*dz;
      if(LB&&(Math.abs(dx)>G.A*1.6||Math.abs(dz)>G.A*1.6)){const L_=LBX;L_.q=LBE.q;L_.r=LBE.r;L_.L=LBE.L;L_.oy=0;L_.climb=null;L_.rail=null;L_.glide=null;libSync();L_.ui.hidden=true;LB=null;libVis();mapDirty=true;return}
      if(!LB&&dx>G.A-1.2&&dx<G.A+4.5&&Math.abs(dz)<1.3){P.z+=(LOZ-P.z)*Math.min(1,.12+Math.max(0,(G.A+4.5-dx))*.03)}
      if(!LB){if(libAtEntry()&&d0<G.A-.3&&Math.abs(dz)<.45&&dx>-G.A){LB=LBX;LB.ui.hidden=false;LB.near=false;mapDirty=true;libVis()}}
      else if(libAtEntry()&&d0>G.A+.1&&Math.abs(dz)<1.2&&!LB.climb&&!LB.rail){LB.ui.hidden=true;LB=null;mapDirty=true;libVis()}}
    function libVis(){if(!LBC.meshes){LBC.meshes=[];S.children.forEach(o=>{if(o.userData&&o.userData.prop==="wlc")LBC.meshes.push(o)})}const v=libAtEntry();LBC.meshes.forEach(m=>m.visible=v)}
    /* «к выходу»: обратно к первому залу и в коридор (из глубины — коротким переходом) */
    function libGo(){if(!LBX)return;const f=()=>{if(LB){LB.ui.hidden=true;LB=null}const L_=LBX;L_.q=LBE.q;L_.r=LBE.r;L_.L=LBE.L;L_.oy=0;L_.climb=null;L_.rail=null;L_.glide=null;LB=L_;libSync();LB=null;libVis();P.x=LOX+L_.G.A+3.2;P.z=LOZ;P.y=0;P.yaw=C.yaw=Math.PI/2;V.x=V.z=V.vy=0;V.ground=true;airSnap=true;mapDirty=true};if(typeof pmFade==="function")pmFade(f);else f()}
    function libHome(){const L_=LBX;if(!L_)return;const go=()=>{L_.q=LBE.q;L_.r=LBE.r;L_.L=LBE.L;L_.oy=0;L_.climb=null;L_.rail=null;L_.glide=null;LB=L_;libSync();LB=null;L_.ui.hidden=true;libVis();P.x=LOX+L_.G.A+1.2;P.z=LOZ;P.y=0;P.yaw=C.yaw=-Math.PI/2;V.x=V.z=V.vy=0;V.ground=true;airSnap=true;mapDirty=true};
      if(typeof pmFade==="function")pmFade(go);else go()}
    function libStep(dt,now){const G=LB.G;if(!LB.cells.size)libSync();
      if(LB.climb){const c=LB.climb;c.t+=dt/(reduce?.35:1.5);const k=Math.min(1,c.t),e=k*k*(3-2*k);LB.oy=c.d*G.H*e;P.x=c.x;P.z=c.z;P.y=0;V.x=V.z=V.vy=0;V.ground=true;
        if(k>=1){LB.L+=c.d;LB.oy=0;LB.climb=null;if(LBEMB)setTimeout(libVis,0);if(!libStand(P.x,P.z,0,.22)){P.x=LOX;P.z=LOZ+2.4}libWid();libSync();libSave()}else libPlace()}
      else{{const h=libRamp(P.x,P.z);let d=0;if(!LB.rail&&!LB.glide&&h>=0&&h<Infinity){if(P.y<.4&&h>G.H-.5)d=-1;else if(P.y>G.H-.5&&h<.6)d=1}
          if(d){LB.L+=d;P.y-=d*G.H;piv.y-=d*G.H;libWid();libSync();libSave();if(LBEMB)libVis()}}
        for(let i=0;i<6;i++){if(!G.isDoor(LB.q,LB.r,LB.L,i))continue;if(G.NX[i]*(P.x-LOX)+G.NZ[i]*(P.z-LOZ)>G.A){if(LBEMB&&i===0&&libAtEntry()){break}const dx=G.NX[i]*2*G.A,dz=G.NZ[i]*2*G.A;LB.q+=G.DQ[i][0];LB.r+=G.DQ[i][1];P.x-=dx;P.z-=dz;piv.x-=dx;piv.z-=dz;if(target){target.x-=dx;target.z-=dz}libWid();libSync();libSave();if(LBEMB)libVis();break}}
        const ns=Math.hypot(P.x-LOX-G.SX,P.z-LOZ-G.SZ)<1.9&&P.y<.3&&!LB.rail;{const sk=LB.q+","+LB.r+","+LB.L;if(sk!==LB.sk){LB.sk=sk;if(!LB.seen.has(sk)){LB.seen.add(sk);if(LB.seen.size>600)LB.seen.delete(LB.seen.values().next().value);try{localStorage.setItem("cv2_babel_seen",[...LB.seen].join(";"))}catch(e){}}mapDirty=true}}
        if(ns!==LB.near){LB.near=ns;LB.ui.querySelector('[data-lb="up"]').hidden=!ns;LB.ui.querySelector('[data-lb="down"]').hidden=!ns}
        if(now-(libStep.s||0)>4000){libStep.s=now;libSave()}}
      if(LBEMB&&now-(libStep.v||0)>300){libStep.v=now;libVis()}const t=now/1000;LB.lamp.position.set(P.x,2.15,P.z);LB.lamp.intensity=reduce?1:.98+Math.sin(t*7.3)*.03+Math.sin(t*17.1)*.02;
      const D=LB.dust;if(!D)return;const dp=D.p,dv=D.v;for(let i=0;i<D.n;i++){const j=i*3;dp[j]+=dv[j]*dt;dp[j+1]+=dv[j+1]*dt;dp[j+2]+=dv[j+2]*dt;if(dp[j]-P.x>4.5)dp[j]-=9;else if(dp[j]-P.x<-4.5)dp[j]+=9;if(dp[j+2]-P.z>4.5)dp[j+2]-=9;else if(dp[j+2]-P.z<-4.5)dp[j+2]+=9;if(dp[j+1]>3.1)dp[j+1]=.1;else if(dp[j+1]<.05)dp[j+1]=3}D.g.attributes.position.needsUpdate=true}
    function wLayout(){const sp=(Array.isArray(WORLD.spaces)?WORLD.spaces:[]).filter(s=>s&&s.id&&s.room&&s.room.w>0&&s.room.d>0);
      const k0=WF.air;WN[k0]="Этаж "+wLab(WF.floor)+" · "+WF.name;
      /* этап 13: порядок и стороны дверей — corrPlan (залы автора — после указанной комнаты, на заданной стороне) */
      const CP=corrPlan(sp,W_CW,W_LZ,W_WT),RS=CP.RS;W_LC=CP.LC;
      const pools=[{x:0,z:-2.5,r:2.6,w:1}];for(let z=-W_LZ-1.5;z>-W_LC+.8;z-=4)pools.push({x:0,z,r:2.1,w:1});
      HALLZ.push({k:k0,side:true,world:"c",wid:WID,floor:WF.floorTex,D:W_LC,z0:0,z1:-W_LC,x0:-W_LW,x1:W_LW,H:W_H,cz:-W_LC/2,cx:0,pools,name:WN[k0],short:"Лифт · этаж "+wLab(WF.floor),spawn:{x:0,z:-1.9,yaw:0}});
      WHI[WID]=0;
      /* полы лобби и коридора — настоящие меши (по ним ходят кликом); стены, потолок, рамы — в обстановке (PROPS.kit) */
      const flr=(w,d,cx,cz)=>{const g=new T.PlaneGeometry(w,d,Math.max(2,Math.ceil(w/.6)),Math.max(2,Math.ceil(d/.6))),uv=g.attributes.uv;for(let q=0;q<uv.count;q++)uv.setXY(q,uv.getX(q)*w/2.4,uv.getY(q)*d/2.4);
        const m=new T.Mesh(g,bmat({map:tex(WF.floorTex,"",[1,1])}));m.rotation.x=-Math.PI/2;m.position.set(cx,0,cz);S.add(m);floors.push(m);surf.push(m);return m};
      flr(W_LW*2,W_LZ,0,-W_LZ/2);flr(W_CW*2,W_LC-W_LZ,0,-(W_LZ+W_LC)/2);
      walk.push([-W_LW+.45,W_LW-.45,-W_LZ+.42,-.75]);walk.push([-W_CW+.4,W_CW-.4,-W_LC+.4,-W_LZ+.6]);
      RS.forEach(Q=>{const r=Q.r,w=+r.w,d=+r.d,h=+r.h||3.5,left=Q.side===0;
        Q.F={ox:left?-W_CW-W_WT:W_CW+W_WT,oz:Q.zc,rot:left?Math.PI/2:-Math.PI/2};
        const rc=rectW(Q.F,-w/2,0,w/2,-d),hi=HALLZ.length,k="vr"+Q.i,sp_=frameP(Q.F,0,-Math.min(3.4,d*.55));
        AIR[k]=AIR.vr;WAIR.push(k);SNDK[k]="vr";WN[k]=Q.s.title;Q.hi=hi;Q.k=k;Q.on=false;Q.gen=0;Q.meshes=[];Q.surf={};Q.objs=[];Q.plate={mesh:null,tex:null};wHall(Q);
        HALLZ.push({k,side:true,world:"r",wid:"s:"+Q.s.id,space:Q.s,Q,F:Q.F,floor:"vr",D:d,x0:rc[0],x1:rc[1],z0:rc[3],z1:rc[2],H:h,cz:(rc[2]+rc[3])/2,cx:(rc[0]+rc[1])/2,
          pools:[{x:(rc[0]+rc[1])/2,z:(rc[2]+rc[3])/2,r:Math.max(w,d)*.5,w:.35}],name:Q.s.title,short:Q.s.title,spawn:{x:sp_[0],z:sp_[1],yaw:Q.F.rot},hit:[rc[0]-W_WT,rc[1]+W_WT,rc[2]-W_WT,rc[3]+W_WT]});
        WHI["s:"+Q.s.id]=hi;if(WORLD.enter&&WORLD.enter===Q.s.id)W_START=hi;
        link(0,hi);const pc=frameP(Q.F,0,W_WT/2);PORT.push({a:0,b:hi,ax:"x",at:pc[0],c:pc[1],w:W_DW/2});
        walk.push([rc[0]+.4,rc[1]-.4,rc[2]+.4,rc[3]-.4]);walk.push(rectW(Q.F,-W_DW/2+.3,.62,W_DW/2-.3,-.55));
        const ln=rectW(Q.F,-W_DW/2,W_WT,W_DW/2,0);block(ln[0],ln[1],ln[2],ln[3],4.2,"ns",W_DH);
        Q.door=frameP(Q.F,0,W_WT+.4);wShell(Q);WR.push(Q)})}
    /* оболочка комнаты: куски стен (в южной — проём), пол, потолок; у каждой поверхности свой материал (цвет до загрузки, потом фотография) */
    function wShell(Q){const r=Q.r,w=+r.w,d=+r.d,h=+r.h||3.5,WD=WALLDEF(Q),walls=r.walls||{};
      const surfOf=k=>walls.mode==="each"&&walls[k]?walls[k]:walls.all||{img:"",fit:"tile",color:"#E9E4DA",tile:2};
      const grp=(key,def)=>{if(!Q.surf[key])Q.surf[key]={key,def,mat:bmat({color:new T.Color(def.color||"#DDDDDD")}),meshes:[],state:def.img?"wait":"none",tex:null};return Q.surf[key]};
      const mk=(G,geo,meta,px,py,pz,rx,ry)=>{const m=new T.Mesh(geo,G.mat);meta.uv0=Float32Array.from(geo.attributes.uv.array);m.userData.wm=meta;
        const p=wP(Q,px,pz);m.position.set(p[0],py,p[1]);m.rotation.set(rx,Q.F.rot+ry,0,"YXZ");m.visible=false;S.add(m);surf.push(m);Q.meshes.push(m);G.meshes.push(m);return m};
      ["n","e","s","w"].forEach(k=>{const W=WD[k],def=surfOf(k),G=grp(walls.mode==="each"&&walls[k]?k:"all",def),ry=Math.atan2(W.n[0],W.n[1]);
        const DW=Q.dw||W_DW,DH=Q.dh||W_DH,pcs=k==="s"?[[0,W.L/2-DW/2,0,h],[W.L/2+DW/2,W.L,0,h],[W.L/2-DW/2,W.L/2+DW/2,DH,h]]:[[0,W.L,0,h]];
        pcs.forEach(([a,b,y0,y1])=>{const l=b-a,hh=y1-y0;if(l<.01||hh<.01)return;const g=new T.PlaneGeometry(l,hh,Math.max(1,Math.ceil(l/.6)),Math.max(1,Math.ceil(hh/.6)));
          const m=(a+b)/2,cx=W.s0[0]+W.t[0]*m,cz=W.s0[1]+W.t[1]*m;const me=mk(G,g,{a,b,y0,y1,L:W.L,H:h},cx,(y0+y1)/2,cz,0,ry);camBlock.push(me)})});
      const fd=r.floor||{color:"#8B6F55"},cd=r.ceil||{color:"#F4F2EE"};
      const fg=new T.PlaneGeometry(w,d,Math.max(1,Math.ceil(w/.6)),Math.max(1,Math.ceil(d/.6)));const fm=mk(grp("floor",fd),fg,{a:0,b:w,y0:0,y1:d,L:w,H:d},0,0,0,-Math.PI/2,0);floors.push(fm);
      const cg=new T.PlaneGeometry(w,d,Math.max(1,Math.ceil(w/.8)),Math.max(1,Math.ceil(d/.8)));mk(grp("ceil",cd),cg,{a:0,b:w,y0:0,y1:d,L:w,H:d},0,h,0,Math.PI/2,0)}
    /* UV поверхности: «растянуть» — на всю поверхность; «обои» — повтор шириной tile метров, высота повтора по пропорции картинки */
    function wUV(m,fit,tw,th){const M=m.userData.wm,uv=m.geometry.attributes.uv,u0=M.uv0;
      for(let q=0;q<uv.count;q++){const al=M.a+u0[q*2]*(M.b-M.a),y=M.y0+u0[q*2+1]*(M.y1-M.y0);if(fit==="stretch")uv.setXY(q,al/M.L,y/M.H);else uv.setXY(q,al/tw,y/th)}uv.needsUpdate=true}
    function wLoadTex(url,max,cb){if(!url){cb(null);return}const im=new Image();im.crossOrigin="anonymous";
      im.onload=()=>{if(stopped)return;const iw=im.naturalWidth,ih=im.naturalHeight;if(!iw||!ih){cb(null);return}let t;
        if(Math.max(iw,ih)>max){const k=max/Math.max(iw,ih);t=new T.CanvasTexture(cnv(Math.max(1,Math.round(iw*k)),Math.max(1,Math.round(ih*k)),(g,w,h)=>g.drawImage(im,0,0,w,h)))}
        else{t=new T.Texture(im);t.needsUpdate=true}t.anisotropy=4;t.__px=[t.image.width,t.image.height];WTEX.add(t);cb(t,iw,ih)};
      im.onerror=()=>cb(null);im.src=url}
    const wDrop=t=>{if(t){t.dispose();WTEX.delete(t)}};
    function wLoadSurf(Q,G){if(!G.def.img){G.state="none";return}const url=WURL(G.def.img);if(!url){G.state="fail";return}const gen=Q.gen;G.state="loading";
      wLoadTex(url,(lite||coarse.matches)?1024:2048,(t,iw,ih)=>{if(Q.gen!==gen||!Q.on){wDrop(t);return}if(!t){G.state="fail";return}
        const fit=G.def.fit==="stretch"?"stretch":"tile",tw=Math.min(6,Math.max(.5,+G.def.tile||2)),th=tw*ih/iw;
        t.wrapS=t.wrapT=fit==="tile"?T.RepeatWrapping:T.ClampToEdgeWrapping;G.meshes.forEach(m=>wUV(m,fit,tw,th));
        G.tex=t;G.mat.map=t;G.mat.color.set(0xFFFFFF);G.mat.needsUpdate=true;G.state="ok";G.fit=fit;G.tile=[+tw.toFixed(3),+th.toFixed(3)]})}
    /* карточка-заглушка с названием предмета (нет картинки, грузится или не загрузилась) */
    function wCard(name){return cnv(320,240,(g,w,h)=>{g.fillStyle="#E9E4DA";g.fillRect(0,0,w,h);g.strokeStyle="#A39E95";g.lineWidth=3;g.strokeRect(12,12,w-24,h-24);
      g.fillStyle="#2B2A28";g.font="600 26px Golos Text, sans-serif";g.textAlign="center";g.textBaseline="middle";const ws=String(name).split(/\s+/),L=[];let c="";
      ws.forEach(x=>{const t=c?c+" "+x:x;if(g.measureText(t).width>w-60&&c){L.push(c);c=x}else c=t});if(c)L.push(c);L.length=Math.min(L.length,5);
      L.forEach((l,i)=>g.fillText(l.length>26?l.slice(0,25)+"…":l,w/2,h/2+(i-(L.length-1)/2)*32))})}
    const WG={ped:null,box:null,pl:null},WMT={};
    function wObjBuild(Q,Wo,kind){if(!WG.ped){WG.ped=new T.BoxGeometry(.6,1,.6);WG.box=new T.BoxGeometry(1,1,1);WG.pl=new T.PlaneGeometry(1,1);WMT.ped=mat(0xEDEAE4);WMT.frame=mat(0x2A2622)}
      if(Wo.grp){S.remove(Wo.grp);const i=clickable.indexOf(Wo.grp);if(i>=0)clickable.splice(i,1)}
      if(Wo.blk){Wo.blk[0]=Wo.blk[1]=Wo.blk[2]=Wo.blk[3]=1e6;Wo.blk=null}
      const g=new T.Group(),o=Wo.o;Wo.kind=kind;Wo.imat=Wo.imat||new T.MeshBasicMaterial({color:0xE6E1D8});Wo.pmat=Wo.pmat||new T.MeshBasicMaterial({color:0xF4F2EC});
      if(kind==="ped"){const b=new T.Mesh(WG.ped,WMT.ped);b.position.y=.5;g.add(b);const cg=new T.Group();cg.position.set(0,1.3,-.04);cg.rotation.x=-.3;g.add(cg);
        const fr=new T.Mesh(WG.box,WMT.frame);cg.add(fr);const im=new T.Mesh(WG.pl,Wo.imat);im.position.z=.017;cg.add(im);Wo.fr=fr;Wo.im=im;Wo.max=[.56,.42];
        const pq=new T.Mesh(WG.pl,Wo.pmat);pq.position.set(0,.84,.302);pq.rotation.x=-.25;pq.scale.set(.36,.14,1);g.add(pq);Wo.pq=pq}
      else{const fr=new T.Mesh(WG.box,WMT.frame);fr.position.z=.0175;g.add(fr);const im=new T.Mesh(WG.pl,Wo.imat);im.position.z=.037;g.add(im);Wo.fr=fr;Wo.im=im;
        const pq=new T.Mesh(WG.pl,Wo.pmat);pq.scale.set(.4,.155,1);g.add(pq);Wo.pq=pq;Wo.max=[.9,.7]}
      g.userData.sobj={s:Q.s,o,Q,Wo};g.userData.label=o.name;g.visible=Q.on;Wo.grp=g;S.add(g);clickable.push(g);wSize(Wo)}
    /* размер изображения: целиком в рамке места (пропорции картинки сохраняются) */
    function wSize(Wo){let pw=Wo.max[0],ph=Wo.max[1];const a=Wo.asp||(Wo.kind==="ped"?.56/.42:4/3);if(pw/ph>a)pw=ph*a;else ph=pw/a;
      Wo.im.scale.set(pw,ph,1);Wo.fr.scale.set(pw+.06,ph+.06,.035);if(Wo.kind!=="ped")Wo.pq.position.set(0,-ph/2-.17,.022);Wo.size=[+pw.toFixed(3),+ph.toFixed(3)]}
    function wObjOn(Q,Wo){const o=Wo.o;Wo.pt=new T.CanvasTexture(plaqueCanvas(o.name.length>46?o.name.slice(0,44)+"…":o.name,"",false));Wo.pmat.map=Wo.pt;Wo.pmat.color.set(0xFFFFFF);Wo.pmat.needsUpdate=true;WTEX.add(Wo.pt);
      Wo.ct=new T.CanvasTexture(wCard(o.name));WTEX.add(Wo.ct);Wo.imat.map=Wo.ct;Wo.imat.color.set(0xFFFFFF);Wo.imat.needsUpdate=true;
      const url=o.img?WURL(o.img):"";if(!url){Wo.state=o.img?"fail":"none";return}const gen=Q.gen;Wo.state="loading";
      wLoadTex(url,(lite||coarse.matches)?512:1024,(t,iw,ih)=>{if(Q.gen!==gen||!Q.on){wDrop(t);return}if(!t){Wo.state="fail";return}Wo.tex=t;Wo.asp=iw/ih;Wo.imat.map=t;Wo.imat.needsUpdate=true;Wo.state="ok";wSize(Wo)})}
    function wObjOff(Wo){[Wo.pt,Wo.ct,Wo.tex].forEach(wDrop);Wo.pt=Wo.ct=Wo.tex=null;if(Wo.imat){Wo.imat.map=null;Wo.imat.color.set(0xE6E1D8);Wo.imat.needsUpdate=true}if(Wo.pmat){Wo.pmat.map=null;Wo.pmat.color.set(0xF4F2EC);Wo.pmat.needsUpdate=true}Wo.state=Wo.o.img?"wait":"none"}
    /* автоматические места: картины — по стенам n, e, w, s (в южной — по обе стороны двери) слотами; если не хватает — уже и в два ряда;
       постаменты — сеткой внутри комнаты, не у двери и не вплотную друг к другу (между ними проходит фигура) */
    function wLayoutObjs(Q){const r=Q.r,w=+r.w,d=+r.d,h=+r.h||3.5,out=new Map(),taken={n:[],e:[],s:[],w:[]},peds=[];
      Q.s.objects.forEach(o=>{const p=o.place||{kind:"wall"};
        if(p.kind==="ped"&&isFinite(p.x)&&isFinite(p.z)&&Math.abs(p.x)<=w/2-.45&&Math.abs(p.z)<=d/2-.45){out.set(o.id,{kind:"ped",x:p.x,z:p.z,r:p.r||0,manual:true});peds.push([p.x,p.z])}
        else if(o._p&&p.wall){const L=p.wall==="n"||p.wall==="s"?w:d,f=hsFit({u:+p.u||0,y:+p.y||1.5,w:o._p.w,h:o._p.h},L,h,p.wall==="s"?[Q.dw||W_DW,Q.dh||W_DH,0]:null);out.set(o.id,{kind:"wall",wall:p.wall,u:f.u,y:f.y,maxW:f.w,maxH:f.h,manual:true});taken[p.wall].push(f.u)}
        else if(p.kind!=="ped"&&p.wall&&isFinite(p.u)){const L=p.wall==="n"||p.wall==="s"?w:d;const u=Math.max(-L/2+.45,Math.min(L/2-.45,p.u));out.set(o.id,{kind:"wall",wall:p.wall,u,y:isFinite(p.y)?Math.max(.6,Math.min(h-.5,p.y)):1.5,maxW:.9,maxH:.7,manual:true});taken[p.wall].push(u)}});
      const autoP=Q.s.objects.filter(o=>!out.has(o.id)&&o.place&&o.place.kind==="ped"),autoW=Q.s.objects.filter(o=>!out.has(o.id)&&!(o.place&&o.place.kind==="ped"));
      /* постаменты */
      let left=[];{let best=null;for(const [m,sp] of [[1.3,1.8],[1.1,1.6],[1.0,1.5]]){const C=[];const nx=Math.floor((w-2*m)/sp)+1,nz=Math.floor((d-2*m)/sp)+1;if(nx<1||nz<1)continue;
          const ox=-(nx-1)*sp/2,oz=-(nz-1)*sp/2;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=ox+i*sp,z=oz+j*sp;if(z>d/2-2.1&&Math.abs(x)<1.35)continue;if(peds.some(q=>Math.hypot(q[0]-x,q[1]-z)<1.5))continue;C.push([x,z])}
          best=C;if(C.length>=autoP.length)break}
        best=best||[];autoP.forEach((o,i)=>{if(i<best.length)out.set(o.id,{kind:"ped",x:+best[i][0].toFixed(2),z:+best[i][1].toFixed(2),r:0,manual:false});else left.push(o)})}
      /* картины (и постаменты, которым не хватило места на полу) */
      const W2=autoW.concat(left);if(W2.length){const H2=h>=3.5?[1.2,2.3]:[1.05,2.05];let pick=null;
        for(const [sw,rows] of [[1.5,1],[1.2,1],[1.0,1],[1.2,2],[1.0,2],[.8,2]]){const S_=[];const seg=(k,a,b)=>{const n=Math.floor((b-a)/sw);const off=(b-a-n*sw)/2;for(let j=0;j<n;j++){const u=a+off+sw*(j+.5);if(!taken[k].some(t=>Math.abs(t-u)<sw*.9))S_.push([k,u])}};
          seg("n",-w/2+.35,w/2-.35);seg("e",-d/2+.35,d/2-.35);seg("w",-d/2+.35,d/2-.35);seg("s",-w/2+.35,-(Q.dw||W_DW)/2-.3);seg("s",(Q.dw||W_DW)/2+.3,w/2-.35);
          const slots=[];for(let rI=0;rI<rows;rI++)S_.forEach(q=>slots.push([q[0],q[1],rows===1?1.5:H2[rI]]));pick={slots,sw,rows};if(slots.length>=W2.length)break}
        W2.forEach((o,i)=>{const q=pick.slots[i%Math.max(1,pick.slots.length)]||["n",0,1.5];out.set(o.id,{kind:"wall",wall:q[0],u:+q[1].toFixed(2),y:q[2],maxW:Math.min(.95,pick.sw-.32),maxH:pick.rows===1?.75:.62,manual:false,overflow:left.includes(o)})})}
      return out}
    function wApply(Q,Wo,pl){if(!Wo.grp||Wo.kind!==pl.kind)wObjBuild(Q,Wo,pl.kind);Wo.pl=pl;const g=Wo.grp;g.userData.hb=null;
      if(pl.kind==="ped"){const p=wP(Q,pl.x,pl.z),th=-(pl.r||0)*Math.PI/180;g.position.set(p[0],0,p[1]);g.rotation.set(0,Q.F.rot+th,0);
        if(!Wo.blk){block(p[0]-.36,p[0]+.36,p[1]-.36,p[1]+.36,1.6,"ns");Wo.blk=blockers[blockers.length-1]}else{Wo.blk[0]=p[0]-.36;Wo.blk[1]=p[0]+.36;Wo.blk[2]=p[1]-.36;Wo.blk[3]=p[1]+.36}
        g.userData.hb={x:p[0],z:p[1],top:1.6,r:.6}}
      else{if(Wo.blk){Wo.blk[0]=Wo.blk[1]=Wo.blk[2]=Wo.blk[3]=1e6;Wo.blk=null}const W=WALLDEF(Q)[pl.wall]||WALLDEF(Q).n,al=W.L/2+pl.u,x=W.s0[0]+W.t[0]*al+W.n[0]*.012,z=W.s0[1]+W.t[1]*al+W.n[1]*.012,p=wP(Q,x,z);
        g.position.set(p[0],pl.y,p[1]);g.rotation.set(0,Q.F.rot+Math.atan2(W.n[0],W.n[1]),0);Wo.max=[pl.maxW||.9,pl.maxH||.7];wSize(Wo);const f=wP(Q,x+W.n[0]*.7,z+W.n[1]*.7);g.userData.hb={x:f[0],z:f[1],top:pl.y+.5,r:.6}}
      MPX++}
    function wPlaceAll(Q){const L=wLayoutObjs(Q);if(!Q.objs.length)Q.s.objects.forEach(o=>Q.objs.push({o}));Q.objs.forEach(Wo=>wApply(Q,Wo,L.get(Wo.o.id)))}
    function wActivate(Q){Q.on=true;Q.gen++;Q.meshes.forEach(m=>m.visible=true);Q.objs.forEach(Wo=>{Wo.grp.visible=true;wObjOn(Q,Wo)});Object.values(Q.surf).forEach(G=>wLoadSurf(Q,G))}
    function wDeact(Q){Q.on=false;Q.gen++;Q.meshes.forEach(m=>m.visible=false);Q.objs.forEach(Wo=>{Wo.grp.visible=false;wObjOff(Wo)});
      Object.values(Q.surf).forEach(G=>{wDrop(G.tex);G.tex=null;G.mat.map=null;G.mat.color.set(G.def.color||"#DDDDDD");G.mat.needsUpdate=true;G.state=G.def.img?"wait":"none"})}
    /* табличка у двери: название, автор; своё неодобренное — «на проверке» / «скрыто» (видит только автор) */
    function wPlate(Q){const s=Q.s,c=cnv(512,224,(g,w,h)=>{g.fillStyle="#F4F2EC";g.fillRect(0,0,w,h);g.fillStyle="#2B2A28";g.fillRect(0,0,10,h);
        g.textAlign="left";g.textBaseline="alphabetic";let fs=44;g.font=`600 ${fs}px Golos Text, sans-serif`;const t=String(s.title||"");while(fs>24&&g.measureText(t).width>w-50){fs-=2;g.font=`600 ${fs}px Golos Text, sans-serif`}
        g.fillText(t.length>40?t.slice(0,39)+"…":t,30,74);g.fillStyle="#5A5650";g.font="400 28px Golos Text, sans-serif";const sub=isHallRow(s)?(String(s.descr||"").split("\n")[0]||"зал автора сайта"):"автор: "+String(s.author||"посетитель");g.fillText(sub.length>34?sub.slice(0,33)+"…":sub,30,128);
        if(s.status&&s.status!=="approved"){g.fillStyle=s.status==="hidden"?"#6B6B6B":"#C8553D";g.fillRect(30,152,250,46);g.fillStyle="#FFFFFF";g.font="600 28px Golos Text, sans-serif";g.fillText(W_ST[s.status]||s.status,44,185)}});
      const t=new T.CanvasTexture(c);WTEX.add(t);if(!Q.plate.mesh){const left=Q.side===0,zc=Q.zc+W_DW/2+.55,m=new T.Mesh(new T.PlaneGeometry(.66,.29),new T.MeshBasicMaterial({map:t}));
        if(Q.pl){m.position.set(Q.pl.x,1.6,Q.pl.z);m.rotation.y=Q.pl.ry}else{m.position.set(left?-W_CW+.012:W_CW-.012,1.6,left?zc:zc);m.rotation.y=left?Math.PI/2:-Math.PI/2}S.add(m);Q.plate.mesh=m}else{Q.plate.mesh.material.map=t;Q.plate.mesh.material.needsUpdate=true}
      Q.plate.tex=t;Q.plate.mesh.visible=true}
    function wPlateOff(Q){wDrop(Q.plate.tex);Q.plate.tex=null;if(Q.plate.mesh){Q.plate.mesh.visible=false;Q.plate.mesh.material.map=null}}
    /* обстановка этажа (слито в несколько мешей): стены лобби и коридора с проёмами, потолок, рамы дверей, плафоны, лифт, табло этажа */
    function wDecor(){const K=PROPS.kit(WF.air),G=PROPS.G,wc=new T.Color(WF.wall).getHex(),cc=new T.Color(WF.ceil).getHex(),tg=[];
      const proxy=(x,y,z,sx,sy,sz)=>{const me=new T.Mesh(G.box,PROPS.M.plain);me.visible=false;me.scale.set(sx,sy,sz);me.position.set(x,y,z);me.updateMatrixWorld(true);camBlock.push(me);PROPS.propProxy.push(me)};
      const wall=(s0,t,n,len,H,holes)=>{const ry=Math.atan2(n[0],n[1]),hs=(holes||[]).slice().sort((p,q)=>p.a-q.a),pcs=[];let a=0;
        hs.forEach(hh=>{if(hh.a>a)pcs.push([a,hh.a,0,H]);pcs.push([hh.a,hh.b,hh.h,H]);a=Math.max(a,hh.b)});if(a<len)pcs.push([a,len,0,H]);
        pcs.forEach(([a,b,y0,y1])=>{const L=b-a,hh=y1-y0;if(L<.01||hh<.01)return;const g=new T.PlaneGeometry(L,hh,Math.max(1,Math.ceil(L/.8)),Math.max(1,Math.ceil(hh/.8)));tg.push(g);
          const m=(a+b)/2,cx=s0[0]+t[0]*m,cz=s0[1]+t[1]*m;K.geo(g,cx,(y0+y1)/2,cz,1,1,1,wc,{ry});proxy(cx-n[0]*.07,(y0+y1)/2,cz-n[1]*.07,Math.abs(t[0])*L+Math.abs(n[0])*.12,hh,Math.abs(t[1])*L+Math.abs(n[1])*.12);
          if(y0===0)K.box(cx+n[0]*.01,0,cz+n[1]*.01,Math.abs(t[0])*L+Math.abs(n[0])*.02,.09,Math.abs(t[1])*L+Math.abs(n[1])*.02,WF.trim)})};
      const hL=[],hR=[];WR.forEach(Q=>{const a=(-W_LZ-Q.zc)-W_DW/2;(Q.side===0?hL:hR).push({a,b:a+W_DW,h:W_DH})});
      wall([-W_LW,0],[1,0],[0,-1],W_LW*2,W_H,[]);wall([-W_LW,-W_LZ],[0,1],[1,0],W_LZ,W_H,[]);wall([W_LW,0],[0,-1],[-1,0],W_LZ,W_H,[]);
      wall([-W_LW,-W_LZ],[1,0],[0,1],W_LW-W_CW,W_H,[]);wall([W_CW,-W_LZ],[1,0],[0,1],W_LW-W_CW,W_H,[]);
      wall([-W_CW,-W_LZ],[0,-1],[1,0],W_LC-W_LZ,W_H,hL);wall([W_CW,-W_LZ],[0,-1],[-1,0],W_LC-W_LZ,W_H,hR);wall([-W_CW,-W_LC],[1,0],[0,1],W_CW*2,W_H,[]);
      [[0,-W_LZ/2,W_LW*2,W_LZ],[0,-(W_LZ+W_LC)/2,W_CW*2,W_LC-W_LZ]].forEach(([x,z,w,d])=>{const g=new T.PlaneGeometry(w,d,Math.max(1,Math.ceil(w/.8)),Math.max(1,Math.ceil(d/.8)));tg.push(g);K.geo(g,x,W_H,z,1,1,1,cc,{rx:Math.PI/2})});
      /* рамы дверей (насквозь через толщу стены — видны и из комнаты), коврики */
      WR.forEach(Q=>{const left=Q.side===0,xw=left?-W_CW-W_WT/2:W_CW+W_WT/2,dep=W_WT+.1,z=Q.zc;
        [-1,1].forEach(e=>K.box(xw,0,z+e*(W_DW/2+.04),dep,W_DH+.06,.08,WF.door));K.box(xw,W_DH,z,dep,.07,W_DW+.16,WF.door);
        K.box(left?-W_CW+.45:W_CW-.45,0,z,.6,.012,1.0,WF.trim,{x:1})});
      /* плафоны */
      HALLZ[0].pools.forEach(p=>{K.box(p.x,W_H-.05,p.z,.9,.04,.36,0xDADAD6);K.box(p.x,W_H-.07,p.z,.82,.012,.3,WF.lamp,{em:1.35})});
      tg.forEach(g=>{});stopFns.push(()=>tg.forEach(g=>g.dispose()));
      /* табло этажа на стене лобби и состояние пустого этажа */
      textPlane(textCanvas("Этаж "+wLab(WF.floor)+" · "+WF.name,WR.length?"Пространства посетителей: "+WR.length+". Двери — по обе стороны коридора.":"Пространства посетителей",{w:1024,h:300,ts:60,bs:30,pad:40,bg:"#FFFFFF",fg:"#16191D",fg2:"#5A626A"}),2.4,.7,-W_LW+.02,1.75,-2.6,Math.PI/2);
      if(!WR.length)textPlane(textCanvas("Здесь пока нет пространств.","Добавьте своё.",{w:1024,h:380,ts:64,bs:40,pad:48,bg:"#F4F2EC",fg:"#16191D",fg2:"#5A626A"}),2.2,.82,0,1.55,-W_LC+.02,0);
      liftAt(0,-.02,Math.PI,"Этаж "+wLab(WF.floor)+" · "+WF.name)}
    /* лифт: дверь в стене, табло, кнопка; E / «смотреть» — выбор этажа или музея книги */
    let LIFT=null;
    function liftAt(x,z,ry,label){const g=new T.Group(),st=mat(0xA9AEB3),dk=mat(0x3A3D41);g.position.set(x,0,z);g.rotation.y=ry;
      const fr=new T.Mesh(new T.BoxGeometry(1.9,2.42,.1),dk);fr.position.set(0,1.21,.02);g.add(fr);
      [-1,1].forEach(e=>{const d=new T.Mesh(new T.BoxGeometry(.78,2.16,.04),st);d.position.set(e*.4,1.1,.08);g.add(d)});
      const c=textCanvas("Лифт",label,{w:768,h:200,ts:56,bs:30,pad:28,bg:"#14171A",fg:"#F2F4F6",fg2:"#9FD3C8",font:"Golos Text, sans-serif"}),t=new T.CanvasTexture(c);
      const disp=new T.Mesh(new T.PlaneGeometry(1.3,.34),new T.MeshBasicMaterial({map:t}));disp.position.set(0,2.62,.08);g.add(disp);
      const bt=new T.Mesh(new T.BoxGeometry(.12,.2,.03),dk);bt.position.set(1.12,1.15,.06);g.add(bt);const bl=new T.Mesh(new T.CircleGeometry(.03,12),new T.MeshBasicMaterial({color:0x7FE3CC}));bl.position.set(1.12,1.15,.08);g.add(bl);
      S.add(g);g.updateMatrixWorld(true);const f=new T.Vector3(0,0,.9).applyMatrix4(g.matrixWorld);
      g.userData.lift=true;g.userData.label="Лифт: этажи посетителей и музей книги";g.userData.hb={x:f.x,z:f.z,top:2.4,r:.9};clickable.push(g);
      const a=new T.Vector3(-1,0,0).applyMatrix4(g.matrixWorld),b=new T.Vector3(1,0,.3).applyMatrix4(g.matrixWorld);block(Math.min(a.x,b.x),Math.max(a.x,b.x),Math.min(a.z,b.z),Math.max(a.z,b.z),2.7,"ns");
      stopFns.push(()=>{t.dispose()});LIFT={g,x,z};return g}
    function wPeers(hi){if(!opt.multi)return [];let L=[];try{L=opt.multi.others(WORLD?WID:"")||[]}catch(e){L=[]}
      if(WORLD)L=L.filter(p=>{const j=WHI[p.hall];return j!=null&&adj(j,hi)});return L}
    let PEERS=[];
    function stepWorld(hi,now){if(now-(stepWorld.t||0)<220)return;stepWorld.t=now;
      WR.forEach(Q=>{const dd=Math.hypot(P.x-Q.door[0],P.z-Q.door[1]),inR=hi===Q.hi,want=inR||(hi===0&&dd<11);
        if(want&&!Q.on)wActivate(Q);else if(!want&&Q.on&&dd>16)wDeact(Q);
        const pw=(hi===0&&dd<18)||inR;if(pw&&!Q.plate.tex)wPlate(Q);else if(!pw&&Q.plate.tex&&dd>24)wPlateOff(Q)})}
    function wOpenObj(g){const u=g.userData.sobj;if(u.o._p){openPhoto({src:WURL(u.o.img),caption:u.o.name});return}const f=WORLD?WORLD.onObj:opt.onSpaceObj;if(f)f(u.s,u.o,canvas)}
    /* ---- лифт: выбор этажа (четыре этажа посетителей и музей книги) ---- */
    let liftEl=null;
    function liftClose(){if(!liftEl)return;liftEl.remove();liftEl=null;try{canvas.focus({preventScroll:true})}catch(e){}}
    function liftOpen(){const go=WORLD?WORLD.onLift:(opt.lift&&opt.lift.go);if(!go||liftEl)return;if(locked())document.exitPointerLock();pause();
      const here=WORLD?WF.floor:LB?"inf":(typeof pmKeyHere==="function"&&pmKeyHere()==="pr")?"pr":"book",L=[["book","Музей книги · «Святилище»"],["pr","Дворец близких"],["inf","Библиотека"],["551","Этаж 551 · Верстак"],["43","Этаж 43 · Голоса"],["-1","Этаж −1 · Неотвеченное"]];
      const el=document.createElement("div");el.className="mz-lift";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Лифт: куда поехать");
      el.innerHTML=`<div class="mz-liftb"><b>Лифт</b><span>Этажи посетителей и музей книги</span>${L.map(([k,t])=>`<button type="button" data-lift="${k}"${k===here?' aria-current="true"':""}>${t}${k===here?" · вы здесь":""}</button>`).join("")}${LB?`<form class="mz-liftaddr" data-addr><span>Адрес зала библиотеки</span><label>ярус <input name="L" inputmode="numeric" value="${LB.L}" size="6"></label><label>зал <input name="q" inputmode="numeric" value="${LB.q}" size="6"> , <input name="r" inputmode="numeric" value="${LB.r}" size="6"></label><button type="submit">перейти</button></form>`:""}<button type="button" class="mz-liftx" data-lift="">Остаться</button></div>`;
      {const fa=el.querySelector("[data-addr]");if(fa){fa.addEventListener("click",ev=>ev.stopPropagation());fa.onsubmit=ev=>{ev.preventDefault();const v=k=>parseInt(String(fa[k].value).replace(/[−–]/g,"-"),10);const q=v("q"),r=v("r"),L=v("L");if([q,r,L].every(Number.isFinite)){liftClose();libJump(q,r,L)}}}}
      el.addEventListener("click",ev=>{const b=ev.target.closest("[data-lift]");if(!b){if(ev.target===el)liftClose();return}const k=b.dataset.lift;if(!k||k===here){liftClose();return}if(EZ&&!WORLD&&/^(book|pr|inf)$/.test(k)){liftClose();if(k==="pr")pmGo("pr");else if(k==="inf")libGo();else pmGo("sv");return}
        CARRY={at:Date.now(),fs:FS&&FS.mode?1:0,view:C.want};snd.cue("chat");liftClose();
        /* этап 22: пока собирается следующий этаж, полноэкранный вид закрыт шторкой — страница под ним не мелькает */
        if(CARRY.fs){let cv=document.getElementById("mzCarry");if(!cv){cv=document.createElement("div");cv.id="mzCarry";cv.setAttribute("aria-hidden","true");cv.style.cssText="position:fixed;inset:0;z-index:2147483000;background:#0C0E10;color:#CFC6B4;display:grid;place-items:center;font:500 14px/1 system-ui,sans-serif;letter-spacing:.08em";cv.textContent="лифт · "+(b.textContent||"").trim().slice(0,48);document.body.appendChild(cv)}clearTimeout(window.__mzCarryT);window.__mzCarryT=setTimeout(()=>{const c=document.getElementById("mzCarry");if(c)c.remove()},9000)}try{go(k)}catch(e){}});
      el.addEventListener("keydown",ev=>{if(ev.key==="Escape"){ev.preventDefault();liftClose()}else if(ev.key==="Tab"){const f=[...el.querySelectorAll("button")],i=f.indexOf(document.activeElement);if(ev.shiftKey&&i<=0){ev.preventDefault();f[f.length-1].focus()}else if(!ev.shiftKey&&i===f.length-1){ev.preventDefault();f[0].focus()}}ev.stopPropagation()});
      el.addEventListener("keyup",ev=>ev.stopPropagation());wrap.appendChild(el);liftEl=el;const fb=el.querySelector("[data-lift]:not([aria-current])");if(fb)fb.focus({preventScroll:true})}
    stopFns.push(liftClose);
    /* ---- (а) предметы книги без постамента: новые, переехавшие в другой зал, «База Героев» — свободное место в зале; сохранённое место (pos) — важнее ---- */
    const BOOKPED={},BUILTIN={};/* этап 12: BUILTIN — предметы, которые показывает встроенный экспонат зала: id → код зала */
    function bookFree(hi){const h=HALLZ[hi];if(!h)return null;const side=!!h.side,x0=(side?h.x0:-HW)+1.1,x1=(side?h.x1:HW)-1.1,za=h.z1+(side?1.1:2.7),zb=h.z0-(side?1.1:2.7);
      const near=(x,z,rad)=>blockers.some(b=>b[0]<1e5&&!(b[5]>2.3)&&x>b[0]-rad&&x<b[1]+rad&&z>b[2]-rad&&z<b[3]+rad);
      const ok=(x,z)=>{if(!side&&Math.abs(x)<2.3)return false;if(BRQ.some(Q=>Q.br.i===hi&&Math.hypot(x-Q.door[0],z-Q.door[1])<2.4))return false;if(h.k==="kv"&&(x<-1.5||(x>1.5&&z<h.z0-11)))return false;
        if(h.k==="hb"&&((x<BASE.x0+2.6&&Math.abs(z-BASE.DZ)<2.4)||(x>BASE.x1-2.6&&Math.abs(z-BASE2.DZ)<2.4)))return false;
        if(h.k==="hb2"&&x<BASE2.x0+2.6&&Math.abs(z-BASE2.DZ)<2.4)return false;
        if(near(x,z,.95))return false;if(![[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]].every(([a,b])=>inWalk(x+a,z+b)))return false;
        return [[1.05,0],[-1.05,0],[0,1.05],[0,-1.05]].some(([a,b])=>canStand(x+a,z+b))};
      const xs=[];if(side){for(let x=x0;x<=x1+1e-6;x+=.5)xs.push(+x.toFixed(2))}else{for(let a=2.5;a<=x1+1e-6;a+=.5)xs.push(+a.toFixed(2),-(+a.toFixed(2)))}
      for(let z=zb;z>=za-1e-6;z-=.5)for(const x of xs)if(ok(x,z))return {x,z:+z.toFixed(2)};return null}
    function pedMove(g,x,z,r){g.position.set(x,0,z);g.rotation.y=-(r||0)*Math.PI/180;const b=g.userData.blk;if(b){b[0]=x-.42;b[1]=x+.42;b[2]=z-.42;b[3]=z+.42}if(g.userData.ct)g.userData.ct.position.set(x,.012,z);g.userData.hb=null;MPX++;g.userData.r=r||0}
    function bookLate(){if(opt.lift)liftAt(-5,-.02,Math.PI,"Этажи посетителей");
      const H_K=Object.fromEntries(HALLZ.map((h,i)=>[h.k,i]));const has=id=>clickable.some(c=>c.userData.id===id);
      opt.objs.forEach(o=>{let p=o.pos;if(!p||p.h!==o.h||!isFinite(+p.x)||!isFinite(+p.z))return;
        /* этап 11: место, сохранённое до переноса «Базы» (прежние координаты арены), — переводим в новые */
        if((o.h==="hb"||o.h==="hb2")&&+p.z<=BASE_L.z0+.5&&+p.z>=BASE_L.z1-.5&&+p.x>BASE_L.xm)p=Object.assign({},p,{z:+p.z+BZ});const hi=H_K[o.h];if(hi==null||hallAt(+p.z,+p.x)!==hi)return;
        let g=BOOKPED[o.id];if(!g){if(BUILTIN[o.id]===o.h||(has(o.id)&&!o._fresh&&!BUILTIN[o.id]))return;g=pedestal(o,+p.x,+p.z)}pedMove(g,+p.x,+p.z,+p.r||0);g.userData.manual=true});
      /* этап 12: встроенный экспонат (открытки на столе, часы, тетрадь) не мешает предмету, переехавшему в другой зал, получить постамент */
      opt.objs.forEach(o=>{if(BOOKPED[o.id]||BUILTIN[o.id]===o.h||(has(o.id)&&!o._fresh&&!BUILTIN[o.id])||!(o._fresh||o.h==="hb"||o.h==="hb2"))return;const hi=H_K[o.h];if(hi==null)return;const s=bookFree(hi);if(!s){LATE.miss.push(o.id);return}
        const g=pedestal(o,s.x,s.z);g.userData.auto={x:s.x,z:s.z,r:0};g.userData.late=true;LATE.placed.push(o.id)})}
    const LATE={placed:[],miss:[]};
    /* ---- расстановка в 3D: «изменить расстановку» — владелец пространства в своей комнате, автор сайта в залах книги ---- */
    const ARR={can:false,open:false,hi:-1,sel:null,el:null,btn:null,busy:false,undo:[],pick:false};
    const arrOk=hi=>{const h=HALLZ[hi];if(!h)return false;if(h.Q)return !!h.Q.s.canEdit&&!!WSAVE;if(WORLD)return false;return ARR.can&&!!opt.placeBook&&(hi<NH||hi===IB||hi===IB2)};
    function arrItems(hi){const h=HALLZ[hi];if(h.Q){const Q=h.Q;return Q.objs.filter(Wo=>!Wo.o._p).map(Wo=>({id:Wo.o.id,name:Wo.o.name,kind:Wo.o.place&&Wo.o.place.kind==="ped"?"ped":"wall",manual:!!(Wo.pl&&Wo.pl.manual),Wo}))}
      return (byHall[h.k]||[]).map(o=>{const g=BOOKPED[o.id];return {id:o.id,name:o.name,kind:"ped",manual:!!(g&&g.userData.manual),shown:!!g,builtin:BUILTIN[o.id]===h.k,miss:LATE.miss.indexOf(o.id)>=0,o}})}
    function arrDraw(msg){if(!ARR.el)return;const it=arrItems(ARR.hi),sel=it.find(x=>x.id===ARR.sel);
      ARR.el.querySelector(".mz-arrt").textContent="Изменить расстановку · "+TN(HALLZ[ARR.hi].k);
      {const cur=ARR.el.querySelector(".mz-arrcur");if(cur)cur.textContent=sel?"Выбрано: "+sel.name+(sel.builtin?" · встроенный":sel.manual?" · место выбрано":(sel.shown||sel.Wo)?" · выставлен":" · не выставлен"):"Предмет не выбран"}
      const q_=(ARR.q||"").trim().toLowerCase(),f_=ARR.f||"",vis_=x=>!!(x.manual||x.shown||x.Wo||x.builtin);
      const itF=it.filter(x=>(!q_||String(x.name).toLowerCase().indexOf(q_)>=0)&&(!f_||(f_==="on"?vis_(x):!vis_(x))));
      ARR.el.querySelector(".mz-arrl").innerHTML=itF.length?itF.map(x=>`<button type="button" data-id="${x.id}" aria-pressed="${x.id===ARR.sel}">${String(x.name).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}<small>${x.builtin?"встроенный экспонат зала — стоит на своём месте":(x.kind==="ped"?"на постаменте":"на стене")+" · "+(x.manual?"место выбрано":x.Wo?"автоматически":x.shown?"автоматически":x.miss?"не выставлен: в зале нет свободного места — поставьте вручную":"не выставлен")}</small></button>`).join(""):`<p>${it.length?"Ничего не найдено.":"Предметов нет."}</p>`;
      ARR.el.querySelectorAll("[data-a]").forEach(b=>{const a=b.dataset.a;b.disabled=a==="undo"?(ARR.busy||!ARR.undo.length):(ARR.busy||!sel||!!sel.builtin||((a==="rot"||a==="r+"||a==="r-")&&sel.kind!=="ped")||(a==="rot"&&!sel.Wo&&!sel.shown)||(a==="auto"&&!sel.manual));if(a==="pick")b.setAttribute("aria-pressed",String(!!ARR.pick))});
      if(msg!=null)ARR.el.querySelector(".mz-arrs").textContent=msg;
      ARR.el.querySelectorAll(".mz-arrl [data-id]").forEach(b=>b.onclick=()=>{ARR.sel=b.dataset.id;arrDraw("");try{canvas.focus({preventScroll:true})}catch(e){}})}
    function arrOpen(v){ARR.open=v;if(ARR.btn)ARR.btn.setAttribute("aria-expanded",String(v));if(!v){if(ARR.el){ARR.el.remove();ARR.el=null}return}
      ARR.hi=lastHall;if(!ARR.el){const el=document.createElement("div");el.className="mz-arrp";el.setAttribute("role","group");el.setAttribute("aria-label","Изменить расстановку");
        el.innerHTML=`<div class="mz-arrh"><b class="mz-arrt"></b><button type="button" class="mz-arrx" aria-label="Закрыть расстановку">✕</button></div><p class="mz-arrhint">${HALLZ[lastHall]&&HALLZ[lastHall].Q?"Выберите предмет, подойдите к месту и нажмите «поставить здесь»: картина встанет на ближайшую стену на высоте глаз, постамент — на шаг впереди вас.":"Выберите предмет, подойдите к месту и нажмите «поставить здесь»: постамент встанет на шаг впереди вас, лицом к вам."}</p>
          <div class="mz-arrfind"><input type="search" data-q placeholder="Найти предмет по названию" aria-label="Найти предмет по названию"><select data-f aria-label="Показать"><option value="">все</option><option value="on">выставлены</option><option value="off">не выставлены</option></select></div><p class="mz-arrcur" role="status"></p>
          <div class="mz-arrl"></div><div class="mz-arra"><button type="button" data-a="here">поставить здесь</button><button type="button" data-a="pick">указать мышью</button><button type="button" data-a="auto">вернуть на автоматическое место</button></div>
          <div class="mz-arra mz-arrn" aria-label="Точная расстановка"><button type="button" data-a="nl" title="влево на 25 см">←</button><button type="button" data-a="nf" title="вперёд на 25 см (картина — выше)">↑</button><button type="button" data-a="nb" title="назад на 25 см (картина — ниже)">↓</button><button type="button" data-a="nr" title="вправо на 25 см">→</button><button type="button" data-a="r-" title="повернуть на 15° влево">↺ 15°</button><button type="button" data-a="r+" title="повернуть на 15° вправо">↻ 15°</button><button type="button" data-a="rot">90°</button><button type="button" data-a="undo" title="Ctrl+Z">отменить</button></div>
          <p class="mz-arrhint" style="margin-top:6px">Стрелки двигают выбранное по направлению взгляда; у картины ↑↓ меняют высоту. С клавиатуры: Shift + стрелки, [ и ] — поворот, Ctrl+Z — отмена.</p>${!WORLD&&opt.hallEdit?'<div class="mz-arra"><button type="button" data-hs>оформление залов</button></div>':""}<p class="mz-arrs" role="status" aria-live="polite"></p>`;
        el.querySelector(".mz-arrx").onclick=()=>arrOpen(false);{const hb_=el.querySelector("[data-hs]");if(hb_)hb_.onclick=()=>{if(locked())document.exitPointerLock();pause();const h_=HALLZ[ARR.hi],st_=el.querySelector(".mz-arrs");/* этап 14: индикатор и ошибка загрузки редактора */Promise.resolve(opt.hallEdit.open(h_.Q?"a:"+h_.Q.s.id:h_.k,hb_,(t,e)=>{if(st_){st_.textContent=t||"";st_.classList.toggle("err",!!e)}})).catch(()=>{})}}el.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>arrAct(b.dataset.a));
        {const qi=el.querySelector("[data-q]"),fs=el.querySelector("[data-f]");qi.value=ARR.q||"";fs.value=ARR.f||"";qi.oninput=()=>{ARR.q=qi.value;arrDraw()};fs.onchange=()=>{ARR.f=fs.value;arrDraw()};qi.addEventListener("keydown",ev=>ev.stopPropagation())}
        el.addEventListener("pointerdown",ev=>ev.stopPropagation());hud.appendChild(el);ARR.el=el}
      if(HALLZ[ARR.hi].Q){const s=HALLZ[ARR.hi].space;arrDraw(isHallRow(s)?"Зал автора сайта: изменения видны всем сразу.":"Статус пространства: "+(W_ST[s.status]||s.status)+". После изменений его снова проверяет автор сайта.")}else arrDraw("")}
    function arrSync(hi){if(!ARR.btn)return;const ok=arrOk(hi);ARR.btn.hidden=!ok;if(ARR.open&&(!ok||hi!==ARR.hi)){if(ok){ARR.hi=hi;ARR.sel=null;arrDraw("")}else arrOpen(false)}}
    async function arrAct(a,at,forced,noUndo){if(ARR.busy)return;if(a==="pick"){ARR.pick=!ARR.pick;arrDraw(ARR.pick?"Нажмите на пол в том месте, куда поставить предмет. Esc — отмена.":"");return}
      if(a==="undo"){const u=ARR.undo.pop();if(!u){arrDraw("Отменять нечего.");return}ARR.sel=u.id;if(u.hi!==ARR.hi){arrDraw("Последнее действие было в другом зале — перейдите туда.");ARR.undo.push(u);return}return arrAct("set",null,{v:u.prev},true)}
      const hi=ARR.hi,it=arrItems(hi).find(x=>x.id===ARR.sel);if(!it)return;const say=t=>arrDraw(t);
      /* этап 25: точная расстановка — сдвиг на 25 см (по взгляду), поворот на 15°, высота картины, отмена */
      if(/^(n[fblr]|r[+-])$/.test(a)){const yaw=C.yaw!=null?C.yaw:P.yaw,ffx=-Math.sin(yaw),ffz=-Math.cos(yaw),dir=a==="nf"?[ffx,ffz]:a==="nb"?[-ffx,-ffz]:a==="nr"?[-ffz,ffx]:a==="nl"?[ffz,-ffx]:[0,0];
        if(HALLZ[hi].Q){const Q=HALLZ[hi].Q,Wo=it.Wo,o=Wo.o,w=+Q.r.w,d=+Q.r.d,cur=o.place&&(isFinite(o.place.x)||o.place.wall)?o.place:(Wo.pl||{});
          if(it.kind==="ped"){if(!isFinite(cur.x)){say("Сначала поставьте предмет.");return}const c=Math.round(Math.cos(Q.F.rot)),s_=Math.round(Math.sin(Q.F.rot)),ld=[dir[0]*c-dir[1]*s_,dir[0]*s_+dir[1]*c];
            const cl=(v,m)=>Math.max(-m,Math.min(m,v)),q4=v=>Math.round(v*4)/4;let x=cl(q4(cur.x+ld[0]*.25),w/2-.8),z=cl(q4(cur.z+ld[1]*.25),d/2-.8),r=cur.r||0;
            if(a==="r+")r=(r+15)%360;if(a==="r-")r=(r+345)%360;
            if(a[0]==="n"&&((z>d/2-1.9&&Math.abs(x)<1.25)||Q.objs.some(W2=>W2!==Wo&&W2.pl&&W2.pl.kind==="ped"&&Math.hypot(W2.pl.x-x,W2.pl.z-z)<1.2))){say("Дальше нельзя: рядом дверь или другой постамент.");return}
            forced={v:{kind:"ped",x:+x.toFixed(2),z:+z.toFixed(2),r}}}
          else{if(!cur.wall){say("Сначала поставьте картину на стену.");return}if(a[0]==="r"){say("Картину не поворачивают — двигайте её вдоль стены и по высоте.");return}
            const L=cur.wall==="n"||cur.wall==="s"?w:d;let u=+cur.u||0,y=isFinite(+cur.y)?+cur.y:1.5;if(a==="nl")u-=.25;if(a==="nr")u+=.25;if(a==="nf")y+=.1;if(a==="nb")y-=.1;
            u=Math.max(-L/2+.5,Math.min(L/2-.5,u));y=Math.max(.9,Math.min(2.4,y));forced={v:{kind:"wall",wall:cur.wall,u:+u.toFixed(2),y:+y.toFixed(2)}}}}
        else{const g=BOOKPED[it.id];if(!g){say("Сначала поставьте предмет.");return}const q4=v=>Math.round(v*4)/4;let x=g.position.x,z=g.position.z,r=g.userData.r||0;
          if(a[0]==="n"){x=q4(x+dir[0]*.25);z=q4(z+dir[1]*.25)}if(a==="r+")r=(r+15)%360;if(a==="r-")r=(r+345)%360;forced={v:{h:HALLZ[hi].k,x:+x.toFixed(2),z:+z.toFixed(2),r},check:a[0]==="n"}}}
      const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);
      if(HALLZ[hi].Q){const Q=HALLZ[hi].Q,Wo=it.Wo,o=Wo.o,r=Q.r,w=+r.w,d=+r.d;let place;const prevPl=o.place?JSON.parse(JSON.stringify(o.place)):{kind:it.kind};
        if(forced)place=forced.v||{kind:it.kind};
        else if(a==="auto")place={kind:it.kind};
        else if(a==="rot"){const p=o.place||{};if(!isFinite(p.x)){const c=Wo.pl;place={kind:"ped",x:c.x,z:c.z,r:((c.r||0)+90)%360}}else place={kind:"ped",x:p.x,z:p.z,r:((p.r||0)+90)%360}}
        else{const [lx,lz]=at?wLocal(Q,at.x,at.z):wLocal(Q,P.x,P.z);if(Math.abs(lx)>w/2+.05||Math.abs(lz)>d/2+.05){say(at?"Это место за пределами комнаты.":"Сначала войдите в комнату.");return}
          if(it.kind==="wall"){const dist={n:lz+d/2,s:d/2-lz,e:w/2-lx,w:lx+w/2};const k=Object.keys(dist).sort((p,q)=>dist[p]-dist[q])[0],L=k==="n"||k==="s"?w:d;
            let u=k==="n"?lx:k==="e"?lz:k==="s"?-lx:-lz;u=Math.max(-L/2+.5,Math.min(L/2-.5,u));const DW_=Q.dw||W_DW;if(k==="s"&&Math.abs(u)<DW_/2+.55)u=(u<0?-1:1)*(DW_/2+.55);place={kind:"wall",wall:k,u:+u.toFixed(2),y:1.5}}
          else{const c=Math.round(Math.cos(Q.F.rot)),s_=Math.round(Math.sin(Q.F.rot)),lf=[fx*c-fz*s_,fx*s_+fz*c];
            const cl=(v,m)=>Math.max(-m,Math.min(m,v)),snap=v=>Math.round(v*2)/2;let x=cl(snap(lx+(at?0:lf[0]*1.1)),w/2-.8),z=cl(snap(lz+(at?0:lf[1]*1.1)),d/2-.8);
            const bad=(x,z)=>(z>d/2-1.9&&Math.abs(x)<1.25)||Q.objs.some(W2=>W2!==Wo&&W2.pl&&W2.pl.kind==="ped"&&Math.hypot(W2.pl.x-x,W2.pl.z-z)<1.4);
            if(bad(x,z)){let f=null;for(let rr=.5;rr<4&&!f;rr+=.5)for(let k=0;k<16&&!f;k++){const nx=cl(snap(x+Math.cos(k/16*Math.PI*2)*rr),w/2-.8),nz=cl(snap(z+Math.sin(k/16*Math.PI*2)*rr),d/2-.8);if(!bad(nx,nz))f=[nx,nz]}
              if(!f){say("Здесь не поместится: рядом дверь или другие постаменты.");return}x=f[0];z=f[1]}
            const th=Math.atan2(lx-x,lz-z);place={kind:"ped",x,z,r:((Math.round(-th*180/Math.PI/15)*15)%360+360)%360}}}
        ARR.busy=true;say("Сохраняем…");try{const res=await WSAVE(Q.s,o,place);if(stopped)return;if(!noUndo){ARR.undo.push({hi,id:it.id,prev:prevPl});if(ARR.undo.length>30)ARR.undo.shift()}o.place=res&&res.obj&&res.obj.place||place;if(res&&res.status)Q.s.status=res.status;
          const L=wLayoutObjs(Q);Q.objs.forEach(W2=>wApply(Q,W2,L.get(W2.o.id)));if(Q.on)Q.objs.forEach(W2=>{W2.grp.visible=true;if(!W2.pt)wObjOn(Q,W2)});if(Q.plate.tex){wPlateOff(Q)}
          ARR.busy=false;say(isHallRow(Q.s)?"Сохранено.":"Сохранено. Статус пространства: "+(W_ST[Q.s.status]||Q.s.status||"—")+".")}
        catch(e){ARR.busy=false;say((WMSG&&WMSG(e))||"Не получилось сохранить.")}return}
      /* залы книги: место — в координатах музея (obj_edits.data.pos) */
      const h=HALLZ[hi],o=it.o;let g=BOOKPED[o.id],pos=null;const prevPos=g&&g.userData.manual?{h:h.k,x:+g.position.x.toFixed(2),z:+g.position.z.toFixed(2),r:g.userData.r||0}:null;
      const fits=(x,z)=>hallAt(z,x)===hi&&[[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45]].every(([p,q])=>inWalk(x+p,z+q))&&!blockers.some(b=>b!==(g&&g.userData.blk)&&b[0]<1e5&&!(b[5]>2.3)&&x>b[0]-.5&&x<b[1]+.5&&z>b[2]-.5&&z<b[3]+.5);
      if(forced){pos=forced.v||null;if(pos&&forced.check&&!fits(pos.x,pos.z)){say("Дальше нельзя: стена или другой предмет.");return}}
      else if(a==="auto")pos=null;
      else if(a==="rot"){if(!g)return;pos={h:h.k,x:+g.position.x.toFixed(2),z:+g.position.z.toFixed(2),r:((g.userData.r||0)+90)%360}}
      else{const x=Math.round((at?at.x:P.x+fx*1.2)*4)/4,z=Math.round((at?at.z:P.z+fz*1.2)*4)/4;const own=g&&g.userData.blk;
        if(hallAt(z,x)!==hi||![[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45]].every(([p,q])=>inWalk(x+p,z+q))||blockers.some(b=>b!==own&&b[0]<1e5&&!(b[5]>2.3)&&x>b[0]-.5&&x<b[1]+.5&&z>b[2]-.5&&z<b[3]+.5)){say("Здесь не поместится: отойдите от стен и других предметов.");return}
        const th=Math.atan2(P.x-x,P.z-z);pos={h:h.k,x,z,r:((Math.round(-th*180/Math.PI/15)*15)%360+360)%360}}
      ARR.busy=true;say("Сохраняем…");try{await opt.placeBook.save(o.id,pos);if(stopped)return;if(!noUndo){ARR.undo.push({hi,id:it.id,prev:prevPos});if(ARR.undo.length>30)ARR.undo.shift()}
        if(pos){if(!g){g=pedestal(o,pos.x,pos.z);updSeen()}pedMove(g,pos.x,pos.z,pos.r);g.userData.manual=true}
        else if(g){g.userData.manual=false;const au=g.userData.auto;if(au)pedMove(g,au.x,au.z,au.r||0)}
        ARR.busy=false;say(pos?"Сохранено: место предмета в зале.":"Место сброшено: предмет стоит на автоматическом месте"+(g&&!g.userData.auto?" (после перезагрузки — если оно у него есть)":"")+".")}
      catch(e){ARR.busy=false;say((opt.placeBook.msg&&opt.placeBook.msg(e))||"Не получилось сохранить.")}}
    function arrInit(){const ctl=hud.querySelector(".mz-ctl");if(!ctl)return;const b=document.createElement("button");b.type="button";b.className="mz-arr";b.hidden=true;b.setAttribute("aria-expanded","false");b.setAttribute("aria-label","Изменить расстановку предметов");
      b.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 13h12M4 13V8h3v5M9 13V4h3v9" fill="none" stroke="currentColor" stroke-width="1.5"/></svg><span>расстановка</span>';ctl.insertBefore(b,ctl.querySelector(".mz-help"));ARR.btn=b;
      on(b,"click",()=>arrOpen(!ARR.open));stopFns.push(()=>{arrOpen(false);b.remove()});
      if(!WORLD&&opt.placeBook&&opt.placeBook.can)Promise.resolve(opt.placeBook.can()).then(v=>{if(stopped)return;ARR.can=!!v;arrSync(lastHall);if(v&&!AUTHOR){AUTHOR=true;window.__mzAuthor=true;lsSet("cv2_mz_author","1");const k_=myAv();if(k_&&k_!==P.av){P.av=k_;avAttach(me,{key:P.av})}}}).catch(()=>{})}
    /* карта мира: сверху — окрестность (коридор вправо), снизу — весь коридор с дверями; нажатие на дверь — к двери */
    function drawMapW(){const W=mapC.clientWidth||232,dpr=Math.min(2,window.devicePixelRatio||1),g=mg;if(!W)return;
      if(mapC.width!==Math.round(W*dpr)||mapC.height!==Math.round(MTOT*dpr)){mapC.width=Math.round(W*dpr);mapC.height=Math.round(MTOT*dpr)}
      g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,MTOT);const ox=W*.42,mx=zz=>ox+(P.z-zz)*MSC,my=x=>MLH/2+(x-P.x)*MSC;
      g.save();g.beginPath();g.rect(0,0,W,MLH);g.clip();
      const rr=(x0,x1,z0,z1,cur,i)=>{const a=mx(z1),b=mx(z0),ya=my(x0),yb=my(x1);g.fillStyle=cur?"rgba(224,58,30,.26)":MAPC[i];g.fillRect(Math.min(a,b),ya,Math.abs(b-a),yb-ya);g.strokeStyle=cur?"#E03A1E":"rgba(255,255,255,.4)";g.lineWidth=cur?1.6:1;g.strokeRect(Math.min(a,b)+.5,ya+.5,Math.abs(b-a)-1,yb-ya-1)};
      rr(-W_LW,W_LW,0,-W_LZ,lastHall===0,0);rr(-W_CW,W_CW,-W_LZ,-W_LC,lastHall===0,0);WR.forEach(Q=>{const h=HALLZ[Q.hi];rr(h.x0,h.x1,h.z0,h.z1,lastHall===Q.hi,Q.hi)});
      WR.forEach(Q=>Q.objs.forEach(Wo=>{if(!Wo.grp)return;const b=Wo.grp.userData.hb||{x:Wo.grp.position.x,z:Wo.grp.position.z};const x=mx(b.z),y=my(b.x);if(x<-3||x>W+3)return;g.fillStyle=Wo.grp===nearObj?"#E03A1E":"rgba(255,255,255,.6)";g.fillRect(x-1.6,y-1.6,3.2,3.2)}));
      if(LIFT){g.fillStyle="#7FE3CC";g.fillRect(mx(LIFT.z)-2,my(LIFT.x)-4,4,8)}
      PEERS.forEach(p=>{const x=mx(p.z),y=my(p.x);g.fillStyle=p.color||"#8AB";g.beginPath();g.arc(x,y,3,0,7);g.fill()});
      {const x=mx(P.z),y=my(P.x),c=Math.cos(P.yaw),sn=-Math.sin(P.yaw),px=-sn,py=c;g.fillStyle="#FFFFFF";g.strokeStyle="#0E1013";g.lineWidth=1.2;g.beginPath();g.moveTo(x+c*6.5,y+sn*6.5);g.lineTo(x-c*4+px*4,y-sn*4+py*4);g.lineTo(x-c*2,y-sn*2);g.lineTo(x-c*4-px*4,y-sn*4-py*4);g.closePath();g.fill();g.stroke()}
      g.restore();
      /* весь коридор: полоса, двери слева (сверху) и справа (снизу) с номерами */
      const y0=MLH+MGAP,H2=MTOT-y0,cy=y0+H2/2,sx=(W-14)/W_LC,X=z=>7+(-z)*sx;MP_.wdoors=[];
      g.fillStyle=lastHall===0?"rgba(224,58,30,.35)":"rgba(255,255,255,.18)";g.fillRect(X(0),cy-6,X(-W_LC)-X(0),12);g.fillStyle="#7FE3CC";g.fillRect(X(0),cy-9,4,18);
      g.font="600 9px ui-monospace, monospace";g.textAlign="center";g.textBaseline="middle";
      WR.forEach((Q,i)=>{const x=X(Q.zc),up=Q.side===0,cur=lastHall===Q.hi,bw=Math.max(8,Math.min(26,+Q.r.w*sx)),by=up?cy-6-24:cy+6+2;g.fillStyle=cur?"#E03A1E":Q.s.status!=="approved"?"rgba(200,85,61,.55)":MAPC[Q.hi];g.fillRect(x-bw/2,by,bw,22);
        g.fillStyle="#FFFFFF";g.fillText(String(i+1),x,by+11);MP_.wdoors.push([x-bw/2,by,bw,22,i])});
      PEERS.forEach(p=>{g.fillStyle=p.color||"#8AB";g.beginPath();g.arc(X(p.z),cy,2.2,0,7);g.fill()});
      g.fillStyle="#FFFFFF";g.strokeStyle="#0E1013";g.beginPath();g.arc(X(Math.min(0,P.z)),lastHall===0?cy:cy+(HALLZ[lastHall]&&HALLZ[lastHall].Q&&HALLZ[lastHall].Q.side===0?-17:17),2.8,0,7);g.fill();g.stroke();
      mapDirty=false}
    function mapClickW(ev){const rc=mapC.getBoundingClientRect();if(!rc.width)return;const x=(ev.clientX-rc.left)*(mapC.clientWidth/rc.width),y=(ev.clientY-rc.top)*(MTOT/rc.height);
      if(y<MLH+MGAP)return;const q=(MP_.wdoors||[]).find(q=>x>=q[0]-3&&x<=q[0]+q[2]+3&&y>=q[1]-3&&y<=q[1]+q[3]+3);
      if(q){const Q=WR[q[4]],left=Q.side===0;P.x=left?-W_CW+.75:W_CW-.75;P.z=Q.zc;P.yaw=left?Math.PI/2:-Math.PI/2;P.y=0;C.yaw=P.yaw;C.pitch=clampPitch(-.15);V.x=V.z=V.vy=0;V.ground=true;target=null;piv.set(P.x,1.55,P.z);try{canvas.focus({preventScroll:true})}catch(e){}return}
      if(x<30)goHall(0)}
    function wBar(){return HALLZ.map((h,i)=>`<button type="button" data-h="${i}"${i?` class="mz-branch" title="${String(h.name).replace(/"/g,"&quot;")}"`:""}>${i?"↳ ":""}${String(h.short).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}</button>`).join("")}
    const VEST=[],FIGHT_HOOK={};
    /* встраивание зоны: строим в её координатах, потом переносим (группа + прямоугольники ходьбы + записи залов) */
    function embLayout(z,fn){const n0=S.children.length,w0=walk.length,h0=HALLZ.length,wid=WID;fn();WID=wid;
      const G=new T.Group();G.position.set(z.ox,0,z.oz);G.rotation.y=z.rot;S.children.slice(n0).forEach(o=>G.add(o));S.add(G);z.G=G;
      for(let i=w0;i<walk.length;i++){const r=walk[i];const q=ezR(z,r);r[0]=q[0];r[1]=q[1];r[2]=q[2];r[3]=q[3]}
      for(let i=h0;i<HALLZ.length;i++){const h=HALLZ[i];h.emb=z;const hb=ezR(z,h.hit);h.hit=hb;const bb=ezR(z,[h.x0,h.x1,h.z1,h.z0]);h.x0=bb[0];h.x1=bb[1];h.z1=bb[2];h.z0=bb[3];const c=ezW(z,h.cx,h.cz);h.cx=c[0];h.cz=c[1];
        if(h.spawn){const sp=ezW(z,h.spawn.x,h.spawn.z);h.spawn={x:sp[0],z:sp[1],yaw:(h.spawn.yaw||0)+z.rot}}(h.pools||[]).forEach(p=>{const q=ezW(z,p.x,p.z);p.x=q[0];p.z=q[1]});
        VEST.push([hb[0]-.35,hb[1]+.35,hb[2]-.35,hb[3]+.35,i])}return h0}
    /* ---------- этап 36: лифт из «Святилища» на вершину горы — отдельная комната над облаками. Без загрузки: лифт закрывает двери, короткое затемнение — и вы наверху ---------- */
    const TOP={hi:-1,x:0,z:420,lifts:[]};
    function tpLayout(){const x0=TOP.x-16,x1=TOP.x+16,z0=TOP.z+16,z1=TOP.z-16;WN.wtop="Вершина";
      HALLZ.push({k:"wtop",side:true,bz:0,world:"c",floor:"stone",D:32,z0,z1,x0,x1,H:40,cz:TOP.z,cx:TOP.x,pools:[{x:TOP.x,z:TOP.z,r:5,w:1.2,c:[.5,.55,.62]}],name:"Вершина",short:"Вершина",spawn:{x:TOP.x,z:TOP.z+4,yaw:0},hit:[x0,x1,z1,z0]});
      const hi=HALLZ.length-1;TOP.hi=hi;VEST.push([x0-.3,x1+.3,z1-.3,z0+.3,hi]);
      const fm=new T.Mesh(new T.CylinderGeometry(15.5,15.5,.3,48),bmat({map:tex("stone","",[8,8])}));fm.position.set(TOP.x,-.15,TOP.z);S.add(fm);floors.push(fm);surf.push(fm);
      walk.push([TOP.x-13.6,TOP.x+13.6,TOP.z-13.6,TOP.z+13.6])}
    function tpDecor(){const K=PROPS.kit("wtop"),X=TOP.x,Z=TOP.z;
      /* скала под площадкой, перила по кругу */
      const rock=new T.Mesh(new T.CylinderGeometry(15.4,26,70,24,1,true),new T.MeshLambertMaterial({color:0x6E6A66}));rock.position.set(X,-35.3,Z);S.add(rock);
      for(let i=0;i<48;i++){const a=i/48*Math.PI*2;K.box(X+Math.cos(a)*14.2,0,Z+Math.sin(a)*14.2,.08,1.05,.08,0x2E3136)}
      const rail=new T.Mesh(new T.TorusGeometry(14.2,.04,6,96),new T.MeshLambertMaterial({color:0x2E3136}));rail.rotation.x=Math.PI/2;rail.position.set(X,1.05,Z);S.add(rail);
      for(let i=0;i<64;i++){const a=i/64*Math.PI*2,a2=(i+1)/64*Math.PI*2;const x0=X+Math.cos(a)*14.4,z0=Z+Math.sin(a)*14.4,x1=X+Math.cos(a2)*14.4,z1=Z+Math.sin(a2)*14.4;K.solid(Math.min(x0,x1)-.15,Math.max(x0,x1)+.15,Math.min(z0,z1)-.15,Math.max(z0,z1)+.15,1.05,"ns")}
      /* комната: стеклянный павильон 10×8 с крышей, вход с юга */
      const W=10,D=8,H=3.6,zf=Z+1,zb=Z-7;K.box(X,H,(zf+zb)/2,W+.4,.25,D+.4,0x2B2E33);
      [[-W/2,1],[W/2,1]].forEach(([dx])=>{K.box(X+dx,0,(zf+zb)/2,.12,H,D,0xBFD8E6,{glass:true});K.solid(X+dx-.1,X+dx+.1,zb,zf,H,"ns")});
      K.box(X,0,zb,W,H,.12,0xBFD8E6,{glass:true});K.solid(X-W/2,X+W/2,zb-.1,zb+.1,H,"ns");
      [-1,1].forEach(sg=>{K.box(X+sg*(W/4+.75),0,zf,W/2-1.5,H,.12,0xBFD8E6,{glass:true});K.solid(sg>0?X+1.5:X-W/2,sg>0?X+W/2:X-1.5,zf-.1,zf+.1,H,"ns")});
      for(let i=-2;i<=2;i++){K.box(X+i*W/4,0,zf,.1,H,.1,0x2B2E33);K.box(X+i*W/4,0,zb,.1,H,.1,0x2B2E33)}
      /* внутри: скамья у окна, стол с чайником и книгой, плед */
      K.box(X,0,zb+1,4,.45,.6,0x6B5238);K.solid(X-2,X+2,zb+.7,zb+1.3,.45);
      K.box(X+3,0,Z-3,1.2,.75,.8,0x8A6A44);K.solid(X+2.4,X+3.6,Z-3.4,Z-2.6,.75);K.cyl(X+3.2,.75,Z-3,.12,.2,0xE9EEF2);K.box(X+2.7,.75,Z-2.9,.3,.05,.22,0x6B2A22);
      K.box(X-3,0,Z-4,.9,.4,1.8,0x3A4A5A);K.solid(X-3.45,X-2.55,Z-4.9,Z-3.1,.4);
      /* горы вокруг: хребты из шума, скалы и снег по высоте и крутизне (этап 47) */
      NAT.tag="top";natSky(X,Z,1500);natMountains({cx:X,cz:Z,a0:0,a1:Math.PI*2,r0:140,r1:900,base:-60,hmax:210,fq:.0032,seed:5,na:300,nr:44,hz0:250,hz1:1600});
      /* море облаков */
      /* этап 61: море облаков под вершиной и облака в небе плывут (шум в шейдере, сдвиг по времени) */const cl=natClouds(X,Z,-22,1800,{k:.95,sp:2.4,sea:1});natClouds(X,Z,230,4200,{k:.75,sp:4,cov:.4});
      const sun=new T.Mesh(new T.SphereGeometry(9,20,14),new T.MeshBasicMaterial({color:0xFFF1C8,fog:false}));sun.position.set(X-120,60,Z-140);S.add(sun);TOP.sun=sun;
      
      TOP.lifts.push(skyLift(X+3.2,zf+3.2,0,"Вершина","sv"))}
    /* этап 38: лифт на вершину — латунь и стекло, решётчатые двери-гармошка, светящаяся кабина, веер-указатель над дверью */
    function skyLift(x,z,ry,label,dest){const g=new T.Group(),brass=new T.MeshLambertMaterial({color:0xC9A24A,emissive:0x3A2A08}),dark=new T.MeshLambertMaterial({color:0x1A1714}),glass=new T.MeshLambertMaterial({color:0xCFE4EE,transparent:true,opacity:.22,depthWrite:false});g.position.set(x,0,z);g.rotation.y=ry;
      const add=(geo,m,px,py,pz)=>{const o=new T.Mesh(geo,m);o.position.set(px,py,pz);g.add(o);return o};
      add(new T.BoxGeometry(2.4,.12,1.8),dark,0,.06,-.45);
      [[-1.1,.4],[1.1,.4],[-1.1,-1.3],[1.1,-1.3]].forEach(([px,pz])=>add(new T.CylinderGeometry(.055,.055,3.1,10),brass,px,1.6,pz));
      const back=add(new T.BoxGeometry(2.2,2.9,.04),new T.MeshLambertMaterial({color:0x2A2E30}),0,1.57,-1.3);add(new T.BoxGeometry(1.4,2,.02),new T.MeshBasicMaterial({color:0x8FA3AA}),0,1.45,-1.27);
      [-1.1,1.1].forEach(px=>add(new T.BoxGeometry(.03,2.9,1.65),glass,px,1.57,-.45));
      add(new T.BoxGeometry(2.1,.02,1.6),new T.MeshBasicMaterial({color:0xFFE3A6}),0,2.98,-.45);add(new T.BoxGeometry(2.05,.04,1.6),new T.MeshLambertMaterial({color:0x6B4A24}),0,.14,-.45);
      add(new T.BoxGeometry(.04,1.4,.04),brass,0,.9,-1.2).visible=false;
      add(new T.BoxGeometry(2.45,.36,1.9),brass,0,3.3,-.45);
      add(new T.TorusGeometry(.5,.035,6,24,Math.PI),brass,0,3.5,.5);
      /* решётка дверей: косая латунная сетка на прозрачном */
      const gc=document.createElement("canvas");gc.width=128;gc.height=256;const gg=gc.getContext("2d");gg.strokeStyle="#D8B45A";gg.lineWidth=5;gg.strokeRect(3,3,122,250);gg.lineWidth=3;for(let k=-256;k<256;k+=32){gg.beginPath();gg.moveTo(k,0);gg.lineTo(k+256,256);gg.stroke();gg.beginPath();gg.moveTo(k+256,0);gg.lineTo(k,256);gg.stroke()}
      const gt=new T.CanvasTexture(gc),gm=new T.MeshBasicMaterial({map:gt,transparent:true,alphaTest:.3,side:T.DoubleSide});
      const dL=add(new T.PlaneGeometry(.95,2.6),gm,-.47,1.45,.42),dR=add(new T.PlaneGeometry(.95,2.6),gm,.47,1.45,.42);
      const c=textCanvas(label==="Вершина"?"↓ Святилище":"↑ Вершина",label==="Вершина"?"лифт вниз":"лифт на вершину горы",{w:768,h:220,ts:64,bs:30,pad:26,bg:"#1A1714",fg:"#F3DFA8",fg2:"#C9A24A",font:"Literata, Georgia, serif"}),t=new T.CanvasTexture(c);
      add(new T.PlaneGeometry(1.5,.43),new T.MeshBasicMaterial({map:t}),0,3.3,.53);S.add(g);g.updateMatrixWorld(true);
      camBlock.push(back);const f=new T.Vector3(0,0,1.7).applyMatrix4(g.matrixWorld);g.userData.tele=dest;g.userData.label=label==="Вершина"?"Лифт вниз — в «Святилище»":"Лифт на вершину горы";g.userData.hb={x:f.x,z:f.z,top:2.6,r:.9};clickable.push(g);
      const a=new T.Vector3(-1.2,0,-1.35).applyMatrix4(g.matrixWorld),b=new T.Vector3(1.2,0,.45).applyMatrix4(g.matrixWorld);block(Math.min(a.x,b.x),Math.max(a.x,b.x),Math.min(a.z,b.z),Math.max(a.z,b.z),3.6,"ns");
      stopFns.push(()=>{t.dispose();gt.dispose()});const L={g,dL,dR,open:1,want:1,out:f,ry,gate:1};return L}
    const TELE={busy:false,el:null};
    function teleGo(dest){if(TELE.busy)return;const from=TOP.lifts.find(L=>L.g.userData.tele===dest),to=TOP.lifts.find(L=>L.g.userData.tele!==dest);if(!from||!to)return;TELE.busy=true;
      if(!TELE.el){TELE.el=document.createElement("div");TELE.el.style.cssText="position:absolute;inset:0;background:#0C0E10;opacity:0;transition:opacity .35s;pointer-events:none;z-index:8";wrap.appendChild(TELE.el);stopFns.push(()=>TELE.el.remove())}
      P.x=from.out.x;P.z=from.out.z;V.x=V.z=0;from.want=0;snd.cue("chat");
      setTimeout(()=>{TELE.el.style.opacity="1"},650);
      setTimeout(()=>{P.x=to.out.x;P.z=to.out.z;P.y=0;P.yaw=C.yaw=to.ry+Math.PI;V.x=V.z=V.vy=0;V.ground=true;to.open=0;to.want=1;airSnap=true;mapDirty=true;TELE.el.style.opacity="0";from.want=1;setTimeout(()=>{TELE.busy=false},500)},1100)}
    function teleStep(dt){TOP.lifts.forEach(L=>{L.open+=(L.want-L.open)*Math.min(1,dt*5);const k=1-L.open*.8;L.dL.scale.x=k;L.dR.scale.x=k;L.dL.position.x=-1.05+.475*k;L.dR.position.x=1.05-.475*k})}
    /* ---------- этап 37–38: личный музей — «Положить в музей», Галерея года (зал + анфилада из 384 комнат дней), дворец близких, колодец, камень на вершине, F8 ---------- */
    const GH={x0:-38,x1:-10,z0:-29,z1:-49,H:7},GZ=-39.3,GC={x0:-38,RW:8,N:384,hw:4,H:4.6,start:"2026-12-13"};
    const PAL={x0:-14,x1:14,z0:1341,z1:1271,H:12,RZ:[1279,1290,1301,1312,1323,1334],RD:10,RWd:10};
    const PM={day:"",pid:"",view:"me",me:null,store:null,local:false,dyn:{gy:[],pr:[],top:[]},coll:{gy:[],pr:[],top:[]},items:{gy:[],pr:[],top:[]},days:{},
      hold:null,edit:false,sel:null,undo:[],busy:false,fadeEl:null,audio:null,people:[],slots:[],ghHi:-1,gcHi:-1,palHi:-1,prHis:[],gyWin:-99,gyRoom:-1,sunT:0,lock:0,well:null,stone:null,css:false,btn:null,toastEl:null,gyCal:null,cb:[]};
    const pmEsc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const PMK={photo:"Фото",thought:"Мысль",object:"Вещь",idea:"Идея",message:"Послание",audio:"Голос",video:"Видео",place:"Место",line:"Строка дня",note:"Записка"};
    const PMM=["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"],PMW=["воскресенье","понедельник","вторник","среда","четверг","пятница","суббота"];
    const pmIso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
    const pmD=s=>{const a=String(s).split("-").map(Number);return new Date(a[0],a[1]-1,a[2],12)};
    const pmAdd=(s,n)=>{const d=pmD(s);d.setDate(d.getDate()+n);return pmIso(d)};
    const pmHuman=(s,y)=>{const d=pmD(s);return d.getDate()+" "+PMM[d.getMonth()]+(y?" "+d.getFullYear():"")};
    const pmDoy=s=>{const d=pmD(s),a=new Date(d.getFullYear(),0,1,12);return Math.round((d-a)/864e5)+1};
    PM.day=pmIso(new Date());try{const q=sessionStorage.getItem("pm_day");if(/^\d{4}-\d\d-\d\d$/.test(q||""))PM.day=q;PM.pid=localStorage.getItem("pm_pid")||""}catch(e){}
    /* слоты комнаты дня (от центра комнаты анфилады; +x — к залу, z — к северной стене; ry — куда смотрит лицо) */
    const PMS_DAY={window:[[0,1.95,-3.88,0]],wall:[[-3.1,1.7,3.88,Math.PI],[-1.86,1.7,3.88,Math.PI],[-.62,1.7,3.88,Math.PI],[.62,1.7,3.88,Math.PI],[1.86,1.7,3.88,Math.PI],[3.1,1.7,3.88,Math.PI],[-3.1,1.7,-3.88,0],[-2.0,1.7,-3.88,0],[2.0,1.7,-3.88,0],[3.1,1.7,-3.88,0],[3.88,1.7,2.6,-Math.PI/2],[3.88,1.7,-2.6,-Math.PI/2]],
      lectern:[[-2.4,1.2,2.38,Math.PI],[-2.32,1.21,2.4,Math.PI+.12],[-2.48,1.22,2.36,Math.PI-.1],[-2.38,1.23,2.42,Math.PI+.2],[-2.42,1.24,2.38,Math.PI-.18]],
      desk:[[1.7,.775,-2.5,.2],[2.05,.776,-2.25,-.15],[2.45,.777,-2.5,.1],[1.9,.778,-2.75,-.3],[2.3,.779,-2.75,.25]],note:[[2.7,.78,-2.3,.4]],
      pedestal:[[.9,.92,2.4,Math.PI]],audio:[[-2.75,.72,-2.75,0],[-2.45,.721,-2.45,0],[-2.85,.722,-2.4,0]],door:[[-3.86,3.75,0,Math.PI/2]]};
    /* комната человека: локально дверь в зал на +z, задняя стена на −z (комната 10×10) */
    const PMS_PR={portrait:[[0,2.05,-4.88,0]],album:[[-3.9,1.6,-4.88,0],[-2.6,1.6,-4.88,0],[2.6,1.6,-4.88,0],[3.9,1.6,-4.88,0],[4.88,1.5,-3.4,-Math.PI/2],[4.88,1.5,-2,-Math.PI/2],[4.88,1.5,1.2,-Math.PI/2],[4.88,1.5,2.6,-Math.PI/2]],
      thing:[[-4.62,1.04,-3.3,Math.PI/2],[-4.62,1.04,-2.4,Math.PI/2],[-4.62,1.04,-1.5,Math.PI/2],[-4.62,1.64,-3.3,Math.PI/2],[-4.62,1.64,-2.4,Math.PI/2],[-4.62,1.64,-1.5,Math.PI/2]],
      words:[[-2.2,1.2,.62,0],[-2.12,1.21,.6,.12],[-2.28,1.22,.64,-.1],[-2.18,1.23,.58,.2],[-2.22,1.24,.62,-.18]],voice:[[3.45,.72,3.25,0],[3.75,.721,3.55,0],[3.35,.722,3.65,0]]};
    const PMCAP={window:1,wall:12,lectern:5,desk:5,note:1,pedestal:1,audio:3,door:1,portrait:1,album:8,thing:6,words:5,voice:3,stone:1};
    function pmSlotFor(zone,kind,o){o=o||{};if(zone==="summit")return "stone";if(zone==="person"){if(o.portrait)return "portrait";return {photo:"album",place:"album",object:"thing",audio:"voice"}[kind]||"words"}
      if(o.window)return "window";return {photo:"wall",video:"wall",place:"wall",thought:"lectern",idea:"lectern",message:"desk",note:"note",object:"pedestal",audio:"audio",line:"door"}[kind]||"desk"}
    const pmDayIdx=s=>Math.round((pmD(s)-pmD(GC.start))/864e5);
    const pmDayOf=i=>pmAdd(GC.start,i);
    const pmRoomX=i=>GC.x0-GC.RW*i-GC.RW/2;
    const pmInRange=s=>{const i=pmDayIdx(s);return i>=0&&i<GC.N};
    /* дворец: комната k (0…5 — запад, 6…11 — восток); рамка — центр и сторона */
    const pmPF=k=>{const w=k<6,zc=PAL.RZ[k%6];return {cx:w?PAL.x0-PAL.RD/2:PAL.x1+PAL.RD/2,cz:zc,s:w?1:-1}};
    const pmPW=(F,lx,lz)=>[F.cx+F.s*lz,F.cz-F.s*lx];
    const pmPRy=(F,ry)=>ry+F.s*Math.PI/2;
    function pmRoomAt(x,z){for(let k=0;k<12;k++){const F=pmPF(k);if(Math.abs(x-F.cx)<=5.2&&Math.abs(z-F.cz)<=5.2)return k}return -1}
    function pmGcIdx(x,z){if(z<GZ-GC.hw-.5||z>GZ+GC.hw+.5)return -1;const i=Math.floor((GC.x0-x)/GC.RW);return i>=0&&i<GC.N?i:-1}

    /* ---- хранилище: сервер (schema8.sql) или этот браузер ---- */
    const PML={k:"pm_local_v1",get(){try{return JSON.parse(localStorage.getItem(this.k)||"")||{items:[],people:[]}}catch(e){return {items:[],people:[]}}},put(d){try{localStorage.setItem(this.k,JSON.stringify(d));return true}catch(e){pmToast("В этом браузере кончилось место. Войдите — тогда вещи будут храниться на сервере.");return false}}};
    const pmId=()=>"l"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
    function pmBlobUrl(blob){return new Promise(res=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>res("");r.readAsDataURL(blob)})}
    async function pmSmall(file){try{const bm=await createImageBitmap(file);const k=Math.min(1,1200/Math.max(bm.width,bm.height)),c=document.createElement("canvas");c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext("2d").drawImage(bm,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.82)}catch(e){return ""}}
    async function pmInit(){if(PM.store)return PM.store;const B=window.Backend&&window.Backend.museum;let me={id:null,owner:false};if(B)try{me=await B.me()}catch(e){}PM.me=me;
      let srv=!!(B&&me.id);if(srv){try{const t=await B.list({zone:"summit",limit:1,host:"me"});if(t===null)srv=false}catch(e){srv=false}}
      PM.local=!srv;if(!me.id)PM.view="author";
      PM.store={
        async list(zone,zkey){if(PM.view==="author"&&zone!=="person"){if(!B)return [];try{const r=await B.pub(zone,zkey);return r||[]}catch(e){return []}}
          if(srv)return (await B.list({zone,zkey,host:zone==="person"?undefined:"me"}))||[];return PML.get().items.filter(i=>i.zone===zone&&i.zkey===zkey)},
        async listZone(zone,like){if(PM.view==="author"&&zone!=="person"){if(!B)return [];try{const r=await B.pub(zone,null,like||null);return r||[]}catch(e){return []}}
          if(srv)return (await B.list({zone,like:like||undefined,host:zone==="person"?undefined:"me",limit:2000}))||[];const re=like?new RegExp("^"+like.replace(/%/g,".*")+"$"):null;return PML.get().items.filter(i=>i.zone===zone&&(!re||re.test(i.zkey)))},
        async add(it,file){if(srv)return B.add(it,file);const d=PML.get(),row=Object.assign({id:pmId(),zone:"day",zkey:"",slot:"",kind:"note",text:"",caption:"",who:"",access:"private",status:"published",by:"owner",pos:null,created_at:new Date().toISOString()},it);
          if(file){row.file=/^image\//.test(file.type)?await pmSmall(file):file.size<1.5e6?await pmBlobUrl(file):"";row.mime=file.type;if(!row.file&&!/^image\//.test(file.type))pmToast("Запись слишком длинная для хранения в браузере — войдите, чтобы хранить её на сервере.")}
          d.items.push(row);return PML.put(d)?row:null},
        async update(id,patch){if(srv)return B.update(id,patch);const d=PML.get(),i=d.items.find(x=>x.id===id);if(i)Object.assign(i,patch);PML.put(d);return i},
        async del(id){if(srv)return B.del(id);const d=PML.get();d.items=d.items.filter(x=>x.id!==id);PML.put(d);return true},
        async url(f){if(!f)return "";if(/^data:/.test(f))return f;if(B)try{return await B.fileUrl(f)}catch(e){}return ""},
        async people(){if(srv)return (await B.people.list())||[];return PML.get().people},
        async savePerson(p){if(srv)return B.people.save(p);const d=PML.get();if(p.id){const i=d.people.findIndex(x=>x.id===p.id);if(i>=0)d.people[i]=Object.assign(d.people[i],p)}else{p.id=pmId();p.owner="local";p.created_at=new Date().toISOString();d.people.push(p)}PML.put(d);return p},
        async delPerson(id){if(srv)return B.people.del(id);const d=PML.get();d.people=d.people.filter(x=>x.id!==id);d.items=d.items.filter(x=>!(x.zone==="person"&&x.zkey===id));PML.put(d);return true}};
      return PM.store}

    /* ---- раскладка: зал «Галерея года» у «Предметов», анфилада дней, дворец близких ---- */
    function pmLayout(){
      WN.wgh="Галерея года";AIR.wgh=Object.assign({},AIR.id,{sky:0xFFFFFF,gnd:0x9A9A98,hi:.95,amb:0xF6F6F4,ai:.34,fog:0xF2F2F0,fn:18,ff:80,em:.32,lo:[.92,.92,.91],pool:[.12,.12,.12]});
      HALLZ.push({k:"wgh",side:true,bz:0,floor:"concreteLight",D:20,z0:GH.z0,z1:GH.z1,x0:GH.x0,x1:GH.x1,H:GH.H,cz:(GH.z0+GH.z1)/2,cx:(GH.x0+GH.x1)/2,pools:[{x:-24,z:GZ,r:8,w:.6,c:[.3,.3,.3]}],name:"Галерея года",short:"Галерея года",spawn:{x:-13,z:GZ,yaw:Math.PI/2},hit:[GH.x0,GH.x1+2,GH.z1,GH.z0]});
      PM.ghHi=HALLZ.length-1;VEST.push([GH.x0,GH.x1+1.9,GH.z1,GH.z0,PM.ghHi]);
      WN.wgc="Анфилада дней";AIR.wgc=Object.assign({},AIR.wgh,{fog:0xF4F4F2,fn:12,ff:58,ai:.36});
      const gx1=GC.x0,gx0=GC.x0-GC.RW*GC.N;HALLZ.push({k:"wgc",side:true,bz:0,floor:"concreteLight",D:GC.RW*GC.N,z0:GZ+GC.hw,z1:GZ-GC.hw,x0:gx0,x1:gx1,H:GC.H,cz:GZ,cx:(gx0+gx1)/2,pools:[],name:"Анфилада дней",short:"Дни",spawn:{x:gx1-4,z:GZ,yaw:Math.PI/2},hit:[gx0,gx1,GZ-GC.hw,GZ+GC.hw]});
      PM.gcHi=HALLZ.length-1;/* этап 47: «Предметы» ↔ Галерея ↔ анфилада видят друг друга — без белой пустоты в проёмах */{const pi_=HALLZ.findIndex(h=>h.k==="pr");if(pi_>=0)link(pi_,PM.ghHi);link(PM.ghHi,PM.gcHi)}VEST.push([gx0-.2,gx1-.01,GZ-GC.hw-.1,GZ+GC.hw+.1,PM.gcHi]);
      walk.push([GH.x0+.25,GH.x1-.25,GH.z1+.25,GH.z0-.25],[GH.x1-.4,-7.2,GZ-1.25,GZ+1.25],[GC.x0-.4,GC.x0+.4,GZ-1.05,GZ+1.05]);
      for(let i=0;i<GC.N;i++){const xe=GC.x0-GC.RW*i;walk.push([xe-GC.RW+.15,xe-.15,GZ-GC.hw+.25,GZ+GC.hw-.25]);if(i)walk.push([xe-.4,xe+.4,GZ-1.05,GZ+1.05])}
      /* дворец */
      WN.wpal="Дворец близких";AIR.wpal=Object.assign({},AIR.kv,{sky:0xFFF2DC,gnd:0x8A7350,hi:.85,amb:0xFFEBD0,ai:.3,fog:0xEADCC4,fn:30,ff:120,em:.28});
      HALLZ.push({k:"wpal",side:true,bz:0,world:"c",floor:"tiles",D:70,z0:PAL.z0,z1:PAL.z1,x0:PAL.x0,x1:PAL.x1,H:PAL.H,cz:(PAL.z0+PAL.z1)/2,cx:0,pools:PAL.RZ.map(z=>({x:0,z,r:8,w:.9,c:[.5,.4,.25]})),name:"Дворец близких",short:"Дворец",spawn:{x:0,z:PAL.z0-4,yaw:0},hit:[PAL.x0,PAL.x1,PAL.z1,PAL.z0]});
      PM.palHi=HALLZ.length-1;VEST.push([PAL.x0-.01,PAL.x1+.01,PAL.z1-.3,PAL.z0+.3,PM.palHi]);walk.push([PAL.x0+.3,PAL.x1-.3,PAL.z1+.3,PAL.z0-.3]);
      const fm=new T.Mesh(new T.BoxGeometry(PAL.x1-PAL.x0,.3,PAL.z0-PAL.z1),new T.MeshLambertMaterial({map:pmChecker(14,35)}));fm.position.set(0,-.15,(PAL.z0+PAL.z1)/2);S.add(fm);floors.push(fm);surf.push(fm);
      for(let k=0;k<12;k++){const F=pmPF(k),key="wpr"+k;WN[key]="Комната";AIR[key]=Object.assign({},AIR.kv,{sky:0xFFEBD2,fog:0xE8DCC8,fn:14,ff:60,ai:.28,hi:.76});
        HALLZ.push({k:key,side:true,bz:0,world:"c",floor:"planks",D:10,z0:F.cz+5,z1:F.cz-5,x0:F.cx-5,x1:F.cx+5,H:4,cz:F.cz,cx:F.cx,pools:[{x:F.cx,z:F.cz,r:4,w:1,c:[.42,.36,.26]}],name:"Комната",short:"Комната",spawn:{x:F.cx,z:F.cz,yaw:0},hit:[F.cx-5,F.cx+5,F.cz-5,F.cz+5]});
        const hi=HALLZ.length-1;PM.prHis.push(hi);VEST.push([F.cx-5,F.cx+5,F.cz-5,F.cz+5,hi]);walk.push([F.cx-4.75,F.cx+4.75,F.cz-4.75,F.cz+4.75]);
        const dx=F.s>0?PAL.x0:PAL.x1;walk.push([dx-.5,dx+.5,F.cz-.95,F.cz+.95])}}
    function pmChecker(){const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.fillStyle=(x+y)%2?"#2E2A26":"#EDE6DA";g.fillRect(x*128,y*128,128,128)}
      g.strokeStyle="rgba(160,140,110,.5)";g.lineWidth=2;g.strokeRect(1,1,254,254);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(14,35);if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;return t}
    const pmInv=new T.MeshBasicMaterial({visible:false});
    function pmColl(key,x,y,z,w,h,d,keep){const fl=h<=.1&&y<3;const m=new T.Mesh(fl?new T.PlaneGeometry(w,d).rotateX(-Math.PI/2):new T.BoxGeometry(w,h,d),pmInv);m.position.set(x,fl?y+h/2:y,z);m.updateMatrixWorld(true);m.userData.pmSurf=1;S.add(m);if(keep)keep.push(m);else PM.coll[key].push(m);return m}
    const pmLbl=(t,b,o)=>textCanvas(t,b,Object.assign({w:900,h:240,ts:58,bs:30,pad:28,bg:"#F6F1E8",fg:"#1F1A14",fg2:"#6B5A44",font:"Golos Text, sans-serif"},o||{}));
    function pmPlane(c,w,h,x,y,z,ry,list){const t=new T.CanvasTexture(c);if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));m.position.set(x,y,z);m.rotation.y=ry||0;S.add(m);if(list)list.push(m);return m}

    /* ---- «Галерея года»: белый зал музея современного искусства ---- */
    function pmDecorGH(){const K=PROPS.kit("wgh"),W=0xF7F7F5,X0=GH.x0,X1=GH.x1,Z0=GH.z0,Z1=GH.z1,H=GH.H,ZM=(Z0+Z1)/2,XM=(X0+X1)/2,D=Z0-Z1;
      K.box(XM,-.3,ZM,X1-X0,.3,D,0xC9C9C5);
      K.box(XM,0,Z0,X1-X0,H,.25,W);K.box(XM,0,Z1,X1-X0,H,.25,W);
      /* восточная стена с проёмом из «Предметов», западная — с проёмом в анфиладу */
      const wallX=(x,a,h)=>{K.box(x,0,(Z0+GZ+a)/2,.25,H,Z0-(GZ+a),W);K.box(x,0,(GZ-a+Z1)/2,.25,H,(GZ-a)-Z1,W);K.box(x,h,GZ,.25,H-h,2*a,W)};
      wallX(X1,1.5,3.4);wallX(X0,1.2,3.2);
      /* проход из «Предметов»: короткий коридор 2 м */
      K.box((X1+(-8))/2,0,GZ+1.5,2,3.4,.2,W);K.box((X1+(-8))/2,0,GZ-1.5,2,3.4,.2,W);K.box((X1+(-8))/2,3.4,GZ,2,.2,3.2,W);K.box((X1-8)/2,-.3,GZ,2.2,.3,3,0xC9C9C5);
      /* потолок с длинными световыми фонарями */
      K.box(XM,H,ZM,X1-X0,.2,D,0xFAFAF8);for(let i=0;i<4;i++)K.box(XM,H-.05,Z1+3+i*(D-6)/3,X1-X0-4,.06,1,0xFFFFFF,{em:1});
      /* скамьи, белые постаменты, плинтус */
      [[XM-4,GZ+4],[XM+4,GZ-4]].forEach(([x,z])=>{K.box(x,0,z,3.6,.45,.7,0x9E9C98);K.solid(x-1.8,x+1.8,z-.35,z+.35,.45)});
      [[X1-4,Z0-3],[X1-4,Z1+3],[X0+5,Z0-3]].forEach(([x,z])=>{K.box(x,0,z,.8,1.1,.8,0xFFFFFF);K.solid(x-.4,x+.4,z-.4,z+.4,1.1);K.sph(x,1.45,z,.32,0x1F1F1F)});
      K.box(XM,0,Z0-.14,X1-X0,.1,.03,0xD8D8D4);K.box(XM,0,Z1+.14,X1-X0,.1,.03,0xD8D8D4);
      /* надписи: название и год */
      pmPlane(textCanvas("Галерея года","13 декабря 2026 — 31 декабря 2027 · 384 комнаты · пустая комната — белый куб; комната, в которую положили день, становится этим днём",{w:1600,h:420,ts:104,bs:34,pad:40,bg:"#F7F7F5",fg:"#121212",fg2:"#5A5A58",font:"Golos Text, sans-serif"}),12,3.15,XM+1,4.4,Z0-.14,Math.PI,null);
      pmPlane(textCanvas("→ анфилада дней","первая комната — 13 декабря 2026",{w:900,h:200,ts:52,bs:28,pad:24,bg:"#F7F7F5",fg:"#121212",fg2:"#5A5A58",font:"Golos Text, sans-serif"}),3.4,.76,X0+.14,4.0,GZ,Math.PI/2,null);
      /* календарь года на южной стене: заполненные дни — чёрные точки; клик — перейти к дню */
      PM.gyCal=pmPlane(pmCalCanvas(),18,6.2,XM,3.3,Z1+.14,0,null);PM.gyCal.userData.pmCal=1;PM.gyCal.userData.label="Календарь года — перейти к дню";clickable.push(PM.gyCal);
      pmColl("gy",XM,3,Z1+.2,X1-X0,6,.1,null);pmColl("gy",XM,3,Z0-.2,X1-X0,6,.1,null)}
    function pmCalCanvas(){const c=document.createElement("canvas");c.width=2048;c.height=708;const g=c.getContext("2d");g.fillStyle="#F7F7F5";g.fillRect(0,0,2048,708);g.fillStyle="#121212";g.font="600 34px Golos Text, sans-serif";g.fillText("Календарь Галереи года",40,56);
      g.font="400 22px Golos Text, sans-serif";g.fillStyle="#5A5A58";g.fillText("○ белый куб · ● комната дня заполнена",40,92);const months=[];for(let m=0;m<13;m++){const d=new Date(2026,11+m,1,12);months.push([d.getFullYear(),d.getMonth()])}
      months.forEach(([y,mo],k)=>{const col=k%7,row=Math.floor(k/7),x=40+col*286,yy=140+row*290;g.fillStyle="#121212";g.font="600 24px Golos Text, sans-serif";g.fillText(PMM[mo].replace(/я$/,"ь").replace(/а$/,"").replace("ь","ь")+" "+y,x,yy);
        const first=(new Date(y,mo,1).getDay()+6)%7,n=new Date(y,mo+1,0).getDate();for(let d=1;d<=n;d++){const p=first+d-1,cx=x+12+(p%7)*36,cy=yy+30+Math.floor(p/7)*36,iso=y+"-"+String(mo+1).padStart(2,"0")+"-"+String(d).padStart(2,"0");
          const inR=pmInRange(iso),full=!!(PM.days[iso]&&PM.days[iso].length);g.beginPath();g.arc(cx,cy,11,0,7);if(full){g.fillStyle="#121212";g.fill()}else{g.strokeStyle=inR?"#8A8A86":"#D4D4D0";g.lineWidth=2;g.stroke()}}});
      return c}
    function pmCalRedraw(){if(!PM.gyCal)return;const t=new T.CanvasTexture(pmCalCanvas());if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;if(PM.gyCal.material.map)PM.gyCal.material.map.dispose();PM.gyCal.material.map=t;PM.gyCal.material.needsUpdate=true}
    /* ---- анфилада: 384 белых куба с проёмами по оси ---- */
    function pmDecorGC(){const K=PROPS.kit("wgc"),W=0xFBFBF9,L=GC.RW*GC.N,xe=GC.x0,xw=GC.x0-L,XM=(xe+xw)/2,Hh=GC.H,zn=GZ+GC.hw,zs=GZ-GC.hw;
      K.box(XM,-.3,GZ,L,.3,GC.hw*2,0xDCDCD8);K.box(XM,Hh,GZ,L,.15,GC.hw*2,0xFFFFFF);K.box(XM,0,zn,L,Hh,.2,W);K.box(XM,0,zs,L,Hh,.2,W);
      K.box(XM,Hh-.04,GZ,L,.04,.5,0xFFFFFF,{em:1});
      for(let i=1;i<=GC.N;i++){const x=GC.x0-GC.RW*i;if(i===GC.N){K.box(x,0,GZ,.2,Hh,GC.hw*2,W);continue}
        K.box(x,0,(zn+GZ+1.2)/2,.2,Hh,zn-(GZ+1.2),W);K.box(x,0,(GZ-1.2+zs)/2,.2,Hh,(GZ-1.2)-zs,W);K.box(x,3.2,GZ,.2,Hh-3.2,2.4,W)}
      pmPlane(textCanvas("31 декабря 2027","последняя комната Галереи года",{w:900,h:220,ts:56,bs:28,pad:28,bg:"#FBFBF9",fg:"#121212",fg2:"#6A6A66",font:"Golos Text, sans-serif"}),3,.73,GC.x0-L+.14,2.2,GZ,Math.PI/2,null);
      /* камера не проходит сквозь стены: невидимые коробки у ближайших перегородок и вдоль длинных стен */
      for(let j=0;j<6;j++){const m=new T.Mesh(new T.BoxGeometry(.25,Hh,1),pmInv);S.add(m);camBlock.push(m);PM.cb.push(m)}
      [zn,zs].forEach(z=>{const m=new T.Mesh(new T.BoxGeometry(L,Hh,.25),pmInv);m.position.set(XM,Hh/2,z);m.updateMatrixWorld(true);S.add(m);camBlock.push(m);PM.coll.gy.push(m)});
      {const m=new T.Mesh(new T.BoxGeometry(L,.2,GC.hw*2),pmInv);m.position.set(XM,Hh+.1,GZ);S.add(m);camBlock.push(m)}}
    function pmCbPlace(i){const zn=GZ+GC.hw,zs=GZ-GC.hw;[i,i+1,i+2].forEach((p,j)=>{const x=GC.x0-GC.RW*p,a=PM.cb[j*2],b=PM.cb[j*2+1];const ln=zn-(GZ+1.2);a.scale.z=ln;a.position.set(x,GC.H/2,GZ+1.2+ln/2);b.scale.z=ln;b.position.set(x,GC.H/2,zs+ln/2);a.updateMatrixWorld(true);b.updateMatrixWorld(true)})}

    /* ---- дворец близких ---- */
    function pmDecorPal(){const K=PROPS.kit("wpal"),X0=PAL.x0,X1=PAL.x1,Z0=PAL.z0,Z1=PAL.z1,H=PAL.H,ZM=(Z0+Z1)/2,D=Z0-Z1,CR=0xEFE3C8,GO=0xC9A64A,GD=0xA8862E;
      K.box(0,0,Z1,X1-X0,H,.4,CR);K.box(0,0,Z0,X1-X0,H,.4,CR);
      /* боковые стены с дверями в комнаты */
      [X0,X1].forEach(x=>{let a=Z1;PAL.RZ.forEach(zc=>{const b=zc-1;K.box(x,0,(a+b)/2,.4,H,b-a,CR);K.box(x,3.4,zc,.4,H-3.4,2,CR);
          [-1,1].forEach(sg=>K.box(x-Math.sign(x)*.22,0,zc+sg*1.08,.12,3.5,.16,GO));K.box(x-Math.sign(x)*.22,3.4,zc,.12,.16,2.3,GO);a=zc+1});K.box(x,0,(a+Z0)/2,.4,H,Z0-a,CR)});
      /* потолок, карнизы, пилястры, колонны, ковёр, люстры */
      K.box(0,H,ZM,X1-X0,.3,D,0xF4ECDC);K.box(0,H-.6,ZM,X1-X0-.6,.12,D-.6,0xE8DCC0);[X0+.25,X1-.25].forEach(x=>{K.box(x,H-.5,ZM,.3,.4,D,GO);K.box(x,0,ZM,.3,.3,D,GD)});[Z1+.25,Z0-.25].forEach(z=>{K.box(0,H-.5,z,X1-X0,.4,.3,GO);K.box(0,0,z,X1-X0,.3,.3,GD)});
      for(let i=0;i<7;i++){const z=Z1+5+i*(D-10)/6;[-8.5,8.5].forEach(x=>{K.cyl(x,0,z,.45,.5,0xE9E0CC);K.cyl(x,.5,z,.38,H-1.6,0xF2EADA);K.box(x,H-1.1,z,1.1,.5,1.1,GO);K.solid(x-.5,x+.5,z-.5,z+.5,H)})}
      K.box(0,.005,ZM,4,.02,D-2,0x8A1E1E);K.box(-2.05,.006,ZM,.1,.02,D-2,GO);K.box(2.05,.006,ZM,.1,.02,D-2,GO);
      for(let i=0;i<4;i++){const z=Z1+9+i*(D-18)/3;K.cyl(0,H-2.4,z,.06,2.4,GO);K.cyl(0,H-3,z,1.2,.12,GO);for(let a=0;a<10;a++){const t=a/10*Math.PI*2;K.sph(Math.cos(t)*1.15,H-2.72,z+Math.sin(t)*1.15,.1,0xFFF1C8,{em:1})}K.sph(0,H-3.2,z,.35,0xFFE7B0,{em:1})}
      /* южная стена: лифт (основной) и надпись */
      const lx=0,lz=Z0-.3;K.box(lx,0,lz,3.2,3.6,.2,GD);K.box(lx-.8,0,lz-.08,1.5,3.1,.06,0xD8C38A);K.box(lx+.8,0,lz-.08,1.5,3.1,.06,0xD8C38A);
      const lf=new T.Group();lf.position.set(lx,1.5,lz-.6);S.add(lf);lf.userData.lift=true;lf.userData.label="Лифт: этажи посетителей и музей книги";lf.userData.hb={x:lx,z:lz-1,top:2.4,r:1};clickable.push(lf);
      pmPlane(textCanvas("Дворец близких","комнаты родных и друзей · портрет, вещи, голос, слова, альбом, свеча",{w:1400,h:300,ts:84,bs:30,pad:36,bg:"#EFE3C8",fg:"#3A2A14",fg2:"#7A6040",font:"Literata, Georgia, serif"}),9,1.93,0,7.4,Z1+.22,0,null);
      PM.palLab=[];for(let k=0;k<12;k++){const F=pmPF(k),x=(F.s>0?X0:X1)-F.s*-.24,m=pmPlane(pmLbl(" "," "),2.6,.6,F.s>0?X0+.24:X1-.24,4.0,F.cz,F.s>0?Math.PI/2:-Math.PI/2,null);m.userData.pmRoomLab=k;m.userData.label="Табличка комнаты";clickable.push(m);PM.palLab.push(m)}
      for(let k=0;k<12;k++)pmDecorRoom(k)}
    function pmDecorRoom(k){const F=pmPF(k),K=PROPS.kit("wpr"+k),P_=(lx,lz)=>pmPW(F,lx,lz),wall=0xE2D3BC,wood=0x6B5238;
      const bx=(lx,y,lz,w,h,d,col,o)=>{const p=P_(lx,lz);const rot=Math.abs(F.s)>0;K.box(p[0],y,p[1],d,h,w,col,o)};
      /* стены комнаты: задняя, боковые, у зала — уже есть стена дворца; пол, потолок */
      bx(0,0,-5,10.2,4,.2,wall);bx(-5,0,0,.2,4,10,wall);bx(5,0,0,.2,4,10,wall);bx(0,4,0,10.2,.15,10.2,0xF3EFE8);
      {const fl=new T.Mesh(new T.BoxGeometry(10,.3,10),bmat({map:tex("planks","",[4,4])}));fl.position.set(F.cx,-.15,F.cz);S.add(fl);floors.push(fl);surf.push(fl)}
      const sol=(lx0,lx1,lz0,lz1,top)=>{const a=P_(lx0,lz0),b=P_(lx1,lz1);K.solid(Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1]),top)};
      const cl=(lx,y,lz,w,h,d)=>{const p=P_(lx,lz);return pmColl("pr",p[0],y,p[1],F.s?d:w,h,F.s?w:d)};
      [1,1.6].forEach(y=>{bx(-4.7,y-.04,-2.4,.38,.04,2.6,wood);cl(-4.7,y-.02,-2.4,.38,.04,2.6)});bx(-4.86,0,-2.4,.1,2,2.7,0x5A4532);
      bx(0,.98,-4.78,1.2,.05,.24,wood);cl(0,1.0,-4.78,1.2,.04,.24);
      bx(-2.2,0,.75,.5,1.05,.4,0x5A4532);bx(-2.2,1.05,.62,.75,.08,.55,wood);sol(-2.5,-1.9,.45,1.0,1.2);
      bx(2.2,0,.7,1.4,.76,.9,0x8A6A44);sol(1.5,2.9,.25,1.15,.76);cl(2.2,.75,.7,1.4,.04,.9);
      bx(3.6,0,3.4,.8,.7,.8,wood);sol(3.2,4,3,3.8,.7);cl(3.6,.69,3.4,.8,.04,.8);bx(3.75,.7,3.25,.42,.26,.2,0x4A3A2C);
      [["n",0,-4.95,10,.1],["w",-4.95,0,.1,10],["e",4.95,0,.1,10]].forEach(([n,lx,lz,w,d])=>{const p=P_(lx,lz);const m=pmColl("pr",p[0],2,p[1],F.s?d:w,4,F.s?w:d);camBlock.push(m)});
      /* альбом и свеча */
      const pa=P_(2.2,.7);const al=new T.Mesh(new T.BoxGeometry(.5,.06,.36),new T.MeshLambertMaterial({color:0x6B2A22}));al.position.set(pa[0],.8,pa[1]);al.rotation.y=pmPRy(F,.2);S.add(al);al.userData.pmAlbum=k;al.userData.label="Альбом — все фото комнаты";clickable.push(al);
      const pc=P_(.35,-4.75);const cg=new T.Group();cg.position.set(pc[0],1.0,pc[1]);const cb=new T.Mesh(new T.CylinderGeometry(.035,.035,.16,12),new T.MeshLambertMaterial({color:0xF2EBDD}));cb.position.y=.08;cg.add(cb);
      const fl=new T.Mesh(new T.ConeGeometry(.022,.07,8),new T.MeshBasicMaterial({color:0xFFC46A}));fl.position.y=.2;cg.add(fl);S.add(cg);cg.userData.pmCandle=k;cg.userData.label="Свеча — зажечь или погасить";clickable.push(cg);
      PM.rooms=PM.rooms||[];const pn=P_(0,3.2),pt=P_(4.88,0);PM.rooms[k]={F,fl,name:pmPlane(pmLbl(" "," "),2.3,.62,pmPW(F,-2.6,4.89)[0],2.15,pmPW(F,-2.6,4.89)[1],pmPRy(F,Math.PI),null),time:pmPlane(pmLbl(" "," "),8,.6,pt[0],2.95,pt[1],pmPRy(F,-Math.PI/2),null)};
      PM.rooms[k].name.userData.pmRoomLab=k;PM.rooms[k].name.userData.label="Табличка комнаты — о человеке, приглашения";clickable.push(PM.rooms[k].name)}
    function pmDecorTop(){const X=TOP.x+7,Z=TOP.z+5;const st=new T.Mesh(new T.DodecahedronGeometry(.75,0),new T.MeshLambertMaterial({color:0x7B7670}));st.scale.set(1.2,.6,1);st.position.set(X,.32,Z);S.add(st);block(X-.85,X+.85,Z-.7,Z+.7,.6,"ns");
      st.userData.pmStone=1;st.userData.label="Камень на вершине — для одной вещи";clickable.push(st);PM.stone=st;pmColl("top",X,.62,Z,1.3,.04,1)}
    /* колодец: широкий сруб по колено; перепрыгнул через край — падаешь */
    function pmDecorSv(){const sv=HALLZ.find(h=>h.k==="sv");if(!sv)return;const zc=(sv.z0+sv.z1)/2,RX0=HW,RX1=HW+11,RZ0=zc-5.5,RZ1=zc+5.5,RH=4.2,X=(RX0+RX1)/2+.2,Z=zc,R=1.3,DH=2.8,DW=1;
      /* комната колодца: тёмный камень, низкий потолок, свечи в четырёх углах */
      const wm=new T.MeshLambertMaterial({color:0x2A2422}),fm=new T.MeshLambertMaterial({color:0x1E1A18}),cm=new T.MeshLambertMaterial({color:0x141110});
      const bx=(w,h,d,x,y,z,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);S.add(o);return o};
      bx(RX1-RX0,.05,RZ1-RZ0,(RX0+RX1)/2,-.024,zc,fm);bx(RX1-RX0,.05,RZ1-RZ0,(RX0+RX1)/2,RH+.024,zc,cm);
      bx(.2,RH,RZ1-RZ0+.4,RX1+.1,RH/2,zc,wm);bx(RX1-RX0,RH,.2,(RX0+RX1)/2,RH/2,RZ0-.1,wm);bx(RX1-RX0,RH,.2,(RX0+RX1)/2,RH/2,RZ1+.1,wm);
      bx(.2,RH-DH,DW*2,RX0+.1,DH+(RH-DH)/2,zc,wm);
      {const o=bx(.2,RH,(RZ1-(zc+DW)),RX0+.1,RH/2,(RZ1+zc+DW)/2,wm)}
      {const lo=bx(.2,RH,((zc-DW)-RZ0),RX0+.1,RH/2,(RZ0+zc-DW)/2,wm)}
      block(RX1,RX1+.2,RZ0,RZ1,RH);block(RX0,RX1,RZ0-.2,RZ0,RH);block(RX0,RX1,RZ1,RZ1+.2,RH);
      walk.push([RX0-.2,RX1-.3,RZ0+.3,RZ1-.3]);walk.push([HW-.8,RX0+.6,zc-DW+.3,zc+DW-.3]);
      const fl=new T.MeshBasicMaterial({color:0xFFB24A}),wx=new T.MeshLambertMaterial({color:0xEDE3CC,emissive:0x3A2A10});
      [[RX0+.35,RZ0+.35],[RX1-.35,RZ0+.35],[RX0+.35,RZ1-.35],[RX1-.35,RZ1-.35],[(RX0+RX1)/2,RZ0+.35],[(RX0+RX1)/2,RZ1-.35],[RX1-.35,zc-2.4],[RX1-.35,zc+2.4]].forEach(([x,z],i)=>{bx(.3,.5,.3,x,.25,z,wm);[[0,0,.26],[.07,.04,.2],[-.06,-.05,.16]].forEach(([dx,dz,h])=>{const c=new T.Mesh(new T.CylinderGeometry(.03,.03,h,10),wx);c.position.set(x+dx,.5+h/2,z+dz);S.add(c);
          const f=new T.Mesh(new T.ConeGeometry(.013,.05,8),fl);f.position.set(x+dx,.5+h+.03,z+dz);S.add(f);PM.flames=(PM.flames||[]).concat(f)});
        const gl=new T.Mesh(new T.CircleGeometry(.9,24),new T.MeshBasicMaterial({color:0xFF9A3A,transparent:true,opacity:.16,depthWrite:false}));gl.rotation.x=-Math.PI/2;gl.position.set(x,.012,z);S.add(gl);block(x-.17,x+.17,z-.17,z+.17,.75)});
      {const pl=new T.PointLight(0xFFA040,.95,10,2);pl.position.set(X,2.6,Z);S.add(pl);[[RX0+1.5,RZ0+1.5],[RX1-1.5,RZ1-1.5]].forEach(([x,z])=>{const q=new T.PointLight(0xFF9A3A,.45,6,2);q.position.set(x,1.2,z);S.add(q)})}
      const rim=new T.Mesh(new T.CylinderGeometry(R,R+.08,.45,40,1,true),new T.MeshLambertMaterial({color:0x5A524C,side:T.DoubleSide}));rim.position.set(X,.225,Z);S.add(rim);
      const top=new T.Mesh(new T.RingGeometry(R-.2,R+.06,40),new T.MeshLambertMaterial({color:0x6E655D,side:T.DoubleSide}));top.rotation.x=-Math.PI/2;top.position.set(X,.451,Z);S.add(top);
      const dark=new T.Mesh(new T.CircleGeometry(R-.2,40),new T.MeshBasicMaterial({color:0x000000}));dark.rotation.x=-Math.PI/2;dark.position.set(X,.012,Z);S.add(dark);
      const inner=new T.Mesh(new T.CylinderGeometry(R-.2,R-.2,.45,40,1,true),new T.MeshBasicMaterial({color:0x050506,side:T.BackSide}));inner.position.set(X,.225,Z);S.add(inner);
      for(let i=0;i<16;i++){const a=i/16*Math.PI*2,x=X+Math.cos(a)*(R-.08),z=Z+Math.sin(a)*(R-.08);block(x-.18,x+.18,z-.18,z+.18,.45)}
      const g=new T.Group();g.position.set(X,.6,Z);S.add(g);g.userData.pmWell=1;g.userData.label="Колодец — прыгните через край (пробел)";clickable.push(g);PM.wellAt={x:X,z:Z,r:R-.35}}
    function pmDecor(){pmDecorGH();pmDecorGC();pmDecorPal();pmDecorTop();pmDecorSv();pmCss();pmHud();pmRecallSetup();pmDrop();setTimeout(()=>{pmFill("gy");pmFill("pr");pmFill("top")},1200)}
    /* ---- вид из окна: небо по настоящему времени ---- */
    function pmSkyCol(h){const k=[[0,[12,18,34],[24,32,56]],[5,[20,26,48],[60,52,70]],[6.5,[250,170,110],[120,140,190]],[8,[170,205,240],[230,236,240]],[17,[160,200,240],[236,232,220]],[19,[240,140,90],[90,90,140]],[20.5,[30,34,64],[50,44,70]],[24,[12,18,34],[24,32,56]]];
      let i=0;while(i<k.length-2&&h>=k[i+1][0])i++;const a=k[i],b=k[i+1],t=(h-a[0])/(b[0]-a[0]),m=(p,q)=>p.map((v,j)=>Math.round(v+(q[j]-v)*t));return [m(a[1],b[1]),m(a[2],b[2])]}
    function pmSky(d){const h=13,c=document.createElement("canvas");c.width=512;c.height=356;const g=c.getContext("2d"),[top,bot]=pmSkyCol(h),gr=g.createLinearGradient(0,0,0,356);
      gr.addColorStop(0,`rgb(${top})`);gr.addColorStop(1,`rgb(${bot})`);g.fillStyle=gr;g.fillRect(0,0,512,356);const day=h>6&&h<20;
      if(day){const u=(h-6)/14,x=40+u*432,y=300-Math.sin(u*Math.PI)*240;g.fillStyle="rgba(255,244,214,.95)";g.beginPath();g.arc(x,y,22,0,7);g.fill()}else{g.fillStyle="#E9EEF6";for(let i=0;i<40;i++){g.fillRect((i*97)%512,(i*53)%220,1.5,1.5)}g.beginPath();g.arc(380,70,16,0,7);g.fill()}
      g.fillStyle=day?"rgba(70,80,90,.55)":"rgba(10,12,20,.8)";g.beginPath();g.moveTo(0,356);for(let x=0;x<=512;x+=32)g.lineTo(x,300-Math.sin(x*.02)*22-(x%96?0:14));g.lineTo(512,356);g.fill();return c}

    /* ---- наполнение ---- */
    function pmClear(key){PM.dyn[key].forEach(m=>{S.remove(m);const i=clickable.indexOf(m);if(i>=0)clickable.splice(i,1);m.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(q=>{if(q.map)q.map.dispose();q.dispose()})}})});PM.dyn[key]=[]}
    function pmSlotOf(pid){return PM.slots.indexOf(pid)}
    function pmOrigin(key,it){if(key==="gy"){const i=it?pmDayIdx(it.zkey):PM.gyRoom;return {x:pmRoomX(Math.max(0,i)),z:GZ}}if(key==="pr"){const k=it?pmSlotOf(it.zkey):pmRoomAt(P.x,P.z);const F=pmPF(Math.max(0,k));return {x:F.cx,z:F.cz}}return {x:TOP.x+7,z:TOP.z+5}}
    function pmKeyOf(zone){return zone==="day"?"gy":zone==="person"?"pr":"top"}
    function pmCurPid(){const k=pmRoomAt(P.x,P.z);return k>=0&&PM.slots[k]?PM.slots[k]:PM.pid}
    function pmCurDay(){const i=pmGcIdx(P.x,P.z);return i>=0?pmDayOf(i):PM.day&&pmInRange(PM.day)?PM.day:GC.start}
    function pmZk(key){return key==="gy"?["day",pmCurDay()]:key==="pr"?["person",pmCurPid()]:["summit",""]}
    const pmSort=(a,b)=>String(a.at||a.created_at||"").localeCompare(String(b.at||b.created_at||""));
    async function pmFill(key){const st=await pmInit();const tok=(PM["tok"+key]=(PM["tok"+key]||0)+1);
      if(key==="gy"){let L=[];try{const a=await st.listZone("day","2026-12-%"),b=await st.listZone("day","2027-%");L=(a||[]).concat(b||[])}catch(e){pmToast(pmErr(e))}if(tok!==PM.tokgy)return;
        PM.days={};L.filter(i=>i.status!=="rejected"&&pmInRange(i.zkey)).sort(pmSort).forEach(i=>{(PM.days[i.zkey]=PM.days[i.zkey]||[]).push(i)});PM.items.gy=L;PM.gyWin=-99;pmGyWindow(true);pmCalRedraw();return}
      if(key==="pr"){try{PM.people=await st.people()}catch(e){PM.people=[]}const myId=PM.me&&PM.me.id;const own=PM.people.filter(p=>!myId||p.owner===myId||p.owner==="local"),inv=PM.people.filter(p=>!own.includes(p));
        PM.slots=Array(12).fill("");own.forEach(p=>{const k=+p.room;if(Number.isInteger(k)&&k>=0&&k<12&&!PM.slots[k])PM.slots[k]=p.id});own.concat(inv).forEach(p=>{if(PM.slots.includes(p.id))return;const k=PM.slots.indexOf("");if(k>=0)PM.slots[k]=p.id});let L=[];try{L=await st.listZone("person")}catch(e){}if(tok!==PM.tokpr)return;
        L=L.filter(i=>i.status!=="rejected").sort(pmSort);PM.items.pr=L;pmClear("pr");
        PM.slots.forEach((pid,k)=>{if(!pid)return;const F=pmPF(k),used={};L.filter(i=>i.zkey===pid).forEach(it=>{let p;if(it.pos&&isFinite(it.pos.x))p=Object.assign({},it.pos,{x:F.cx+it.pos.x,z:F.cz+it.pos.z});
            else{const sl=it.slot||pmSlotFor("person",it.kind),S_=PMS_PR[sl],n=used[sl]=(used[sl]||0)+1;if(S_&&S_[n-1]){const s=S_[n-1],w=pmPW(F,s[0],s[2]);p={x:w[0],y:s[1],z:w[1],ry:pmPRy(F,s[3]),w:sl}}else{const q=Object.values(used).reduce((a,b)=>a+b,0),w=pmPW(F,-4+(q%9),3.6);p={x:w[0],y:.02,z:w[1],ry:pmPRy(F,Math.PI),w:"floor"}}}
          const g=pmMesh(it,p);g.position.set(p.x,p.y,p.z);g.rotation.y=p.ry||0;if(p.s)g.scale.setScalar(p.s);S.add(g);PM.dyn.pr.push(g);clickable.push(g)})});
        pmLabels();if(PM.edit)pmEditDraw();return}
      let L=[];try{L=await st.list("summit","")}catch(e){}if(tok!==PM.toktop)return;L=L.filter(i=>i.status!=="rejected").sort(pmSort);PM.items.top=L;pmClear("top");
      const O=pmOrigin("top"),it=L[0];if(it){const p=it.pos&&isFinite(it.pos.x)?it.pos:{x:0,y:it.kind==="photo"||it.kind==="place"&&it.file?1.1:it.kind==="object"?.62:.95,z:0,ry:Math.PI,w:"up"};const g=pmMesh(it,p);g.position.set(O.x+p.x,p.y,O.z+p.z);g.rotation.y=p.ry||0;if(p.s)g.scale.setScalar(p.s);S.add(g);PM.dyn.top.push(g);clickable.push(g)}
      if(PM.edit)pmEditDraw()}
    /* окно анфилады: вещи, мебель и таблички строятся только у ближайших комнат */
    const PMW_={rooms:[],blk:[]};
    function pmGyWindow(force){const i=pmGcIdx(P.x,P.z),c=i>=0?i:(lastHall===PM.ghHi?0:-99);if(c===-99&&!force){return}const cc=c<0?0:c;if(!force&&Math.abs(cc-PM.gyWin)<1)return;PM.gyWin=cc;
      pmClear("gy");PM.coll.gy=PM.coll.gy.filter(m=>{if(m.userData.pmWin){S.remove(m);m.geometry.dispose();return false}return true});PMW_.blk.forEach(b=>{const j=blockers.indexOf(b);if(j>=0)blockers.splice(j,1)});PMW_.blk=[];
      pmCbPlace(Math.max(0,cc-1));const lo=Math.max(0,cc-2),hi=Math.min(GC.N-1,cc+3);for(let r=lo;r<=hi;r++)pmGyRoom(r)}
    function pmGyRoom(r){const day=pmDayOf(r),L=PM.days[day]||[],cx=pmRoomX(r),add=m=>{S.add(m);PM.dyn.gy.push(m);return m},d=pmD(day);
      /* дата на северной стене: строгие чёрные буквы, как на стене музея */
      const lab=pmPlane(textCanvas(pmHuman(day,true),PMW[d.getDay()]+" · день "+(r+1)+" из 384"+(L.length?"":" · пока белый куб"),{w:900,h:200,ts:52,bs:26,pad:22,bg:"#FBFBF9",fg:"#121212",fg2:"#6A6A66",font:"Golos Text, sans-serif"}),2.6,.58,cx,3.55,GZ+GC.hw-.12,Math.PI,PM.dyn.gy);
      lab.userData.pmDayLab=day;lab.userData.label=pmHuman(day,true)+" — положить сюда или открыть день";clickable.push(lab);
      if(!L.length)return;
      /* день наполнен: тёплый пол, свет, мебель по тому, что лежит */
      const fl=new T.Mesh(new T.PlaneGeometry(GC.RW-.3,GC.hw*2-.3),new T.MeshLambertMaterial({map:tex("planks","",[3,3])}));fl.rotation.x=-Math.PI/2;fl.position.set(cx,.006,GZ);add(fl);
      const has=k=>L.some(i=>!i.pos&&(i.slot||pmSlotFor("day",i.kind))===k),furn=(x,z,w,h,d_,col)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d_),new T.MeshLambertMaterial({color:col}));m.position.set(cx+x,h/2,GZ+z);add(m);const b=[cx+x-w/2,cx+x+w/2,GZ+z-d_/2,GZ+z+d_/2,h,0,h];blockers.push(b);PMW_.blk.push(b);
        const c=pmColl("gy",cx+x,h,GZ+z,w,.04,d_);c.userData.pmWin=1};
      if(has("lectern")){furn(-2.4,2.5,.5,1.05,.4,0x5A4532)}
      if(has("desk")||has("note")){furn(2.1,-2.5,1.6,.76,.8,0x8A6A44)}
      if(has("pedestal")){furn(.9,2.4,.6,.9,.6,0xFFFFFF)}
      if(has("audio")){furn(-2.6,-2.6,.75,.7,.75,0x6B5238);const h=new T.Mesh(new T.ConeGeometry(.18,.5,14),new T.MeshLambertMaterial({color:0xC9A64A}));h.position.set(cx-2.4,1.05,GZ-2.75);h.rotation.z=-.9;add(h)}
      const lamp=new T.Mesh(new T.CylinderGeometry(.35,.35,.06,24),new T.MeshBasicMaterial({color:0xFFF3D8}));lamp.position.set(cx,GC.H-.4,GZ);add(lamp);const cord=new T.Mesh(new T.CylinderGeometry(.01,.01,.4,6),new T.MeshBasicMaterial({color:0x222222}));cord.position.set(cx,GC.H-.2,GZ);add(cord);
      const used={};L.forEach(it=>{let p;if(it.pos&&isFinite(it.pos.x))p=Object.assign({},it.pos,{x:cx+it.pos.x,z:GZ+it.pos.z});else{const sl=it.slot||pmSlotFor("day",it.kind),S_=PMS_DAY[sl],n=used[sl]=(used[sl]||0)+1;
          if(S_&&S_[n-1]){const s=S_[n-1];p={x:cx+s[0],y:s[1],z:GZ+s[2],ry:s[3],w:sl}}else{const q=Object.values(used).reduce((a,b)=>a+b,0);p={x:cx-3+(q%7)*.9,y:.02,z:GZ-3.4,ry:0,w:"floor"}}}
        const g=pmMesh(it,p);g.position.set(p.x,p.y,p.z);g.rotation.y=p.ry||0;if(p.s)g.scale.setScalar(p.s);add(g);clickable.push(g)})}
    function pmMat(c){const t=new T.CanvasTexture(c);if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;return new T.MeshBasicMaterial({map:t})}
    function pmPaper(it){const tone=it.kind==="idea"?"#FFF3B8":it.kind==="message"?"#E9DCC4":"#FBF8F1";return textCanvas(it.kind==="message"?(it.who?"Кому: "+it.who:"Послание"):PMK[it.kind]||"Записка",String(it.text||it.caption||"").slice(0,260),{w:420,h:560,ts:34,bs:26,pad:30,bg:tone,fg:"#221C14",fg2:"#3A3024",font:"Literata, Georgia, serif"})}
    function pmMesh(it,p){const g=new T.Group(),k=it.kind,w=p.w||"";g.userData.pm=it;g.userData.label=(PMK[k]||"Вещь")+(it.caption?" · "+String(it.caption).slice(0,40):it.text?" · "+String(it.text).slice(0,40):"")+(it.status==="pending"?" · ждёт одобрения":"");
      if(w==="door"||k==="line"&&!it.pos){const c=textCanvas(String(it.text||it.caption||"").slice(0,90),"",{w:1400,h:180,ts:54,bs:1,pad:24,bg:"#FBFBF9",fg:"#2A2219",font:"Literata, Georgia, serif"});g.add(new T.Mesh(new T.PlaneGeometry(3.6,.46),pmMat(c)));g.userData.hb={x:0,z:0,top:1,r:.5};return g}
      const flat=w==="lectern"||w==="desk"||w==="note"||w==="words"||w==="floor"&&k!=="photo"&&k!=="object";
      if(k==="photo"||k==="place"&&it.file){const big=w==="window"||w==="portrait",W=big?(w==="window"?2.1:1.25):1.0,H=big?(w==="window"?1.45:1.6):.75;
        const fr=new T.Mesh(new T.BoxGeometry(W+.08,H+.08,.04),new T.MeshLambertMaterial({color:w==="window"?0xFFFFFF:0x1E1E1E}));fr.position.z=-.02;g.add(fr);
        const ph=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({color:0xD8D2C6}));g.add(ph);g.userData.ph=ph;g.userData.fr=fr;
        PM.store.url(it.file).then(u=>{if(!u)return;new T.TextureLoader().load(u,tx=>{if(T.sRGBEncoding)tx.encoding=T.sRGBEncoding;ph.material.map=tx;ph.material.color.set(0xffffff);ph.material.needsUpdate=true;
          const a=tx.image.width/tx.image.height;if(isFinite(a)){const m=big?(w==="window"?2.1:1.6):1.0;const ww=a>=1?m:m*a,hh=a>=1?m/a:m;ph.scale.set(ww/W,hh/H,1);fr.scale.set((ww+.08)/(W+.08),(hh+.08)/(H+.08),1)}})})}
      else if(k==="place"){const c=textCanvas("Место",String(it.text||it.caption||"").slice(0,160),{w:560,h:380,ts:40,bs:30,pad:30,bg:"#DCE7EE",fg:"#1B2A36",fg2:"#2F4656",font:"Golos Text, sans-serif"});g.add(new T.Mesh(new T.PlaneGeometry(.9,.61),pmMat(c)))}
      else if(k==="object"){const c=textCanvas("Вещь",String(it.caption||it.text||"").slice(0,90),{w:400,h:400,ts:44,bs:30,pad:28,bg:"#E8DCC6",fg:"#2A1E12",fg2:"#4A3A28",font:"Golos Text, sans-serif"});
        const bx=new T.Mesh(new T.BoxGeometry(.34,.34,.34),[0,1,2,3,4,5].map(i=>i===4?pmMat(c):new T.MeshLambertMaterial({color:0xB8A48A})));bx.position.y=.17;g.add(bx);
        if(it.file)PM.store.url(it.file).then(u=>{if(!u)return;new T.TextureLoader().load(u,tx=>{if(T.sRGBEncoding)tx.encoding=T.sRGBEncoding;bx.material[4]=new T.MeshBasicMaterial({map:tx});bx.material[2]=new T.MeshBasicMaterial({map:tx})})})}
      else if(k==="video"){const c=textCanvas("▶ Видео",String(it.caption||"").slice(0,100),{w:560,h:380,ts:44,bs:27,pad:30,bg:"#292325",fg:"#FFF6E5",fg2:"#D8C6AF",font:"Golos Text, sans-serif"});g.add(new T.Mesh(new T.PlaneGeometry(.9,.61),pmMat(c)));g.userData.label+=" — посмотреть"}
      else if(k==="audio"){g.add(new T.Mesh(new T.CylinderGeometry(.15,.15,.012,28),new T.MeshLambertMaterial({color:0x151515})));g.add(new T.Mesh(new T.CylinderGeometry(.05,.05,.014,20),new T.MeshLambertMaterial({color:0xC0392B})));g.userData.label="Голос"+(it.caption?" · "+it.caption:"")+" — послушать"}
      else{const pm=new T.Mesh(new T.PlaneGeometry(.3,.4),pmMat(pmPaper(it)));if(k==="message")pm.scale.set(1.1,.75,1);g.add(pm);if(flat)pm.rotation.x=-Math.PI/2+(w==="lectern"||w==="words"?.32:0)}
      if(it.status==="pending"){const r=new T.Mesh(new T.TorusGeometry(.12,.015,6,20),new T.MeshBasicMaterial({color:0xE0A020}));r.position.set(0,k==="photo"?.5:.3,.05);g.add(r)}
      g.userData.hb={x:0,z:0,top:1,r:.5};return g}
    function pmSetLab(m,c){if(!m)return;const t=new T.CanvasTexture(c);if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;if(m.material.map)m.material.map.dispose();m.material.map=t;m.material.needsUpdate=true}
    function pmLabels(){if(!PM.rooms)return;const myId=PM.me&&PM.me.id;
      for(let k=0;k<12;k++){const pid=PM.slots[k],p=PM.people.find(q=>q.id===pid),R=PM.rooms[k],inv=p&&myId&&p.owner&&p.owner!==myId&&p.owner!=="local";
        pmSetLab(PM.palLab[k],p?pmLbl(p.name,(p.years||"")+(inv?" · вас пригласили":""),{bg:"#2A1E10",fg:"#F3E3B8",fg2:"#C9A64A",font:"Literata, Georgia, serif"}):pmLbl("Свободная комната","нажмите, чтобы создать",{bg:"#EFE3C8",fg:"#7A6040",fg2:"#A08A60",font:"Literata, Georgia, serif"}));
        PM.palLab[k].userData.label=p?"Комната · "+p.name:"Свободная комната — создать";
        pmSetLab(R.name,p?pmLbl(p.name,(p.years?p.years+" · ":"")+(p.kind==="friend"?"друг":"семья")+(inv?" · вас пригласили":"")):pmLbl("Свободная комната","табличка — создать комнату"));
        pmSetLab(R.time,pmTimeline(p,PM.items.pr.filter(i=>i.zkey===pid)));WN["wpr"+k]=p?p.name:"Свободная комната";
        let on=!!p;try{const v=localStorage.getItem("pm_candle_"+pid);if(v!==null)on=v==="1";else on=!!(p&&p.gone)}catch(e){}R.fl.visible=!!p&&on}}
    function pmTimeline(p,items){const c=document.createElement("canvas");c.width=2048;c.height=140;const g=c.getContext("2d");g.fillStyle="#E2D3BC";g.fillRect(0,0,2048,140);g.fillStyle="#3A2E22";g.font="600 30px Golos Text, sans-serif";
      if(!p){g.fillText("Линия лет появится, когда у комнаты будут годы и вещи с датами",40,80);return c}const ys=String(p.years||"").match(/\d{4}/g)||[],it=(items||[]).filter(i=>i.at),yrs=it.map(i=>new Date(i.at).getFullYear());
      let a=+ys[0]||Math.min(...yrs,new Date().getFullYear()-30),b=+ys[1]||Math.max(...yrs,new Date().getFullYear());if(!(b>a))b=a+1;const X=y=>60+(y-a)/(b-a)*1928;
      g.strokeStyle="#3A2E22";g.lineWidth=3;g.beginPath();g.moveTo(60,70);g.lineTo(1988,70);g.stroke();g.font="500 24px Golos Text, sans-serif";
      const step=b-a>60?20:b-a>20?10:b-a>8?2:1;for(let y=Math.ceil(a/step)*step;y<=b;y+=step){g.fillRect(X(y)-1,62,2,16);g.fillText(String(y),X(y)-26,110)}
      g.fillStyle="#8A2A1E";it.forEach((i,n)=>{const y=new Date(i.at),x=X(y.getFullYear()+y.getMonth()/12);g.beginPath();g.arc(x,70,7,0,7);g.fill();g.font="500 20px Golos Text, sans-serif";g.fillText(String(i.caption||i.text||PMK[i.kind]).slice(0,22),x-40,n%2?34:50)});return c}
    const pmErr=e=>{try{return window.Backend&&Backend.spaces&&Backend.spaces.message?Backend.spaces.message(e):String(e&&e.message||e)}catch(_){return "Не получилось."}};

    /* ---- переходы (только лифт и «перейти к дню» — всё остальное ногами) ---- */
    function pmFade(fn){if(!PM.fadeEl){PM.fadeEl=document.createElement("div");PM.fadeEl.style.cssText="position:absolute;inset:0;background:#0C0E10;opacity:0;transition:opacity .3s;pointer-events:none;z-index:8";wrap.appendChild(PM.fadeEl);stopFns.push(()=>PM.fadeEl&&PM.fadeEl.remove())}
      if(PM.busy)return;PM.busy=true;PM.fadeEl.style.opacity="1";setTimeout(()=>{try{fn()}catch(e){}V.x=V.z=V.vy=0;V.ground=true;airSnap=true;mapDirty=true;setTimeout(()=>{PM.fadeEl.style.opacity="0";PM.busy=false},120)},330)}
    function pmPut(x,z,yaw){P.x=x;P.z=z;P.y=0;P.yaw=C.yaw=yaw;V.x=V.z=V.vy=0;V.ground=true}
    function pmGo(k,instant){const f=()=>{if(k==="gy")pmPut(GH.x1-3,GZ,Math.PI/2);else if(k==="pr")pmPut(0,PAL.z0-4,0);else if(k==="sv"){const sv=HALLZ.find(h=>h.k==="sv");pmPut(-HW+2.8,sv.z0-2.6,-Math.PI/2)}};
      if(instant){f();airSnap=true;mapDirty=true}else pmFade(f);snd.cue("chat");return true}
    function pmDay(n,abs){const to=abs||pmAdd(pmCurDay(),n);if(!pmInRange(to)){pmToast("В Галерее года комнаты с 13 декабря 2026 по 31 декабря 2027.");return}pmFade(()=>{PM.day=to;try{sessionStorage.setItem("pm_day",to)}catch(e){}pmPut(pmRoomX(pmDayIdx(to))+3.2,GZ,Math.PI/2);pmGyWindow(true)})}
    /* ---- карточки (общий вид) ---- */
    function pmCss(){if(PM.css)return;PM.css=true;const s=document.createElement("style");s.textContent=`.pm-dlg{position:absolute;inset:0;z-index:31;display:grid;place-items:center;background:rgba(8,10,12,.5);padding:12px}
.pm-b{width:min(520px,100%);max-height:calc(100% - 8px);overflow:auto;background:#FBFAF7;color:#16191D;border-radius:8px;padding:18px 20px;box-shadow:0 20px 50px -20px rgba(0,0,0,.6);font:15px/1.45 "Golos Text",system-ui,sans-serif}
.pm-b h3{margin:0 0 4px;font-size:19px}.pm-b .pm-s{font-size:12.5px;color:#5A6470;margin:0 0 12px}.pm-b p{margin:0 0 10px;white-space:pre-wrap}
.pm-b label{display:grid;gap:4px;font-size:12.5px;color:#4A535C;margin:0 0 10px}.pm-b input,.pm-b select,.pm-b textarea{font:inherit;font-size:15px;color:#16191D;border:1px solid #C9CED4;border-radius:4px;padding:8px 10px;background:#fff;min-height:40px}.pm-b textarea{min-height:84px;resize:vertical}.pm-b input,.pm-b select,.pm-b textarea{min-width:0;width:100%;box-sizing:border-box}.pm-b input[type=checkbox]{width:auto}@media (max-width:520px){.pm-two{grid-template-columns:1fr}}
.pm-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.pm-chips button{min-height:36px;padding:6px 12px;border-radius:18px;border:1px solid #C9CED4;background:#fff;font:inherit;font-size:14px;cursor:pointer}.pm-chips button[aria-pressed="true"]{background:#16191D;color:#fff;border-color:#16191D}
.pm-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.pm-row button{min-height:40px;padding:8px 14px;border-radius:4px;border:1px solid #16191D;background:#16191D;color:#fff;font:inherit;cursor:pointer}.pm-row button.gh{background:transparent;color:#16191D;border-color:#C9CED4}.pm-row button.warn{background:transparent;color:#B3261E;border-color:#B3261E}.pm-row button:disabled{opacity:.5}
.pm-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pm-img,.pm-video{width:100%;max-height:46vh;object-fit:contain;background:#EEE;border-radius:4px;margin:0 0 10px}.pm-msg{font-size:13px;color:#5A6470;min-height:1.2em}
.pm-list{list-style:none;margin:0 0 10px;padding:0;border-top:1px solid #E2E5E8}.pm-list li{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid #E2E5E8}.pm-list small{color:#5A6470}
.pm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px;margin:0 0 10px}.pm-grid img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:3px;cursor:pointer;background:#EEE}
.pm-add{position:absolute;left:12px;top:calc(84px + var(--mz-top,0px));z-index:6;min-height:36px;padding:6px 12px;border-radius:18px;border:1px solid rgba(255,255,255,.5);background:rgba(16,18,21,.66);color:#F4EFE6;font:600 13px "Golos Text",sans-serif;cursor:pointer}
.pm-recall-btn{top:calc(84px + var(--mz-top,0px));left:146px}.pm-track-retry{left:auto;right:12px;top:calc(124px + var(--mz-top,0px))}
.pm-recall-btn[hidden],.pm-track-retry[hidden]{display:none!important}.hallwrap.pm-inwell .pm-recall-btn,.hallwrap.pm-inwell .pm-track-retry{visibility:hidden}
.pm-recall-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center;margin:0 0 12px}.pm-recall-grid span{align-self:center;color:#64676b;font-size:12px}
.pm-recall-grid button{min-width:0;min-height:44px;background:white;border:1px solid #C9CED4;border-radius:4px;color:#16191D;font:inherit;cursor:pointer;padding:0}
.pm-recall-grid button.filled{background:#364C51;border-color:#364C51;color:white}.pm-recall-grid button[aria-current="date"]{outline:2px solid #B2763D;outline-offset:-3px}
.pm-recall-export{margin:16px 0 0;padding:10px;border:1px solid #C9CED4;border-radius:4px}.pm-b .pm-recall-check{display:flex;align-items:center;gap:8px}.pm-recall-check input{min-height:24px}
@media (pointer:coarse){.pm-add.pm-recall-btn,.pm-add.pm-track-retry{top:calc(190px + var(--mz-top,0px))}}
.pm-toast{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);z-index:32;background:rgba(16,18,21,.9);color:#F4EFE6;border-radius:6px;padding:8px 14px;font:13.5px "Golos Text",sans-serif;max-width:min(560px,90%);text-align:center;pointer-events:none;transition:opacity .4s}
.pm-edit{position:absolute;left:10px;top:calc(124px + var(--mz-top,0px));z-index:12;width:min(320px,calc(100% - 20px));padding:12px;border-radius:10px;background:rgba(20,23,26,.93);color:#F2F4F6;font:13.5px/1.4 "Golos Text",system-ui,sans-serif}
.pm-edit b{display:block;font-size:15px;margin-bottom:4px}.pm-edit kbd{display:inline-block;min-width:1.6em;text-align:center;border:1px solid #5A6470;border-radius:3px;padding:0 4px;margin-right:4px;font:12px ui-monospace,monospace}.pm-edit .s{color:#7FE3CC;margin-top:6px}
.pm-b [hidden],.pm-well[hidden]{display:none!important}.hallwrap.pm-inwell .hud,.hallwrap.pm-inwell .pm-add,.hallwrap.pm-inwell .mz-hp{visibility:hidden}
.pm-well{position:absolute;inset:16% 0 auto 0;z-index:9;display:flex;flex-direction:column;align-items:center;gap:8px;color:#D9D4CC;font:500 14px "Golos Text",sans-serif;pointer-events:none;text-align:center}.pm-well b{font:500 22px Literata,Georgia,serif}.pm-well button{pointer-events:auto;min-height:40px;padding:8px 16px;border-radius:20px;border:1px solid #8A8279;background:rgba(0,0,0,.4);color:#EEE;font:inherit;cursor:pointer}
@media (pointer:coarse){.pm-add{top:calc(150px + var(--mz-top,0px))}.pm-edit{top:auto;bottom:150px}}`;document.head.appendChild(s);stopFns.push(()=>s.remove())}
    function pmToast(t){if(!PM.toastEl){PM.toastEl=document.createElement("div");PM.toastEl.className="pm-toast";PM.toastEl.setAttribute("role","status");wrap.appendChild(PM.toastEl)}PM.toastEl.textContent=t;PM.toastEl.style.opacity="1";clearTimeout(PM.toastT);PM.toastT=setTimeout(()=>{if(PM.toastEl)PM.toastEl.style.opacity="0"},4200)}
    function pmDlg(html,wire){if(locked())document.exitPointerLock();pause();const d=document.createElement("div");d.className="pm-dlg";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.innerHTML=`<div class="pm-b">${html}</div>`;wrap.appendChild(d);
      const close=()=>{d.remove();try{canvas.focus({preventScroll:true})}catch(e){}};d.addEventListener("click",ev=>{if(ev.target===d||ev.target.closest("[data-x]"))close()});d.addEventListener("keydown",ev=>{ev.stopPropagation();if(ev.key==="Escape"){ev.preventDefault();close()}});d.addEventListener("keyup",ev=>ev.stopPropagation());
      setTimeout(()=>{const f=d.querySelector("input,textarea,select,button:not([data-x])");if(f)try{f.focus({preventScroll:true})}catch(e){}},30);if(wire)wire(d.firstChild,close);return close}
    function pmHud(){const b=document.createElement("button");b.type="button";b.className="pm-add";b.textContent="＋ В музей";b.title="Положить в музей — клавиша N";b.onclick=()=>{if(PM.hold)pmPlace();else pmForm()};wrap.appendChild(b);PM.btn=b;stopFns.push(()=>b.remove())}

    function pmRecallSetup(){
      if(!window.MuseumRecall)return;
      const B=()=>window.Backend?.museum?.dayTracks;
      const button=(name,cls,run)=>{const b=document.createElement("button");b.type="button";b.className="pm-add "+cls;b.textContent=name;b.hidden=true;b.onclick=run;wrap.appendChild(b);stopFns.push(()=>b.remove());return b};
      PM.recallBtn=button("Календарь · архив","pm-recall-btn",pmDatePick);
      PM.trackBtn=button("▶ Включить трек","pm-track-retry",()=>PM.trackPlayer.retry());
      PM.trackPlayer=MuseumRecall.player({
        getTrack:day=>B()?.get(day),getUrl:path=>B()?.url(path),sound:()=>snd.on&&mus.on,
        context:snd.ctx,output:snd.out,unlock:snd.gesture,storage:{getItem:key=>{const v=lsGet(key);return v==null||v===""?"1":v},setItem:lsSet},
        /* этап 57: трек комнаты дня сменяет музыку зала плавно; одна общая кнопка «Музыка» включает и то, и другое */
        onPlay:on=>{PM.trackOn=on;try{if(on)mus.want("__day_track__");else{const h=HALLZ[lastHall];if(h)mus.want(h.room&&h.room.mus||h.k)}}catch(e){}},
        onState:s=>{if(PM.trackBtn)PM.trackBtn.hidden=!s.waiting}
      });
      PM.trackPlayer.visible(!document.hidden);
      on(document,"visibilitychange",()=>PM.trackPlayer.visible(!document.hidden));
      on(hud.querySelector(".mz-snd"),"click",()=>PM.trackPlayer.muteChanged());on(hud.querySelector(".mz-mus"),"click",()=>setTimeout(()=>PM.trackPlayer.muteChanged(),0));
      stopFns.push(()=>PM.trackPlayer.close());
    }
    function pmRecallStep(){
      if(!PM.recallBtn)return;
      const inside=lastHall===PM.ghHi||lastHall===PM.gcHi;
      const hide=!inside||PM.edit;if(PM.recallBtn.hidden!==hide)PM.recallBtn.hidden=hide;
      const mine=PM.view==="me"&&PM.me&&PM.me.id&&!PM.local;
      PM.trackPlayer.enter(inside&&PM.gyRoom>=0?pmDayOf(PM.gyRoom):null,mine?PM.me.id:null);
    }
    async function pmRecallLoad(from,to){
      const st=await pmInit();
      if(PM.view==="author")return {entries:(await st.listZone("day",from.slice(0,7)+"-%")).filter(i=>i.zkey>=from&&i.zkey<=to),tracks:[]};
      if(PM.local){
        if(PM.me?.id)throw Error("Сервер личной галереи недоступен. Архив из этого браузера не заменяет серверный.");
        return {entries:PML.get().items.filter(i=>i.zone==="day"&&i.zkey>=from&&i.zkey<=to&&i.status!=="rejected"),tracks:[]};
      }
      const m=window.Backend.museum;
      const [entries,track]=await Promise.all([m.diaryItems(from,to),m.dayTracks.range(from,to).then(tracks=>({tracks})).catch(e=>({tracks:[],trackOffline:true}))]);
      if(PM.view!=="me")throw Error("Сначала откройте свой год.");
      return {entries,...track};
    }
    async function pmRecallOpenDay(day,entries){
      if(!pmInRange(day))return;
      const view=PM.view,tok=PM.recallDayTok=(PM.recallDayTok||0)+1;
      if(!entries)try{const st=await pmInit();entries=await st.list("day",day)}catch(_){}
      if(PM.view===view&&tok===PM.recallDayTok)pmDayCard(day,entries);
    }
    async function pmRecallCalendar(){
      await pmInit();
      const author=PM.view==="author",mine=PM.me&&PM.me.id;
      const today=()=>pmInRange(pmIso(new Date()))?pmIso(new Date()):GC.start;
      MuseumRecall.calendar({
        dialog:pmDlg,day:pmCurDay(),today,load:pmRecallLoad,openDay:pmRecallOpenDay,exportable:!author,
        mode:author?"Открытый год автора":mine?"Ваш год":"Ваш год в этом браузере",
        switchLabel:author?"Смотреть свой год":"Смотреть год автора",
        switchMode:()=>{PM.view=author?"me":"author";pmFill("gy");pmFill("top");pmRecallCalendar()}
      });
    }
    async function pmTrackEditor(day){
      await pmInit();
      const B=window.Backend?.museum?.dayTracks;
      if(PM.view!=="me"||PM.local||!PM.me?.id||!B){pmToast("Для трека комнаты войдите в свой личный музей.");return}
      let track;try{track=await B.get(day)}catch(e){pmToast(pmErr(e));return}
      pmDlg(`<h3>Трек комнаты · ${pmEsc(pmHuman(day,true))}</h3>
        <p class="pm-s">Виден только вам. Без файла останется память о треке: название и исполнитель.</p>
        <form data-track><label>Название<input name="title" maxlength="150" value="${pmEsc(track?.title)}" required></label>
        <label>Исполнитель<input name="artist" maxlength="150" value="${pmEsc(track?.artist)}"></label>
        <label>${track?.audio_path?"Новый аудиофайл (необязательно)":"Аудиофайл (необязательно)"}<input name="file" type="file" accept=".mp3,.m4a,.ogg,audio/mpeg,audio/mp4,audio/ogg"><small>MP3, M4A или OGG, до 6 МБ.</small></label>
        ${track?.audio_path?'<label class="pm-recall-check"><input name="remove" type="checkbox"> Убрать аудио, оставить название</label>':''}
        <p role="status" class="pm-msg" data-status></p>
        <div class="pm-row"><button type="submit">Сохранить</button>${track?'<button type="button" class="warn" data-drop>Убрать трек</button>':''}<button type="button" class="gh" data-x>Закрыть</button></div></form>`,(b,close)=>{
        const form=b.querySelector("[data-track]"),msg=b.querySelector("[data-status]"),drop=b.querySelector("[data-drop]");let busy=false;
        async function run(fn){
          if(busy)return;busy=true;msg.textContent="Сохраняем…";
          const buttons=[...form.querySelectorAll("button:not([data-x])")];buttons.forEach(x=>x.disabled=true);
          try{const r=await fn();PM.trackPlayer?.refresh(day);close();pmToast(r.cleanup?"Трек комнаты обновлён.":"Трек обновлён, старый файл пока остался в приватном хранилище.");}
          catch(e){msg.textContent=pmErr(e)}
          finally{busy=false;buttons.forEach(x=>x.disabled=false)}
        }
        form.onsubmit=ev=>{ev.preventDefault();const e=form.elements,file=e.file.files[0];return run(()=>B.save(day,{title:e.title.value,artist:e.artist.value},file,{removeAudio:!file&&!!e.remove?.checked}))};
        if(drop)drop.onclick=()=>{if(confirm("Убрать название и аудиофайл этой комнаты?"))return run(()=>B.remove(day))};
      })
    }

    /* ---- «Положить в музей» ---- */
    async function pmForm(pre){pre=pre||{};const st=await pmInit();const hk=pmKeyHere();let where=pre.zone||(hk==="pr"?"person":hk==="top"?"summit":"day");if(where==="person"&&!PM.people.length)where="day";const curPid=pre.pid||pmCurPid(),curDay=pre.day||pmCurDay();
      const people=PM.people.filter(p=>!p.owner||!PM.me||!PM.me.id||p.owner===PM.me.id||p.owner==="local"),inv=PM.people.filter(p=>!people.includes(p));
      const kinds=["photo","thought","object","idea","message","audio"].concat(window.SITE_BETA?["video"]:[],["place","line"]);let kind=pre.kind||"photo",rec=null,recBlob=null;
      const host=pre.host||"";const html=`<h3>Положить в музей</h3><p class="pm-s">${PM.local?"Вы не вошли или сервер ещё не настроен: вещь сохранится в этом браузере.":"Вещь видите только вы, пока не откроете её близким или всем."}</p>
        <div class="pm-chips" data-k>${kinds.map(k=>`<button type="button" data-kind="${k}" aria-pressed="${k===kind}">${PMK[k]}</button>`).join("")}</div>
        <label data-f="file">Файл <input type="file" name="file" accept="image/*"></label>
        <p class="pm-s" data-f="video" hidden>MP4 до 6 МБ. Видео сохраняется только в вашей комнате дня, только для вас. ${PM.local?"Чтобы добавить видео, войдите и проверьте, что сервер доступен.":""}</p>
        <div class="pm-row" data-f="rec" hidden><button type="button" class="gh" data-rec>● Записать голос</button><span class="pm-msg" data-rs></span></div>
        <label data-f="text"><span data-tl>Подпись</span><textarea name="text" maxlength="4000"></textarea></label>
        <label data-f="who" hidden>Кому или от кого<input name="who" maxlength="120"></label>
        <div class="pm-two"><label>Куда<select name="where"><option value="day"${where==="day"?" selected":""}>День в Галерее года</option>${people.length||inv.length?`<option value="person"${where==="person"?" selected":""}>Комната человека</option>`:""}<option value="summit"${where==="summit"?" selected":""}>Камень на вершине</option></select></label>
        <label data-f="date">Дата<input type="date" name="date" value="${curDay}" min="2026-12-13" max="2027-12-31"></label><label data-f="person" hidden>Чья комната<select name="pid">${people.map(p=>`<option value="${pmEsc(p.id)}"${p.id===curPid?" selected":""}>${pmEsc(p.name)}</option>`).join("")}${inv.map(p=>`<option value="${pmEsc(p.id)}" data-host="${pmEsc(p.owner)}"${p.id===curPid?" selected":""}>${pmEsc(p.name)} · приглашение</option>`).join("")}</select></label></div>
        <div class="pm-two"><label>Время (если важно)<input type="time" name="time"></label><label data-f="access">Кто видит<select name="access"><option value="private">только я</option><option value="close">близкие</option><option value="all">все${PM.me&&PM.me.owner?"":" — после одобрения"}</option></select></label></div>
        <label data-f="opt"><span><input type="checkbox" name="opt" style="min-height:0;width:auto"> <span data-ol>в окно дня</span></span></label>
        <div class="pm-msg" data-m role="status"></div><div class="pm-row"><button type="submit" data-ok>Положить</button><button type="button" class="gh" data-x>Отмена</button></div>`;
      pmDlg(html,(b,close)=>{const $=s=>b.querySelector(s),sync=()=>{b.querySelectorAll("[data-kind]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.kind===kind)));const w=$("[name=where]").value;
          const video=kind==="video",fileK=kind==="photo"||kind==="object"||kind==="place"||kind==="audio"||video;$("[data-f=file]").hidden=!fileK;$("[name=file]").accept=video?"video/mp4,.mp4":kind==="audio"?"audio/*":"image/*";$("[data-f=rec]").hidden=kind!=="audio";
          $("[data-f=video]").hidden=!video;$("[data-f=access]").hidden=video;$("[name=file]").disabled=video&&PM.local;
          $("[data-tl]").textContent=kind==="photo"||kind==="object"||kind==="audio"||video?"Подпись":kind==="place"?"Что за место":kind==="line"?"Одна строка над дверью":"Текст";$("[data-f=who]").hidden=kind!=="message";
          $("[data-f=date]").hidden=w!=="day";$("[data-f=person]").hidden=w!=="person";$("[data-f=opt]").hidden=!(kind==="photo"&&(w==="day"||w==="person"));$("[data-ol]").textContent=w==="person"?"это портрет":"в окно дня"};
        b.querySelectorAll("[data-kind]").forEach(x=>x.onclick=()=>{if(kind!==x.dataset.kind)$("[name=file]").value="";kind=x.dataset.kind;if(kind==="video")$("[name=where]").value="day";$("[data-m]").textContent="";sync()});$("[name=where]").onchange=()=>{if(kind==="video"&&$("[name=where]").value!=="day"){kind="photo";$("[name=file]").value=""}sync()};sync();
        $("[data-rec]").onclick=async()=>{const bt=$("[data-rec]"),rs=$("[data-rs]");if(rec){rec.stop();return}try{const s=await navigator.mediaDevices.getUserMedia({audio:true});const ch=[];rec=new MediaRecorder(s);rec.ondataavailable=e=>ch.push(e.data);
          rec.onstop=()=>{s.getTracks().forEach(t=>t.stop());recBlob=new Blob(ch,{type:rec.mimeType||"audio/webm"});rec=null;bt.textContent="● Записать заново";rs.textContent="Записано: "+Math.round(recBlob.size/1024)+" КБ"};rec.start();bt.textContent="■ Остановить";rs.textContent="Идёт запись…";
          setTimeout(()=>{if(rec)rec.stop()},120000)}catch(e){rs.textContent="Микрофон недоступен — выберите файл."}};
        $("[data-ok]").onclick=async()=>{const m=$("[data-m]"),w=$("[name=where]").value,txt=$("[name=text]").value.trim(),fl=$("[name=file]").files[0],opt=$("[name=opt]").checked;let file=kind==="audio"?(recBlob?new File([recBlob],"voice.webm",{type:recBlob.type}):fl):fl;
          if(kind==="video"){if(PM.local){m.textContent="Видео требует входа и доступа к серверу. Оно не сохранится только в браузере.";return}if(w!=="day"){m.textContent="Видео можно положить только в комнату дня.";return}if(!file){m.textContent="Выберите видео MP4.";return}if(!/\.mp4$/i.test(file.name)){m.textContent="Выберите видео в формате MP4.";return}if(!file.size||file.size>6_000_000){m.textContent="Видео должно быть не больше 6 МБ и не должно быть пустым.";return}}
          if((kind==="photo"||kind==="audio")&&!file){m.textContent=kind==="audio"?"Запишите голос или выберите файл.":"Выберите фото.";return}if(!file&&!txt&&kind!=="object"){m.textContent="Напишите хоть пару слов.";return}if(kind==="object"&&!file&&!txt){m.textContent="Сфотографируйте вещь или подпишите её.";return}
          if(file&&kind!=="audio"&&kind!=="video"&&!/^image\//.test(file.type)){m.textContent="Нужна картинка (JPEG, PNG, WebP).";return}
          const zone=w,day=$("[name=date]").value||curDay,pidSel=$("[name=pid]"),pid=pidSel&&pidSel.value,hostOf=zone==="person"&&pidSel&&pidSel.selectedOptions[0]&&pidSel.selectedOptions[0].dataset.host;if(zone==="person"&&!pid){m.textContent="Сначала создайте комнату человека.";return}if(zone==="day"&&!pmInRange(day)){m.textContent="В Галерее года дни с 13 декабря 2026 по 31 декабря 2027.";return}
          const zkey=zone==="day"?day:zone==="person"?pid:"";const tm=$("[name=time]").value;const at=zone==="day"?new Date(day+"T"+(tm||"12:00")).toISOString():tm?new Date(pmIso(new Date())+"T"+tm).toISOString():null;
          const slot=pmSlotFor(zone,kind,{window:opt&&zone==="day",portrait:opt&&zone==="person"});const row={zone,zkey,slot,kind:kind==="line"?"line":kind,text:kind==="photo"||kind==="object"||kind==="audio"||kind==="video"?"":txt,caption:kind==="video"?txt.slice(0,300):kind==="photo"||kind==="object"||kind==="audio"?txt:"",who:$("[name=who]").value.trim(),access:kind==="video"?"private":$("[name=access]").value,at};
          if(zone==="person"&&hostOf)row.host=hostOf;if(zone==="summit"&&PM.items.top.length&&!confirmLike(m))return;
          const go=$("[data-ok]");go.disabled=true;m.textContent="Кладём…";try{const r=await st.add(row,file,p=>{m.textContent="Готовим фото… "+Math.round(p*100)+"%"});if(r===null)throw new Error("no_schema");
            close();pmToast(row.status==="pending"||(row.access==="all"&&!(PM.me&&PM.me.owner))||hostOf?"Положено. Появится для других после одобрения.":"Положено.");if(PM.view==="author"){PM.view="me";pmLabels()}
            pmFill(pmKeyOf(zone))}catch(e){go.disabled=false;m.textContent=pmErr(e)}};
        function confirmLike(m){if(m.dataset.ok)return true;m.dataset.ok="1";m.textContent="На камне уже лежит вещь. Новая встанет рядом, старую можно убрать из её карточки. Нажмите «Положить» ещё раз.";return false}})}

    /* ---- карточка вещи ---- */
    async function pmCard(it,g){const st=await pmInit();const mine=PM.local||!PM.me||!PM.me.id||it.host===PM.me.id||(!it.host&&it.owner===PM.me.id)||PM.me.owner&&it.access==="all";const url=it.file?await st.url(it.file):"";const isVideo=it.kind==="video",isImg=url&&!isVideo&&!/^audio\//.test(it.mime||"")&&it.kind!=="audio";
      const acc={private:"только я",close:"близкие",all:"все"};const when=it.at?new Date(it.at).toLocaleString("ru-RU",{day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"}):"";
      const html=`<h3>${pmEsc(PMK[it.kind]||"Вещь")}${it.caption?" · "+pmEsc(it.caption):""}</h3><p class="pm-s">${when?pmEsc(when)+" · ":""}видят: ${acc[it.access]||"только я"}${it.status==="pending"?" · ждёт одобрения":""}${it.by==="agent"?" · положил агент дня":it.by==="visitor"?" · принёс гость":""}</p>
        ${isImg?`<img class="pm-img" src="${pmEsc(url)}" alt="${pmEsc(it.caption||PMK[it.kind])}">`:""}${isVideo?(url?`<video class="pm-video" controls playsinline preload="metadata" title="Нажмите, чтобы запустить" src="${pmEsc(url)}#t=0.1"></video>`:`<p class="pm-s">Видео недоступно. Проверьте вход и попробуйте снова открыть карточку.</p>`):url&&!isImg?`<audio controls src="${pmEsc(url)}" style="width:100%;margin:0 0 10px"></audio>`:""}
        ${it.who?`<p class="pm-s">${it.kind==="message"?"Кому / от кого":"Кто"}: ${pmEsc(it.who)}</p>`:""}${it.text?`<p data-t>${pmEsc(it.text)}</p>`:""}
        ${mine&&!isVideo?`<label>Кто видит<select data-acc><option value="private"${it.access==="private"?" selected":""}>только я</option><option value="close"${it.access==="close"?" selected":""}>близкие</option><option value="all"${it.access==="all"?" selected":""}>все${PM.me&&PM.me.owner?"":" — после одобрения"}</option></select></label>`:""}
        <div class="pm-msg" data-m role="status"></div><div class="pm-row">${mine&&it.status==="pending"?`<button type="button" data-a="ok">Одобрить</button><button type="button" class="warn" data-a="no">Отклонить</button>`:""}${g?`<button type="button" class="gh" data-a="take">Взять в руки (T)</button>`:""}${mine?`<button type="button" class="gh" data-a="edit">Изменить текст</button><button type="button" class="warn" data-a="del">Убрать</button>`:""}<button type="button" class="gh" data-x>Закрыть</button></div>`;
      pmDlg(html,(b,close)=>{const m=b.querySelector("[data-m]"),refill=()=>pmFill(pmKeyOf(it.zone));const vEl=b.querySelector("video");if(vEl)vEl.onerror=()=>{m.textContent="Не удалось воспроизвести видео. Откройте карточку снова или попробуйте MP4 с кодеком H.264."};const sel=b.querySelector("[data-acc]");if(sel)sel.onchange=async()=>{try{const v=sel.value,p={access:v};if(v==="all"&&!(PM.me&&PM.me.owner)&&!PM.local)p.status="pending";await st.update(it.id,p);Object.assign(it,p);m.textContent=p.status==="pending"?"Откроется всем после одобрения.":"Сохранено.";refill()}catch(e){m.textContent=pmErr(e)}};
        b.querySelectorAll("[data-a]").forEach(x=>x.onclick=async()=>{const a=x.dataset.a;try{if(a==="ok"){await st.update(it.id,{status:"published"});close();refill()}else if(a==="no"){await st.update(it.id,{status:"rejected"});close();refill()}
          else if(a==="take"){close();pmTakeG(g)}else if(a==="del"){if(!x.dataset.sure){x.dataset.sure="1";x.textContent="Точно убрать?";return}PM.undo.push({t:"del",it:Object.assign({},it)});await st.del(it.id);close();refill();pmToast("Убрано. Ctrl+Z в режиме правки (F8) вернёт.")}
          else if(a==="edit"){const pt=b.querySelector("[data-t]")||document.createElement("p");const ta=document.createElement("textarea");if(isVideo)ta.maxLength=300;ta.value=it.kind==="photo"||it.kind==="object"||it.kind==="audio"||isVideo?it.caption||"":it.text||"";ta.style.width="100%";pt.replaceWith(ta);if(!pt.parentNode)b.querySelector(".pm-msg").before(ta);x.textContent="Сохранить";x.dataset.a="save";ta.focus()}
          else if(a==="save"){const ta=b.querySelector("textarea");const f=it.kind==="photo"||it.kind==="object"||it.kind==="audio"||isVideo?"caption":"text";await st.update(it.id,{[f]:ta.value.trim()});close();refill()}}catch(e){m.textContent=pmErr(e)}})})}
    function pmAlbum(k){const pid=PM.slots[k];const L=PM.items.pr.filter(i=>i.zkey===pid&&i.file&&(i.kind==="photo"||i.kind==="place"));Promise.all(L.map(i=>PM.store.url(i.file))).then(U=>{pmDlg(`<h3>Альбом</h3><p class="pm-s">${L.length?L.length+" фото":"Пока пусто — положите фото в эту комнату (N)."}</p><div class="pm-grid">${U.map((u,i)=>u?`<img src="${pmEsc(u)}" data-i="${i}" alt="${pmEsc(L[i].caption||"фото")}">`:"").join("")}</div><div class="pm-row"><button type="button" class="gh" data-x>Закрыть</button></div>`,(b,close)=>{b.querySelectorAll("[data-i]").forEach(im=>im.onclick=()=>{close();pmCard(L[+im.dataset.i])})})})}
    function pmDatePick(){if(window.MuseumRecall)return pmRecallCalendar();pmDlg(`<h3>Перейти к дню</h3><label>Дата<input type="date" data-d value="${pmCurDay()}" min="2026-12-13" max="2027-12-31"></label><div class="pm-row"><button type="button" data-ok>Перейти</button><button type="button" class="gh" data-a="t">Сегодня</button><button type="button" class="gh" data-x>Закрыть</button></div>${PM.me&&PM.me.id?`<p class="pm-s" style="margin-top:12px">Сейчас: ${PM.view==="author"?"год автора":"ваш год"}. <a href="#" data-v>${PM.view==="author"?"Смотреть свой год":"Смотреть год автора"}</a></p>`:`<p class="pm-s" style="margin-top:12px">Сейчас: ${PM.view==="author"?"год автора":"ваш год в этом браузере"}. <a href="#" data-v>${PM.view==="author"?"Смотреть свой год":"Смотреть год автора"}</a></p>`}`,(b,close)=>{
      b.querySelector("[data-ok]").onclick=()=>{const v=b.querySelector("[data-d]").value;close();if(v)pmDay(0,v)};b.querySelector("[data-a=t]").onclick=()=>{close();pmDay(0,pmInRange(pmIso(new Date()))?pmIso(new Date()):GC.start)};
      b.querySelector("[data-v]").onclick=ev=>{ev.preventDefault();close();PM.view=PM.view==="author"?"me":"author";pmFill("gy");pmFill("top");pmToast(PM.view==="author"?"Теперь показан открытый год автора.":"Теперь показан ваш год.")}})}
    async function pmRooms(){const st=await pmInit();let L=[];try{L=await st.people()}catch(e){}PM.people=L;const myId=PM.me&&PM.me.id;
      pmDlg(`<h3>Комнаты близких</h3><p class="pm-s">Портрет, вещи, голос, слова, альбом, линия лет и свеча. Друга можно пригласить — он принесёт свои вещи, вы их одобрите.</p>
        <ul class="pm-list">${L.map(p=>`<li><span><b>${pmEsc(p.name)}</b> <small>${pmEsc(p.years||"")} ${p.kind==="friend"?"· друг":"· семья"}${myId&&p.owner&&p.owner!==myId&&p.owner!=="local"?" · вас пригласили":""}</small></span><span><button type="button" class="adb" data-room="${pmEsc(p.id)}" style="min-height:34px;padding:4px 10px;border-radius:4px;border:1px solid #16191D;background:#16191D;color:#fff;cursor:pointer">Войти</button></span></li>`).join("")||"<li><small>Пока ни одной комнаты.</small></li>"}</ul>
        <div class="pm-row"><button type="button" data-new>+ Новая комната</button><button type="button" class="gh" data-x>Закрыть</button></div>`,(b,close)=>{b.querySelectorAll("[data-room]").forEach(x=>x.onclick=()=>{close();pmOpenPerson(x.dataset.room)});b.querySelector("[data-new]").onclick=()=>{close();pmPerson(null)}})}
    function pmOpenPerson(id){PM.pid=id;try{localStorage.setItem("pm_pid",id)}catch(e){}const inPal=pmKeyHere()==="pr";pmFill("pr").then(()=>{const k=pmSlotOf(id),p=PM.people.find(q=>q.id===id);if(k<0){pmToast("Во дворце 12 комнат — все заняты.");return}
      if(inPal)pmToast("Комната «"+(p?p.name:"")+"» — "+(k<6?"левая":"правая")+" стена, табличка над дверью.");else pmFade(()=>{const F=pmPF(k),w=pmPW(F,0,3);pmPut(w[0],w[1],F.s>0?Math.PI/2:-Math.PI/2)})})}
    async function pmPerson(p,slot){const st=await pmInit();const mine=!p||!PM.me||!PM.me.id||p.owner===PM.me.id||p.owner==="local";if(p&&!mine){pmDlg(`<h3>${pmEsc(p.name)}</h3><p class="pm-s">${pmEsc(p.years||"")} · вас пригласили в эту комнату</p>${p.about?`<p>${pmEsc(p.about)}</p>`:""}<p class="pm-s">Вы можете принести сюда вещи: фото, слова, голос. Хозяин комнаты увидит их и одобрит.</p><div class="pm-row"><button type="button" data-add>Принести вещь</button><button type="button" class="gh" data-x>Закрыть</button></div>`,(b,close)=>{b.querySelector("[data-add]").onclick=()=>{close();pmForm({zone:"person",pid:p.id,host:p.owner})}});return}
      p=p||{name:"",kind:"family",years:"",about:"",invited:[],access:"private",gone:false};
      pmDlg(`<h3>${p.id?"Комната · "+pmEsc(p.name):"Новая комната"}</h3><label>Имя<input name="name" maxlength="80" value="${pmEsc(p.name)}"></label><div class="pm-two"><label>Кто<select name="kind"><option value="family"${p.kind==="family"?" selected":""}>семья</option><option value="friend"${p.kind==="friend"?" selected":""}>друг</option></select></label><label>Годы<input name="years" maxlength="40" placeholder="1931–2004" value="${pmEsc(p.years)}"></label></div>
        <label>О человеке<textarea name="about" maxlength="2000">${pmEsc(p.about)}</textarea></label><label>Пригласить (почта через запятую)${PM.local?" — работает после входа на сайт":""}<input name="inv" value="${pmEsc((p.invited||[]).join(", "))}"></label>
        <div class="pm-two"><label>Кто видит<select name="access"><option value="private"${p.access==="private"?" selected":""}>только я и приглашённые</option><option value="close"${p.access==="close"?" selected":""}>близкие</option><option value="all"${p.access==="all"?" selected":""}>все</option></select></label><label><span><input type="checkbox" name="gone"${p.gone?" checked":""} style="min-height:0;width:auto"> помним (свеча горит)</span></label></div>
        <div class="pm-msg" data-m role="status"></div><div class="pm-row"><button type="button" data-save>${p.id?"Сохранить":"Создать и войти"}</button>${p.id?`<button type="button" class="warn" data-del>Удалить комнату</button>`:""}<button type="button" class="gh" data-x>Отмена</button></div>`,(b,close)=>{const $=s=>b.querySelector(s),m=$("[data-m]");
        $("[data-save]").onclick=async()=>{const name=$("[name=name]").value.trim();if(!name){m.textContent="Нужно имя.";return}const row={id:p.id,name,kind:$("[name=kind]").value,years:$("[name=years]").value.trim(),about:$("[name=about]").value.trim(),access:$("[name=access]").value,gone:$("[name=gone]").checked,invited:$("[name=inv]").value.split(/[,;\s]+/).map(s=>s.trim().toLowerCase()).filter(s=>/@/.test(s)).slice(0,20)};
          if(!row.id){delete row.id;row.room=Number.isInteger(slot)?slot:PM.slots.indexOf("")}try{const r=await st.savePerson(row);close();pmOpenPerson(r.id)}catch(e){m.textContent=pmErr(e)}};
        const dl=$("[data-del]");if(dl)dl.onclick=async()=>{if(!dl.dataset.s){dl.dataset.s=1;dl.textContent="Точно? Вещи комнаты тоже уйдут";return}try{await st.delPerson(p.id);PM.pid="";close();pmFill("pr")}catch(e){m.textContent=pmErr(e)}}})}

    /* ---- действия по клику / E ---- */
    function pmAct(o){const u=o.userData;if(u.pmCal){pmDatePick();return true}if(u.pmDayLab){pmDayCard(u.pmDayLab);return true}
      if(u.pmRoomLab!=null){const pid=PM.slots[u.pmRoomLab],p=PM.people.find(q=>q.id===pid);pmPerson(p||null,u.pmRoomLab);return true}
      if(u.pmAlbum!=null){pmAlbum(u.pmAlbum);return true}if(u.pmCandle!=null){const pid=PM.slots[u.pmCandle];if(!pid)return true;const R=PM.rooms[u.pmCandle];const on=!R.fl.visible;R.fl.visible=on;try{localStorage.setItem("pm_candle_"+pid,on?"1":"0")}catch(e){}snd.cue("chat");return true}
      if(u.pmWell){pmToast("Перепрыгните через край колодца — пробел на бегу.");return true}if(u.pmStone){if(PM.items.top[0]){pmCard(PM.items.top[0],PM.dyn.top[0])}else if(PM.view==="author")pmToast("Камень пуст.");else pmForm({zone:"summit"});return true}
      if(u.pm){pmCard(u.pm,PM.dyn[pmKeyOf(u.pm.zone)].includes(o)?o:null);return true}return false}
    function pmDayCard(day,entries){const L=(entries||PM.days[day]||[]).filter(i=>i.status!=="rejected"),d=pmD(day),track=window.SITE_BETA&&window.MuseumRecall&&PM.view==="me"&&PM.me?.id&&!PM.local&&window.Backend?.museum?.dayTracks;pmDlg(`<h3>${pmEsc(pmHuman(day,true))}</h3><p class="pm-s">${PMW[d.getDay()]} · день ${pmDayIdx(day)+1} из 384 · ${L.length?"вещей: "+L.length:"пока белый куб"}${PM.view==="author"?" · открытый год автора":""}</p>
        ${L.length?`<ul class="pm-list">${L.map((i,n)=>`<li><span>${pmEsc(PMK[i.kind]||i.kind)} <small>${pmEsc(String(i.caption||i.text||"").slice(0,60))}</small></span><button type="button" class="gh" data-i="${n}" style="min-height:32px;border:1px solid #C9CED4;background:none;border-radius:4px;cursor:pointer">открыть</button></li>`).join("")}</ul>`:""}
        ${track?'<p class="pm-s" data-track-title></p>':""}
        <div class="pm-row"><button type="button" class="gh" data-walk>Перейти в комнату</button><button type="button" class="gh" data-link>Ссылка на день</button>${window.MuseumRecall?'<button type="button" class="gh" data-cal>Календарь</button>':""}
        ${track?'<button type="button" class="gh" data-track-edit>Трек комнаты</button><button type="button" class="gh" data-track-music></button>':""}${PM.view==="author"?`<button type="button" data-v>Смотреть свой год</button>`:`<button type="button" data-add>+ Положить в этот день</button>`}<button type="button" class="gh" data-x>Закрыть</button></div>`,(b,close)=>{
        b.querySelector("[data-walk]").onclick=()=>{close();pmDay(0,day)};
        {const lk=b.querySelector("[data-link]");lk.onclick=async()=>{const u=location.origin+location.pathname+"#floor-m1/day/"+day;try{await navigator.clipboard.writeText(u);lk.textContent="Ссылка скопирована"}catch(e){prompt("Ссылка на этот день:",u)}}}
        const cal=b.querySelector("[data-cal]");if(cal)cal.onclick=()=>{close();pmDatePick()};
        if(track){
          const title=b.querySelector("[data-track-title]"),music=b.querySelector("[data-track-music]");
          track.get(day).then(t=>{if(title.isConnected)title.textContent=t?"Трек: "+MuseumRecall.label(t):""}).catch(()=>{});
          b.querySelector("[data-track-edit]").onclick=()=>{close();pmTrackEditor(day)};
          const sync=()=>{music.textContent=PM.trackPlayer?.enabled?"Музыка дней: вкл":"Музыка дней: выкл";music.setAttribute("aria-pressed",String(!!PM.trackPlayer?.enabled))};
          sync();music.onclick=()=>{if(PM.trackPlayer?.waiting)PM.trackPlayer.retry();else PM.trackPlayer?.toggle();sync()};
        }
        const a=b.querySelector("[data-add]");if(a)a.onclick=()=>{close();pmForm({zone:"day",day})};const v=b.querySelector("[data-v]");if(v)v.onclick=()=>{close();PM.view="me";pmFill("gy")};
        b.querySelectorAll("[data-i]").forEach(x=>x.onclick=()=>{close();pmCard(L[+x.dataset.i])})})}
    /* ---- взять в руки и поставить (T), режим правки (F8) ---- */
    const pmRay=new T.Raycaster(),pmV=new T.Vector3(),pmN=new T.Vector3();
    function pmKeyHere(){return lastHall===PM.ghHi||lastHall===PM.gcHi?"gy":lastHall===PM.palHi||PM.prHis.includes(lastHall)?"pr":lastHall===TOP.hi?"top":""}
    function pmCanEdit(it){return it&&(PM.local||!PM.me||!PM.me.id||it.host===PM.me.id||PM.me.owner&&it.access==="all")&&PM.view!=="author"}
    function pmTakeG(g){if(!g||!g.userData.pm)return false;if(!pmCanEdit(g.userData.pm)){pmToast("Эту вещь может переставить только хозяин комнаты.");return true}PM.hold={g,from:{p:g.position.clone(),r:g.rotation.y,s:g.scale.x}};if(PM.btn)PM.btn.textContent="Поставить сюда · T";snd.cue("chat");pmToast("Подойдите к стене, столу или полке и нажмите T — вещь встанет туда. Esc — вернуть.");return true}
    function pmTake(){if(PM.hold){pmPlace();return true}const k=pmKeyHere();if(!k)return false;const g=nearObj&&nearObj.userData.pm&&PM.dyn[k].includes(nearObj)?nearObj:PM.edit?PM.sel:null;return g?pmTakeG(g):false}
    function pmHoldStep(){const g=PM.hold&&PM.hold.g;if(!g)return;cam.getWorldDirection(pmV);g.position.copy(cam.position).addScaledVector(pmV,1.3);g.position.y=Math.max(.3,Math.min(2.4,g.position.y));g.rotation.set(0,C.yaw,0)}
    async function pmPlace(){const H=PM.hold;if(!H)return;const g=H.g,k=pmKeyOf(g.userData.pm.zone),O=pmOrigin(k,g.userData.pm);cam.getWorldDirection(pmV);pmRay.set(cam.position,pmV);pmRay.far=6;g.visible=false;
      const hit=pmRay.intersectObjects(PM.coll[k].concat(camBlock.filter(m=>m.material===pmInv)),false)[0];g.visible=true;let pos;
      if(hit){pmN.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);if(Math.abs(pmN.y)<.5){const ry=Math.atan2(pmN.x,pmN.z);g.position.copy(hit.point).addScaledVector(pmN,.03);if(g.position.y<.6)g.position.y=1.5;g.rotation.set(0,ry,0);pos={w:"wall"}}
        else{g.position.copy(hit.point);g.position.y+=.005;g.rotation.set(0,C.yaw,0);pos={w:"up"}}}
      else{g.position.set(P.x-Math.sin(C.yaw)*1.1,.01,P.z-Math.cos(C.yaw)*1.1);g.rotation.set(0,C.yaw,0);pos={w:"up"}}
      g.updateMatrixWorld(true);if(pos.w==="up"){const bb=new T.Box3().setFromObject(g),fy=hit?hit.point.y:0;g.position.y+=fy-bb.min.y+.003}
      PM.hold=null;if(PM.btn)PM.btn.textContent="＋ В музей";pos=Object.assign(pos,{x:+(g.position.x-O.x).toFixed(3),y:+g.position.y.toFixed(3),z:+(g.position.z-O.z).toFixed(3),ry:+g.rotation.y.toFixed(3),s:+g.scale.x.toFixed(3)});
      PM.undo.push({t:"pos",it:g.userData.pm,pos:g.userData.pm.pos||null});try{await PM.store.update(g.userData.pm.id,{pos});g.userData.pm.pos=pos;snd.cue("chat");pmToast("Место запомнено.")}catch(e){pmToast(pmErr(e))}}
    function pmHoldCancel(){const H=PM.hold;if(!H)return;H.g.position.copy(H.from.p);H.g.rotation.set(0,H.from.r,0);PM.hold=null;if(PM.btn)PM.btn.textContent="＋ В музей"}
    async function pmSavePos(g){const O=pmOrigin(pmKeyOf(g.userData.pm.zone),g.userData.pm),old=g.userData.pm.pos||null;const pos={w:(old&&old.w)||"up",x:+(g.position.x-O.x).toFixed(3),y:+g.position.y.toFixed(3),z:+(g.position.z-O.z).toFixed(3),ry:+g.rotation.y.toFixed(3),s:+g.scale.x.toFixed(3)};
      PM.undo.push({t:"pos",it:g.userData.pm,pos:old});try{await PM.store.update(g.userData.pm.id,{pos});g.userData.pm.pos=pos}catch(e){pmToast(pmErr(e))}}
    function pmEditToggle(){const k=pmKeyHere();if(!k&&!PM.edit){if(typeof arrOk==="function"&&arrOk(lastHall)){arrOpen(!ARR.open);return}pmToast("F8 — правка в Галерее года, в комнатах близких и на вершине. В залах книги — «изменить расстановку».");return}
      PM.edit=!PM.edit;if(PM.edit){PM.editEl=document.createElement("div");PM.editEl.className="pm-edit";PM.editEl.setAttribute("role","group");PM.editEl.setAttribute("aria-label","Режим правки");wrap.appendChild(PM.editEl);pmEditDraw()}else{if(PM.editEl)PM.editEl.remove();PM.editEl=null;pmSelect(null)}}
    function pmSelect(g){if(PM.selBox){S.remove(PM.selBox);PM.selBox.geometry.dispose();PM.selBox=null}PM.sel=g;if(g){PM.selBox=new T.BoxHelper(g,0x7FE3CC);S.add(PM.selBox)}pmEditDraw()}
    function pmEditDraw(){if(!PM.editEl)return;const it=PM.sel&&PM.sel.userData.pm;PM.editEl.innerHTML=`<b>Правка · F8</b><div>Наведите центр экрана на вещь — она выделится.</div><div><kbd>G</kbd>или<kbd>T</kbd> взять и поставить · <kbd>R</kbd> повернуть (Shift — обратно)</div><div><kbd>S</kbd> крупнее (Shift — мельче) · <kbd>Del</kbd> убрать</div><div><kbd>Ctrl</kbd>+<kbd>D</kbd> копия · <kbd>Ctrl</kbd>+<kbd>Z</kbd> отменить · ходить назад — <kbd>↓</kbd></div><div>Файлы с компьютера можно бросить прямо на стену.</div><div class="s">${it?pmEsc((PMK[it.kind]||"Вещь")+(it.caption?" · "+it.caption:it.text?" · "+String(it.text).slice(0,30):"")):"ничего не выбрано"}</div>`}
    function pmEditPick(){const k=pmKeyHere();if(!PM.edit||!k||PM.hold)return;pmRay.setFromCamera({x:0,y:0},cam);pmRay.far=8;const h=pmRay.intersectObjects(PM.dyn[k],true)[0];let g=h&&h.object;while(g&&!g.userData.pm)g=g.parent;if(g&&g!==PM.sel&&PM.dyn[k].includes(g))pmSelect(g);if(PM.selBox)PM.selBox.update()}
    async function pmUndo(){const u=PM.undo.pop();if(!u){pmToast("Отменять нечего.");return}try{if(u.t==="pos"){await PM.store.update(u.it.id,{pos:u.pos});u.it.pos=u.pos}else if(u.t==="del"){const r=Object.assign({},u.it);delete r.id;await PM.store.add(r,null)}else if(u.t==="add"){await PM.store.del(u.id)}pmFill(pmKeyOf(u.it?u.it.zone:u.zone));pmToast("Отменено.")}catch(e){pmToast(pmErr(e))}}
    function pmKey(ev){const c=ev.code;if(typing(ev.target)||cust.isOpen||document.querySelector(".pm-dlg"))return false;
      if(PM.well&&PM.well.on){if(c==="KeyE"||c==="Escape"||c==="Space"||c==="Enter"){ev.preventDefault();if(!ev.repeat)pmWellExit()}return true}
      if(c==="F8"){ev.preventDefault();if(!ev.repeat)pmEditToggle();return true}
      if(c==="KeyN"&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey){if(!ev.repeat)pmForm();return true}
      if(PM.hold&&c==="Escape"){pmHoldCancel();return true}
      if(!PM.edit)return false;const g=PM.sel,ctl=ev.ctrlKey||ev.metaKey;
      if(ctl&&c==="KeyZ"){ev.preventDefault();pmUndo();return true}
      if(ctl&&c==="KeyD"){ev.preventDefault();if(g&&pmCanEdit(g.userData.pm)){const r=Object.assign({},g.userData.pm);delete r.id;delete r.owner;delete r.created_at;delete r.updated_at;delete r.status;{const O=pmOrigin(pmKeyOf(r.zone),r),ry=g.rotation.y;r.pos={w:(r.pos&&r.pos.w)||"up",x:+(g.position.x-O.x+Math.cos(ry)*.45).toFixed(3),y:+g.position.y.toFixed(3),z:+(g.position.z-O.z-Math.sin(ry)*.45).toFixed(3),ry:+ry.toFixed(3),s:+g.scale.x.toFixed(3)}}
        PM.store.add(r,null).then(n=>{if(n)PM.undo.push({t:"add",id:n.id,zone:r.zone});pmFill(pmKeyOf(r.zone));pmToast("Копия рядом.")}).catch(e=>pmToast(pmErr(e)))}return true}
      if(ctl)return false;
      if(c==="KeyG"){if(!ev.repeat){if(PM.hold)pmPlace();else if(g)pmTakeG(g)}return true}
      if(!g)return c==="KeyR"||c==="KeyS"?(ev.preventDefault(),true):false;if(!pmCanEdit(g.userData.pm)){if(c==="KeyR"||c==="KeyS"||c==="Delete"||c==="Backspace"){pmToast("Эту вещь правит хозяин комнаты.");return true}return false}
      if(c==="KeyR"){ev.preventDefault();g.rotation.y+=(ev.shiftKey?-1:1)*Math.PI/12;clearTimeout(PM.svT);PM.svT=setTimeout(()=>pmSavePos(g),500);return true}
      if(c==="KeyS"){ev.preventDefault();const s=Math.max(.3,Math.min(3,g.scale.x*(ev.shiftKey?1/1.1:1.1)));g.scale.setScalar(s);clearTimeout(PM.svT);PM.svT=setTimeout(()=>pmSavePos(g),500);return true}
      if(c==="Delete"||c==="Backspace"){ev.preventDefault();pmCard(g.userData.pm,g);return true}return false}
    /* бросить файлы на стену: фото ложатся туда, куда указали */
    function pmDrop(){const over=ev=>{if(pmKeyHere()&&ev.dataTransfer&&[...ev.dataTransfer.types].includes("Files")){ev.preventDefault();ev.dataTransfer.dropEffect="copy"}};canvas.addEventListener("dragover",over);
      canvas.addEventListener("drop",async ev=>{const k=pmKeyHere();if(!k)return;ev.preventDefault();if(PM.view==="author"){pmToast("Это год автора — перейдите к своему году (табличка дня).");return}const F=[...ev.dataTransfer.files].filter(f=>/^image\//.test(f.type)).slice(0,12);if(!F.length)return;
        const r=canvas.getBoundingClientRect(),mx=(ev.clientX-r.left)/r.width*2-1,my=-(ev.clientY-r.top)/r.height*2+1;pmRay.setFromCamera({x:mx,y:my},cam);pmRay.far=12;const hit=pmRay.intersectObjects(PM.coll[k],false)[0];const st=await pmInit(),[zone0,zk0]=pmZk(k),O=pmOrigin(k,{zkey:zk0});
        if(k==="pr"&&!zk0){pmToast("Встаньте в комнату человека — тогда фото повиснут у него.");return}if(k==="gy"&&pmGcIdx(P.x,P.z)<0){pmToast("Бросайте фото в комнате дня — в анфиладе.");return}let n=0;pmToast("Вешаем "+F.length+" фото…");
        for(const f of F){let pos=null;if(hit){pmN.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);const p=hit.point.clone().addScaledVector(pmN,.03);if(Math.abs(pmN.y)<.5){const tg=new T.Vector3(-pmN.z,0,pmN.x);p.addScaledVector(tg,(n-(F.length-1)/2)*1.2);pos={w:"wall",x:+(p.x-O.x).toFixed(3),y:+Math.max(1.2,p.y).toFixed(3),z:+(p.z-O.z).toFixed(3),ry:+Math.atan2(pmN.x,pmN.z).toFixed(3),s:1}}
            else pos={w:"up",x:+(p.x-O.x+n*.4).toFixed(3),y:+p.y.toFixed(3),z:+(p.z-O.z).toFixed(3),ry:C.yaw,s:.6}}
          const zone=zone0,zkey=zk0;const at=f.lastModified?new Date(f.lastModified).toISOString():null;try{await st.add({zone,zkey,slot:pmSlotFor(zone,"photo"),kind:"photo",caption:f.name.replace(/\.[a-z0-9]+$/i,"").slice(0,80),access:"private",at:zone==="day"?new Date(zkey+"T12:00").toISOString():at,pos},f);n++}catch(e){pmToast(pmErr(e));break}}
        if(n){pmFill(k);pmToast("Повешено фото: "+n+".")}})}

    /* ---- колодец бесконечного падения: отдельная сцена ---- */
    function pmStoneTex(){const c=document.createElement("canvas");c.width=256;c.height=256;const g=c.getContext("2d");g.fillStyle="#3A3530";g.fillRect(0,0,256,256);for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=64){const o=(y/32)%2?32:0;g.fillStyle=`rgb(${70+Math.random()*30|0},${62+Math.random()*26|0},${56+Math.random()*22|0})`;g.fillRect((x+o)%256+2,y+2,60,28)}
      const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(6,8);return t}
    function pmWellBuild(){const W={on:false,S:new T.Scene(),cam:new T.PerspectiveCamera(72,1,.1,90),seg:[],fl:[],depth:0,src:[],k:0,el:null};W.S.background=new T.Color(0x030405);W.S.fog=new T.Fog(0x030405,4,46);W.cam.rotation.order="YXZ";
      W.S.add(new T.AmbientLight(0xffffff,.35));const lamp=new T.PointLight(0xFFD9A0,1.2,22);W.cam.add(lamp);W.S.add(W.cam);const tx=pmStoneTex(),mt=new T.MeshLambertMaterial({map:tx,side:T.BackSide});
      for(let i=0;i<2;i++){const g=new T.Group(),sh=new T.Mesh(new T.CylinderGeometry(3.2,3.2,60,36,1,true),mt);g.add(sh);for(let r=0;r<10;r++){const ring=new T.Mesh(new T.TorusGeometry(3.15,.08,6,40),new T.MeshLambertMaterial({color:0x5A4E42}));ring.rotation.x=Math.PI/2;ring.position.y=-30+r*6;g.add(ring)}g.position.y=-i*60;W.S.add(g);W.seg.push(g)}
      return W}
    async function pmWellEnter(){if(!PM.well)PM.well=pmWellBuild();const W=PM.well;pmFade(()=>{W.on=true;W.depth=0;W.cam.position.set(0,0,0);wrap.classList.add("pm-inwell");if(!W.el){W.el=document.createElement("div");W.el.className="pm-well";W.el.innerHTML=`<b>Колодец</b><span data-d>падение</span><button type="button">Подняться · E</button>`;W.el.querySelector("button").onclick=pmWellExit;wrap.appendChild(W.el);stopFns.push(()=>W.el&&W.el.remove())}W.el.hidden=false});
      /* что пролетает мимо: ваши дни — фото и мысли; гостю — открытый год автора */
      const st=await pmInit();let L=[];try{if(PM.view==="author"||!PM.me||!PM.me.id&&!PM.local)L=await (window.Backend&&Backend.museum?Backend.museum.pub("day",null,null):[]);else L=PM.local?PML.get().items.filter(i=>i.zone==="day"):await Backend.museum.list({zone:"day",host:"me",limit:200})}catch(e){}
      L=(L||[]).filter(i=>i.status!=="rejected"&&(i.file&&/^image\//.test(i.mime||"image/")&&i.kind!=="audio"||i.text));W.src=L.length?L:[{kind:"thought",text:"Здесь будут пролетать ваши дни — фото и мысли из Галереи года."},{kind:"thought",text:"Падать можно сколько угодно. Подняться — E."}];W.k=0;
      W.fl.forEach(f=>{W.S.remove(f);f.geometry.dispose();if(f.material.map)f.material.map.dispose();f.material.dispose()});W.fl=[];for(let i=0;i<7;i++)pmWellSpawn(W,-8-i*6)}
    function pmWellSpawn(W,y){const it=W.src[W.k++%W.src.length];const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,transparent:true,opacity:.92,fog:true}));
      if(it.file){m.scale.set(1.3,1,1);PM.store.url(it.file).then(u=>{if(u)new T.TextureLoader().load(u,tx=>{if(T.sRGBEncoding)tx.encoding=T.sRGBEncoding;m.material.map=tx;m.material.needsUpdate=true;const a=tx.image.width/tx.image.height;if(isFinite(a))m.scale.set(a>=1?1.5:1.5*a,a>=1?1.5/a:1.5,1)})})}
      else{const c=pmPaper(it);m.material.map=new T.CanvasTexture(c);m.scale.set(.75,1,1)}const a=Math.random()*Math.PI*2,r=1+Math.random()*1.4;m.position.set(Math.cos(a)*r,y,Math.sin(a)*r);m.userData.v=.6+Math.random()*.8;m.userData.sp=(Math.random()-.5)*.6;m.lookAt(0,y,0);W.S.add(m);W.fl.push(m)}
    function pmWellStep(dt){const W=PM.well,v=5.5;W.depth+=v*dt;W.seg.forEach(g=>{g.position.y+=v*dt;if(g.position.y>45)g.position.y-=120});
      W.fl.forEach(m=>{m.position.y+=(v*.55+m.userData.v)*dt;m.rotation.y+=m.userData.sp*dt});for(let i=W.fl.length-1;i>=0;i--){const m=W.fl[i];if(m.position.y>7){W.S.remove(m);m.geometry.dispose();if(m.material.map)m.material.map.dispose();m.material.dispose();W.fl.splice(i,1);pmWellSpawn(W,-40)}}
      W.cam.aspect=cam.aspect;W.cam.updateProjectionMatrix();W.cam.rotation.set(Math.max(-1.5,Math.min(.6,C.pitch-1.15)),C.yaw,0);if(W.el){const d=W.el.querySelector("[data-d]");if(d)d.textContent="глубина "+Math.floor(W.depth)+" м"}}
    function pmWellExit(){const W=PM.well;if(!W||!W.on)return;pmFade(()=>{W.on=false;wrap.classList.remove("pm-inwell");if(W.el)W.el.hidden=true;const a=PM.wellAt;if(a)pmPut(a.x+2.6,a.z,-Math.PI/2)})}

    /* ---- кадр: двери, окно, солнце на вершине, руки ---- */
    function pmStep(dt,now){if(PM.hold)pmHoldStep();if(PM.edit&&now-(PM.pkT||0)>120){PM.pkT=now;pmEditPick()}
      /* анфилада: где мы — какая дата; рядом — построить вещи */
      if(lastHall===PM.gcHi||lastHall===PM.ghHi){const i=pmGcIdx(P.x,P.z);if(i!==PM.gyRoom){PM.gyRoom=i;if(i>=0){const d=pmDayOf(i);PM.day=d;if(BOOK&&!WORLD)try{const hh="#floor-m1/day/"+d;if(location.hash!==hh)history.replaceState(null,"",hh)}catch(e){}whereEl.textContent=pmHuman(d,true);whereSm.textContent="ГАЛЕРЕЯ ГОДА · ДЕНЬ "+(i+1)+" ИЗ 384"}else{whereEl.textContent="Галерея года";whereSm.textContent="ЗАЛ У «ПРЕДМЕТОВ»"}}
        if(i>=0&&Math.abs(i-PM.gyWin)>=1)pmGyWindow(false)}else if(PM.gyRoom!==-1)PM.gyRoom=-1;
      pmRecallStep();
      /* колодец: кто оказался внутри сруба — падает */
      const sv=PM.wellAt;if(sv&&!PM.busy&&!(PM.well&&PM.well.on)&&now>PM.lock&&Math.hypot(P.x-sv.x,P.z-sv.z)<sv.r){PM.lock=now+2500;pmWellEnter()}
      if(PM.rooms&&now-(PM.flT||0)>60){PM.flT=now;PM.rooms.forEach(R=>{if(R.fl.visible)R.fl.scale.set(1,1+Math.sin(now/90)*.12+Math.sin(now/37)*.06,1)})}
      if(TOP.sun&&now-PM.sunT>(lastHall===TOP.hi?5000:60000)){PM.sunT=now;pmSun()}}
    /* солнце на вершине идёт по настоящему времени посетителя: восход около шести, закат около восьми вечера */
    function pmSun(){const h=13,u=(h-6)/14,e=Math.sin(u*Math.PI),X=TOP.x,Z=TOP.z;const az=Math.PI*(1-u);
      TOP.sun.position.set(X+Math.cos(az)*170,Math.max(-40,e*110-6),Z-Math.sin(az)*120-40);const [top,bot]=pmSkyCol(h),A=ATG[TOP.hi];if(!A)return;
      const day=Math.max(0,Math.min(1,e*2+.2));A.sky.setRGB(top[0]/255,top[1]/255,top[2]/255);A.fog.setRGB(bot[0]/255,bot[1]/255,bot[2]/255);A.hi=.25+.75*day;A.ai=.12+.26*day;
      TOP.sun.material.color.setRGB(1,.75+.2*day,.55+.35*day);TOP.sun.visible=e>-.12}

    function embDecor(z,fn){const n0=S.children.length,w0=walk.length;fn();S.children.slice(n0).forEach(o=>z.G.add(o));for(let i=w0;i<walk.length;i++){const r=walk[i],q=ezR(z,r);r[0]=q[0];r[1]=q[1];r[2]=q[2];r[3]=q[3]}}
    /* ---------- этап 35: зал поединков — за восточной стеной «Красоты». Ринг со спарринг-двойниками, груши со счётчиком, мишени для бросков,
       ящик с мячами, аптечка, «Вызов» — волна теней. Всё — без перехода и загрузки ---------- */
    const FZ={hi:-1,board:null,bc:null,st:{t:0,bag:0,best:0,w:0,ko:0},targets:[],crate:null,aid:null,wave:null,flash:[]};
    function fzLayout(kr){const z=EZ.fz,H=7;WN.wfight="Зал поединков";
      HALLZ.push({k:"wfight",side:true,bz:0,world:"c",floor:"planks",D:z.x1-z.x0,z0:z.z0,z1:z.z1,x0:z.x0,x1:z.x1,H,cz:z.c,cx:(z.x0+z.x1)/2,
        pools:[{x:z.x0+13.5,z:z.c,r:6,w:1.6,c:[.6,.5,.36]},{x:z.x0+4,z:z.c+8,r:3,w:1},{x:z.x0+4,z:z.c-8,r:3,w:1},{x:z.x1-4,z:z.c,r:4,w:1.1}],name:"Зал поединков",short:"Поединки",spawn:{x:z.x0+2,z:z.c,yaw:-Math.PI/2},hit:[z.x0,z.x1,z.z1,z.z0]});
      const hi=HALLZ.length-1;FZ.hi=hi;link(kr,hi);VEST.push([z.x0-.35,z.x1+.3,z.z1-.3,z.z0+.3,hi]);
      const w=z.x1-z.x0,d=z.z0-z.z1,fm=new T.Mesh(new T.PlaneGeometry(w,d,Math.ceil(w/1.2),Math.ceil(d/1.2)),bmat({map:tex("planks","",[w/2.4,d/2.4])}));fm.rotation.x=-Math.PI/2;fm.position.set((z.x0+z.x1)/2,0,z.c);S.add(fm);floors.push(fm);surf.push(fm);
      walk.push([z.x0+.4,z.x1-.4,z.z1+.4,z.z0-.4]);walk.push([z.x0-1.6,z.x0+1.2,z.c-1.25,z.c+1.25])}
    function fzDecor(){const z=EZ.fz,K=PROPS.kit("wfight"),H=7,t=.25,wc=0x2E2A26,c=z.c;
      /* стены: на западе — проём в «Красоту» */
      K.box(z.x0-t/2,0,(z.z0+c+1.4)/2,t,H,z.z0-(c+1.4),wc);K.solid(z.x0-t,z.x0,c+1.4,z.z0,H,"ns");K.box(z.x0-t/2,0,(c-1.4+z.z1)/2,t,H,(c-1.4)-z.z1,wc);K.solid(z.x0-t,z.x0,z.z1,c-1.4,H,"ns");K.box(z.x0-t/2,3.2,c,t,H-3.2,2.8,wc);
      K.box(z.x1+t/2,0,c,t,H,z.z0-z.z1,wc);K.solid(z.x1,z.x1+t,z.z1,z.z0,H,"ns");K.box((z.x0+z.x1)/2,0,z.z0+t/2,z.x1-z.x0,H,t,wc);K.solid(z.x0,z.x1,z.z0,z.z0+t,H,"ns");K.box((z.x0+z.x1)/2,0,z.z1-t/2,z.x1-z.x0,H,t,wc);K.solid(z.x0,z.x1,z.z1-t,z.z1,H,"ns");
      K.quad((z.x0+z.x1)/2,H-.01,c,z.x1-z.x0,z.z0-z.z1,0x1E1C1A,{rx:Math.PI/2});
      for(let x=z.x0+3;x<z.x1-1;x+=5)for(let q=z.z1+3;q<z.z0-1;q+=5)K.box(x,H-.08,q,1.2,.04,.3,0xFFF1D6,{em:.9});
      /* ринг */
      const rx=z.x0+13.5;K.box(rx,0,c,8.6,.3,8.6,0x2E4A6A);K.solid(rx-4.3,rx+4.3,c-4.3,c+4.3,.3);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>K.box(rx+a*4.2,.3,c+b*4.2,.18,1.5,.18,0xE0473A));
      [.9,1.3,1.7].forEach(y=>{K.box(rx,y,c-4.2,8.4,.04,.04,0xF4EFE6);K.box(rx,y,c+4.2,8.4,.04,.04,0xF4EFE6);K.box(rx-4.2,y,c,.04,.04,8.4,0xF4EFE6);K.box(rx+4.2,y,c,.04,.04,8.4,0xF4EFE6)});
      [[rx-4.6,c-1],[rx-4.6,c+1]].forEach(([x,q])=>{K.box(x,0,q,.6,.15,1.2,0x3A3A3A);K.solid(x-.3,x+.3,q-.6,q+.6,.15)});
      /* груши */
      [z.c+9,z.c+6,z.c+3].forEach(q=>{K.box(z.x1-3,H-.6,q,.1,.6,.1,0x333333)});
      /* мишени на восточной стене */
      FZ.targets=[];[-9,-6,-3].forEach((dq,i)=>{const q=c+dq,y=1.7;const m=new T.Mesh(new T.CircleGeometry(.5,32),new T.MeshBasicMaterial({color:0xF4EFE6}));m.position.set(z.x1-.02,y,q);m.rotation.y=-Math.PI/2;S.add(m);
        const r2=new T.Mesh(new T.RingGeometry(.18,.32,32),new T.MeshBasicMaterial({color:0xE0473A}));r2.position.set(z.x1-.03,y,q);r2.rotation.y=-Math.PI/2;S.add(r2);const r3=new T.Mesh(new T.CircleGeometry(.08,20),new T.MeshBasicMaterial({color:0xE0473A}));r3.position.set(z.x1-.035,y,q);r3.rotation.y=-Math.PI/2;S.add(r3);
        FZ.targets.push({x:z.x1-.1,y,z:q,m})});
      K.box(z.x1-9,0,c-6,.06,.02,6.6,0xE0473A);
      /* ящик с мячами, аптечка, «Вызов» */
      FZ.crate={x:z.x1-10,z:c-9};K.box(FZ.crate.x,0,FZ.crate.z,1,.55,.8,0x8A6A44);K.solid(FZ.crate.x-.5,FZ.crate.x+.5,FZ.crate.z-.4,FZ.crate.z+.4,.55);for(let i=0;i<6;i++)K.sph(FZ.crate.x-.3+(i%3)*.3,.62,FZ.crate.z-.15+Math.floor(i/3)*.3,.11,[0xE0473A,0xF2C230,0x2E6DB4][i%3]);
      FZ.aid={x:z.x0+3,z:z.z0-3};{const m=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x2F8F5A}));m.rotation.x=-Math.PI/2;m.position.set(FZ.aid.x,.015,FZ.aid.z);S.add(m);K.box(FZ.aid.x,.02,FZ.aid.z,1.1,.01,.3,0xF4EFE6,{em:.6});K.box(FZ.aid.x,.02,FZ.aid.z,.3,.01,1.1,0xF4EFE6,{em:.6})}
      FZ.wave={x:z.x0+3,z:z.z1+3,cd:0};{const m=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x8A2A22}));m.rotation.x=-Math.PI/2;m.position.set(FZ.wave.x,.015,FZ.wave.z);S.add(m)}
      const sg=(a,b,x,y,q,ry,w)=>textPlane(textCanvas(a,b||"",{nosign:1,w:900,h:b?240:170,ts:60,bs:30,pad:28,bg:"#16191D",fg:"#F4EFE6",fg2:"#E0B98A",font:"Golos Text, sans-serif"}),w||2,(w||2)*(b?240:170)/900,x,y,q,ry,true);
      sg("Зал поединков","F — удар · R — блок · Q — бросок · T — взять",z.x0+.05,3.8,c,Math.PI/2,2.8);
      sg("Аптечка","встаньте — здоровье вернётся",FZ.aid.x,1.6,z.z0-.15,Math.PI,1.6);sg("Вызов","встаньте — придут тени",FZ.wave.x,1.6,z.z1+.15,0,1.6);
      sg("Мячи","T — взять мяч",FZ.crate.x,1.3,FZ.crate.z-.45,0,1.1);sg("Мишени","бросайте из-за красной линии",z.x1-.05,3.0,c-6,-Math.PI/2,2.2);sg("Груши","считают удары",z.x1-.05,3.4,c+6,-Math.PI/2,1.8);
      /* табло */
      FZ.bc=document.createElement("canvas");FZ.bc.width=1024;FZ.bc.height=380;const tx=new T.CanvasTexture(FZ.bc);FZ.board=new T.Mesh(new T.PlaneGeometry(4.6,1.7),new T.MeshBasicMaterial({map:tx}));FZ.board.position.set(rx,4.6,z.z0-.05);FZ.board.rotation.y=Math.PI;S.add(FZ.board);stopFns.push(()=>tx.dispose());fzBoard()}
    function fzBoard(){if(!FZ.bc)return;const g=FZ.bc.getContext("2d"),s_=FZ.st;g.fillStyle="#16191D";g.fillRect(0,0,1024,380);g.fillStyle="#E0473A";g.fillRect(0,0,1024,10);g.fillStyle="#F4EFE6";g.font="600 54px Golos Text, sans-serif";g.fillText("Табло",40,86);
      g.font="400 40px Golos Text, sans-serif";[["Попаданий в мишени",s_.t],["Ударов по грушам",s_.bag],["Сильнейший удар",s_.best],["Волн отбито",s_.w],["Двойников уложено",s_.ko]].forEach(([a,b],i)=>{g.fillStyle="#C9B98F";g.fillText(a,40,150+i*48);g.fillStyle="#F4EFE6";g.fillText(String(b),860,150+i*48)});
      if(FZ.board)FZ.board.material.map.needsUpdate=true}
    FIGHT_HOOK.spawn=(npc,F)=>{if(!EZ)return;const z=EZ.fz,rx=z.x0+13.5,c=z.c;const a=npc("Двойник «Кулак»",rx-1.5,c-1.5,"#8A3A2A"),b=npc("Двойник «Блок»",rx+1.5,c+1.5,"#2E4A5A");a.g.position.y=b.g.position.y=.3;a.y0=b.y0=.3;b.blocky=.45;a.blocky=.12;
      [c+9,c+6,c+3].forEach(q=>npc("Груша",z.x1-3,q,0,true));FZ.F=F;FZ.npc=npc};
    FIGHT_HOOK.bag=(n,d)=>{FZ.st.bag++;FZ.st.best=Math.max(FZ.st.best,d);fzBoard()};
    FIGHT_HOOK.ko=()=>{FZ.st.ko++;fzBoard()};
    FIGHT_HOOK.proj=p=>{if(!FZ.targets.length)return;for(const tg of FZ.targets){const q=p.g.position;if(Math.abs(q.x-tg.x)<.35&&Math.hypot(q.y-tg.y,q.z-tg.z)<.55){FZ.st.t++;fzBoard();tg.m.material.color.set(0xF2C230);FZ.flash.push([tg,.5]);p.vx=p.vz=0;p.own=false;try{snd.cue("found")}catch(e){}break}}};
    FIGHT_HOOK.take=()=>{if(!FZ.crate||Math.hypot(P.x-FZ.crate.x,P.z-FZ.crate.z)>1.7)return false;const cols=[0xE0473A,0xF2C230,0x2E6DB4],col=cols[Math.random()*3|0];
      const g=new T.Group(),m=new T.Mesh(new T.SphereGeometry(.11,16,12),new T.MeshLambertMaterial({color:col}));g.add(m);g.userData.hs=1;g.userData.ws=1;
      HOLD.g=g;HOLD.id="prop:"+col.toString(16);HOLD.restore=null;HOLD.lod=null;HOLD.home={x:FZ.crate.x,y:.6,z:FZ.crate.z};HOLD.on=true;P.hd=HOLD.id;holdAttach(me.userData.fig,g);holdFp();snd.cue("chat");return true};
    function fzStep(dt,now){if(FZ.hi<0)return;for(let i=FZ.flash.length-1;i>=0;i--){FZ.flash[i][1]-=dt;if(FZ.flash[i][1]<=0){FZ.flash[i][0].m.material.color.set(0xF4EFE6);FZ.flash.splice(i,1)}}
      if(!FIGHT||!FZ.F)return;const F=FZ.F;
      if(Math.hypot(P.x-FZ.aid.x,P.z-FZ.aid.z)<1&&F.hp<F.max&&!F.ko){F.hp=Math.min(F.max,F.hp+25*dt);if((F.hp|0)%5===0)FIGHT.hud()}
      FZ.wave.cd-=dt;const sh=F.npcs.filter(n=>n.temp);
      if(sh.length&&sh.every(n=>n.hp<=0)&&!FZ.wave.done){FZ.wave.done=true;FZ.st.w++;fzBoard()}
      if(FZ.wave.cd<=0&&Math.hypot(P.x-FZ.wave.x,P.z-FZ.wave.z)<1&&!sh.some(n=>n.hp>0)){FZ.wave.cd=4;FZ.wave.done=false;
        sh.forEach(n=>{S.remove(n.g);F.npcs.splice(F.npcs.indexOf(n),1)});const z=EZ.fz,lvl=FZ.st.w;
        for(let i=0;i<3;i++){const n=FZ.npc("Тень",z.x0+8+i*3,z.z1+4+(i%2)*2,"#2A2A30");n.temp=true;n.hp=n.max=20+lvl*5;n.aggro=99;n.dmg=[3+lvl,6+lvl];n.spdK=1+lvl*.08;n.name0=n.name}
        try{snd.cue("found")}catch(e){}}}
    if(LB)libLayout();else if(MKW)mkLayout();else if(CLW)clLayout();else if(WORLD)wLayout();else{bLayout();
      if(EZ){const kr=HALLZ.findIndex(h=>h.k==="kr"),kl=HALLZ.findIndex(h=>h.k==="kl");const a=embLayout(EZ.mk,mkLayout);link(kr,a);const b=embLayout(EZ.cl,clLayout);link(kl,b);link(b,b+1);fzLayout(a);tpLayout();pmLayout();libEmbLayout()}}
    /* VEST проверяется в обратном порядке: берег — после крыла */
    const hallAt=(zz,xx)=>{if(!WORLD&&xx!=null)for(let q=0;q<VEST.length;q++){const v=VEST[q];if(xx>=v[0]&&xx<=v[1]&&zz>=v[2]&&zz<=v[3])return v[4]}if(WORLD){if(xx!=null)for(let i=1;i<HALLZ.length;i++){const q=HALLZ[i].hit;if(xx>=q[0]&&xx<=q[1]&&zz>=q[2]&&zz<=q[3])return i}return 0}if(xx!=null){for(let q=0;q<BRQ.length;q++){const b=HALLZ[BRQ[q].hi].hit;if(xx>=b[0]&&xx<=b[1]&&zz>=b[2]&&zz<=b[3])return BRQ[q].hi}if(!NOBASE&&xx>BASE.xm)return xx>BASE2.xm?IB2:IB;if(xx<CORR.xm){for(let i=IC+1;i<HALLZ.length;i++){const q=HALLZ[i].hit;if(xx>=q[0]&&xx<=q[1]&&zz>=q[2]&&zz<=q[3])return i}return IC}}
      for(let i=0;i<NH;i++)if(zz<=HALLZ[i].z0+.1&&zz>=HALLZ[i].z1-.1)return i;return zz>0?0:NH-1};
    /* соседство пространств: по анфиладе — через один проём; «База» и коридор — только с «Квартирами»; комнаты — с коридором и друг с другом по дверям */
    const adj=(a,b)=>a===b||(BOOK&&a<NH&&b<NH&&Math.abs(a-b)===1)||LINKS.has(a+"-"+b);
    const HN=k=>WN[k]||(opt.halls&&opt.halls[k])||(k==="bg"?"База Героев":"")||(k==="hb"?BASE.name:k===BASE2.k?BASE2.name:"")||BRANCH_NAME(k);
    /* этап 10: название пространства для заголовка и строки «где я»: арены «Базы» — «База Героев · А / Б» (чат «А» остаётся под прежним именем) */
    const TN=k=>BASE_T[k]?BASE_T[k][0]:HN(k);
    /* этап 10: что видно из пространства hi: соседнее (adj); комнаты квартиры — из коридора и из любой комнаты той же квартиры; коридор — из любой комнаты квартир */
    const flatOf=i=>HALLZ[i]&&HALLZ[i].flat?HALLZ[i].flat.id:null;
    const seen=(a,hi)=>adj(a,hi)||(HALLZ[a].branch==="r"&&(hi===IC||flatOf(a)===flatOf(hi)))||(a===IC&&HALLZ[hi].branch==="r");
    const HK=k=>HALLZ.find(h=>h.k===k);
    /* особые источники: святилище — одно пятно; двойники — свечение экранов; отец — вечерний свет из окна; N — красный фонарь и лайтбокс; красота — свет по оси */
    BOOK&&(function(){let h=HK("sv");h.pools.push({x:0,z:h.cz,r:2.2,w:1.3});
      h=HK("dv");[[-HW+.6,h.z0-5],[HW-.6,h.z0-5],[-HW+.6,h.z0-12]].forEach(([x,zz])=>h.pools.push({x,z:zz,r:2.8,w:1}));h.pools.push({x:4.4,z:h.z1+.8,r:2.2,w:.6,c:[.25,.32,.5],lc:0x8FB4FF});
      h=HK("ot");h.pools.push({x:4.6,z:h.z1+1.2,r:3.8,w:1.25},{x:0,z:h.z0-6,r:1.7,w:.7});
      h=HK("n");if(h){h.pools.push({x:0,z:h.cz,r:4.2,w:1},{x:HW-.6,z:h.cz,r:2.3,w:1,c:[.42,.4,.36],lc:0xEDE8DC});
      box(.46,.14,.26,new T.MeshBasicMaterial({color:0xFF2A12}),0,h.H-.55,h.cz);cyl(.006,.006,.48,mat(0x111111),0,h.H-.24,h.cz,6)}
      h=HK("kr");for(let q=0;q<7;q++)h.pools.push(q<7?{x:0,z:h.z0-2.5-q*5,r:4.2,w:1}:{x:0,z:h.z0-2.5-q*5,r:4.6,w:1.1,c:[.2,.24,.3],lc:0xEEF6FF});
      /* «База»: сетка потолочных светильников и холодно-синее пятно светодиодов в комнате праздников */
      h=HK("hb");[[10.4,-5],[10.4,-13],[15,-5],[15,-12.5],[19.6,-5],[19.6,-12.5],[24.6,-4.2],[25.4,-12.8]].forEach(([x,zz])=>h.pools.push({x,z:zz,r:3.4,w:1}));
      h.pools.push({x:25.6,z:-12.8,r:2.6,w:.7,c:[.12,.24,.5],lc:0x7FB4FF});
      /* этап 10: «База Б» — три ряда линейных ламп, фиолетовое свечение светодиодов у пола вдоль стен, синие отсветы росписи */
      h=HK("hb2");[-4.4,-8,-11.6].forEach(zz=>[31.4,36.2,41,45.6].forEach(x=>h.pools.push({x,z:zz,r:3.1,w:.85})));
      [[32,-1.8],[38,-1.8],[44,-1.8],[32,-14.2],[38,-14.2],[44,-14.2],[47.3,-5],[47.3,-11]].forEach(([x,zz])=>h.pools.push({x,z:zz,r:1.7,w:.55,c:[.36,.1,.56],lc:0xB27CFF}));
      [[36,-2.6],[44,-12.8]].forEach(([x,zz])=>h.pools.push({x,z:zz,r:3,w:.3,c:[.08,.16,.42],lc:0x6F96FF}));
      /* этап 11: пятна арен заданы в прежней системе координат — сдвиг на BZ */
      [HK("hb"),HK("hb2")].forEach(hh=>hh.pools.forEach(p=>{p.z+=BZ}));
      HALLZ.forEach(hh=>{if(!hh.pools.length)hh.pools.push({x:0,z:hh.cz,r:4,w:.8})})})();
    const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
    /* свет в точке поверхности: база зала + пятна от источников; пол темнеет к стенам, стены — к полу (или, в «Отце», к потолку) */
    function lightAt(h,x,y,zz,kind,o){const A=AIR[h.k];let lo=A.lo;if(A.lo2){const t=ss(.42,.6,(h.z0-zz)/h.D);lo=[0,1,2].map(c=>A.lo[c]+(A.lo2[c]-A.lo[c])*t)}
      let a0=0,a1=0,a2=0;h.pools.forEach(p=>{const dh=Math.hypot(x-p.x,zz-p.z),d=dh/(kind===2?p.r*.55:p.r),c=p.c||A.pool;let w=p.w*Math.exp(-d*d);
        /* этап 9: «гребешок» спота на стене — светлая арка с чётким верхом (выше всего над спотом), к полу гаснет; на пол — слабее, на потолок — нет */
        if(p.sc){if(kind===1){const e=y+p.sc*dh*dh;w*=1.3*(1-ss(p.yc-.1,p.yc+.12,e))*(.22+.78*ss(p.yc-2.4,p.yc-.3,e))}else w*=kind===0?.35:0}
        a0+=c[0]*w;a1+=c[1]*w;a2+=c[2]*w});
      let f,k;if(kind===0){f=.8+.2*ss(0,1.4,h.side?Math.min(x-h.x0,h.x1-x,h.z0-zz,zz-h.z1):HW-Math.abs(x));k=1}else if(kind===2){f=.92;k=.55}
      else{const yn=Math.max(0,Math.min(1,y/h.H));f=A.low?1.1-.42*ss(.05,.9,yn):.8+.3*ss(0,.55,yn)-.1*ss(.82,1,yn);k=.7}
      o[0]=Math.min(1.6,(lo[0]+a0*k)*f);o[1]=Math.min(1.6,(lo[1]+a1*k)*f);o[2]=Math.min(1.6,(lo[2]+a2*k)*f);
      /* этап 12: свет зала из оформления — тёплый, холодный или нейтральный (приглушает цвет) */
      const tn=HS_T[h.k];if(tn){if(tn==="n"){const m_=(o[0]+o[1]+o[2])/3;for(let c=0;c<3;c++)o[c]+=(m_-o[c])*.6}else for(let c=0;c<3;c++)o[c]=Math.min(1.6,o[c]*tn[c])}}
    function bake(mesh){mesh.updateMatrixWorld(true);const g=mesh.geometry,pos=g.attributes.position,nor=g.attributes.normal,n=pos.count,col=new Float32Array(n*3),nm=new T.Matrix3().getNormalMatrix(mesh.matrixWorld),v=new T.Vector3(),nv=new T.Vector3(),o=[0,0,0];
      for(let i=0;i<n;i++){v.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);nv.fromBufferAttribute(nor,i).applyMatrix3(nm).normalize();const h=HALLZ[hallAt(v.z+nv.z*.4,v.x+nv.x*.4)];lightAt(h,v.x,v.y,v.z,nv.y>.7?0:nv.y<-.7?2:1,o);col[i*3]=o[0];col[i*3+1]=o[1];col[i*3+2]=o[2]}
      g.setAttribute("color",new T.BufferAttribute(col,3))}

    /* предметы */
    const byHall={};opt.objs.forEach(o=>(byHall[o.h]=byHall[o.h]||[]).push(o));
    const hasPh=o=>opt.photo&&opt.photo(o.id)?1:0;Object.values(byHall).forEach(a=>a.sort((p,q)=>hasPh(q)-hasPh(p)||(q.to?q.to.length:0)-(p.to?p.to.length:0)||p.n-q.n));
    /* этап 16: три расстояния до вещи — издалека силуэт, с двух шагов подпись, по E вещь берут в руки */
    const LODS=[];
    /* ---------- этап 41: настоящие 3D-модели предметов (glTF из набора Khronos glTF-Sample-Assets; лицензии CC0 и CC-BY 4.0 — vendor/props/LICENSE.txt).
       Грузятся лениво, только для залов рядом; пока не загрузились или если не загрузились — видна прежняя фигура из примитивов.
       Модель вписывается в размер (w — по большей стороне в плане, h — по высоте), ставится на пол своей точки, отражения — мягкая «комната» (PMREM) ---------- */
    /* ---------- этап 47: природа — небо, живое море и горы. Свет у них свой, всегда дневной (солнце высоко), не зависит от ламп зала и времени суток;
       дымка к горизонту считается в шейдере. Волны моря — сумма волн Герстнера на видеокарте плюс мелкая рябь в каждом пикселе ---------- */
    const NAT={items:[],tag:"",sun:new T.Vector3(.35,.62,-.7).normalize(),zen:new T.Color(0x4F8FD0),hor:new T.Color(0xDCE8F2),mats:[],far:false};
    function natSky(cx,cz,R_){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{uZ:{value:NAT.zen},uH:{value:NAT.hor},uS:{value:NAT.sun}},
        vertexShader:"varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:"uniform vec3 uZ,uH,uS;varying vec3 vD;void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(uH,uZ,pow(y,.55));c=mix(c,uH*.92,smoothstep(0.,-.12,d.y));float s=max(dot(d,normalize(uS)),0.);c+=vec3(1.,.93,.78)*(pow(s,900.)*3.+pow(s,24.)*.25);gl_FragColor=vec4(c,1.);}"});
      const g=new T.Mesh(new T.SphereGeometry(R_,48,24),m);g.position.set(cx,0,cz);g.renderOrder=-10;g.frustumCulled=false;S.add(g);NAT.items.push([NAT.tag,g]);NAT.mats.push(m);stopFns.push(()=>{g.geometry.dispose();m.dispose()});return g}
    /* шум для гор: значение в узлах сетки, гладкая интерполяция, несколько октав; хребты — 1-|шум| */
    function natNoise(seed){const P_=new Uint8Array(512);let sd=seed||1;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};const p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(r()*(i+1));[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)P_[i]=p[i&255];
      const G=[...Array(256)].map(()=>{const a=r()*Math.PI*2;return [Math.cos(a),Math.sin(a)]});const f=t=>t*t*t*(t*(t*6-15)+10);
      const n2=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),xf=x-X,yf=y-Y;const g=(i,j,dx,dy)=>{const v=G[P_[(P_[(X+i)&255]+Y+j)&255]];return v[0]*dx+v[1]*dy};const u=f(xf),v=f(yf);
        const a=g(0,0,xf,yf),b=g(1,0,xf-1,yf),c=g(0,1,xf,yf-1),d=g(1,1,xf-1,yf-1);return (a+(b-a)*u)+((c+(d-c)*u)-(a+(b-a)*u))*v};
      return (x,y,oc)=>{let s=0,a=1,fr=1,w=1,f=0,fa=1;for(let o=0;o<(oc||5);o++){let n=1-Math.abs(n2(x*fr,y*fr));n=n*n*w;w=Math.min(1,n*1.4);s+=n*a;f+=n2(x*fr*.7+3.1,y*fr*.7-1.7)*fa;a*=.48;fa*=.5;fr*=2.03}return Math.max(0,s*.42+f*.35+.18)}}
    function natMountains(o){const {cx,cz,a0,a1,r0,r1,base,hmax,seed}=o;const NA=o.na||220,NR=o.nr||34,noise=natNoise(seed);
      const pos=new Float32Array((NA+1)*(NR+1)*3),col=new Float32Array((NA+1)*(NR+1)*3),idx=[];const cR=new T.Color(0x5E5A55),cR2=new T.Color(0x75695C),cG=new T.Color(0x34492C),cS=new T.Color(0xEEF2F6),c=new T.Color();
      const H=[];for(let i=0;i<=NA;i++){const a=a0+(a1-a0)*i/NA;for(let j=0;j<=NR;j++){const r=r0+(r1-r0)*j/NR,x=Math.cos(a)*r,z=Math.sin(a)*r;
          const env=Math.min(1,Math.pow(Math.max(0,(r-r0)/((r1-r0)*.45)),1.3))*(j===NR?0:1)*(o.edge?Math.min(1,Math.min(i,NA-i)/(NA*.08)):1);
          const h=hmax*env*Math.pow(noise(x*o.fq+11.3,z*o.fq-7.1,o.oc||4),1.7);H.push(h);const k=(i*(NR+1)+j)*3;pos[k]=cx+x;pos[k+1]=base+h;pos[k+2]=cz+z}}
      for(let i=0;i<NA;i++)for(let j=0;j<NR;j++){const a=i*(NR+1)+j,b=a+NR+1;idx.push(a,b,a+1,b,b+1,a+1)}
      const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const nrm=g.attributes.normal.array;
      for(let v=0;v<H.length;v++){const h=H[v]/hmax,ny=nrm[v*3+1],steep=1-ny;const sn=Math.max(0,Math.min(1,(h-.62)*6))*Math.max(0,Math.min(1,(ny-.55)*4));
        c.copy(cG).lerp(cR,Math.max(0,Math.min(1,(h-.18)*2.2+steep*1.1))).lerp(cR2,Math.max(0,Math.min(1,steep*1.2-.2)));c.lerp(cS,sn);const vary=.9+((v*7919)%13)/65;col[v*3]=c.r*vary;col[v*3+1]=c.g*vary;col[v*3+2]=c.b*vary}
      g.setAttribute("color",new T.BufferAttribute(col,3));
      const m=new T.ShaderMaterial({fog:false,vertexColors:true,uniforms:{uS:{value:NAT.sun},uH:{value:NAT.hor},uZ:{value:NAT.zen},uHz:{value:new T.Vector2(o.hz0||120,o.hz1||900)}},
        vertexShader:"varying vec3 vC,vN,vW;void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
        fragmentShader:"uniform vec3 uS,uH,uZ;uniform vec2 uHz;varying vec3 vC,vN,vW;void main(){vec3 n=normalize(vN);float d=max(dot(n,normalize(uS)),0.);vec3 amb=mix(uH*.55,uZ*.7,n.y*.5+.5);vec3 c=vC*(amb*.75+vec3(1.,.97,.9)*d*1.05);float dist=length(vW-cameraPosition);float hz=smoothstep(uHz.x,uHz.y,dist);c=mix(c,uH*.9,hz*.7);gl_FragColor=vec4(c,1.);}"});
      const me=new T.Mesh(g,m);me.frustumCulled=false;S.add(me);NAT.items.push([NAT.tag,me]);NAT.mats.push(m);stopFns.push(()=>{g.dispose();m.dispose()});return me}
    function natSea(o){const {x0,x1,z0,z1,y,shore}=o;const nx=o.nx||220,nz=o.nz||150;const g=new T.PlaneGeometry(x1-x0,z0-z1,nx,nz);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,y,(z0+z1)/2);
      const m=new T.ShaderMaterial({fog:false,uniforms:{uT:{value:0},uA:{value:o.amp==null?1:o.amp},uS:{value:NAT.sun},uH:{value:NAT.hor},uZ:{value:NAT.zen},uShore:{value:shore},uDeep:{value:new T.Color(0x0B3E58)},uShal:{value:new T.Color(0x2D8EA0)}},
        vertexShader:`uniform float uT,uShore,uA;varying vec3 vW,vN;varying float vH,vL;
          vec3 gw(vec2 p,vec2 d,float L,float A,float Q,float sp,inout vec3 t,inout vec3 b){float k=6.2832/L;float f=k*(dot(d,p)-sp*uT);float c=cos(f),s=sin(f);
            t+=vec3(-d.x*d.x*Q*A*k*s,d.x*A*k*c,-d.x*d.y*Q*A*k*s);b+=vec3(-d.x*d.y*Q*A*k*s,d.y*A*k*c,-d.y*d.y*Q*A*k*s);return vec3(d.x*Q*A*c,A*s,d.y*Q*A*c);}
          void main(){vec3 p=position;vec2 q=p.xz;float damp=smoothstep(uShore,uShore-26.,p.z);vec3 t=vec3(1.,0.,0.),b=vec3(0.,0.,1.);vec3 o=vec3(0.);
            o+=gw(q,normalize(vec2(.25,1.)),38.,.55*damp,.6,8.,t,b);o+=gw(q,normalize(vec2(-.4,1.)),23.,.32*damp,.5,6.,t,b);o+=gw(q,normalize(vec2(.8,.6)),14.,.16*damp,.4,4.6,t,b);o+=gw(q,normalize(vec2(-.9,.3)),9.,.08*damp,.3,3.6,t,b);
            float near=1.-damp;/* этап 61: у берега — накатывающие валы к песку (в +z), с пеной на гребнях */float sw=near*(.5+.5*smoothstep(uShore-1.,uShore-9.,p.z));o+=gw(q,vec2(0.,1.),13.,.26*sw,.55,5.2,t,b);o+=gw(q,normalize(vec2(.15,1.)),7.5,.1*sw,.4,3.9,t,b);o*=uA;
            p+=o;vH=o.y;vL=p.z;vN=normalize(cross(b,t));vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*vN);gl_Position=projectionMatrix*viewMatrix*w;}`,
        fragmentShader:`uniform float uT,uShore;uniform vec3 uS,uH,uZ,uDeep,uShal;varying vec3 vW,vN;varying float vH,vL;
          float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
          float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
          void main(){vec3 V=normalize(cameraPosition-vW);float dist=length(cameraPosition-vW);vec2 r=vW.xz;
            vec3 rp=vec3(sin(r.x*.9+uT*2.1)+sin(r.y*1.3-uT*1.7)+sin((r.x+r.y)*2.1+uT*2.9)*.5,0.,cos(r.y*.8+uT*1.9)+cos((r.x-r.y)*1.7-uT*2.3)*.6+sin(r.x*2.6-uT*3.1)*.4)*.045*(1.-smoothstep(30.,220.,dist));
            vec3 N=normalize(vN+rp);float fr=.02+.98*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);float ry=max(R.y,0.);vec3 sky=mix(uH,uZ,pow(ry,.55));
            float shal=smoothstep(uShore-34.,uShore-2.,vL);vec3 body=mix(uDeep,uShal,shal*.85+clamp(vH*.5,0.,.3));body*=.55+.45*max(dot(N,normalize(uS)),0.);
            vec3 c=mix(body,sky,fr*.85);float sp=pow(max(dot(R,normalize(uS)),0.),420.);c+=vec3(1.,.96,.85)*sp*2.2+vec3(1.,.95,.85)*pow(max(dot(R,normalize(uS)),0.),40.)*.12;
            float crest=smoothstep(.42,.75,vH)*vn(r*.35+uT*.2)+smoothstep(.16,.3,vH)*smoothstep(uShore-26.,uShore-4.,vL)*vn(r*.9+vec2(0.,uT*.6))*.9;float edge=smoothstep(uShore-5.,uShore-.6,vL)*(.55+.45*sin(vL*1.4+uT*1.8));float foam=clamp(crest*.7+edge*vn(r*1.6+vec2(uT*.4,0.)),0.,1.);
            c=mix(c,vec3(.95,.97,.98),foam*.8);c=mix(c,uH*.97,smoothstep(160.,1100.,dist)*.85);gl_FragColor=vec4(c,1.);}`});
      const me=new T.Mesh(g,m);me.frustumCulled=false;S.add(me);NAT.items.push([NAT.tag,me]);NAT.mats.push(m);NAT.sea=NAT.sea||[];NAT.sea.push(m);stopFns.push(()=>{g.dispose();m.dispose()});return me}
    /* этап 61: облака — плоскость с шумом (fbm), который плывёт по ветру; sea — сплошное «море облаков» снизу, иначе — кучевые в небе */
    function natClouds(cx,cz,y,size,o){const m=new T.ShaderMaterial({fog:false,transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:{value:0},uK:{value:o.k},uSp:{value:o.sp},uCv:{value:o.cov||.5},uSea:{value:o.sea?1:0},uS:{value:NAT.sun},uH:{value:NAT.hor},uC:{value:new T.Vector2(cx,cz)},uR:{value:size/2}},
        vertexShader:"varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
        fragmentShader:`uniform float uT,uK,uSp,uSea,uR,uCv;uniform vec3 uS,uH;uniform vec2 uC;varying vec3 vW;
          float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
          float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
          float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
          void main(){vec2 p=vW.xz;vec2 w=vec2(uT*uSp,uT*uSp*.35);float sc=uSea>.5?.012:.0042;float n=fb((p+w)*sc)*.75+fb((p+w*1.6)*sc*2.7)*.25;
            float cov=uSea>.5?smoothstep(.25,.55,n):smoothstep(uCv,uCv+.2,n);float rad=1.-smoothstep(uR*.55,uR,length(p-uC));float a=cov*uK*rad;
            float sh=fb((p+w+normalize(uS.xz)*40.)*sc);vec3 c=mix(vec3(1.),vec3(.74,.78,.84),clamp((sh-n)*2.2+(uSea>.5?.15:0.),0.,.65));
            float dist=length(cameraPosition-vW);c=mix(c,uH,smoothstep(400.,2200.,dist)*.6);if(a<.01)discard;gl_FragColor=vec4(c,a);}`});
      const g=new T.PlaneGeometry(size,size);g.rotateX(-Math.PI/2);const me=new T.Mesh(g,m);me.position.set(cx,y,cz);me.frustumCulled=false;me.renderOrder=-5;S.add(me);NAT.items.push([NAT.tag,me]);NAT.mats.push(m);(NAT.cl||(NAT.cl=[])).push(m);stopFns.push(()=>{g.dispose();m.dispose()});return me}
    /* ---------- этап 61: окна квартир — настоящие фотопанорамы (Poly Haven, CC0): ночь — зимний двор с многоэтажками, день — панельные дома.
       Стекло показывает панораму по направлению взгляда, поэтому вид за окном сдвигается, как настоящий, когда идёшь мимо ---------- */
    /* этап 61: фактура окрашенной штукатурки для стен квартир (из фото-штукатурки, контраст усилен; средняя яркость 0,86) */
    let WREL=null;function wallRelTex(){if(!WREL){WREL=new T.TextureLoader().load("img/tx_wallrel.webp?v=1",t=>{if(stopped)return;t.__ms.forEach(m=>m.visible=true)});WREL.__ms=[];WREL.wrapS=WREL.wrapT=T.RepeatWrapping;WREL.anisotropy=4;stopFns.push(()=>WREL&&WREL.dispose())}return WREL}
    const PANO={tx:{},list:[],req:false,u0:{night:.985,day:.29},k:{night:.92,day:1.02}};
    function panoWin(m4,kind,hi){const n=new T.Vector3(0,0,1).transformDirection(m4),m=new T.Matrix4().makeTranslation(n.x*.004,n.y*.004,n.z*.004).multiply(m4);
      const uOut=Math.atan2(-n.x,n.z)/(Math.PI*2)+.5,c=new T.Vector3().setFromMatrixPosition(m4),j=(Math.sin(c.x*12.9+c.z*78.2)*43758.5%1)*.04;
      const mt=new T.ShaderMaterial({uniforms:{uP:{value:PANO.tx[kind]||null},uHas:{value:PANO.tx[kind]?1:0},uOff:{value:PANO.u0[kind]+j-uOut},uK:{value:PANO.k[kind]},uN:{value:n}},
        vertexShader:"varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
        fragmentShader:"uniform sampler2D uP;uniform float uOff,uHas,uK;uniform vec3 uN;varying vec3 vW;void main(){if(uHas<.5)discard;vec3 d=normalize(vW-cameraPosition);float u=fract(atan(d.x,-d.z)/6.28318+.5+uOff);float v=asin(clamp(d.y,-1.,1.))/3.14159+.5;vec3 c=texture2D(uP,vec2(u,v)).rgb*uK;float f=pow(1.-abs(dot(d,uN)),3.);c=mix(c,vec3(.82,.86,.9),f*.14);gl_FragColor=vec4(c,1.);}"});
      const g=new T.PlaneGeometry(1,1),me=new T.Mesh(g,mt);me.matrixAutoUpdate=false;me.matrix.copy(m);me.matrixWorld.copy(m);S.add(me);if(hi!=null)BR.surf.push({hi,m:me});PANO.list.push({me,kind});stopFns.push(()=>{g.dispose();mt.dispose()})}
    function panoLoad(){if(PANO.req)return;PANO.req=true;["night","day"].forEach(k=>new T.TextureLoader().load("img/pano_"+k+".jpg?v=1",t=>{if(stopped){t.dispose();return}t.minFilter=T.LinearFilter;t.generateMipmaps=false;PANO.tx[k]=t;stopFns.push(()=>t.dispose());
      PANO.list.forEach(p=>{if(p.kind===k){p.me.material.uniforms.uP.value=t;p.me.material.uniforms.uHas.value=1}})}))}
    function natStep(now,hi){if(!PANO.req&&PANO.list.length){const h_=HALLZ[hi];if(h_&&(h_.branch||hi===IC||hi===0))panoLoad()}if(NAT.sea)NAT.sea.forEach(m=>m.uniforms.uT.value=(now/1000)%3600);if(NAT.cl)NAT.cl.forEach(m=>m.uniforms.uT.value=(now/1000)%7200);
      const h=HALLZ[hi],out=!!h&&(h.k==="wbch"||h.k==="wtop"||(h.k==="wcl"&&(()=>{const l=CL&&CL.ez?locP(CL.ez):P;return l.z<-30})()));
      const tg=!h?"":h.k==="wtop"?"top":(h.k==="wbch"||h.k==="wcl")?"bch":"";if(tg!==NAT.vis){NAT.vis=tg;NAT.items.forEach(([t,m])=>m.visible=t===tg)}
      if(out!==NAT.far){NAT.far=out;cam.far=out?2400:200;cam.updateProjectionMatrix()}}
    const SEATF=[],SEAT_DIR=1;const REAL={on:!/[?&]real=0/.test(location.search),src:{},env:null,items:[],t:0,p:null,flames:[]};
    const REALD={/* этап 52: квартиры (Poly Haven, CC0) */chand1:{f:"ph_Chandelier_01",h:.8},chand3:{f:"ph_Chandelier_03",h:1.04},stove:{f:"ph_electric_stove",h:.86},dlamp:{f:"ph_desk_lamp_arm_01",h:.5},vase2:{f:"ph_ceramic_vase_02",h:.3},duck:{f:"ph_rubber_duck_toy",h:.1},cleaner:{f:"ph_multi_cleaner_bottle",h:.23},potS:{f:"ph_potted_plant_02",h:.42},suitcase:{f:"ph_vintage_suitcase",w:.6,pick:1},crt:{f:"ph_television_02",h:.45},
      /* этап 49: «База Героев» (Poly Haven, CC0) */monob:{f:"ph_plastic_monobloc_chair_01",h:.82},barrel:{f:"ph_Barrel_01",h:.88},shutter:{f:"ph_rollershutter_door",w:2.0},extg:{f:"ph_korean_fire_extinguisher_01",h:.55},plant4:{f:"ph_potted_plant_04",h:1.25},scam:{f:"ph_security_camera_01",h:.25},
      cup:{f:"DiffuseTransmissionTeacup",w:.17},vase:{f:"GlassVaseFlowers",w:.3},boom:{f:"BoomBox",w:.38},shoe:{f:"MaterialsVariantsShoe",w:.28},
      plant:{f:"DiffuseTransmissionPlant",h:1.25},plantS:{f:"DiffuseTransmissionPlant",h:.42},chair:{f:"ChairDamaskPurplegold",w:.86},
      /* этап 43: Poly Haven (CC0) */
      schoolchair:{f:"ph_SchoolChair_01",h:.93},dchair:{f:"ph_dining_chair_02",h:.95},dtable:{f:"ph_dining_table",w:1.85},tv:{f:"ph_Television_01",w:.5},
      box46:{f:"ph_cardboard_box_01",h:.46},box40:{f:"ph_cardboard_box_01",h:.4},box:{f:"ph_cardboard_box_01",w:.36},chess:{f:"ph_chess_set",w:.3},chessX:{f:"ph_chess_set",w:.42},
      tape:{f:"ph_cassette_player",h:.26},laptop:{f:"ph_classic_laptop",w:.36},note:{f:"ph_binder_notebook",w:.26,pick:1},clock:{f:"ph_alarm_clock_01",h:.2},
      camera:{f:"ph_Camera_01",w:.2},bench:{f:"ph_painted_wooden_bench",h:.889},candela:{f:"ph_brass_candleholders",h:.62,pick:"brass_candleholder_01"},cabinet:{f:"ph_vintage_cabinet_01",w:1.45},desklamp:{f:"ph_industrial_pipe_lamp",h:.38},
      /* этап 47: супермаркет — фрукты, выпечка, кассы, ящики (Poly Haven, CC0) */
      apple:{f:"ph_food_apple_01",h:.085},lemon:{f:"ph_lemon",h:.09},lime:{f:"ph_food_lime_01",h:.06},kiwi:{f:"ph_food_kiwi_01",h:.065},avocado:{f:"ph_food_avocado_01",h:.1},pear:{f:"ph_food_pears_asian_01",h:.075},pomegr:{f:"ph_food_pomegranate_01",h:.1},onion:{f:"ph_yellow_onion",h:.08},sweetp:{f:"ph_sweet_potato",h:.07},croissant:{f:"ph_croissant",w:.17},bananas:{f:"ph_bananas",w:.32},register:{f:"ph_CashRegister_01",w:.5},crate:{f:"ph_wooden_crate_02",w:.98},basket:{f:"ph_wicker_basket_02",w:.36},stool:{f:"ph_wooden_stool_01",h:.48},kettle:{f:"ph_vintage_electric_kettle",h:.24},books:{f:"ph_book_encyclopedia_set_01",w:.4},pot:{f:"ph_potted_plant_02",h:.9},cvase:{f:"ph_ceramic_vase_01",h:.34},jug:{f:"ph_jug_01",w:.24},
      /* этап 59: экспонаты на постаментах — по словам названия (Poly Haven, CC0) */
      teaset:{f:"ph_tea_set_01",m:0.42},plate:{f:"ph_carved_wooden_plate",m:0.26},boots:{f:"ph_rubber_boots",m:0.32},gloves:{f:"ph_garden_gloves_01",m:0.26},hat:{f:"ph_fishermans_hat",m:0.3},glasses:{f:"ph_round_spectacles",m:0.16},watch:{f:"ph_digital_wrist_watch",m:0.14},radio:{f:"ph_portable_cassette_player",m:0.28},frame:{f:"ph_standing_picture_frame_01",m:0.28,pick:1},frameF:{f:"ph_fancy_picture_frame_01",m:0.32},cards:{f:"ph_postcard_set_01",m:0.28},notes:{f:"ph_office_notepads",m:0.28},pens:{f:"ph_stationery_supplies",m:0.3},tapeM:{f:"ph_medical_tape",m:0.12},measure:{f:"ph_measuring_tape_01",m:0.12},vice:{f:"ph_bench_vice_01",m:0.28},medbox:{f:"ph_medical_box",m:0.28},container:{f:"ph_plastic_container",m:0.24},bucket:{f:"ph_wooden_bucket_01",m:0.28},seedtray:{f:"ph_seeding_tray_01",m:0.34},cake:{f:"ph_strawberry_chocolate_cake",m:0.26},buns:{f:"ph_hamburger_buns",m:0.26},bowl:{f:"ph_wooden_bowl_01",m:0.24},spoon:{f:"ph_wooden_spoon",m:0.24},wine:{f:"ph_wine_bottles_01",m:0.32,pick:1},bottle:{f:"ph_plastic_bottle_gallon",m:0.28},candle:{f:"ph_wooden_candlestick",m:0.28},bulb:{f:"ph_lightbulb_01",m:0.14},wrench:{f:"ph_pipe_wrench",m:0.3,lay:1},trashbag:{f:"ph_trashbag",m:0.28},sofa:{f:"ph_sofa_02",m:0.36},bed:{f:"ph_old_bed_frame",m:0.38},table:{f:"ph_small_wooden_table_01",m:0.3},latch:{f:"ph_gate_latch_01",m:0.2},board:{f:"ph_standing_chalkboard_01",m:0.34},clipboard:{f:"ph_clipboard",m:0.3},screwdriver:{f:"ph_screwdriver",m:0.24,lay:1},car:{f:"ph_covered_car",m:0.36},tvS:{f:"ph_television_02",m:0.28},chairS:{f:"ph_dining_chair_02",m:0.36},suitcaseS:{f:"ph_vintage_suitcase",m:0.4,pick:1},stoveS:{f:"ph_electric_stove",m:0.32},boomS:{f:"BoomBox",m:0.3}};
    function realBoot(){return REAL.p||(REAL.p=(async()=>{if(!T.GLTFLoader)await humScript("vendor/GLTFLoader.js?v=1");if(!T.RoomEnvironment)await humScript("vendor/RoomEnvironment.js?v=1").catch(()=>{})})())}
    function realEnv(){if(REAL.env!==null)return REAL.env;REAL.env=false;try{if(T.RoomEnvironment&&T.PMREMGenerator){const pm=new T.PMREMGenerator(R);REAL.env=pm.fromScene(new T.RoomEnvironment(),.04).texture;pm.dispose()}}catch(e){REAL.env=false}return REAL.env}
    function realSrc(key){const D=REALD[key];if(!D||!REAL.on)return Promise.reject(new Error("real"));if(REAL.src[key])return REAL.src[key];
      REAL.src[key]=realBoot().then(()=>new Promise((ok,no)=>new T.GLTFLoader().load("vendor/props/"+D.f+".glb?v=1",gl=>{if(stopped){no(new Error("stopped"));return}
        const o=gl.scene,env=realEnv();o.updateMatrixWorld(true);/* этап 59: в некоторых файлах пустые атрибуты (skinIndex у тисков) — они роняли отрисовку */o.traverse(m=>{const g=m.geometry;if(g&&g.attributes)for(const n in g.attributes)if(!g.attributes[n])delete g.attributes[n]});
        /* в файле несколько вариантов рядом (тетради, подсвечники) — оставить самый крупный */
        if(typeof D.pick==="string"){const keep=o.getObjectByName(D.pick);if(keep){const par=keep.parent;par.children.slice().forEach(c=>{if(c!==keep)par.remove(c)});o.updateMatrixWorld(true)}}
        else if(D.pick){let root=o;while(root.children.length===1&&root.children[0].children.length)root=root.children[0];if(root.children.length>1){let best=null,bv=-1;root.children.forEach(c=>{const bb=new T.Box3().setFromObject(c),sz=bb.getSize(new T.Vector3()),v=sz.x*sz.y*sz.z+sz.x*sz.z*.01;if(v>bv){bv=v;best=c}});root.children.slice().forEach(c=>{if(c!==best)root.remove(c)});o.updateMatrixWorld(true)}}if(D.lay){o.rotation.x=Math.PI/2;o.updateMatrixWorld(true)}const b=new T.Box3().setFromObject(o),sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
        const k=D.m?D.m/Math.max(1e-6,sz.x,sz.y,sz.z):D.h?D.h/Math.max(1e-6,sz.y):D.w/Math.max(1e-6,Math.max(sz.x,sz.z));o.position.set(-c.x*k,-b.min.y*k,-c.z*k);o.scale.multiplyScalar(k);
        o.traverse(m=>{if(!m.isMesh)return;(Array.isArray(m.material)?m.material:[m.material]).forEach(mt=>{if(env&&"envMap" in mt){mt.envMap=env;mt.envMapIntensity=.7;mt.needsUpdate=true}
          /* этап 45: огонь свечей и лампочки светятся сами; огонь ещё и дрожит (REAL.flames) */
          const nm=(mt.name||"").toLowerCase();if(/flame/.test(nm)&&mt.emissive){mt.emissive.set(0xFFB050);mt.emissiveIntensity=2.2;mt.color&&mt.color.set(0xFFD080);REAL.flames.push(mt)}else if(/bulb|lamp_glass/.test(nm)&&mt.emissive){mt.emissive.set(0xFFE2A0);mt.emissiveIntensity=1.4}})});
        const w=new T.Group();w.add(o);ok(w)},undefined,no)));return REAL.src[key]}
    /* экспонат: подменить фигуру из примитивов в группе g, если по названию есть модель */
    function realKey(nm){/* этап 59: экспонат — настоящая модель по словам всего названия; «» — оставить свою фигуру (телефон, стакан, одежда, ключи, сумка) */const w=nm.trim();for(const r of EXR)if(r[0].test(w))return r[1];return "cards"}
    /* этап 59: модель экспоната грузится, только когда посетитель ближе 40 м, — не 50 файлов разом при входе */
    function realSwap(g,key){if(!REAL.on||!key)return;(REAL.exh||(REAL.exh=[])).push({g,key})}
    function realSwapNow(g,key){realSrc(key).then(t=>{if(stopped)return;const c=t.clone();g.children.forEach(ch=>ch.visible=false);g.add(c);g.userData.real=key}).catch(()=>{})}
    function realExhStep(){const L=REAL.exh;if(!L||!L.length)return;const v=new T.Vector3();for(let i=L.length-1;i>=0;i--){const e=L[i];e.g.getWorldPosition(v);const dx=v.x-P.x,dz=v.z-P.z;if(dx*dx+dz*dz<1600){L.splice(i,1);realSwapNow(e.g,e.key)}}}
    /* обстановка: модель в зале k в точке (x, dz от входа в зал), поворот ry; без = список мешей-заглушек не нужен — заглушки убраны из набора */
    function realPlace(key,k,x,dz,ry,y){const h=H_[k];if(!h)return;const hi=HALLZ.indexOf(h);const g=new T.Group();g.position.set(x,y||0,(h.side?(h.bz||0):h.z0)+dz);g.rotation.y=ry||0;g.visible=false;S.add(g);REAL.items.push({key,hi,g,loaded:false})}
    /* много одинаковых вещей (фрукты в лотке, круассаны) — одной пачкой: list — [x,y,dz,ry,масштаб] */
    function realInst(key,k,list){const h=H_[k];if(!h||!list.length)return;const hi=HALLZ.indexOf(h);const g=new T.Group();g.position.set(0,0,h.side?(h.bz||0):h.z0);g.visible=false;S.add(g);REAL.items.push({key,hi,g,loaded:false,inst:list})}
    function realInstBuild(it,t){t.updateMatrixWorld(true);const M=new T.Matrix4(),Q=new T.Quaternion(),Sx=new T.Vector3(),Px=new T.Vector3(),E=new T.Euler();
      t.traverse(m=>{if(!m.isMesh)return;const rel=m.matrixWorld.clone(),im=new T.InstancedMesh(m.geometry,m.material,it.inst.length);
        it.inst.forEach((p,i)=>{E.set(p[5]||0,p[3]||0,p[6]||0);Q.setFromEuler(E);Sx.setScalar(p[4]||1);Px.set(p[0],p[1],p[2]);M.compose(Px,Q,Sx).multiply(rel);im.setMatrixAt(i,M)});im.instanceMatrix.needsUpdate=true;im.frustumCulled=false;im.name="inst:"+it.key+"×"+it.inst.length;let cx=0,cz=0;it.inst.forEach(p=>{cx+=p[0];cz+=p[2]});im.userData.ic=[cx/it.inst.length,cz/it.inst.length];it.g.add(im)})}
    function realStep(now,hi){if(REAL.flames.length&&!reduce){const f=2+Math.sin(now/90)*.35+Math.sin(now/37)*.25;REAL.flames.forEach(m=>m.emissiveIntensity=f)}if(!REAL.on||now-REAL.t<400)return;REAL.t=now;realExhStep();REAL.items.forEach(it=>{const v=adj(it.hi,hi);it.g.visible=v&&it.loaded;
      if(v&&!it.loaded&&!it.req){it.req=true;realSrc(it.key).then(t=>{if(stopped)return;if(it.inst)realInstBuild(it,t);else it.g.add(t.clone());it.loaded=true;it.g.visible=adj(it.hi,lastRealHi)}).catch(e=>{window.__realErr=String(e&&e.stack||e)})}});lastRealHi=hi}
    let lastRealHi=0;
    stopFns.push(()=>{Object.values(REAL.src).forEach(p=>p.then(w=>w.traverse(m=>{if(m.isMesh){m.geometry.dispose();(Array.isArray(m.material)?m.material:[m.material]).forEach(mt=>{Object.values(mt).forEach(v=>v&&v.isTexture&&v.dispose());mt.dispose()})}})).catch(()=>{}));if(REAL.env)REAL.env.dispose()});
    /* этап 60: фототекстуры тканей и кожи для своих экспонатов (Poly Haven, CC0) и экран блокировки телефона */
    const FTX={};function ftx(k){if(!FTX[k]){const t=new T.TextureLoader().load("img/tx_fab_"+k+".webp?v=1");t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1.5,1.5);if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;FTX[k]=t}return FTX[k]}
    /* бумага: фон с волокном, текст записи; kind: l — письмо от руки, r — чек, f — печатная форма, n — газета */
    function paperTex(kind,name,ret,h){const w=kind==="r"?160:kind==="n"?480:320,hh=kind==="r"?380:kind==="n"?352:426;
      const c=cnv(w,hh,(g,W,H)=>{let sd=h%2147483647||7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
        g.fillStyle=kind==="r"?"#F4F1EA":kind==="n"?"#E6E1D3":kind==="f"?"#FAF9F5":"#F3EDDF";g.fillRect(0,0,W,H);
        for(let i=0;i<900;i++){g.fillStyle=`rgba(${rnd()<.5?120:255},${rnd()<.5?110:250},100,${rnd()*.05})`;g.fillRect(rnd()*W,rnd()*H,1+rnd()*2,1)}
        const words=(name+". "+String(ret).replace(/\s+/g," ")).replace(/[«»]/g,"").split(" ").filter(Boolean);
        const wrap=(font,x0,y0,mw,lh,col,maxL)=>{g.font=font;g.fillStyle=col;let line="",y=y0,n=0;for(const wd of words){const t=line?line+" "+wd:wd;if(g.measureText(t).width>mw&&line){g.fillText(line,x0+(kind==="l"?rnd()*3:0),y);y+=lh;line=wd;if(++n>=maxL)return}else line=t}if(line&&n<maxL)g.fillText(line,x0,y)};
        if(kind==="l"){g.strokeStyle="rgba(90,120,170,.25)";g.lineWidth=1;for(let y=60;y<H-10;y+=26){g.beginPath();g.moveTo(14,y+.5);g.lineTo(W-10,y+.5);g.stroke()}g.save();g.rotate(-.01);wrap("italic 19px Georgia, serif",22,55,W-40,26,"#2B3A66",14);g.restore()}
        else if(kind==="r"){g.font="bold 15px monospace";g.fillStyle="#333";g.textAlign="center";g.fillText("КАССОВЫЙ ЧЕК",W/2,26);g.textAlign="left";wrap("13px monospace",10,52,W-20,17,"#444",14);
          g.fillStyle="#555";for(let y=300;y<H-30;y+=16){g.fillRect(10,y,W*.45*rnd()+20,2);g.fillRect(W-50,y,38,2)}g.font="bold 14px monospace";g.fillText("ИТОГ  ="+(100+h%900)+".00",12,H-14)}
        else if(kind==="f"){g.fillStyle="#222";g.font="bold 16px Arial, sans-serif";g.fillText(name.slice(0,30),16,30);g.strokeStyle="#888";g.lineWidth=1;
          for(let i=0;i<8;i++){const y=56+i*44;g.font="11px Arial, sans-serif";g.fillStyle="#666";g.fillText(["Фамилия","Имя","Дата","Подпись","Отметка","Согласие","Примечание","Код"][i],16,y);g.strokeRect(16,y+6,W-32,22);if(rnd()<.6){g.font="italic 15px Georgia, serif";g.fillStyle="#2B3A66";g.fillText(words[(i*3)%words.length]||"",22,y+22)}}
          g.strokeRect(W-40,H-40,14,14);g.beginPath();g.moveTo(W-38,H-33);g.lineTo(W-33,H-28);g.lineTo(W-24,H-44);g.strokeStyle="#2B3A66";g.lineWidth=2;g.stroke()}
        else{g.fillStyle="#222";g.font="bold 30px Georgia, serif";g.fillText(name.slice(0,22),14,40);g.fillRect(14,50,W-28,2);for(let col=0;col<3;col++){g.font="10px Georgia, serif";g.fillStyle="#444";for(let y=70;y<H-10;y+=12)g.fillRect(14+col*(W-28)/3,y,(W-28)/3-10-rnd()*20,3)}}
        g.strokeStyle="rgba(0,0,0,.08)";g.lineWidth=2;g.strokeRect(1,1,W-2,H-2)});
      const t=new T.CanvasTexture(c);if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
    function phoneScreen(h,name){const c=cnv(140,300,(g,w,hh)=>{const gr=g.createLinearGradient(0,0,w,hh);const hue=h%360;gr.addColorStop(0,`hsl(${hue},45%,32%)`);gr.addColorStop(1,`hsl(${(hue+50)%360},55%,14%)`);g.fillStyle=gr;g.fillRect(0,0,w,hh);
        g.fillStyle="rgba(255,255,255,.92)";g.font="300 46px Inter,system-ui,sans-serif";g.textAlign="center";const mm=(h>>3)%60,hr=6+(h>>9)%18;g.fillText(String(hr).padStart(2,"0")+":"+String(mm).padStart(2,"0"),w/2,78);
        g.font="13px Inter,system-ui,sans-serif";g.fillStyle="rgba(255,255,255,.7)";g.fillText(/сообщ|чат|звон|голос|уведом|«/i.test(name)?"1 новое уведомление":"",w/2,102);
        if(/сообщ|чат|звон|голос|уведом|«/i.test(name)){g.fillStyle="rgba(255,255,255,.82)";g.beginPath();g.roundRect?g.roundRect(10,120,w-20,46,9):g.rect(10,120,w-20,46);g.fill();g.fillStyle="#222";g.textAlign="left";g.font="11px Inter,system-ui,sans-serif";g.fillText(name.replace(/[«»]/g,"").slice(0,22),18,140);g.fillStyle="#666";g.fillText("сейчас",18,157)}
        g.fillStyle="rgba(255,255,255,.55)";g.fillRect(w/2-22,hh-12,44,3)});const t=new T.CanvasTexture(c);if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;return t}
    /* этап 59: что поставить на постамент — по словам названия, первое совпадение */
    const EXR=[[/кольцо от кружк|пыль вокруг донышк/,"cards"],[/круж|чашк|кофе|(^|[^а-я])чай(?!ник)|заварк/,"cup"],[/чайник/,"kettle"],[/сервиз/,"teaset"],[/тарелк|блюдц|посуд/,"plate"],[/чемодан/,"suitcaseS"],[/шахмат/,"chessX"],[/тапк|ботин|туфл|кроссов|кеды/,"shoe"],[/сапог/,"boots"],[/варежк|перчатк/,"gloves"],[/кепк|шляп/,"hat"],[/(^|\s)очк/,"glasses"],[/браслет|резинк|запясть/,"watch"],
      [/^(часы|будильник)|табло|таймер|время|минут|секунд|отметк[аи] времени|пометка времени|\d\d:\d\d|четверг после|календар|расписани/,"clock"],[/кассет|магнитоф|диктофон/,"tape"],[/станци|колонк/,"boomS"],[/наушник|гарнитур|песн|трек|музык|пластинк|paradise circus/,"radio"],[/фотоаппарат|плёночн/,"camera"],
      [/пустая рама|^рама/,"frameF"],[/кадр|снимок|снимка|фото|рамк|стоп-кадр|рисунок|вендерс|изображени/,"frame"],[/экран|телевизор|тв\b|реклам/,"tvS"],
      [/ноутбук|файл|таблиц|слайд|курсор|окна с курсор|верси|папка|индикатор|аватар|приложени|подсказка под рабоч|датасет|охват|рейтинг|vr\b|документ|реестр|черн(ый|ый) квадрат|чёрный квадрат|slm|qr-код|поле формы|два окна/,"laptop"],
      [/стакан|бокал|банк|бутыл(?!к)/,""],[/телефон|сообщени|чат|голосов|звон|уведомлен|созвон|смайлик|в сети|ответ|переписк|отправител|напоминани|ссылк|стикер|контакт/,""],
      [/книг|энциклопед|корешк|каталог|смета/,"books"],[/форм[аы]\b|форма с|поле «|медицинская форма|анкет|бланк|галочк|отметки|согласи/,""],
      [/тетрад|блокнот|ежедневник|записн|заметк|конспект|страниц|черновик|строк|запис|пометк|список|сводк|прогноз|контрольн|план |план$|доклад|столб|счёт|число|цифр|подпись|карандашн|формул|курс |правил|пример|разбор/,"notes"],
      [/письм|конверт|открытк|квитанц|бумажк|направлени|газет|билет|талон|чек\b|распечат|поздравлени|карта|лист|номерок|пропуск/,""],[/маркер|карандаш|ручка|ручку|буквы|шрифт/,"pens"],[/скотч|изолент|пластыр/,"tapeM"],[/уровень/,"measure"],[/струбцин|клей/,"vice"],[/таблетк|аптечк|поликлиник|клиник|бахил|градусник|давлени|кашель|одышк/,"medbox"],
      [/ключ/,""],[/коробк|ящик|упаковк|картон|антресол|кубик/,"box"],[/контейнер|гречк/,"container"],[/ведр|таз\b|таз /,"bucket"],[/цвет(ы|ами)|букет/,"vase"],[/^ваз/,"cvase"],[/растени|фикус|рассад|дерево|земля/,"seedtray"],[/пирог|торт|шоколад/,"cake"],[/хлеб|булк|бутерброд/,"buns"],[/яблок/,"apple"],[/лимон/,"lemon"],[/суп|яичниц|еда|еды|соус|варень/,"bowl"],[/ложк/,"spoon"],
      [/вин[оа]\b|вина\b/,"wine"],[/вода|воды|горькая/,"bottle"],[/свеч|гирлянд/,"candle"],[/свет|лампа|вытяжк|солнечн|жалюзи|штора/,"bulb"],[/плита/,"stoveS"],[/труб|смесител|раковин|водосток|прокладк/,"wrench"],[/пакет/,"trashbag"],[/сумк|мешк|рюкзак/,""],
      [/носк|носок|рубашк|халат|шарф|куртк|бель[её]|кофт|плать|футболк|брюк|пальто|рукав|манжет|купальник|одеял|заколк|шнурок/,""],[/диван/,"sofa"],[/раскладушк/,"bed"],[/стул|табурет|сидень/,"chairS"],[/стол\b|стола|столик/,"table"],[/защёлк|дверь|двери|окно/,"latch"],[/табличк|доск/,"board"],[/отвёрт|отверт/,"screwdriver"],[/стиральн/,"cleaner"],[/машин|такси|поезд|трамвай|автобус/,"car"],[/бритв|губк|салфетк|мыл|шампун|лак/,"cleaner"]];
    function thing(o){
      const g=new T.Group();const nm=o.name.toLowerCase();let h=0;for(const ch of o.name)h=(h*31+ch.charCodeAt(0))>>>0;
      const col=new T.Color().setHSL((h%360)/360,.22,.42);const m=mat(col),light=mat(0xF2EEE4),dark=mat(0x1a1c20);
      const put=(geo,mm,x,y,zz,rx=0,ry=0,rz=0)=>{const me=new T.Mesh(geo,mm);me.position.set(x,y,zz);me.rotation.set(rx,ry,rz);g.add(me);return me};
      if(/круж|чашк/.test(nm)){put(new T.CylinderGeometry(.07,.065,.12,24),light,0,.06,0);put(new T.TorusGeometry(.04,.012,8,16),light,.08,.06,0,0,0,Math.PI/2)}
      else if(/стакан|бокал|банк|бутыл/.test(nm)){/* этап 60: стекло с бликом, толстым дном и кромкой */const gm=new T.MeshPhongMaterial({color:0xE4EEF2,transparent:true,opacity:.32,shininess:140,specular:0xffffff,side:T.DoubleSide,depthWrite:false});
        if(/бокал/.test(nm)){put(new T.CylinderGeometry(.045,.02,.09,28,1,true),gm,0,.16,0);put(new T.CylinderGeometry(.004,.004,.1,8),gm,0,.065,0);put(new T.CylinderGeometry(.035,.035,.004,24),gm,0,.012,0)}
        else{const h=/банк/.test(nm)?.13:.12;put(new T.CylinderGeometry(.042,.036,h,28,1,true),gm,0,h/2+.01,0);put(new T.CylinderGeometry(.036,.036,.012,28),new T.MeshPhongMaterial({color:0xDCE8EE,transparent:true,opacity:.55,shininess:120,specular:0xffffff}),0,.006,0);put(new T.TorusGeometry(.042,.0018,6,28),gm,0,h+.01,0,Math.PI/2);if(/воды|вода/.test(nm))put(new T.CylinderGeometry(.039,.035,h*.62,24),new T.MeshPhongMaterial({color:0xBFD9E6,transparent:true,opacity:.35,shininess:80}),0,.012+h*.31,0);if(/банк/.test(nm))put(new T.CylinderGeometry(.044,.044,.018,24),mat(0xB8B8B0),0,h+.018,0)}}
      else if(/пакет|сумк|мешк|рюкзак/.test(nm)){/* этап 60: кожа по фотографии */const lm=new T.MeshPhongMaterial({map:ftx("leather"),color:col.clone().lerp(new T.Color(0xD9A273),.75).multiplyScalar(1.5),shininess:30,specular:0x2a2a2a});put(new T.BoxGeometry(.3,.24,.12),lm,0,.12,0);put(new T.BoxGeometry(.3,.06,.13),lm,0,.2,.004);put(new T.TorusGeometry(.07,.008,8,20,Math.PI),lm,0,.24,0);put(new T.BoxGeometry(.03,.02,.004),mat(0xC9B27A),0,.19,.068)}
      else if(/телефон|экран|ноутбук|станци|планшет|сообщени|чат|голосов|звон|уведомлен|созвон|смайлик|в сети|ответ|переписк|отправител|напоминани|ссылк|стикер|контакт/.test(nm)){/* этап 60: телефон — глянцевый корпус, стекло экрана с экраном блокировки, камера */const body=new T.MeshPhongMaterial({color:0x1d1f23,shininess:90,specular:0x666666});const ph=new T.Group();ph.position.set(0,.1,0);ph.rotation.x=-.3;g.add(ph);
        const a=new T.Mesh(new T.BoxGeometry(.078,.16,.009),body);ph.add(a);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([u,v])=>{const c=new T.Mesh(new T.CylinderGeometry(.006,.006,.009,10),body);c.rotation.x=Math.PI/2;c.position.set(u*.033,v*.074,0);ph.add(c)});
        const sc=new T.Mesh(new T.PlaneGeometry(.07,.15),new T.MeshBasicMaterial({map:phoneScreen(h,o.name)}));sc.position.z=.0047;ph.add(sc);const cam_=new T.Mesh(new T.CylinderGeometry(.006,.006,.003,14),mat(0x0b0b0c));cam_.rotation.x=Math.PI/2;cam_.position.set(-.024,.06,-.0055);ph.add(cam_)}
      else if(/тетрад|книг|каталог/.test(nm)){put(new T.BoxGeometry(.26,.025,.2),m,0,.0125,0);put(new T.BoxGeometry(.25,.018,.19),light,0,.027,0)}
      else if(/письм|лист|открытк|билет|чек|анкет|форм|бланк|распечат|список|записк|талон|номерок|квитанц|бумажк|конверт|газет|поздравлени|направлени|карта|пропуск|согласи|галочк|поле «|отметки/.test(nm)){
        /* этап 61 (план, 3.3): бумага — тонкий лист с фактурой и мягким изгибом, на нём слова записи: письмо — от руки по линейке, чек и билет — узкая лента с кассовым шрифтом, анкета — печатные поля */
        const kind=/чек|квитанц|талон|билет|номерок|пропуск/.test(nm)?"r":/анкет|форм|бланк|согласи|галочк|поле «|отметки|направлени|распечат|список/.test(nm)?"f":/газет/.test(nm)?"n":"l";
        const W_=kind==="r"?.08:kind==="n"?.3:.15,H_=kind==="r"?.19:kind==="n"?.22:.2,tx=paperTex(kind,o.name,o.ret||"",h);
        const geo=new T.PlaneGeometry(W_,H_,10,6),pa=geo.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i)/W_,y=pa.getY(i)/H_;pa.setZ(i,(x*x*.022+(y>.3?(y-.3)*(y-.3)*.04:0))*(kind==="r"?.6:1)+Math.sin((x+y)*7+h%7)*.0012)}geo.computeVertexNormals();
        const pm=new T.MeshLambertMaterial({map:tx,side:T.DoubleSide});const sh=new T.Mesh(geo,pm);sh.rotation.set(-Math.PI/2+.28,0,((h%9)-4)*.04);sh.position.set(0,.025,0);g.add(sh);
        if(kind==="l"&&/письм|конверт/.test(nm)){const ev=new T.Mesh(new T.BoxGeometry(.17,.002,.11),mat(0xE8DCC0));ev.position.set(.05,.004,.06);ev.rotation.y=.25;g.add(ev)}
        const shd=new T.Mesh(new T.PlaneGeometry(W_*1.05,H_*.5),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.12,depthWrite:false}));shd.rotation.x=-Math.PI/2;shd.position.set(.004,.002,.02);g.add(shd)}
      else if(/ключ/.test(nm)){/* этап 60: связка — кольцо и два ключа с бородками, металл с бликом */const br=new T.MeshPhongMaterial({color:0xC9A54A,shininess:110,specular:0xffeebb}),st=new T.MeshPhongMaterial({color:0xBFC3C7,shininess:120,specular:0xffffff});put(new T.TorusGeometry(.028,.0035,8,28),st,0,.006,0,Math.PI/2);
        [[br,.3],[st,-.5]].forEach(([mm,a])=>{const k=new T.Group();k.position.set(0,.006,0);k.rotation.y=a;g.add(k);const hd=new T.Mesh(new T.CylinderGeometry(.016,.016,.004,20),mm);hd.position.set(.04,0,0);k.add(hd);const bl=new T.Mesh(new T.BoxGeometry(.06,.003,.009),mm);bl.position.set(.085,0,0);k.add(bl);for(let t=0;t<3;t++){const tt=new T.Mesh(new T.BoxGeometry(.006,.003,.006),mm);tt.position.set(.075+t*.012,0,.007);k.add(tt)}})}
      else if(/очк/.test(nm)){[-1,1].forEach(s=>put(new T.TorusGeometry(.03,.005,8,24),dark,s*.035,.03,0));put(new T.BoxGeometry(.02,.004,.004),dark,0,.03,0)}
      else if(/одеял|рубашк|халат|шарф|куртк|бель|носок|носк|кофт|плать|футболк|брюк|пальто|рукав|манжет|купальник|заколк|шнурок/.test(nm)){/* этап 60: ткань по фотографии — джинса, шерсть, трикотаж */const fk=/куртк|брюк|джинс/.test(nm)?"denim":/шарф|одеял|пальто/.test(nm)?"wool":/носок|носк|кофт/.test(nm)?"knit":["cotton","knit","denim","wool"][h%4];const fm=new T.MeshLambertMaterial({map:ftx(fk),color:col.clone().offsetHSL(0,.05,.25)});
        const fold=(w,hh,d,y,ry)=>{const b=new T.Mesh(new T.BoxGeometry(w,hh,d,4,1,4),fm);const P=b.geometry.attributes.position;for(let q=0;q<P.count;q++){const x=P.getX(q),z_=P.getZ(q),yy=P.getY(q);if(yy>0)P.setY(q,yy+Math.sin(x*18+z_*9)*.004-(Math.abs(x)/w)*.01)}b.geometry.computeVertexNormals();b.position.y=y;b.rotation.y=ry;g.add(b)};fold(.34,.05,.26,.025,0);fold(.3,.045,.22,.07,.18);if(/носок|носк/.test(nm))fold(.2,.03,.08,.11,-.4)}
      else if(/часы|стрелк|табло/.test(nm)){put(new T.CylinderGeometry(.12,.12,.03,32),light,0,.14,0,Math.PI/2)}
      else if(/стул|табурет/.test(nm)){put(new T.BoxGeometry(.3,.03,.3),m,0,.3,0);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>put(new T.BoxGeometry(.025,.3,.025),m,a*.13,.15,b*.13));put(new T.BoxGeometry(.3,.3,.025),m,0,.45,-.14)}
      else if(/отвёрт|отверт|изолент|кабел/.test(nm)){put(new T.CylinderGeometry(.012,.012,.16,8),mat(0xB03A2E),0,.02,0,0,0,Math.PI/2);put(new T.CylinderGeometry(.004,.004,.1,6),mat(0xBBBBBB),.12,.02,0,0,0,Math.PI/2)}
      else if(/кассет|наушник|музык|пластин/.test(nm)){put(new T.TorusGeometry(.06,.014,8,24,Math.PI),dark,0,.07,0);[-1,1].forEach(s=>put(new T.CylinderGeometry(.03,.03,.02,16),dark,s*.06,.03,0,0,0,Math.PI/2))}
      else{put(new T.BoxGeometry(.18,.14,.14),m,0,.07,0)}
      realSwap(g,realKey(nm));
      return g;
    }
    function pedestal(o,x,zz,kind){
      const grp=new T.Group();grp.position.set(x,0,zz);
      const pm=kind==="glass"?mat(0x3A2E25):kind==="dark"?mat(0x1B1C1F):mat(0xF0EFEC);
      const ped=new T.Mesh(new T.BoxGeometry(.6,1,.6),pm);ped.position.y=.5;grp.add(ped);
      const th=thing(o);th.position.y=1;grp.add(th);
      let lodPP=null;const pu=opt.photo&&opt.photo(o.id);if(pu){const tx=new T.TextureLoader().load(pu);if(T.sRGBEncoding)tx.encoding=T.sRGBEncoding;const fr=new T.Mesh(new T.BoxGeometry(.54,.41,.02),mat(0x1a1a1a));fr.position.set(0,1.34,-.2);fr.rotation.x=-.12;grp.add(fr);const pp=new T.Mesh(new T.PlaneGeometry(.5,.375),new T.MeshBasicMaterial({map:tx}));pp.position.set(0,0,.011);fr.add(pp);lodPP=pp;window.__photoPlanes=(window.__photoPlanes||[]).concat(o.id)}
      if(kind==="glass"){const gl=new T.Mesh(new T.BoxGeometry(.56,.42,.56),new T.MeshLambertMaterial({color:0xE8F2F6,transparent:true,opacity:.14}));gl.position.y=1.21;grp.add(gl)}
      const pq=(opt.plaqueOf&&opt.plaqueOf(o))||{name:o.name.length>46?o.name.slice(0,44)+"…":o.name,sub:"запись "+o.n};pq.c=plaqueCanvas(pq.name,pq.sub,foundS.has(o.id));pq.t=new T.CanvasTexture(pq.c);plaques[o.id]=pq;
      const pl=new T.Mesh(new T.PlaneGeometry(.36,.14),new T.MeshBasicMaterial({map:pq.t}));pl.position.set(0,.84,.301);pl.rotation.x=-.25;grp.add(pl);pl.material.transparent=true;LODS.push({grp,th,pl,pp:lodPP,k:-1,a:-1,ms:null});
      grp.traverse(m=>{m.userData.id=o.id});S.add(grp);clickable.push(grp);block(x-.42,x+.42,zz-.42,zz+.42);grp.userData.blk=blockers[blockers.length-1];contact(x,zz,1.1,1.1);grp.userData.ct=contacts[contacts.length-1];
      grp.userData.label=o.name;grp.userData.n=o.n;if(!BOOKPED[o.id])BOOKPED[o.id]=grp;if(!grp.userData.auto)grp.userData.auto={x,z:zz,r:0};return grp;
    }
    const pick=(k,n)=>(byHall[k]||[]).filter(o=>o.id!=="cards").slice(0,n);
    const H_=Object.fromEntries(HALLZ.map(h=>[h.k,h]));

    /* — Квартиры: три комнаты-экспозиции за канатами — */
    BOOK&&(function(){const h=H_.kv;const z0=h.z0;
      const rope=(x1,z1,x2,z2)=>{const pm=mat(0xB8962E);[[x1,z1],[x2,z2]].forEach(([x,zz])=>{cyl(.03,.05,.9,pm,x,.45,zz);cyl(.06,.06,.04,pm,x,.92,zz)});const len=Math.hypot(x2-x1,z2-z1);const r=new T.Mesh(new T.CylinderGeometry(.015,.015,len,8),mat(0x7A1E1E));r.position.set((x1+x2)/2,.8,(z1+z2)/2);r.rotation.z=Math.PI/2;r.rotation.y=-Math.atan2(z2-z1,x2-x1);S.add(r)};
      /* кухня Valentina */
      const kz=z0-6;const wood=mat(0x8A6A48),white=mat(0xF2F0EA),floor2=mat(0xD8CBB4,{map:tex("tiles","",[3,3])});
      const pf=new T.Mesh(new T.PlaneGeometry(6,5),floor2);pf.rotation.x=-Math.PI/2;pf.position.set(-4.6,.015,kz);S.add(pf);
      box(1.4,.06,.9,wood,-4.8,.78,kz,true);[[-.6,-.38],[.6,-.38],[-.6,.38],[.6,.38]].forEach(([a,b])=>box(.05,.76,.05,wood,-4.8+a,.38,kz+b));
      box(.5,.05,.5,wood,-4.8,.46,kz+.85);box(.5,.5,.05,wood,-4.8,.7,kz+1.08);
      box(.7,1.8,.65,white,-7.5,.9,kz-1.6,true);box(.02,.02,.3,mat(0x999999),-7.14,1.1,kz-1.6);
      box(.14,.1,.01,mat(0xC8433A),-7.14,1.5,kz-1.8);
      box(2.4,.9,.6,white,-6.6,.45,kz+2.2,true);box(2.4,.04,.62,mat(0x6E6A64),-6.6,.92,kz+2.2);
      cyl(.11,.1,.02,white,-4.6,.82,kz);/* тарелка */
      const cards=opt.objs.find(o=>o.id==="cards"&&o.h==="kv");if(cards){BUILTIN.cards="kv";const cg=new T.Group();cg.position.set(-5.1,.81,kz-.1);for(let i=0;i<9;i++){const c=new T.Mesh(new T.BoxGeometry(.15,.003,.1),mat([0xE7C9A0,0xB9D2E6,0xE9B4B4,0xD8E2B0][i%4]));c.position.set((i%3)*.17-.1,i*.003,Math.floor(i/3)*.12-.1);c.rotation.y=(i%5-2)*.18;cg.add(c)}if(opt.photo&&opt.photo("cards")){const tx=new T.TextureLoader().load(opt.photo("cards"));if(T.sRGBEncoding)tx.encoding=T.sRGBEncoding;const fr=new T.Mesh(new T.BoxGeometry(.34,.26,.015),mat(0x1a1a1a));fr.position.set(.38,.15,-.05);fr.rotation.x=-.2;const pp=new T.Mesh(new T.PlaneGeometry(.31,.23),new T.MeshBasicMaterial({map:tx}));pp.position.z=.009;fr.add(pp);cg.add(fr);window.__photoPlanes=(window.__photoPlanes||[]).concat("cards")}
cg.traverse(m=>m.userData.id="cards");cg.userData.label=cards.name;cg.userData.n=3;S.add(cg);clickable.push(cg)}
      const lamp=new T.Mesh(new T.CylinderGeometry(.18,.3,.22,24,1,true),new T.MeshLambertMaterial({color:0xF3D9A0,side:T.DoubleSide,emissive:0x664411}));lamp.position.set(-4.8,2.5,kz);S.add(lamp);
      rope(-1.8,kz-2.6,-1.8,kz+2.6);
      textPlane(textCanvas("Кухня · ночь с 15 на 16 марта 2027","Тарелку она греет под горячей водой сорок секунд. Второе одеяло. Пакет с двойным узлом.",{w:900,h:300,ts:40,bs:26,pad:30}),1.5,.5,-1.75,1.3,kz+2.9,Math.PI/2);
      /* съёмная квартира */
      const rz=z0-15;
      box(2,.45,1.4,mat(0x7F8A94),4.9,.22,rz-1.2,true);box(1.9,.1,1.3,mat(0x8F7C9B),4.9,.5,rz-1.2,true);
      [[6.8,rz+1.5],[6.2,rz+1.9],[6.9,rz+2.4]].forEach(([x,zz],i)=>box(.6,.45,.5,mat(0xB59A72),x,.22+(i===2?.45:0),zz,true));
      box(1.2,.75,.6,mat(0x6E5A44),3.6,.375,rz+1.8,true);box(.34,.02,.24,mat(0x2a2c30),3.6,.77,rz+1.8);
      box(1.2,1.8,.5,mat(0x8C7356),7.6,.9,rz-2.8,true);box(.02,.6,.02,mat(0xDDDDDD),7.34,1.1,rz-2.7);
      rope(1.8,rz-3,1.8,rz+3);
      textPlane(textCanvas("Своё место · март 2027","Хозяйские коробки, шатающаяся ручка шкафа, свет, в котором хорошо фотографировать ноутбук и плохо жить.",{w:900,h:300,ts:40,bs:26,pad:30}),1.5,.5,1.75,1.3,rz+3.3,-Math.PI/2);
      /* квартира отца */
      const fz=z0-21;box(.5,.05,.5,mat(0x6B5640),-6.8,.46,fz);box(.5,.5,.05,mat(0x6B5640),-6.8,.7,fz-.24);[[-.22,-.22],[.22,-.22],[-.22,.22],[.22,.22]].forEach(([a,b])=>box(.04,.46,.04,mat(0x6B5640),-6.8+a,.23,fz+b));
      box(.9,.6,.6,mat(0xC9B79A),-4.5,.3,fz+.6,true);textPlane(cnv(256,128,(g)=>{g.fillStyle="#F3EEE2";g.fillRect(0,0,256,128);g.fillStyle="#222";g.font="64px Caveat, cursive";g.fillText("96",90,84)}),.3,.15,-4.5,.45,fz+.91);
      textPlane(textCanvas("Квартира отца · август 2027","Закрыта больше года. Стул у стены. Коробка «96». Тетрадь найдена здесь.",{w:900,h:300,ts:40,bs:26,pad:30}),1.5,.5,-1.75,1.3,fz+.8,Math.PI/2);
      rope(-1.8,fz-1.5,-1.8,fz+1.6);
      pick("kv",4).forEach((o,i)=>pedestal(o,5.6-(i%2)*2.2,z0-5-Math.floor(i/2)*2.6));
    })();

    /* — Предметы: витрины рядами — */
    BOOK&&(function(){const h=H_.pr;const a=pick("pr",16);a.forEach((o,i)=>{const row=i%4,col=Math.floor(i/4);/* этап 11: правые витрины последнего ряда — на 1,4 м ближе к входу, подход к проёму в «Базу» (z −37,1…−39,3) свободен */
      pedestal(o,[-5.6,-2.8,2.8,5.6][row],h.z0-3.5-col*3.6+(col===3&&row>=2?1.4:0),"glass")});
      for(let i=0;i<4;i++){const sp=new T.Mesh(new T.ConeGeometry(.5,1.2,24,1,true),new T.MeshBasicMaterial({color:0xFFD08A,transparent:true,opacity:.05,side:T.DoubleSide,depthWrite:false}));sp.position.set([-5.6,-2.8,2.8,5.6][i],3.8,h.z0-9);S.add(sp)}})();

    /* — Идеи: белый куб с панелями — */
    BOOK&&(function(){const h=H_.id;IDEAS.forEach((it,i)=>{const side=i%2?1:-1;const k=Math.floor(i/2);const zz=h.z0-2.6-k*2.6;
      const c=textCanvas(it[0],it[1],{w:900,h:600,ts:52,bs:30,pad:56,bg:"#FFFFFF",fg:"#121417",fg2:"#3A3F45"});textPlane(c,2.1,1.4,side*(HW-.03),1.8,zz,side>0?-Math.PI/2:Math.PI/2,false)});
      const b=mat(0x2C2C2C);box(2.2,.45,.6,b,0,.22,h.cz,true);pick("id",3).forEach((o,i)=>pedestal(o,(i-1)*2.4,h.z1+3));})();

    /* — Святилище: восьмиугольник, одна вещь, стрелка идёт только под взглядом — */
    let clockHand=null,clockPos=null;
    BOOK&&(function(){const h=H_.sv;const r=5.6;let svN=0;for(let i=0;i<8;i++){const a=i/8*Math.PI*2+Math.PI/8;const x=Math.sin(a)*r,zz=h.cz+Math.cos(a)*r;if(Math.abs(x)<1.6&&Math.abs(zz-h.cz)>4)continue;
        if(!hsP_("sv")){const c=rothko(i*7919+3);const pp=pick_("sv",svN++);if(pp)imgOnto(c,pp.url);textPlane(c,1.3,1.9,x*.98,2.1,zz,Math.atan2(-x,-(zz-h.cz)),false)}}
      const pl=box(.7,1.05,.7,mat(0x0E0C0D),0,.52,h.cz,"ns");contact(0,h.cz,1.4,1.4);
      const face=new T.Mesh(new T.CylinderGeometry(.22,.22,.04,48),mat(0xF1EEE6));face.rotation.x=Math.PI/2;face.position.set(0,1.35,h.cz);S.add(face);
      const rim=new T.Mesh(new T.TorusGeometry(.22,.02,10,48),mat(0x222222));rim.position.set(0,1.35,h.cz+.005);S.add(rim);
      for(let i=0;i<12;i++){const t=new T.Mesh(new T.BoxGeometry(.012,.04,.01),mat(0x222222));const a=i/12*Math.PI*2;t.position.set(Math.sin(a)*.18,1.35+Math.cos(a)*.18,h.cz+.025);t.rotation.z=-a;S.add(t)}
      const hand=new T.Group();hand.position.set(0,1.35,h.cz+.03);const hm=new T.Mesh(new T.BoxGeometry(.006,.19,.004),mat(0xB0302A));hm.position.y=.08;hand.add(hm);S.add(hand);clockHand=hand;clockPos=new T.Vector3(0,1.35,h.cz);
      const st=new T.Mesh(new T.CylinderGeometry(.03,.03,.25,8),mat(0x222222));st.position.set(0,1.15,h.cz);S.add(st);
      const clk=opt.objs.find(o=>o.id==="o19")||opt.objs.find(o=>/секундн/i.test(o.name))||opt.objs.find(o=>/часы/i.test(o.name));if(clk)BUILTIN[clk.id]="sv";
      [pl,face,rim].forEach(m=>{m.userData.id=clk?clk.id:"";});if(clk){pl.userData.label=clk.name;pl.userData.n=clk.n;face.userData.label=clk.name;face.userData.n=clk.n;clickable.push(pl,face)}
      const sp=new T.SpotLight(0xFFE2B8,1.4,9,.35,.6,1.4);sp.position.set(0,4.4,h.cz+.4);sp.target.position.set(0,1.2,h.cz);S.add(sp);S.add(sp.target)})();

    /* — Двойники: экраны с журналами — */
    const screens=[];
    BOOK&&(function(){const h=H_.dv;const lines=[];Object.values(opt.book).filter(e=>e.v==="v1"||e.v==="v1pack").forEach(e=>e.seg.forEach(s=>{if(s.t)s.t.split(/\n|(?<=\.)\s/).forEach(l=>{if(l.trim())lines.push(l.trim())})}));
      const mk=(x,zz,ry,w,hh,title)=>{const c=document.createElement("canvas");c.width=1024;c.height=Math.round(1024*hh/w);const t=new T.CanvasTexture(c);const m=new T.Mesh(new T.PlaneGeometry(w,hh),new T.MeshBasicMaterial({map:t}));m.position.set(x,hh/2+.6,zz);m.rotation.y=ry;S.add(m);screens.push({c,t,title,off:Math.floor(Math.random()*lines.length)});return m};
      mk(-HW+.05,h.z0-5,Math.PI/2,4,2.2,"viktor-1 / журнал");mk(HW-.05,h.z0-5,-Math.PI/2,4,2.2,"пакет / контакты");mk(-HW+.05,h.z0-12,Math.PI/2,4,2.2,"две настройки");
      screens.forEach(s=>s.lines=lines);
      const port=(x,label,sub,go)=>{const c=textCanvas(label,sub,{w:600,h:900,ts:64,bs:30,pad:50,bg:"#0F1318",fg:"#E9EDF0",fg2:"#8FB4FF"});const m=textPlane(c,1.1,1.65,x,1.6,h.z1+.06);m.userData.go=go;m.userData.label=label+" · написать";clickable.push(m);const f=box(1.2,1.75,.06,mat(0x050608),x,1.6,h.z1+.02)};
      port(3.2,"Viktor-1","Рабочая копия, весна 2027. Сейчас — запись в базе. Нажмите, чтобы написать.","msgs:v1");port(5.6,"N · копия","Собрана из переписки. Чьей — не её. Нажмите, чтобы написать.","msgs:ncopy");
      pick("dv",4).forEach((o,i)=>pedestal(o,2.6+(i%2)*2.6,h.z0-4-Math.floor(i/2)*3,"dark"))})();
    function drawScreens(t){screens.forEach((s,i)=>{const g=s.c.getContext("2d"),W=s.c.width,H=s.c.height;g.fillStyle="#08100B";g.fillRect(0,0,W,H);g.fillStyle="#5F8569";g.font="26px JetBrains Mono, monospace";g.fillText("# "+s.title,30,44);
      g.fillStyle="#B6E3C3";g.font="30px JetBrains Mono, monospace";const n=Math.floor(H/44)-2;for(let k=0;k<n;k++){const l=s.lines[(s.off+k+Math.floor(t/1.4)+i*7)%s.lines.length]||"";g.fillText((l.length>52?l.slice(0,51)+"…":l),30,96+k*44)}s.t.needsUpdate=true})}

    /* — Отец: кабинет — */
    BOOK&&(function(){const h=H_.ot;const wood=mat(0x4A3727);
      box(1.8,.06,.9,wood,0,.8,h.z0-6,true);[[-.8,-.38],[.8,-.38],[-.8,.38],[.8,.38]].forEach(([a,b])=>box(.06,.8,.06,wood,a,.4,h.z0-6+b));contact(0,h.z0-6,2.4,1.4);
      const nb=opt.objs.find(o=>o.n===40&&/тетрад/i.test(o.name))||opt.objs.find(o=>/тетрад/i.test(o.name)&&o.h==="ot")||opt.objs.find(o=>/тетрад/i.test(o.name)&&opt.photo&&opt.photo(o.id));
      const book_=box(.42,.03,.3,mat(0x2F4F7F),0,.85,h.z0-6);const pg=box(.4,.012,.28,mat(0xF2EBD8),0,.872,h.z0-6);
      const gl=new T.Mesh(new T.BoxGeometry(.7,.36,.55),new T.MeshLambertMaterial({color:0xDDEEFF,transparent:true,opacity:.16}));gl.position.set(0,1.01,h.z0-6);S.add(gl);block(-.35,.35,h.z0-6.275,h.z0-5.725,1.19,"ns");/* этап 9: на стол встать можно, на стеклянный колпак с тетрадью — нет */
      if(nb){BUILTIN[nb.id]="ot";[book_,pg,gl].forEach(m=>{m.userData.id=nb.id;m.userData.label=nb.name;m.userData.n=nb.n});clickable.push(gl)}
      box(.5,.05,.5,wood,-HW+.6,.46,h.z0-9);box(.5,.5,.05,wood,-HW+.6,.7,h.z0-9-.24);/* стул у стены */
      box(.4,2.6,2.6,mat(0x3A2A1C),HW-.2,1.3,h.z0-4,true);for(let s=0;s<4;s++)for(let b=0;b<9;b++)box(.25,.32+Math.random()*.1,.07+Math.random()*.05,mat(new T.Color().setHSL(Math.random(),.25,.3)),HW-.3,.5+s*.6,h.z0-5.1+b*.26);
      box(1.4,1.8,.6,mat(0x6A5440),-HW+.7,.9,h.z0-12,true);const door=box(.62,.8,.03,mat(0x7D6650),-HW+1.05,1.3,h.z0-11.68);door.rotation.y=.25;
      box(1.5,.9,.6,wood,HW-.8,.45,h.z0-11,true);for(let i=0;i<6;i++)cyl(.15,.11,.08,mat(0xF4F1EA),HW-1.3+(i%3)*.38,.95+Math.floor(i/3)*.1,h.z0-11);
      const win=textPlane(cnv(256,384,(g)=>{const gr=g.createLinearGradient(0,0,0,384);gr.addColorStop(0,"#DCE6EE");gr.addColorStop(1,"#F7EBD2");g.fillStyle=gr;g.fillRect(0,0,256,384);g.fillStyle="#3B3329";g.fillRect(124,0,8,384);g.fillRect(0,190,256,8)}),1.2,1.8,4.6,2,h.z1+.04);
      cyl(.18,.18,.04,mat(0x111111),2.6,.86,h.z0-6.2);box(.5,.08,.4,mat(0x5C3B22),2.6,.8,h.z0-6.2,true);box(.04,.8,.04,wood,2.6,.4,h.z0-6.2);
      textPlane(textCanvas("Трофимов и Елизаров","Он поставил своего. Сложно. Красиво. Сам себе не верит. Дослушал до конца.",{w:800,h:360,ts:40,bs:26,pad:30}),.9,.4,2.6,1.25,h.z0-5.9);
      pick("ot",3).forEach((o,i)=>pedestal(o,-3+i*3,h.z1+3))})();

    /* — Семья: гостиная — */
    BOOK&&(function(){const h=H_.se;const fab=mat(0x6B7A86),wood=mat(0x6E5038);
      const rug=new T.Mesh(new T.PlaneGeometry(4.2,3),mat(0xffffff,{map:new T.CanvasTexture(cnv(512,384,(g,w,hh)=>{g.fillStyle="#6E2E2A";g.fillRect(0,0,w,hh);g.strokeStyle="#C9A26A";g.lineWidth=10;g.strokeRect(22,22,w-44,hh-44);g.lineWidth=3;g.strokeRect(44,44,w-88,hh-88);g.fillStyle="#2E3A5C";for(let i=0;i<5;i++){g.beginPath();g.ellipse(w/2,hh/2,180-i*34,120-i*22,0,0,7);g.globalAlpha=.25;g.fill()}g.globalAlpha=1;noise(g,w,hh,16)}))}));rug.rotation.x=-Math.PI/2;rug.position.set(0,.014,h.cz);S.add(rug);
      box(2.6,.45,.9,fab,0,.22,h.cz-2.2,true);box(2.6,.55,.2,fab,0,.6,h.cz-2.6,true);box(.2,.6,.9,fab,-1.3,.3,h.cz-2.2,true);box(.2,.6,.9,fab,1.3,.3,h.cz-2.2,true);
      box(1.3,.42,.7,wood,0,.21,h.cz,true);
      [[-.3,0],[.1,.15],[.35,-.1]].forEach(([a,b],i)=>{cyl(.045,.04,.1,mat([0xF2F2EE,0xD9C26A,0x9AB8D6][i]),a,.47,h.cz+b)});
      cyl(.18,.18,.12,mat(0xF6EAD8),-.1,.48,h.cz-.2);for(let i=0;i<16;i++){const a=i/16*Math.PI*2;const c=cyl(.006,.006,.07,mat(0xFFB7C5),-.1+Math.sin(a)*.13,.58,h.cz-.2+Math.cos(a)*.13,6);const fl=new T.Mesh(new T.SphereGeometry(.012,8,8),new T.MeshBasicMaterial({color:0xFFC870}));fl.position.set(c.position.x,.63,c.position.z);S.add(fl);anim.push(t=>{fl.scale.setScalar(.8+Math.sin(t*9+i)*.25)})}
      if(!hsP_("se"))for(let i=0;i<6;i++){const x=-HW+.03,zz=h.z0-3-i*1.6;const c=painting(i*104729+17,384,288);{const pp=pick_("se",i);if(pp)imgOnto(c,pp.url)}box(.04,.8,1.02,mat(0x2B2018),x+.02,1.8+(i%2)*.3,zz);textPlane(c,.9,.68,x+.05,1.8+(i%2)*.3,zz,Math.PI/2,false)}
      box(1.6,.9,.08,mat(0x111111),HW-.06,1.4,h.cz,false).rotation.y=0;
      pick("se",6).forEach((o,i)=>pedestal(o,4.2+(i%2)*1.8,h.z0-3-Math.floor(i/2)*3.4))})();

    /* — N: выставка — */
    BOOK&&H_.n&&(function(){const h=H_.n;const lines=[];Object.values(opt.book).filter(e=>e.v==="n").forEach(e=>e.seg.forEach(s=>{if(s.t)s.t.split("\n").forEach(l=>{if(l.length>12&&l.length<90)lines.push(l)})}));
      for(let r=0;r<3;r++)for(let c=0;c<6;c++){const l=lines[(r*6+c)*3%Math.max(1,lines.length)]||"";const cv=cnv(300,400,(g,w,hh)=>{g.fillStyle="#F7F3EA";g.fillRect(0,0,w,hh);g.fillStyle="#2E3A70";g.font="26px Caveat, cursive";const ws=l.split(" ");let line="",y=50;ws.forEach(wd=>{const t=line?line+" "+wd:wd;if(g.measureText(t).width>w-40){g.fillText(line,20,y);y+=34;line=wd}else line=t});g.fillText(line,20,y);noise(g,w,hh,8)});
        textPlane(cv,.45,.6,-HW+.03,1.2+r*.75,h.z0-3-c*.62,Math.PI/2,false)}
      const lb=cnv(1024,512,(g,w,hh)=>{g.fillStyle="#F8F8F2";g.fillRect(0,0,w,hh);for(let i=0;i<8;i++){const x=24+(i%4)*250,y=24+Math.floor(i/4)*240;g.fillStyle="#1E1F21";g.fillRect(x,y,230,220);g.fillStyle="#ECE8DF";g.font="22px Literata, serif";const l=lines[i*5%Math.max(1,lines.length)]||"";const ws=l.split(" ");let line="",yy=y+40;ws.forEach(wd=>{const t=line?line+" "+wd:wd;if(g.measureText(t).width>200){g.fillText(line,x+14,yy);yy+=28;line=wd}else line=t});g.fillText(line,x+14,yy);g.fillStyle="#D9A441";g.font="14px monospace";g.fillText(String(i+1).padStart(2,"0")+"A ▸",x+14,y+206)}});
      const lbm=textPlane(lb,4,2,HW-.05,1.7,h.cz,-Math.PI/2);
      box(2.4,.45,.6,mat(0x2C2C2C),0,.22,h.cz,true);
      pick("n",6).forEach((o,i)=>pedestal(o,-2.4+(i%3)*2.4,h.z0-3.4-Math.floor(i/3)*(h.D-7)))})();

    /* — Клуб: табло прогнозов, станция — */
    const leds=[];
    BOOK&&(function(){const h=H_.kl;
      const board=textCanvas("Прогнозы · среда","Три полные копии умерших близких каждому — через 2–3 года · вероятность 0,35 · Условные 90% переноса — через 5–10 лет · 0,12 · Ответ «Океана» — 1–5 минут · 0,9 · Слово «любое» — не проверено",{w:1200,h:640,ts:60,bs:34,pad:50,bg:"#0E1A2A",fg:"#E9F0F8",fg2:"#9EC2F2",font:"JetBrains Mono, monospace"});
      textPlane(board,4.4,2.35,-4.6,2.2,h.z1+.05);
      const rate=textCanvas("Рейтинг прогнозистов","1 Джон 0,112 · 2 Роман 0,148 · 3 Сергей 0,171 · 4 Anton 0,188 · 5 Джош 0,209 · — Viktor: 0 прогнозов",{w:900,h:600,ts:48,bs:32,pad:40,bg:"#FFFFFF",fg:"#14181D",font:"Golos Text, sans-serif"});
      textPlane(rate,2.4,1.6,-HW+.04,1.8,h.cz,Math.PI/2);
      box(.7,2,.9,mat(0x1A1D21),HW-.6,1,h.cz,true);for(let i=0;i<18;i++){const l=new T.Mesh(new T.BoxGeometry(.02,.02,.02),new T.MeshBasicMaterial({color:0x4CFF8A}));l.position.set(HW-.94,.3+i*.09,h.cz-.3+(i%3)*.12);S.add(l);leds.push(l)}
      textPlane(textCanvas("Домашняя станция","Ночью в пуле кружка. Основание: анкета, отложенная часть, дозаполнена в среду.",{w:800,h:360,ts:40,bs:26,pad:30}),.9,.4,HW-.96,2.25,h.cz,-Math.PI/2);
      box(4,.05,1.2,mat(0xDADDE0),0,.76,h.cz,true);for(let i=0;i<4;i++){box(.34,.02,.24,mat(0x2a2c30),-1.5+i,.79,h.cz);const s=textPlane(cnv(64,48,(g)=>{g.fillStyle="#1E3A5F";g.fillRect(0,0,64,48)}),.32,.2,-1.5+i,.9,h.cz-.12);s.rotation.x=-.3}
      pick("kl",4).forEach((o,i)=>pedestal(o,-5.4+(i%2)*2.2,h.z0-3.5-Math.floor(i/2)*3))})();

    /* — Красота: Большая галерея → супермаркет — */
    BOOK&&(function(){const h=H_.kr;const L=h.D;let krN=0;const pal=[0x6b8fb0,0xb06b4a,0xd2b84a,0x7a9b6a,0x9a6a9b,0x4a6a8a,0xc94a3a,0xe0d6c0];
      const sky=new T.Mesh(new T.PlaneGeometry(3,L*.55),new T.MeshBasicMaterial({color:0xF6F2E8}));sky.rotation.x=Math.PI/2;sky.position.set(0,h.H-.02,h.z0-L*.28);S.add(sky);
      const gold=mat(0x8F7032);
      for(let i=0;i<7;i++){const zz=h.z0-3-i*4.2;const t=0;
        if(t<.5){if(!hsP_("kr"))[-1,1].forEach(s=>{const ph=1.6+((i*3+s+5)%4)*.35;const c=painting(i*7907+s*31+11);const pp=pick_("kr",krN++);if(pp)imgOnto(c,pp.url);const fr=box(.08,ph+.24,(ph+.24)*1.33,gold,s*(HW-.06),2.6,zz);textPlane(c,ph*1.33,ph,s*(HW-.11),2.6,zz,s>0?-Math.PI/2:Math.PI/2,false);
            textPlane(plaqueCanvas(pp?pp.title:"Без названия · вид "+(i+1),"залы галереи"),.36,.14,s*(HW-.1),1.2,zz+(ph*.67+.3),s>0?-Math.PI/2:Math.PI/2)});
          if(i%2===0&&i<6){box(1.6,.42,.5,mat(0x6E1C22),0,.21,zz,true);contact(0,zz,2,1)}}
        else{[-1,1].forEach(s=>{for(let k=0;k<5;k++){box(.7,.035,3.8,mat(0xC9CCCF),s*(HW-.45),.35+k*.5,zz);for(let j=0;j<7;j++){const hh=.18+((i+j+k)%3)*.08;box(.22,hh,.22,mat(pal[(i*3+j+k+(s>0?2:0))%8]),s*(HW-.45),.37+k*.5+hh/2,zz-1.6+j*.52)}}
            box(.06,2.8,3.9,mat(0xB9BCC0),s*(HW-.06),1.4,zz)});
          const strip=new T.Mesh(new T.BoxGeometry(.25,.04,3.6),new T.MeshBasicMaterial({color:0xF4F8FF}));strip.position.set(0,h.H-.6,zz);S.add(strip)}}
      const cz=h.z1+3;
      pick("kr",6).forEach((o,i)=>pedestal(o,(i%2?1:-1)*(2.4+(Math.floor(i/2)%2)*1.4),cz+1.2+Math.floor(i/2)*1.5))})();

    surf.forEach(bake);
    /* ---------- этап 12: оформление залов — материалы поверхностей и картины. Цвет — сразу; картинки — лениво (зал и соседние), вдали освобождаются ---------- */
    const HSG={},HSP=[],HSF={};let HSG_=null;
    (function hsInit(){if(!BOOK||!Object.keys(HS).length)return;const H_I={};HALLZ.forEach((h,i)=>{if(!(h.k in H_I))H_I[h.k]=i});
      Object.keys(HS).forEach(k=>{const hi=H_I[k];if(hi==null)return;const h=HALLZ[hi],side=!!h.side,f=side?[1,0]:[0,-1],R=[-f[1],f[0]],cx=side?h.cx:0,cz=h.cz,hx=side?(h.x1-h.x0)/2:HW,hz=h.D/2;
        const ext=d=>Math.abs(d[0])*hx+Math.abs(d[1])*hz;
        const wallF=d=>{const e=ext(d),ua=[-d[1],d[0]],L=2*ext(ua),c=[cx+d[0]*e,cz+d[1]*e];return {o:[c[0]-ua[0]*L/2,0,c[1]-ua[1]*L/2],ua:[ua[0],0,ua[1]],va:[0,1,0],L,Lv:h.H,n:[-d[0],-d[1]],d,c}};
        const Lr=2*ext(R),Lf=2*ext(f),fo=[cx-R[0]*Lr/2-f[0]*Lf/2,0,cz-R[1]*Lr/2-f[1]*Lf/2],flF={o:fo,ua:[R[0],0,R[1]],va:[f[0],0,f[1]],L:Lr,Lv:Lf};
        HSF[k]={hi,h,W:{n:wallF(f),s:wallF([-f[0],-f[1]]),e:wallF(R),w:wallF([-R[0],-R[1]])},floor:flF,ceil:flF}});
      const v=new T.Vector3();
      HSS.forEach(sl=>{const F=HSF[sl.k];if(!F)return;const me=sl.mesh,g=me.geometry;me.updateMatrixWorld(true);
        if(sl.face>=0){const G=g.groups[sl.face]||(g.userData.hsG&&g.userData.hsG[sl.face]);if(!g.userData.hsG)g.userData.hsG=g.groups.map(x=>({start:x.start,count:x.count}));const GG=g.userData.hsG[sl.face];
          const ix=g.index.array,set=new Set();for(let q=GG.start;q<GG.start+GG.count;q++)set.add(ix[q]);sl.vs=[...set]}
        /* стена: ближайшая из четырёх (по центру поверхности) */
        if(sl.part==="wall"){const pos=g.attributes.position;let ax=0,az=0,n=0;const each=sl.vs||Array.from({length:pos.count},(_,q)=>q);each.forEach(q=>{v.fromBufferAttribute(pos,q).applyMatrix4(me.matrixWorld);ax+=v.x;az+=v.z;n++});ax/=n;az/=n;
          let best=null,bd=1e9;Object.values(F.W).forEach(W=>{const dd=Math.abs((ax-W.c[0])*W.d[0]+(az-W.c[1])*W.d[1]);if(dd<bd){bd=dd;best=W}});sl.F=best}
        else sl.F=F[sl.part];
        const key=sl.k+"|"+sl.part;if(!HSG[key]){const def=HS[sl.k][sl.part];HSG[key]={k:sl.k,part:sl.part,def,mat:bmat({color:new T.Color(def.color||"#FFFFFF")}),slots:[],state:def.img?"wait":"none",tex:null,gen:0}}
        HSG[key].slots.push(sl);if(!me.userData.hsOrig)me.userData.hsOrig=Array.isArray(me.material)?me.material[0]:me.material});
      /* цвет без картинки и до её загрузки — сразу */
      Object.values(HSG).forEach(G=>{if(G.def.color)G.slots.forEach(sl=>hsSet(sl,G.mat))});
      /* картины */
      Object.keys(HS).forEach(k=>{const F=HSF[k];if(!F||!HS[k].paintings)return;
        if(!HSG_){HSG_={box:new T.BoxGeometry(1,1,1),pl:new T.PlaneGeometry(1,1),frame:mat(0x24201C)}}
        const I_=hallInfo(opt.branches||[])[k]||{},DRS=I_.doorsAll||I_.doors||{};
        HS[k].paintings.forEach((p,j)=>{const W=F.W[p.wall]||F.W.n,H=F.h.H,L=W.L,ft=hsFit(p,L,H,DRS[p.wall]),w=ft.w,hh=ft.h,u=ft.u,y=ft.y,al=L/2+u;
          const g=new T.Group();g.position.set(W.o[0]+W.ua[0]*al+W.n[0]*.04,y,W.o[2]+W.ua[2]*al+W.n[1]*.04);g.rotation.y=Math.atan2(W.n[0],W.n[1]);
          const fr=new T.Mesh(HSG_.box,HSG_.frame);fr.position.z=-.018;g.add(fr);const imat=new T.MeshBasicMaterial({color:0xE6E1D8}),im=new T.Mesh(HSG_.pl,imat);im.position.z=.006;g.add(im);
          const P={k,j,p,g,fr,im,imat,hi:F.hi,max:[w,hh],asp:w/hh,state:"wait",tex:null,ct:null,pt:null,pq:null,gen:0,on:false};
          if(p.title){const pmat=new T.MeshBasicMaterial({color:0xF4F2EC}),pq=new T.Mesh(HSG_.pl,pmat);pq.scale.set(.4,.155,1);g.add(pq);P.pq=pq;P.pmat=pmat}
          im.userData.photo={src:p.img,caption:p.title||"Картина"};im.userData.label=p.title||"Картина";g.visible=false;S.add(g);hsSize(P);HSP.push(P)})})})();
    /* материал поверхности: у плоскостей — целиком; у перегородок (коробки) — только своя сторона (+z — зал до перегородки, −z — следующий) */
    function hsSet(sl,m){const me=sl.mesh;if(sl.face<0){me.material=m;return}
      if(!Array.isArray(me.material)){const o=me.material,g=me.geometry,G=g.userData.hsG||g.groups.map(x=>({start:x.start,count:x.count}));g.userData.hsG=G;
        if(G.length===6){g.clearGroups();g.addGroup(G[0].start,G[0].count+G[1].count+G[2].count+G[3].count,0);g.addGroup(G[4].start,G[4].count,1);g.addGroup(G[5].start,G[5].count,2)}me.material=[o,o,o]}
      me.material[sl.face===4?1:2]=m}
    /* UV по мировым координатам поверхности: «растянуть» — на всю стену (пол, потолок), «повторять» — плитка 2 м, высота по пропорции картинки */
    function hsUV(sl,mode,tw,th){const g=sl.mesh.geometry,uv=g.attributes.uv,pos=g.attributes.position,F=sl.F;if(!g.userData.uv0)g.userData.uv0=Float32Array.from(uv.array);
      const mw=sl.mesh.matrixWorld,v=new T.Vector3(),one=q=>{v.fromBufferAttribute(pos,q).applyMatrix4(mw);const dx=v.x-F.o[0],dy=v.y-F.o[1],dz=v.z-F.o[2];
        const a=dx*F.ua[0]+dy*F.ua[1]+dz*F.ua[2],b=dx*F.va[0]+dy*F.va[1]+dz*F.va[2];uv.setXY(q,mode==="stretch"?a/F.L:a/tw,mode==="stretch"?b/F.Lv:b/th)};
      if(sl.vs)sl.vs.forEach(one);else for(let q=0;q<uv.count;q++)one(q);uv.needsUpdate=true}
    function hsUV0(sl){const g=sl.mesh.geometry,u0=g.userData.uv0;if(!u0)return;const uv=g.attributes.uv,one=q=>uv.setXY(q,u0[q*2],u0[q*2+1]);if(sl.vs)sl.vs.forEach(one);else for(let q=0;q<uv.count;q++)one(q);uv.needsUpdate=true}
    const hsMax=()=>(lite||coarse.matches)?1024:2048;
    function hsLoad(G){if(!G.def.img||G.state!=="wait")return;const gen=++G.gen;G.state="loading";
      wLoadTex(G.def.img,hsMax(),(t,iw,ih)=>{if(G.gen!==gen||stopped){wDrop(t);return}if(!t){G.state="fail";return}
        const mode=G.def.mode==="stretch"?"stretch":"tile",tw=2,th=tw*ih/iw;t.wrapS=t.wrapT=mode==="tile"?T.RepeatWrapping:T.ClampToEdgeWrapping;
        G.slots.forEach(sl=>{hsUV(sl,mode,tw,th);hsSet(sl,G.mat)});G.tex=t;G.mat.map=t;G.mat.color.set(0xFFFFFF);G.mat.needsUpdate=true;G.state="ok";G.px=t.__px})}
    function hsDrop(G){G.gen++;if(G.state!=="ok"&&G.state!=="loading")return;wDrop(G.tex);G.tex=null;G.mat.map=null;G.mat.color.set(G.def.color||"#FFFFFF");G.mat.needsUpdate=true;
      G.slots.forEach(sl=>{hsUV0(sl);if(!G.def.color)hsSet(sl,sl.mesh.userData.hsOrig)});G.state="wait"}
    function hsSize(P){let pw=P.max[0],ph=P.max[1];const a=P.asp;if(pw/ph>a)pw=ph*a;else ph=pw/a;P.im.scale.set(pw,ph,1);P.fr.scale.set(pw+.08,ph+.08,.035);
      if(P.pq){const below=P.g.position.y-ph/2-.2>.35;P.pq.position.set(below?0:pw/2+.26,below?-ph/2-.17:-ph/2+.08,.01)}P.size=[+pw.toFixed(3),+ph.toFixed(3)]}
    function hsOn(P){P.on=true;P.g.visible=true;if(clickable.indexOf(P.im)<0)clickable.push(P.im);
      if(!P.ct){P.ct=new T.CanvasTexture(wCard(P.p.title||"Картина"));WTEX.add(P.ct)}if(!P.tex){P.imat.map=P.ct;P.imat.color.set(0xFFFFFF);P.imat.needsUpdate=true}
      if(P.pq&&!P.pt){P.pt=new T.CanvasTexture(plaqueCanvas(P.p.title.length>46?P.p.title.slice(0,44)+"…":P.p.title,"",false));WTEX.add(P.pt);P.pmat.map=P.pt;P.pmat.color.set(0xFFFFFF);P.pmat.needsUpdate=true}
      if(P.state!=="wait")return;const gen=++P.gen;P.state="loading";
      wLoadTex(P.p.img,(lite||coarse.matches)?1024:(P.max[0]>2.5?2048:1024),(t,iw,ih)=>{if(P.gen!==gen||!P.on||stopped){wDrop(t);return}if(!t){P.state="fail";return}
        P.tex=t;P.asp=iw/ih;P.imat.map=t;P.imat.needsUpdate=true;P.state="ok";hsSize(P)})}
    function hsOff(P){P.on=false;P.gen++;P.g.visible=false;const i=clickable.indexOf(P.im);if(i>=0)clickable.splice(i,1);[P.tex,P.ct,P.pt].forEach(wDrop);P.tex=P.ct=P.pt=null;
      P.imat.map=null;P.imat.color.set(0xE6E1D8);P.imat.needsUpdate=true;if(P.pmat){P.pmat.map=null;P.pmat.needsUpdate=true}P.state="wait"}
    function hsStep(hi){if(hi===hsStep.h||(!HSP.length&&!Object.keys(HSG).length))return;hsStep.h=hi;const near=j=>j===hi||seen(j,hi);
      Object.values(HSG).forEach(G=>{const j=HSF[G.k].hi;if(near(j))hsLoad(G);else hsDrop(G)});HSP.forEach(P=>{if(near(P.hi)){if(!P.on)hsOn(P)}else if(P.on)hsOff(P)})}
    stopFns.push(()=>{Object.values(HSG).forEach(G=>{wDrop(G.tex);G.mat.dispose()});HSP.forEach(P=>{[P.tex,P.ct,P.pt].forEach(wDrop);P.imat.dispose();if(P.pmat)P.pmat.dispose()});if(HSG_){HSG_.box.dispose();HSG_.pl.dispose();HSG_.frame.dispose()}});

    /* ---------- фигура посетителя: коробочный человечек со своей кепкой и бейджем ---------- */
    /* фигура — общий набор (этап 6Б): тот же строитель рисует превью в панели персонажа */
    const FK=figKit(T,shadowTex),FG=FK.FG,FM=FK.FM,figure=FK.figure;
    /* анимация: размах рук и ног от скорости, стойка на месте, поза прыжка */
    function animFig(g,dt,speed,air,t){const f=g.userData.fig,k=1-Math.exp(-dt*14);
      f.ph+=dt*speed*3.3;const amp=(reduce?.25:.62)*Math.min(1.35,speed/2.6);f.sw+=(amp-f.sw)*k;f.air+=((air?1:0)-f.air)*k;
      const s=Math.sin(f.ph)*f.sw,a=f.air*(reduce?.4:1);
      f.legL.rotation.x=s*(1-a)+.55*a;f.legR.rotation.x=-s*(1-a)-.25*a;
      f.armL.rotation.x=-s*.9*(1-a)+2.5*a;f.armR.rotation.x=s*.9*(1-a)+2.5*a;f.armL.rotation.z=-.06-.25*a;f.armR.rotation.z=.06+.25*a;
      f.body.rotation.x=-.12*Math.min(1,speed/5)*(reduce?0:1);
      f.body.position.y=(!reduce&&speed<.15&&!air)?Math.sin(t*2.1)*.008:0;f.head.rotation.y=0}
    /* жесты поверх ходьбы (этап 3): «сесть» — на пол, ноги вперёд, руки на коленях; «помахать» — правая рука над головой */
    function poseFig(g,dt,ge,t){const f=g.userData.fig,k=1-Math.exp(-dt*9),Lr=(a,b,x)=>a+(b-a)*x;
      f.gs=(f.gs||0)+((ge==="sit"?1:0)-(f.gs||0))*k;f.gw=(f.gw||0)+((ge==="wave"?1:0)-(f.gw||0))*k;
      if(f.gs<.002)f.gs=0;if(f.gw<.002)f.gw=0;const s=f.gs,w=f.gw;f.head.rotation.z=.09*w;if(!s&&!w)return;
      if(s){f.body.position.y=Lr(f.body.position.y,-.5,s);f.body.rotation.x=Lr(f.body.rotation.x,.1,s);
        f.legL.rotation.x=Lr(f.legL.rotation.x,1.45,s);f.legR.rotation.x=Lr(f.legR.rotation.x,1.45,s);
        f.armL.rotation.x=Lr(f.armL.rotation.x,.6,s);f.armR.rotation.x=Lr(f.armR.rotation.x,.6,s)}
      if(w){f.armR.rotation.x=Lr(f.armR.rotation.x,0,w);f.armR.rotation.z=Lr(f.armR.rotation.z,2.65+Math.sin(t*9)*(reduce?.1:.32),w)}}

    /* ---------- этап 40–42: реалистичные люди (Microsoft Rocketbox, лицензия MIT — vendor/av/LICENSE.txt). Модели FBX и движения грузятся лениво, без занавеса:
       пока грузятся — видна прежняя фигура; кубическая фигура остаётся невидимым каркасом (логика боя, предметы) и запасным видом.
       Этап 42: человек собирается из частей — одежда (тело одной модели) + голова (лицо и волосы другой) на одном скелете + форма лица костями
       (глаза, брови, нос, рот, губы, скулы, челюсть, размер головы). Строка облика «тело.голова.лицо» (лицо — 10 шестнадцатеричных цифр, 8 — как есть)
       уходит другим посетителям в поле av присутствия ---------- */
    window.__MZ_AVD=AVD;
    /* форма лица: кости лицевого скелета Rocketbox. mv — сдвиг (см модели: x наружу от середины, y вверх, z вперёд), sc — масштаб; на шаг ±7 */
    const FACE=[{k:"eyeS",n:"Глаза: размер",b:["Bip01_REye","Bip01_LEye"],sc:.16},
      {k:"eyeX",n:"Глаза: посадка",b:["Bip01_REye","Bip01_LEye","Bip01_REyeBlinkTop","Bip01_LEyeBlinkTop","Bip01_REyeBlinkBottom","Bip01_LEyeBlinkBottom"],mv:[.45,0,0]},
      {k:"brow",n:"Брови: высота",b:["Bip01_RInnerEyebrow","Bip01_LInnerEyebrow","Bip01_MMiddleEyebrow","Bip01_ROuterEyebrow","Bip01_LOuterEyebrow"],mv:[0,.7,0]},
      {k:"nose",n:"Нос: размер",b:["Bip01_MNose"],sc:.3},
      {k:"mouth",n:"Рот: ширина",b:["Bip01_RMouthCorner","Bip01_LMouthCorner"],mv:[.6,0,0]},
      {k:"lips",n:"Губы: полнота",b:["Bip01_MUpperLip","Bip01_MBottomLip","Bip01_RUpperlip","Bip01_LUpperlip"],sc:.35},
      {k:"cheek",n:"Скулы",b:["Bip01_RCheek","Bip01_LCheek"],mv:[.7,0,.2]},
      {k:"jaw",n:"Челюсть: ширина",b:["Bip01_RMasseter","Bip01_LMasseter"],mv:[.9,0,0]},
      {k:"chin",n:"Подбородок",b:["Bip01_MJaw"],mv:[0,-.5,.4]},
      {k:"head",n:"Голова: размер",b:["Bip01_Head"],sc:.07}];
    /* разбор строки облика: «m08» (старый вид), «тело.голова» или «тело.голова.лицо» */
    function avSpec(s){if(typeof s!=="string")return null;const p=s.split(".");const b=p[0],h=p[1]||p[0],f=p[2]||"";
      if(!AVD[b]||!AVD[h]||AVD[b].s!==AVD[h].s||!/^[0-9a-f]{0,10}$/.test(f))return null;
      const fv=FACE.map((_,i)=>{const c=f[i];return c?parseInt(c,16):8});return {b,h,f:fv,key:b+"."+h+"."+fv.map(v=>v.toString(16)).join(""),s:AVD[b].s}}
    /* этап 56: подушка — пухлая коробка: края тоньше середины, углы скруглены */
    let PILG=null;function pilGeo(){if(PILG)return PILG;const g=new T.BoxGeometry(1,1,1,10,4,10),p=g.attributes.position;
      for(let i=0;i<p.count;i++){const x=p.getX(i)*2,y=p.getY(i),z=p.getZ(i)*2,ex=1-x*x,ez=1-z*z,k=Math.max(.12,Math.pow(Math.max(0,ex*ez),.45));p.setY(i,y*k);
        const cr=Math.max(0,Math.abs(x)-.75)*Math.max(0,Math.abs(z)-.75)*4;p.setX(i,p.getX(i)*(1-cr*.25));p.setZ(i,p.getZ(i)*(1-cr*.25))}
      g.computeVertexNormals();PILG=g;return g}
    const sitV=new T.Vector3(),sitV2=new T.Vector3();const HUM={on:!/[?&]av=0/.test(location.search)&&(()=>{try{return localStorage.getItem("cv2_mz_vis")!=="cube"}catch(e){return true}})(),p:null,clips:null,fbx:{},src:{},list:[],S:.0096,SIT_DROP:.44,TAKE:.95,THROW:.62,LID:+((/[?&]lid=(-?[\d.]+)/.exec(location.search)||[0,-.9])[1]),LIDAX:((/[?&]lax=([xyz])/.exec(location.search)||[0,"z"])[1]==="x"?[1,0,0]:(/[?&]lax=([xyz])/.exec(location.search)||[0,"z"])[1]==="y"?[0,1,0]:[0,0,1]),CURL:+((/[?&]curl=(-?[\d.]+)/.exec(location.search)||[0,.8])[1]),THIGH:(/[?&]th=(-?[\d.]+)/.exec(location.search)||[0,0])[1]*1,FPS:15};
    function humScript(u){return new Promise((ok,no)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
    function humBoot(){if(HUM.p)return HUM.p;HUM.p=(async()=>{
      if(!window.fflate)await humScript("vendor/fflate.min.js?v=1");if(!T.FBXLoader)await humScript("vendor/FBXLoader.js?v=1");if(!T.SkeletonUtils)await humScript("vendor/SkeletonUtils.js?v=1");
      const J=await (await fetch("vendor/av/anims.json?v=2")).json();HUM.clips={};
      Object.keys(J).forEach(k=>{const c=J[k];HUM.clips[k]=new T.AnimationClip(k,c.d,c.tr.map(tr=>{const ps=/\.position$/.test(tr.n),st=ps?3:4,n=tr.v.length/st,ts=new Float32Array(n);for(let i=0;i<n;i++)ts[i]=Math.min(c.d,i/HUM.FPS);
        return ps?new T.VectorKeyframeTrack(tr.n,ts,tr.v):new T.QuaternionKeyframeTrack(tr.n,ts,tr.v)}))})})();return HUM.p}
    /* один файл FBX на модель (у «Виталия» и «m01» он общий), материалы — свои у каждой части */
    function humFbx(f){if(HUM.fbx[f])return HUM.fbx[f];HUM.fbx[f]=humBoot().then(()=>new Promise((ok,no)=>{const LM=new T.LoadingManager();LM.addHandler(/\.tga$/i,{load:()=>new T.Texture()});
      new T.FBXLoader(LM).load("vendor/av/"+f+".fbx?v=1",obj=>{const lights=[];obj.traverse(o=>{if(o.isLight)lights.push(o);if(o.isMesh)o.frustumCulled=false});lights.forEach(l=>l.parent&&l.parent.remove(l));ok(obj)},undefined,no)}));return HUM.fbx[f]}
    function humSrc(key){const D=AVD[key];if(!D)return Promise.reject(new Error("avatar"));if(HUM.src[key])return HUM.src[key];
      HUM.src[key]=humFbx(D.f).then(raw=>{const obj=T.SkeletonUtils.clone(raw),tl=new T.TextureLoader(),tx=n=>{const t=tl.load("vendor/av/"+n);t.anisotropy=4;return t};
        const M={body:new T.MeshPhongMaterial({map:tx(D.body||D.t+"_body_color.jpg"),normalMap:tx(D.t+"_body_normal.jpg"),shininess:6,specular:0x161616,skinning:true}),
          head:new T.MeshPhongMaterial({map:tx(D.head||D.t+"_head_color.jpg"),normalMap:tx(D.t+"_head_normal.jpg"),shininess:10,specular:0x1c1c1c,skinning:true})};
        if(D.op)M.op=new T.MeshPhongMaterial({map:tx((D.opx||D.t+"_opacity_color.png")+"?v=2"),alphaTest:.5,side:T.DoubleSide,shininess:4,specular:0x101010,skinning:true});
        M.body.userData.part="body";M.head.userData.part="head";if(M.op)M.op.userData.part="head";
        obj.traverse(o=>{if(!o.isMesh)return;const ms=(Array.isArray(o.material)?o.material:[o.material]).map(m=>{const n=(m.name||"").toLowerCase();return n.indexOf("head")>=0?M.head:n.indexOf("opacity")>=0?(M.op||M.head):M.body});
          o.material=ms.length>1?ms:ms[0]});obj.userData.M=M;return obj});return HUM.src[key]}
    /* геометрия с теми же буферами, но только с группами нужной части (тело / голова) */
    function humPart(mesh,part){const g0=mesh.geometry,ms=Array.isArray(mesh.material)?mesh.material:[mesh.material],g=new T.BufferGeometry();
      Object.keys(g0.attributes).forEach(n=>g.setAttribute(n,g0.attributes[n]));g.setIndex(g0.index);
      const gr=g0.groups.length?g0.groups:[{start:0,count:g0.index?g0.index.count:g0.attributes.position.count,materialIndex:0}];
      gr.forEach(x=>{const m=ms[x.materialIndex||0];if(m&&m.userData.part===part)g.addGroup(x.start,x.count,x.materialIndex||0)});g.boundingSphere=g0.boundingSphere;return g}
    /* собрать человека по строке облика: тело — клон модели одежды, голова — меш другой модели, привязанный к тому же скелету */
    function humBuild(sp){return Promise.all([humSrc(sp.b),humSrc(sp.h)]).then(([sb,sh])=>{const inst=T.SkeletonUtils.clone(sb);
      if(sp.h!==sp.b){const bones={};inst.traverse(o=>{if(o.isBone)bones[o.name]=o});const hm=[];sh.traverse(o=>{if(o.isSkinnedMesh)hm.push(o)});
        inst.traverse(o=>{if(o.isSkinnedMesh&&!o.userData.headPart){o.geometry=humPart(o,"body")}});
        hm.forEach(src=>{const g=humPart(src,"head");if(!g.groups.length)return;const m=new T.SkinnedMesh(g,src.material);m.frustumCulled=false;m.userData.headPart=true;
          const sk=new T.Skeleton(src.skeleton.bones.map(b=>bones[b.name]||b),src.skeleton.boneInverses.map(x=>x.clone()));
          let par=null;inst.traverse(o=>{if(!par&&o.isSkinnedMesh&&!o.userData.headPart)par=o.parent});(par||inst).add(m);m.bind(sk,src.bindMatrix.clone())})}
      humFace(inst,sp.f);return inst})}
    /* форма лица: сдвиги и масштабы костей от исходной позы; повтор с другими числами — от тех же исходных */
    const hfV=new T.Vector3(),hfM=new T.Matrix4(),hfI=new T.Matrix4(),hfN=new T.Matrix3();
    function humFace(inst,fv){inst.updateMatrixWorld(true);hfI.copy(inst.matrixWorld).invert();
      FACE.forEach((F,i)=>{const t=((fv&&fv[i]!=null?fv[i]:8)-8)/7;F.b.forEach(n=>{const b=inst.getObjectByName(n);if(!b)return;const u=b.userData;
        if(!u.p0){u.p0=b.position.clone();u.s0=b.scale.clone();hfV.setFromMatrixPosition(b.matrixWorld).applyMatrix4(hfI);u.side=Math.abs(hfV.x)>.3?Math.sign(hfV.x):0;
          hfM.copy(hfI).multiply(b.parent.matrixWorld);hfN.setFromMatrix4(hfM).invert();u.pinv=hfN.clone()}
        if(F.sc){b.scale.copy(u.s0).multiplyScalar(1+F.sc*t)}
        if(F.mv){hfV.set(F.mv[0]*(u.side||0),F.mv[1],F.mv[2]).multiplyScalar(t).applyMatrix3(u.pinv);b.position.copy(u.p0).add(hfV)}})})}
    const AXB=[["Bip01_R_UpperArm","Bip01_R_Forearm"],["Bip01_R_Forearm","Bip01_R_Hand"],["Bip01_L_UpperArm","Bip01_L_Forearm"],["Bip01_L_Forearm","Bip01_L_Hand"],
      ["Bip01_L_Thigh","Bip01_L_Calf"],["Bip01_R_Thigh","Bip01_R_Calf"],["Bip01_L_Calf","Bip01_L_Foot"],["Bip01_R_Calf","Bip01_R_Foot"]];
    /* надеть человека на фигуру g. o: {key — строка облика, npc, body, tint} */
    function avAttach(g,o){const sp=avSpec(o.key);if(!HUM.on||!g||!sp)return;if(g.userData.av){if(g.userData.av.key===sp.key)return;avDetach(g)}
      const A={key:sp.key,sx:sp.s,npc:!!o.npc,ready:false,cur:null,hid:[]};g.userData.av=A;
      /* этап 44: прежняя фигура не мелькает — прячется сразу, пока грузится человек; не загрузился — возвращается */
      {const f0=g.userData.fig;if(f0)f0.body.traverse(m=>{if(m.isMesh&&m.visible){m.visible=false;A.hid.push(m)}});else if(o.npc&&o.body){o.body.visible=false;A.hid.push(o.body)}}
      humBuild(sp).then(inst=>{if(stopped||g.userData.av!==A)return;const w=new T.Group();w.add(inst);inst.scale.setScalar(HUM.S);inst.rotation.y=Math.PI;
        if(o.tint){const tm={};inst.traverse(m=>{if(!m.isMesh)return;const f=x=>{if(!tm[x.uuid]){const c=x.clone();c.emissive=new T.Color(o.tint);c.emissiveIntensity=.55;tm[x.uuid]=c}return tm[x.uuid]};
          m.material=Array.isArray(m.material)?m.material.map(f):f(m.material)});A.tm=Object.values(tm)}
        const mx=new T.AnimationMixer(inst),act={};["idle","walk","run","wave","sit","talk","sitdown","standup"].forEach(k=>{const c=HUM.clips[A.sx+"_"+k];if(!c)return;const a=mx.clipAction(c);
          if(k==="sitdown"||k==="standup"){a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true}a.enabled=true;a.setEffectiveWeight(0);a.play();act[k]=a});
        A.inst=inst;A.wrap=w;A.mx=mx;A.act=act;A.bn={};A.ax={};
        ["Bip01","Bip01_Head","Bip01_Neck","Bip01_MJaw","Bip01_LEye","Bip01_REye","Bip01_LEyeBlinkTop","Bip01_REyeBlinkTop","Bip01_LEyeBlinkBottom","Bip01_REyeBlinkBottom","Bip01_Spine1","Bip01_R_Hand","Bip01_L_Calf","Bip01_R_Calf","Bip01_L_Thigh","Bip01_R_Thigh","Bip01_L_Foot","Bip01_R_Foot"].concat(...[0,1,2,3,4].map(i=>["","1","2"].map(j=>"Bip01_R_Finger"+i+j)).flat()).concat(...AXB).forEach(n=>{if(!A.bn[n])A.bn[n]=inst.getObjectByName(n)});
        AXB.forEach(([a,b])=>{const c=A.bn[b];if(c)A.ax[a]=c.position.clone().normalize()});
        A.bind={};["Bip01_L_Calf","Bip01_R_Calf"].forEach(n=>{const s=A.bn[n];A.bind[n]=s?s.quaternion.clone():null});
        A.wt={};Object.keys(act).forEach(k=>A.wt[k]=0);A.wt.idle=1;act.idle.setEffectiveWeight(1);A.cur="idle";A.air=0;A.tk=0;A.hold=false;A.hw=0;A.bw=0;A.pw=0;
        g.add(w);const f=g.userData.fig;
        if(f){f.body.traverse(m=>{if(m.isMesh&&m.visible){m.visible=false;A.hid.push(m)}});const h=new T.Object3D();g.add(h);f.hand=h;A.hand=h}
        A.ready=true;HUM.list.push(A)}).catch(e=>{if(g.userData.av===A){g.userData.av=null;A.hid.forEach(m=>m.visible=true)}console.warn("avatar",e)})}
    function avDetach(g){const A=g&&g.userData.av;if(!A)return;g.userData.av=null;if(A.wrap&&A.wrap.parent)A.wrap.parent.remove(A.wrap);(A.hid||[]).forEach(m=>m.visible=true);
      const f=g.userData.fig;if(f&&A.hand){if(f.hand===A.hand)f.hand=null;g.remove(A.hand)}
      if(A.mx){A.mx.stopAllAction();A.mx.uncacheRoot(A.inst)}(A.tm||[]).forEach(m=>m.dispose());const i=HUM.list.indexOf(A);if(i>=0)HUM.list.splice(i,1)}

    const hQ=new T.Quaternion(),hQ2=new T.Quaternion(),hQ3=new T.Quaternion(),hV=new T.Vector3(),hV2=new T.Vector3(),hUp=new T.Vector3(0,1,0),hGQ=new T.Quaternion();
    /* повернуть кость так, чтобы её ось (к дочерней кости) смотрела по направлению d (в системе фигуры), с весом w */
    function aimB(A,name,dx,dy,dz,w){const b=A.bn[name],ax=A.ax[name];if(!b||!ax||w<=.001)return;
      hV2.set(dx,dy,dz).normalize().applyQuaternion(hGQ);b.getWorldQuaternion(hQ);hV.copy(ax).applyQuaternion(hQ).normalize();
      hQ2.setFromUnitVectors(hV,hV2).multiply(hQ);b.parent.getWorldQuaternion(hQ3);hQ3.invert().multiply(hQ2);b.quaternion.slerp(hQ3,Math.min(1,w));b.updateMatrixWorld(true)}
    /* повернуть кость вокруг оси (в системе фигуры) на угол a */
    function turnB(A,name,axx,axy,axz,a){const b=A.bn[name];if(!b||Math.abs(a)<1e-4)return;b.parent.getWorldQuaternion(hQ3);hV.set(axx,axy,axz).applyQuaternion(hGQ);hQ.setFromAxisAngle(hV,a);
      hQ2.copy(hQ3).invert().multiply(hQ).multiply(hQ3);b.quaternion.premultiply(hQ2);b.updateMatrixWorld(true)}
    /* шаг: s — скорость м/с, air — в прыжке, ge — жест ("sit" | "wave" | …), seat — сидит на стуле/лавке, talk — говорит, hy — поворот головы */
    /* фазы броска по доле времени p: w — замах, s — выброс, f — доводка (всё 0…1, плавно) */
    const lkV=new T.Vector3(),lkV2=new T.Vector3();
    /* веко: поворот кости в её собственной системе вокруг оси HUM.LIDAX */
    function lidB(A,n,a){const b=A.bn[n];if(!b||Math.abs(a)<1e-4)return;hQ.setFromAxisAngle(hV.set(...HUM.LIDAX),a);b.quaternion.multiply(hQ);b.updateMatrixWorld(true)}
    const fV=new T.Vector3(),fV2=new T.Vector3(),fV3=new T.Vector3();
    function footG(x,zz,lim){let g=-1e9;for(let i=0;i<blockers.length;i++){const b=blockers[i];if(!b[5]&&b[4]<=lim&&b[4]>g&&x>b[0]&&x<b[1]&&zz>b[2]&&zz<b[3])g=b[4]}return g}
    function footIK(A,g,gy,dt){["L","R"].forEach(sd=>{const th=A.bn["Bip01_"+sd+"_Thigh"],ca=A.bn["Bip01_"+sd+"_Calf"],fo=A.bn["Bip01_"+sd+"_Foot"];if(!th||!ca||!fo)return;
        fo.getWorldPosition(fV);if(A.ank==null){A.ank=Math.max(.04,Math.min(.14,fV.y-gy))}const gh=footG(fV.x,fV.z,gy+.4),lift=gh-gy,want=lift>.03&&lift<.42?lift:0;
        const k="fl"+sd;A[k]=(A[k]||0)+(want-(A[k]||0))*Math.min(1,dt*14);const dy=A[k]+A.ank-(fV.y-gy);if(A[k]<.01||dy<=.005)return;
        if(!A["L"+sd]){th.getWorldPosition(fV2);ca.getWorldPosition(fV3);A["L"+sd]=[fV2.distanceTo(fV3),fV3.distanceTo(fV)]}const [L1,L2]=A["L"+sd];
        th.getWorldPosition(fV2);g.worldToLocal(fV2);fV.y+=dy;g.worldToLocal(fV);const d=fV.clone().sub(fV2);let dist=d.length();const n=d.clone().normalize();dist=Math.max(.1,Math.min(L1+L2-.005,dist));
        const a=(L1*L1-L2*L2+dist*dist)/(2*dist),h=Math.sqrt(Math.max(0,L1*L1-a*a)),pole=new T.Vector3(sd==="L"?.08:-.08,0,-1);pole.sub(n.clone().multiplyScalar(pole.dot(n))).normalize();
        const kn=n.clone().multiplyScalar(a).add(pole.multiplyScalar(h)),lw=n.multiplyScalar(dist).sub(kn);aimB(A,"Bip01_"+sd+"_Thigh",kn.x,kn.y,kn.z,1);aimB(A,"Bip01_"+sd+"_Calf",lw.x,lw.y,lw.z,1)})}
    function thPh(p){const e=x=>x*x*(3-2*x),c=x=>Math.max(0,Math.min(1,x));return {w:p<.42?e(c(p/.42)):1-e(c((p-.42)/.12)),s:p<.42?0:p<.56?e(c((p-.42)/.14)):1-e(c((p-.56)/.3)),f:p<.5?0:Math.sin(c((p-.5)/.5)*Math.PI)}}
    function avStep(g,dt,s,air,ge,seat,talk,hy){const A=g&&g.userData.av;if(!A||!A.ready)return false;const act=A.act,f=g.userData.fig;
      if(ge==="sit")A.seat=!!seat;let want;const sitting=A.cur==="sit"||A.cur==="sitdown";
      if(ge==="sit"&&!seat)want="sit";else if(ge==="sit")want=A.cur==="sit"?"sit":A.cur==="sitdown"?(act.sitdown.time>=act.sitdown.getClip().duration-.04?"sit":"sitdown"):"sitdown";
      else if(ge==="wave")want="wave";
      else if(sitting&&s<.3&&!air&&A.seat)want="standup";
      else if(A.cur==="standup"&&s<.3&&!air&&act.standup.time<act.standup.getClip().duration-.04)want="standup";
      else want=air?(s>.3?"run":"idle"):s>3.9?"run":s>.3?"walk":talk?"talk":"idle";
      if(!act[want])want="idle";
      if(want!==A.cur){if(want==="wave"||want==="talk"||want==="sitdown"||want==="standup"){act[want].reset();act[want].play()}A.cur=want}
      const k=1-Math.exp(-dt*(A.cur==="sitdown"||A.cur==="sit"||A.cur==="standup"?7:9));let tot=0;
      Object.keys(A.wt).forEach(n=>{A.wt[n]+=((n===A.cur?1:0)-A.wt[n])*k;if(A.wt[n]<.002)A.wt[n]=0;tot+=A.wt[n]});
      Object.keys(A.wt).forEach(n=>{const a=act[n],w=tot>0?A.wt[n]/tot:0;a.setEffectiveWeight(w);if(n!=="sitdown"&&n!=="standup")a.paused=w===0});
      /* шаг под скорость: записи «быстрый шаг» 1,44 м/с и «быстрый бег» 5,6 м/с (женские — 1,47 и 5,16), ноги не скользят */
      const wv=A.sx==="f"?1.47:1.44,rv=A.sx==="f"?5.16:5.6;act.walk.timeScale=Math.max(.3,Math.min(1.9,s/wv));if(act.sitdown)act.sitdown.timeScale=A.sx==="f"?2.2:1.5;if(act.standup)act.standup.timeScale=A.sx==="f"?1.7:1.4;act.run.timeScale=Math.max(.7,Math.min(1.3,s/rv));
      A.mx.update(reduce?dt*.6:dt);
      const pr=n=>{const a=act[n];return a?Math.min(1,a.time/a.getClip().duration):0};
      const sw=Math.min(1,(A.wt.sit+(A.wt.sitdown||0)*pr("sitdown")+(A.wt.standup||0)*(1-pr("standup")))/(tot||1));A.sw=sw;A.wrap.position.y=0;
      /* этап 55: сесть на пол — таз опускается ровно до пола (не ниже), сколько бы ни прошло записи */
      if(!A.seat&&sw>.01&&A.bn.Bip01){g.updateMatrixWorld(true);A.bn.Bip01.getWorldPosition(sitV);g.getWorldPosition(sitV2);A.wrap.position.y=-Math.max(0,sitV.y-sitV2.y-.15)*sw}
      if(sw>.01&&!seat){["L","R"].forEach(sd=>{const c=A.bn["Bip01_"+sd+"_Calf"],th=A.bn["Bip01_"+sd+"_Thigh"],b=A.bind["Bip01_"+sd+"_Calf"];
        if(c&&b)c.quaternion.slerp(b,sw);if(th){hQ.setFromAxisAngle(hV.set(0,0,1),HUM.THIGH*sw);th.quaternion.multiply(hQ)}})}
      /* позы поверх записей */
      g.updateMatrixWorld(true);g.getWorldQuaternion(hGQ);
      /* этап 53: сутулость (отец) — наклон вперёд поверх записи, голова чуть поднята */
      if(A.stoop){turnB(A,"Bip01_Spine1",1,0,0,-A.stoop);turnB(A,"Bip01_Head",1,0,0,A.stoop*.5)}
      const ka=1-Math.exp(-dt*12);A.air+=((air&&sw<.1?1:0)-A.air)*ka;
      const hold=!!(A.hand&&A.hand.children.length);if(hold&&!A.hold)A.tk=HUM.TAKE;if(!hold&&A.hold&&!(f&&f.thT>0)&&!air)A.put=.5;A.hold=hold;if(A.tk>0)A.tk=Math.max(0,A.tk-dt);
      A.hw+=((hold&&sw<.5&&A.cur!=="wave"?1:0)-A.hw)*ka;A.bw+=((f&&f.gb?1:0)-A.bw)*(1-Math.exp(-dt*18));
      const pk=f&&f.pT>0?Math.sin(Math.max(0,f.pT)/.3*Math.PI):0,pL=f&&f.pA==="L";
      /* прыжок: колени к груди, руки чуть в стороны и вверх для равновесия */
      if(A.air>.01){const a=A.air;aimB(A,"Bip01_L_Thigh",.06,-.55,-.83,a*.85);aimB(A,"Bip01_R_Thigh",-.06,-.68,-.73,a*.85);aimB(A,"Bip01_L_Calf",0,-.92,.4,a*.85);aimB(A,"Bip01_R_Calf",0,-.95,.32,a*.85);
        if(!A.hold)aimB(A,"Bip01_R_UpperArm",.6,-.3,-.25,a*.6);aimB(A,"Bip01_L_UpperArm",-.6,-.3,-.25,a*.6);if(!A.hold)aimB(A,"Bip01_R_Forearm",.25,.35,-.6,a*.5);aimB(A,"Bip01_L_Forearm",-.25,.35,-.6,a*.5)}
      /* взять: 0,6 с — наклон и полуприсед, рука тянется вперёд к вещи; вещь появляется в ладони в момент хвата */
      /* этап 47: взять — рука тянется к самой вещи (две кости: плечо и предплечье, локоть всегда вниз и наружу, не выворачивается);
         низкая вещь — глубже присед и наклон; вещь появляется в ладони в момент хвата */
      if(A.tk>0&&!A.rt){A.rt=1;const rw=g.userData.reach;A.tgt=null;if(rw){const v=rw.clone();g.worldToLocal(v);const hz_=Math.hypot(v.x,v.z);if(hz_<1.6&&v.z<.35)A.tgt=v}if(!A.tgt)A.tgt=new T.Vector3(.18,.95,-.5);A.tgt.y=Math.max(.12,Math.min(1.5,A.tgt.y));A.low=Math.max(0,Math.min(1,(.95-A.tgt.y)/.75))}
      if(A.tk<=0)A.rt=0;
      const tp=A.tk>0?1-A.tk/HUM.TAKE:1,tk=A.tk>0?Math.sin(Math.min(1,tp*1.15)*Math.PI*.5)*(tp<.72?1:Math.max(0,1-(tp-.72)/.28)):0;if(A.hand)A.hand.visible=!(A.tk>0&&tp<.5);
      if(tk>.01){const lw=A.low||0,bend=(.25+.45*lw)*tk;turnB(A,"Bip01_Spine1",1,0,0,-bend);turnB(A,"Bip01_Spine1",0,1,0,.12*tk);const kn=tk*(.3+.55*lw);aimB(A,"Bip01_L_Thigh",.05,-.85,-.5,kn);aimB(A,"Bip01_R_Thigh",-.05,-.85,-.5,kn);aimB(A,"Bip01_L_Calf",0,-.95,.3,kn);aimB(A,"Bip01_R_Calf",0,-.95,.3,kn);A.wrap.position.y-=(.05+.3*lw)*tk;aimB(A,"Bip01_L_UpperArm",-.18,-.95,-.25,tk*.7);aimB(A,"Bip01_L_Forearm",-.05,-.7,-.7,tk*.6)}
      if(A.hw>.01&&!(tk>.01)){aimB(A,"Bip01_R_UpperArm",.12,-.9,-.42,A.hw);aimB(A,"Bip01_R_Forearm",.02,.12,-1,A.hw)}
      if(tk>.01&&A.tgt&&A.bn.Bip01_R_UpperArm&&A.bn.Bip01_R_Forearm&&A.bn.Bip01_R_Hand){
        const bU=A.bn.Bip01_R_UpperArm,bF=A.bn.Bip01_R_Forearm,bH=A.bn.Bip01_R_Hand;
        if(!A.L1){const a_=bU.getWorldPosition(new T.Vector3()),b_=bF.getWorldPosition(new T.Vector3()),c_=bH.getWorldPosition(new T.Vector3());A.L1=a_.distanceTo(b_);A.L2=b_.distanceTo(c_)}
        const sh=bU.getWorldPosition(new T.Vector3());g.worldToLocal(sh);
        /* цель: от спокойной руки к вещи по мере движения */
        const rest=new T.Vector3(sh.x+.04,sh.y-.55,sh.z-.08),tg=rest.lerp(A.tgt,tk),d=tg.sub(sh),L1=A.L1,L2=A.L2;let dist=d.length();const n=d.clone().normalize();dist=Math.max(.08,Math.min(L1+L2-.005,dist));
        const a=(L1*L1-L2*L2+dist*dist)/(2*dist),h=Math.sqrt(Math.max(0,L1*L1-a*a));const pole=new T.Vector3(.55,-.75,.45);pole.sub(n.clone().multiplyScalar(pole.dot(n))).normalize();
        const el=n.clone().multiplyScalar(a).add(pole.multiplyScalar(h)),fo=n.clone().multiplyScalar(dist).sub(el);
        aimB(A,"Bip01_R_UpperArm",el.x,el.y,el.z,1);aimB(A,"Bip01_R_Forearm",fo.x,fo.y,fo.z,1);
        /* после хвата рука плавно уходит в позу «держит» */
        if(tp>.72&&A.hw>.01){const m=Math.min(1,(tp-.72)/.28);aimB(A,"Bip01_R_UpperArm",.12,-.9,-.42,m);aimB(A,"Bip01_R_Forearm",.02,.12,-1,m)}}
      if(A.bw>.01){[["R",1],["L",-1]].forEach(([sd,sg])=>{aimB(A,"Bip01_"+sd+"_UpperArm",sg*.32,-.5,-.8,A.bw);aimB(A,"Bip01_"+sd+"_Forearm",-sg*.32,.78,-.5,A.bw)})}
      if(pk>.01){const sd=pL?"L":"R",sg=pL?-1:1;turnB(A,"Bip01_Spine1",0,1,0,sg*.36*pk);aimB(A,"Bip01_"+sd+"_UpperArm",sg*.04,.1,-1,pk);aimB(A,"Bip01_"+sd+"_Forearm",0,.06,-1,pk)}
      if(f&&f.thT>0){const ph=thPh(1-f.thT/HUM.THROW),w=ph.w,st=ph.s*(1-w),fo=ph.f;
        if(w>.01){turnB(A,"Bip01_Spine1",0,1,0,-.48*w);turnB(A,"Bip01_Spine1",1,0,0,.1*w);aimB(A,"Bip01_R_UpperArm",.5,.8,.45,w);aimB(A,"Bip01_R_Forearm",0,1,.2,w);aimB(A,"Bip01_L_UpperArm",-.25,.05,-1,w*.8);aimB(A,"Bip01_L_Forearm",-.1,.1,-1,w*.7)}
        if(st>.01){turnB(A,"Bip01_Spine1",0,1,0,.42*st);aimB(A,"Bip01_R_UpperArm",.12,.75,-.75,st);aimB(A,"Bip01_R_Forearm",0,.45,-1,st)}
        if(fo>.01){turnB(A,"Bip01_Spine1",1,0,0,-.12*fo);aimB(A,"Bip01_R_UpperArm",-.2,-.55,-.8,fo);aimB(A,"Bip01_R_Forearm",-.35,-.55,-.75,fo);aimB(A,"Bip01_L_UpperArm",-.2,-.95,.2,fo*.6)}}
      if(hy&&A.bn.Bip01_Head)turnB(A,"Bip01_Head",0,1,0,hy);
      /* ---------- этап 61 (план, этап D): разгон и торможение, приземление, отдача от удара, взгляд на соседа, моргание, речь, пальцы ---------- */
      /* кости лица и пальцев, которых нет в записи движения, каждый кадр возвращаются в исходную позу — иначе повороты копились бы */
      if(!A.fz){A.fz=[];const tr=new Set();Object.values(act).forEach(a=>a&&a.getClip().tracks.forEach(t=>tr.add(t.name.split(".")[0])));Object.keys(A.bn).forEach(n=>{const b=A.bn[n];if(b&&/Jaw|Eye|Finger|Neck/.test(n)&&!tr.has(b.name))A.fz.push([b,b.quaternion.clone()])})}
      A.fz.forEach(([b,q])=>b.quaternion.copy(q));
      A.g=g;{const ps=A.ps==null?s:A.ps;A.ps=s;const ac=dt>0?Math.max(-14,Math.min(14,(s-ps)/dt)):0;A.acc=(A.acc||0)+(ac-(A.acc||0))*Math.min(1,dt*7);
        if(!air&&sw<.1&&!(f&&f.thT>0)){const ln=Math.max(-.13,Math.min(.11,A.acc*.02));if(Math.abs(ln)>.004)turnB(A,"Bip01_Spine1",1,0,0,-ln)}}
      /* положить: короткий наклон, рука опускается вперёд-вниз и разжимается */
      if(A.put>0){A.put=Math.max(0,A.put-dt);const k=Math.sin(A.put/.5*Math.PI);turnB(A,"Bip01_Spine1",1,0,0,-.32*k);aimB(A,"Bip01_R_UpperArm",.15,-.75,-.65,k);aimB(A,"Bip01_R_Forearm",.05,-.55,-.85,k);aimB(A,"Bip01_L_Thigh",.05,-.9,-.4,k*.35);aimB(A,"Bip01_R_Thigh",-.05,-.9,-.4,k*.35);A.wrap.position.y-=.06*k}
      if(A.wasAir&&!air&&sw<.1)A.land=.26;A.wasAir=!!air;
      if(A.land>0){A.land=Math.max(0,A.land-dt);const k=Math.sin(A.land/.26*Math.PI)*.5;aimB(A,"Bip01_L_Thigh",.05,-.85,-.5,k);aimB(A,"Bip01_R_Thigh",-.05,-.85,-.5,k);aimB(A,"Bip01_L_Calf",0,-.95,.3,k);aimB(A,"Bip01_R_Calf",0,-.95,.3,k);A.wrap.position.y-=.1*k;turnB(A,"Bip01_Spine1",1,0,0,-.14*k)}
      if(f&&f.hitN!==A.hitN){if(A.hitN!==undefined||f.hitN)A.hr=.34;A.hitN=f.hitN}
      if(A.hr>0){A.hr=Math.max(0,A.hr-dt);const k=Math.sin(A.hr/.34*Math.PI);turnB(A,"Bip01_Spine1",1,0,0,.3*k);turnB(A,"Bip01_Spine1",0,1,0,.16*k);turnB(A,"Bip01_Head",1,0,0,.28*k)}
      A.lkT=(A.lkT||0)-dt;if(A.lkT<=0){A.lkT=.3+Math.random()*.25;let best=null,bd=4.5;g.getWorldPosition(lkV);HUM.list.forEach(B=>{if(B===A||!B.g||!B.g.visible||!B.g.parent)return;B.g.getWorldPosition(lkV2);const d=lkV.distanceTo(lkV2);if(d<bd&&d>.35){bd=d;best=B}});A.lkB=best}
      {let ly=0,lp=0;if(A.lkB&&A.lkB.g&&sw<.5&&!hy&&!(f&&(f.thT>0||f.pT>0))){A.lkB.g.getWorldPosition(lkV);lkV.y+=1.5;g.worldToLocal(lkV);const yw=Math.atan2(-lkV.x,-lkV.z);if(Math.abs(yw)<1.45){ly=Math.max(-1,Math.min(1,yw));lp=Math.max(-.35,Math.min(.35,Math.atan2(lkV.y-1.5,Math.hypot(lkV.x,lkV.z))))}}
        const kl=Math.min(1,dt*4);A.ly=(A.ly||0)+(ly-(A.ly||0))*kl;A.lp=(A.lp||0)+(lp-(A.lp||0))*kl;
        if(Math.abs(A.ly)>.01||Math.abs(A.lp)>.01){turnB(A,"Bip01_Neck",0,1,0,A.ly*.35);turnB(A,"Bip01_Head",0,1,0,A.ly*.4);turnB(A,"Bip01_Head",1,0,0,A.lp*.6);["LEye","REye"].forEach(e=>turnB(A,"Bip01_"+e,0,1,0,A.ly*.25))}}
      A.bkT=(A.bkT==null?Math.random()*3:A.bkT)-dt;if(A.bkT<=0){A.bkT=2.2+Math.random()*3.6;A.bk=.15}
      if(A.bk>0){A.bk=Math.max(0,A.bk-dt);const k=Math.sin(A.bk/.15*Math.PI);["L","R"].forEach(sd=>{lidB(A,"Bip01_"+sd+"EyeBlinkTop",HUM.LID*k);lidB(A,"Bip01_"+sd+"EyeBlinkBottom",-HUM.LID*.35*k)})}
      if(talk||A.cur==="talk"||(f&&f.speak>0)){if(f&&f.speak>0)f.speak-=dt;A.jt=(A.jt||0)+dt;const o=Math.max(0,Math.sin(A.jt*10.5)*.6+Math.sin(A.jt*16.7+1)*.4);turnB(A,"Bip01_MJaw",1,0,0,-.075*o)}
      {const gr=Math.max(A.hw,tk>.01&&tp>.42?1:0);A.gr=(A.gr||0)+(gr-(A.gr||0))*Math.min(1,dt*14);
        if(A.gr>.02)for(let i=0;i<5;i++)["","1","2"].forEach((j,jj)=>{const b=A.bn["Bip01_R_Finger"+i+j];if(!b)return;hQ.setFromAxisAngle(hV.set(0,0,1),HUM.CURL*A.gr*(i===0?.45:jj===0?.9:1.1));b.quaternion.multiply(hQ);b.updateMatrixWorld(true)})}
      /* ступни по полу (1.1): если под ступнёй ступенька или край лавки выше пола фигуры — нога сгибается и ступня встаёт на неё */
      if(!air&&sw<.05&&!(A.land>0)&&!(tk>.01)){g.getWorldPosition(lkV);if(lkV.distanceToSquared(cam.position)<144)footIK(A,g,lkV.y,dt)}
      /* ладонь: точка для вещи в руке — у кисти, чуть вперёд */
      if(A.hand&&A.bn.Bip01_R_Hand){A.bn.Bip01_R_Hand.getWorldPosition(hV);g.worldToLocal(hV);A.hand.position.set(hV.x,hV.y-.04,hV.z-.05)}
      return true}
    stopFns.push(()=>{HUM.list.slice().forEach(A=>{if(A.mx)A.mx.stopAllAction()});Object.values(HUM.src).forEach(p=>p.then(o=>{const M=o.userData.M;Object.values(M).forEach(m=>{["map","normalMap"].forEach(x=>m[x]&&m[x].dispose());m.dispose()});o.traverse(x=>x.geometry&&x.geometry.dispose())}).catch(()=>{}))});
    /* какой человек у своей фигуры: сохранённый выбор (cv2_mz_av: строка облика или «cube»); иначе у автора сайта — «Виталий», у остальных — по прежнему облику */
    let AUTHOR=false;
    const isAuthor=()=>AUTHOR||!!window.__mzAuthor||lsGet("cv2_mz_author")==="1";
    /* выбор считается выбором, только если человек сам что-то нажал в окне «персонаж» (cv2_mz_av_pick); иначе — облик по умолчанию */
    const myAv=()=>{const v=lsGet("cv2_mz_av"),picked=lsGet("cv2_mz_av_pick")==="1";if(v==="cube")return "";const sp=avSpec(v);if(sp&&(picked||!isAuthor())&&!(AVD[sp.h].own&&!isAuthor()))return sp.key;return isAuthor()?"w08.vh":(curLook().p==="f"?"f01":"m08")};
    /* превью для панели «персонаж»: отдельный маленький рендерер с тем же человеком, стоит и дышит */
    window.__mzHumPreview=function(cv){let R2;try{R2=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){return null}R2.setPixelRatio(Math.min(2,devicePixelRatio||1));
      const S2=new T.Scene(),cam2=new T.PerspectiveCamera(26,1,.05,20);S2.add(new T.HemisphereLight(0xffffff,0x555049,.95));const dl=new T.DirectionalLight(0xffffff,.6);dl.position.set(1.5,2.5,3);S2.add(dl);
      const st={key:"",inst:null,mx:null,raf:0,ang:0,t0:performance.now(),face:false,dead:false,req:0};
      const loop=now=>{if(st.dead)return;const w=cv.clientWidth||150,h=cv.clientHeight||190;if(cv.width!==Math.round(w*R2.getPixelRatio())||cv.height!==Math.round(h*R2.getPixelRatio())){R2.setSize(w,h,false);cam2.aspect=w/h;cam2.updateProjectionMatrix()}
        const dt=Math.min(.05,(now-(st.last||now))/1000);st.last=now;if(st.mx)st.mx.update(dt);
        if(st.inst){st.inst.rotation.y=(st.face?Math.sin((now-st.t0)/1600)*.5:(now-st.t0)/1000*.55)}
        const tg=st.face?[0,1.6,0,.62]:[0,.92,0,4.2];cam2.position.set(0,tg[1]+(st.face?.02:.12),tg[3]);cam2.lookAt(tg[0],tg[1],tg[2]);R2.render(S2,cam2);st.raf=requestAnimationFrame(loop)};
      st.raf=requestAnimationFrame(loop);
      return {set(key,face){st.face=!!face;const sp=avSpec(key);if(!sp||sp.key===st.key)return;st.key=sp.key;const q=++st.req;humBuild(sp).then(inst=>{if(st.dead||q!==st.req)return;
          if(st.inst){S2.remove(st.inst);st.mx&&st.mx.stopAllAction()}inst.scale.setScalar(HUM.S);S2.add(inst);st.inst=inst;st.mx=new T.AnimationMixer(inst);const c=HUM.clips[sp.s+"_idle"];if(c)st.mx.clipAction(c).play()}).catch(()=>{})},
        face(v){st.face=!!v},stop(){st.dead=true;cancelAnimationFrame(st.raf);try{R2.dispose();R2.forceContextLoss&&R2.forceContextLoss()}catch(e){}}}};
    stopFns.push(()=>{if(window.__mzHumPreview)delete window.__mzHumPreview});
    /* ---------- управление: персонаж, камера, ввод ---------- */
    const coarse=matchMedia("(pointer:coarse)"),reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* P уходит в multi.tick: x, z, yaw (yaw — куда смотрит фигура); y — высота прыжка, только локально */
    const P={x:opt.multi?+(Math.random()*2.4-1.2).toFixed(2):0,z:opt.multi?-1.6-Math.random()*1.2:-2.2,yaw:0,y:0};
    /* этап 18: в музей книги все — и посетители, и автор сайта — входят в «Святилище» */
    if(BOOK){const s0=HALLZ.find(h=>h.k==="sv");if(s0)P.z+=s0.z0}
    const TP_DIST=coarse.matches?3.8:3.2,MAX_DIST=5.5,PITCH_TP=[-.8,.5],PITCH_FP=[-1.1,1.1];
    const C={yaw:0,pitch:-.26,want:TP_DIST,last:TP_DIST,cur:TP_DIST,d:TP_DIST};
    const V={x:0,z:0,vy:0,ground:true,gy:0};const PZ={h:{},f:0,gt:0};const WALK=2.6,RUN=5.2;
    if(BOOK){let ar="";try{ar=sessionStorage.getItem("mz_arrive")||"";sessionStorage.removeItem("mz_arrive")}catch(e){}
      if(ar==="cl"){const h=HALLZ.find(q=>q.k==="kl");if(h){P.x=-HW-2.2;P.z=h.z0-5.1;P.yaw=C.yaw=-Math.PI/2}}
      else if(ar==="mk"){const h=HALLZ.find(q=>q.k==="kr");if(h){P.x=0;P.z=h.z1-2.4;P.yaw=C.yaw=Math.PI}}
      else if(EZ&&(ar==="fzin"||ar==="topin")){const h=HALLZ.find(q=>q.k===(ar==="fzin"?"wfight":"wtop"));if(h){P.x=h.spawn.x;P.z=h.spawn.z;P.yaw=C.yaw=h.spawn.yaw}}
      else if(EZ&&ar==="libin"&&LBX){P.x=LOX+LBX.G.A+3.2;P.z=LOZ;P.yaw=C.yaw=Math.PI/2}
      else if(EZ&&(ar==="gyin"||ar==="prin")){if(ar==="gyin"){P.x=GH.x1-3;P.z=GZ;P.yaw=C.yaw=Math.PI/2;let dd="";try{dd=sessionStorage.getItem("mz_day")||"";sessionStorage.removeItem("mz_day")}catch(e){}if(/^\d{4}-\d{2}-\d{2}$/.test(dd))setTimeout(()=>{try{if(!stopped)pmDay(0,dd)}catch(e){}},900)}else{P.x=0;P.z=PAL.z0-4;P.yaw=C.yaw=0}}
      else if(EZ&&(ar==="clin"||ar==="mkin")){const z=ar==="clin"?EZ.cl:EZ.mk,w=ezW(z,0,-5);P.x=w[0];P.z=w[1];P.yaw=C.yaw=z.rot}}
    /* вертикаль (этап 4, этап 9): прыжок с вершиной ≈0,84 м (точное интегрирование — высота не зависит от частоты кадров): со стоящего
       места и с разбега хватает на стол 0,75 м и столешницу 0,9 м; ступенька без прыжка до 0,22 м, в воздухе — подхват края до 0,12 м.
       HEAD — рост фигуры с запасом: над головой (потолок, низ подвешенного) должно оставаться место */
    const GRAV=13,JUMP_V=4.67,STEP=.22,AIR_STEP=.12,HEAD=1.7;
    let target=null,jumpQ=false,lastLook=0,plFail=0,plTry=0,bob=0;const keys={};
    const r=.22;
    const inWalk=(x,zz)=>LB?libValid(x,zz):walk.some(w=>x>=w[0]&&x<=w[1]&&zz>=w[2]&&zz<=w[3]);
    const over=(b,x,zz)=>x>b[0]-r&&x<b[1]+r&&zz>b[2]-r&&zz<b[3]+r;
    /* можно ли стоять в (x,z), если ступни на высоте y: всё, что под квадратом фигуры, должно быть не выше y+step */
    /* этап 9: и над головой должно хватать места — до потолка пространства и до низа подвешенного над квадратом фигуры */
    if(!OCC.__x){OCC.__x=1;const ik=SPEC.findIndex(x=>x.k==="kl");if(ik>=0){const c=ZS[ik][0]-5.1;OCC.push([-160,-HW-.1,c-42,c+29,"крыло клуба и берег"])}OCC.push([-24,24,ZS[NH-1][1]-80,ZS[NH-1][1],"супермаркет"]);OCC.push([23,52,ZS[NH-1][1]-75,ZS[NH-1][1]-45,"зал поединков"])}
function canStand(x,zz,y,step){if(LB)return libStand(x,zz,y||0,step==null?STEP:step);if(!inWalk(x,zz))return false;y=y||0;const lim=y+(step==null?STEP:step),hd=y+HEAD;if(hd>HALLZ[hallAt(zz,x)].H+1e-6)return false;
      for(let i=0;i<blockers.length;i++){const b=blockers[i];if(b[5]){if(b[5]<hd-1e-6&&b[6]>y+1e-6&&over(b,x,zz))return false}else if(b[4]>lim&&over(b,x,zz))return false}return true}
    function conflicts(x,zz,y,step){const out=[],lim=y+step,hd=y+HEAD;if(hd>HALLZ[hallAt(zz,x)].H+1e-6)out.push(-1);
      for(let i=0;i<blockers.length;i++){const b=blockers[i];if(!over(b,x,zz))continue;if(b[5]?(b[5]<hd-1e-6&&b[6]>y+1e-6):b[4]>lim)out.push(i)}return out}
    /* опора под фигурой: самый высокий верх среди стоящих на полу препятствий под её квадратом (не выше y+step), иначе пол */
    function groundAt(x,zz,y,step){if(LB)return libGround(x,zz,(y||0)+(step==null?STEP:step));const lim=(y||0)+(step==null?STEP:step);let g=0;for(let i=0;i<blockers.length;i++){const b=blockers[i];if(!b[5]&&b[4]<=lim&&b[4]>g&&over(b,x,zz))g=b[4]}return g}
    /* потолок над фигурой: высота пространства или низ подвешенного над ней (люстра, вытяжка, перемычка проёма) */
    function ceilAt(x,zz,y){let c=HALLZ[hallAt(zz,x)].H;for(let i=0;i<blockers.length;i++){const b=blockers[i];if(b[5]&&b[5]>y&&b[5]<c&&over(b,x,zz))c=b[5]}return c}
    /* шаг со скольжением вдоль стен: на земле заблокированная ось гасит свою скорость; в воздухе скорость остаётся,
       чтобы прыжок у самой лавки всё равно на неё вынес. Длинный шаг режется на части — сквозь тонкое не проскочить */
    function moveBy(dx,dz){const st=V.ground?STEP:AIR_STEP,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));let ok=false;
      /* если фигура уже оказалась внутри (телепорт, чужая правка), выпускаем её в любую сторону в пределах зала */
      /* этап 9: выпускаем, только не заводя в новое препятствие: помехи на новом месте — подмножество помех на старом */
      let bad0=null;const ok_=(x,zz)=>{if(canStand(x,zz,P.y,st))return true;if(!inWalk(x,zz))return false;if(!bad0)bad0=conflicts(P.x,P.z,P.y,st);if(!bad0.length)return false;
        const b1=conflicts(x,zz,P.y,st);return b1.every(i=>bad0.includes(i))};
      for(let k=0;k<n;k++){const sx=dx/n,sz=dz/n,nx=P.x+sx,nz=P.z+sz;
        if(ok_(nx,nz)){P.x=nx;P.z=nz;ok=true;continue}let m=false;
        if(sx&&ok_(nx,P.z)){P.x=nx;m=true}else if(V.ground)V.x=0;
        if(sz&&ok_(P.x,nz)){P.z=nz;m=true}else if(V.ground)V.z=0;
        ok=ok||m;if(!m)break}
      return ok}
    function stepVert(dt){const g=groundAt(P.x,P.z,P.y,V.ground?STEP:AIR_STEP);V.gy=g;
      if(V.ground){if(g>P.y+1e-4)P.y=g;/* ступенька вверх */else if(g<P.y-.01){V.ground=false;V.vy=0}/* сошёл с края */else P.y=g;if(V.ground)return}
      let ny=P.y+V.vy*dt-.5*GRAV*dt*dt;V.vy-=GRAV*dt;const top=ceilAt(P.x,P.z,P.y)-.05-HEAD;if(ny>top){ny=Math.max(top,Math.min(P.y,ny));if(V.vy>0)V.vy=0}
      /* край, подхваченный в воздухе, поднимает ступни на свой верх сразу: фигура никогда не оказывается внутри препятствия */
      if(ny<=g){ny=g;if(V.vy<=0){snd.land(-V.vy);V.vy=0;V.ground=true}}
      P.y=ny}
    const fpMode=()=>C.want===0;
    const clampPitch=p=>{const L=fpMode()?PITCH_FP:PITCH_TP;return Math.max(L[0],Math.min(L[1],p))};
    const locked=()=>document.pointerLockElement===canvas;
    /* этап 23: после закрытой карточки фокус остаётся на странице — зал всё равно считает клавиши своими, пока он на экране */
    const engaged=()=>{if(locked()||document.activeElement===canvas)return true;const a=document.activeElement;if(a&&a!==document.body&&a!==document.documentElement){if(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable)return false;if(!wrap.contains(a)&&!(a.closest&&a.closest("#subnav,#nav,#tabbar")))return false}if(wrap.classList.contains("mz-gated")||[...document.querySelectorAll(".overlay,.lbx,.loupe,.mz-lift,[role=dialog]:not([hidden])")].some(e=>e.offsetParent||e.getClientRects().length))return false;const r=wrap.getBoundingClientRect();return r.bottom>80&&r.top<innerHeight-80};
    const look=(dx,dy,k)=>{if(INS.on){insTurn(dx*k/.0042,dy*k/.0042);return}C.yaw-=dx*k;C.pitch=clampPitch(C.pitch-dy*k*.86);lastLook=performance.now()};
    function setView(w){w=Math.max(0,Math.min(MAX_DIST,w));if(w>0)C.last=w;C.want=w;C.pitch=clampPitch(C.pitch);if(w===0){C.cur=C.d=0;P.yaw=C.yaw}wrap.classList.toggle("mz-tp",w>0);syncView()}
    /* видимый переключатель вида: «из-за спины» / «от первого лица»; следует и за V, и за колесом */
    const vBtns=[...hud.querySelectorAll(".mz-view button")];
    function syncView(){const fp=C.want===0;vBtns.forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.v==="fp")===fp)))}
    vBtns.forEach(b=>on(b,"click",ev=>{setView(b.dataset.v==="fp"?0:(C.last||TP_DIST));if(ev.detail>0){try{canvas.focus({preventScroll:true})}catch(e){}}}));
    const toggleView=()=>setView(fpMode()?(C.last||TP_DIST):0);
    function zoom(dy){if(fpMode()){if(dy>0)setView(1.6)}else{const w=C.want+dy*.004;setView(w<1.1?0:w)}}
    const pause=()=>{Object.keys(keys).forEach(k=>keys[k]=false);jumpQ=false;if(joy){joy=null;knob.style.transform=""}drag=null};
    const MOVE=new Set(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","ShiftLeft","ShiftRight"]);
    const typing=t=>!!(t&&t.closest&&t.closest("input,textarea,select,[contenteditable],.overlay,.loupe,[role=dialog]"));
    /* жесты (этап 3): G — помахать, C — сесть: у лавки, стола, тумбы — на них; любое движение или прыжок поднимает; помахать — стоя */
    const GS={sit:false,waveT:0};
    const doWave=()=>{GS.sit=false;GS.waveT=reduce?1.6:2.4;syncG()};
    /* этап 17: «сесть» рядом с низкой вещью сажает на неё (лавка, стол, тумба, ящик — всё, чей верх от 0,25 до 1,05 м); встать — вернуться туда, откуда сел */
    let SEAT=null;
    /* этап 47: у лавок есть перёд — садимся на сиденье лицом вперёд, а не в спинку */
    function seatFront(b){let r=null,bd=1e9;for(const f of SEATF){if(f.x>=b.x0-.05&&f.x<=b.x1+.05&&f.z>=b.z0-.05&&f.z<=b.z1+.05){const d=Math.hypot(f.x-P.x,f.z-P.z);if(d<bd){bd=d;r=f}}}return r}
    function seatNear(){let best=null,bd=1e9;for(let i=0;i<blockers.length;i++){const b=blockers[i],t=b[6];if(b[5]||!(t>=.25&&t<=1.05))continue;const x0=Math.min(b[0],b[1]),x1=Math.max(b[0],b[1]),z0=Math.min(b[2],b[3]),z1=Math.max(b[2],b[3]);
        if(x1-x0<.28||z1-z0<.28)continue;const nx=Math.max(x0,Math.min(x1,P.x)),nz=Math.max(z0,Math.min(z1,P.z)),d=Math.hypot(nx-P.x,nz-P.z);const sc=d+(t>.8?.9:0)+(t>.62?.5:0)+Math.abs(t-.47)*.4-(seatFront({x0,x1,z0,z1})?.3:0);if(d<1.15&&sc<bd&&Math.abs((P.y||0)-t)<1.2){bd=sc;best={x0,x1,z0,z1,t,nx,nz}}}
      if(!best)return null;const cx=(best.x0+best.x1)/2,cz=(best.z0+best.z1)/2;let dx=P.x-best.nx,dz=P.z-best.nz;if(Math.hypot(dx,dz)<.05){dx=P.x-cx;dz=P.z-cz}const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;
      const inx=Math.min(.2,(best.x1-best.x0)/2),inz=Math.min(.2,(best.z1-best.z0)/2);
      {const f=seatFront(best);if(f){const fx=Math.sin(f.ry)*SEAT_DIR,fz=Math.cos(f.ry)*SEAT_DIR,ax=Math.abs(fx)>.5;const x=ax?f.x+fx*.06:f.one?f.x:Math.max(best.x0+.2,Math.min(best.x1-.2,P.x)),z=ax?(f.one?f.z:Math.max(best.z0+.2,Math.min(best.z1-.2,P.z))):f.z+fz*.06;return {x,z,y:best.t,yaw:Math.atan2(-fx,-fz),fx:x+fx*.55,fz:z+fz*.55,fy:P.y||0}}}
      return {x:Math.max(best.x0+inx,Math.min(best.x1-inx,best.nx-dx*.2)),z:Math.max(best.z0+inz,Math.min(best.z1-inz,best.nz-dz*.2)),y:best.t,yaw:Math.atan2(-dx,-dz),fx:P.x,fz:P.z,fy:P.y||0}}
    const toggleSit=v=>{GS.sit=v===undefined?!GS.sit:!!v;if(GS.sit){GS.waveT=0;SEAT=seatNear();if(SEAT){P.yaw=SEAT.yaw;target=null}}syncG()};
    const gestNow=()=>GS.waveT>0?"wave":GS.sit?"sit":"";
    const gOk=v=>v==="wave"||v==="sit"?v:"";
    const kd=ev=>{
      if(pmKey(ev))return;
      /* этап 23: E при открытой карточке вещи закрывает её */
      if(ev.code==="KeyE"&&!ev.repeat&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey&&!cust.isOpen){const ov=document.querySelector(".overlay"),t=ev.target;
        if(ov&&!document.querySelector(".lbx,.loupe")&&!(t&&t.closest&&t.closest("input,textarea,select,[contenteditable]"))){ev.preventDefault();const x=ov.querySelector("button.x");if(x)x.click();else ov.remove();try{canvas.focus({preventScroll:true})}catch(e){}return}}
      /* этап 25: клавиши точной расстановки, пока открыта панель «расстановка» */
      if(ARR.open&&!typing(ev.target)&&!cust.isOpen){const k=ev.code;
        if((ev.ctrlKey||ev.metaKey)&&k==="KeyZ"){ev.preventDefault();arrAct("undo");return}
        if(ARR.sel&&ev.shiftKey&&/^Arrow/.test(k)){ev.preventDefault();arrAct({ArrowUp:"nf",ArrowDown:"nb",ArrowLeft:"nl",ArrowRight:"nr"}[k]);return}
        if(ARR.sel&&(k==="BracketLeft"||k==="BracketRight")){ev.preventDefault();arrAct(k==="BracketLeft"?"r-":"r+");return}
        if(k==="Escape"&&ARR.pick){ev.preventDefault();ARR.pick=false;arrDraw("");return}}
      if(cust.isOpen||typing(ev.target)||ev.ctrlKey||ev.metaKey||ev.altKey)return;const c=ev.code;snd.gesture();
      /* бег: Shift по фактическому состоянию (нажатие могло пройти мимо окна) и двойное нажатие «вперёд» */
      if(c!=="ShiftLeft"&&c!=="ShiftRight"){if(!ev.shiftKey)keys.ShiftLeft=keys.ShiftRight=false;else if(!keys.ShiftLeft&&!keys.ShiftRight)keys.ShiftLeft=true}
      if((c==="KeyW"||c==="ArrowUp")&&!ev.repeat){const n_=performance.now();if(n_-(kd.w||0)<320)keys.RunTap=true;kd.w=n_}
      if(INS.on){if(c==="KeyE"||c==="Enter"){ev.preventDefault();if(!ev.repeat)insCard();return}if(c==="Escape"){ev.preventDefault();insClose();return}
        if(c==="ArrowLeft"||c==="KeyA"){ev.preventDefault();INS.yaw-=.24;return}if(c==="ArrowRight"||c==="KeyD"){ev.preventDefault();INS.yaw+=.24;return}
        if(c==="ArrowUp"){ev.preventDefault();INS.pitch=Math.max(-.75,INS.pitch-.16);return}if(c==="ArrowDown"){ev.preventDefault();INS.pitch=Math.min(.75,INS.pitch+.16);return}
        if(MOVE.has(c)||c==="Space")insClose()}
      if(MOVE.has(c)){keys[c]=true;if(engaged())ev.preventDefault();return}
      if(c==="KeyR"&&!LB){if(engaged()){keys.KeyR=true;ev.preventDefault()}return}
      if(c==="Space"){if(!engaged())return;ev.preventDefault();const ae=document.activeElement;if(ae&&ae!==canvas&&ae.tagName==="BUTTON"){try{ae.blur();canvas.focus({preventScroll:true})}catch(e){}}if(!ev.repeat)jumpQ=true;return}
      if(LB){if((c==="KeyR"||c==="PageUp")&&!ev.repeat){ev.preventDefault();libStairs(1);return}if((c==="KeyZ"||c==="PageDown")&&!ev.repeat){ev.preventDefault();libStairs(-1);return}if(c==="KeyL"&&!ev.repeat){liftOpen();return}
        if(c==="KeyE"&&!ev.repeat&&!nearObj){libOpen(libPickC());return}}
      if(c==="KeyX"||c==="KeyF"){if(!ev.repeat)FIGHT.punch();return}
      if(c==="KeyQ"){if(!ev.repeat)FIGHT.throw_();return}
      if(c==="KeyT"){if(!ev.repeat)holdToggle();return}
      if(c==="KeyE"){if(nearObj&&!ev.repeat)activate(nearObj);return}
      if(c==="KeyG"){if(!ev.repeat)doWave();return}
      if(c==="KeyM"){if(!ev.repeat)micToggle();return}
      if(c==="KeyC"){if(!ev.repeat)toggleSit();return}
      if(c==="KeyV"){if(!ev.repeat)toggleView();return}
      if(c==="KeyP"){if(!ev.repeat)FS.toggle();return}
      if(c==="Escape"&&FS.mode==="fill"&&!locked()){FS.exit()}};
    const ku=ev=>{keys[ev.code]=false;if(ev.code==="KeyW"||ev.code==="ArrowUp")keys.RunTap=false;if(!ev.shiftKey&&ev.code!=="ShiftLeft"&&ev.code!=="ShiftRight")keys.ShiftLeft=keys.ShiftRight=false};
    on(window,"keydown",kd);on(window,"keyup",ku);
    on(window,"blur",pause);on(document,"visibilitychange",()=>{if(document.hidden)pause()});
    /* мышь: захват указателя (Pointer Lock), запасной вариант — перетаскивание */
    const k0=hud.querySelector(".mz-k0");
    const hint0=()=>{if(k0)k0.textContent=locked()?"Esc — отпустить мышь":plFail>=2?"перетаскивание — оглядеться":"клик — управлять мышью"};
    function requestLock(){if(!canvas.requestPointerLock||plFail>=2)return false;const id=++plTry;let failed=false;const fail_=()=>{if(failed||id!==plTry)return;failed=true;plFail++;hint0()};
      try{const pr=canvas.requestPointerLock();if(pr&&pr.catch)pr.catch(fail_)}catch(e){fail_()}return true}
    on(document,"pointerlockchange",()=>{if(!locked())pause();else plFail=0;hint0()});
    on(document,"pointerlockerror",()=>{plFail++;hint0()});
    on(document,"mousemove",ev=>{if(locked())look(ev.movementX||0,ev.movementY||0,.0024)});
    let drag=null,moved=0;const ray=new T.Raycaster(),mv=new T.Vector2();
    function pickAt(nx,ny){mv.set(nx,ny);ray.setFromCamera(mv,cam);const hits=ray.intersectObjects(clickable,true);if(hits.length&&hits[0].distance<9+C.d){let o=hits[0].object;while(o&&!o.userData.id&&!o.userData.go&&!o.userData.photo&&!o.userData.sobj&&!o.userData.lift&&!o.userData.pill&&!o.userData.dno&&!o.userData.mkc&&!o.userData.gofl&&!o.userData.tele)o=o.parent;if(o)return o}return null}
    function interact(){const o=nearObj||pickAt(0,0);if(o)activate(o)}
    on(canvas,"pointerdown",ev=>{try{canvas.focus({preventScroll:true})}catch(e){}
      if(locked()){if(ev.button===0){if(LB&&!nearObj&&libOpen(libPickC()))return;interact()}return}
      if(ev.pointerType==="touch"&&ev.target!==canvas)return;drag={x:ev.clientX,y:ev.clientY,id:ev.pointerId,type:ev.pointerType};moved=0;try{canvas.setPointerCapture(ev.pointerId)}catch(e){}});
    on(canvas,"pointermove",ev=>{if(!drag||drag.id!==ev.pointerId||locked())return;const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;moved+=Math.abs(dx)+Math.abs(dy);drag.x=ev.clientX;drag.y=ev.clientY;
      look(dx,dy,.0042)});
    on(canvas,"pointerup",ev=>{if(!drag||drag.id!==ev.pointerId)return;const was=moved,type=drag.type;drag=null;if(was>6)return;if(INS.on){insClose();return}
      const rc=canvas.getBoundingClientRect(),nx=((ev.clientX-rc.left)/rc.width)*2-1,ny=-((ev.clientY-rc.top)/rc.height)*2+1;
      if(ARR.pick&&ARR.open){mv.set(nx,ny);ray.setFromCamera(mv,cam);const fh0=ray.intersectObjects(floors,false)[0];ARR.pick=false;if(fh0){arrAct("here",{x:fh0.point.x,z:fh0.point.z})}else arrDraw("Не попали в пол — попробуйте ещё раз.");return}
      const o=pickAt(nx,ny);if(o){activate(o);return}
      if(LB&&libOpen(libPick(nx,ny)))return;
      if(type==="mouse"&&!coarse.matches&&requestLock())return;
      const fh=ray.intersectObjects(floors,false)[0];if(fh&&fh.distance<30)target={x:fh.point.x,z:fh.point.z}});
    on(canvas,"pointercancel",()=>{drag=null});
    on(canvas,"wheel",ev=>{if(!engaged())return;ev.preventDefault();zoom(ev.deltaMode===1?ev.deltaY*33:ev.deltaY)},{passive:false});
    /* джойстик (телефон): движение относительно камеры */
    let joy=null;on(stick,"pointerdown",ev=>{ev.stopPropagation();const b=stick.getBoundingClientRect();joy={id:ev.pointerId,cx:b.left+b.width/2,cy:b.top+b.height/2,dx:0,dy:0};try{stick.setPointerCapture(ev.pointerId)}catch(e){}});
    on(stick,"pointermove",ev=>{if(!joy||joy.id!==ev.pointerId)return;let dx=ev.clientX-joy.cx,dy=ev.clientY-joy.cy;const d=Math.hypot(dx,dy),m=40;if(d>m){dx*=m/d;dy*=m/d}joy.dx=dx/m;joy.dy=dy/m;knob.style.transform=`translate(${dx}px,${dy}px)`});
    const jend=()=>{joy=null;knob.style.transform=""};on(stick,"pointerup",jend);on(stick,"pointercancel",jend);
    /* кнопки «прыжок» и «смотреть» */
    const pad=hud.querySelector(".mz-pad"),bJump=pad&&pad.querySelector(".mz-jump"),bAct=pad&&pad.querySelector(".mz-act");
    const padBtn=(b,fn)=>{if(!b)return;on(b,"pointerdown",ev=>{ev.preventDefault();ev.stopPropagation();fn()});on(b,"click",ev=>{if(ev.detail===0)fn()})};
    padBtn(bJump,()=>{jumpQ=true});padBtn(bAct,()=>{if(nearObj)activate(nearObj)});
    /* кнопка «жест» (телефон) открывает два варианта; выбор закрывает меню */
    const bG=pad&&pad.querySelector(".mz-gst"),gMenu=hud.querySelector(".mz-gmenu"),gSit=gMenu.querySelector('[data-g="sit"]');
    const setGM=v=>{gMenu.dataset.open=v?"1":"0";if(bG)bG.setAttribute("aria-expanded",String(!!v));wrap.classList.toggle("mz-gopen",!!v)};
    function syncG(){gSit.textContent=GS.sit?"встать":"сесть"}
    padBtn(bG,()=>setGM(gMenu.dataset.open!=="1"));
    gMenu.querySelectorAll("button").forEach(b=>padBtn(b,()=>{if(b.dataset.g==="wave")doWave();else if(b.dataset.g==="take")holdToggle();else if(b.dataset.g==="punch")FIGHT.punch();else if(b.dataset.g==="throw")FIGHT.throw_();else toggleSit();setGM(false)}));
    on(canvas,"pointerdown",()=>setGM(false));on(stick,"pointerdown",()=>setGM(false));
    /* «смотреть» становится «говорить», когда ближе всех — двойник */
    const ACT_LOOK='<b>◉</b>смотреть',ACT_TALK='<b><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4.5h14v9H9l-4 3v-3H3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></b>говорить';
    let actMode="look";
    function setAct(mode,name){if(!bAct)return;if(mode!==actMode){actMode=mode;bAct.innerHTML=mode==="talk"?ACT_TALK:ACT_LOOK}bAct.setAttribute("aria-label",mode==="talk"?"Поговорить: "+name:"Рассмотреть ближайший предмет")}
    stopFns.push(()=>{if(locked())document.exitPointerLock();if(pad)pad.remove()});

    /* ---------- этап 16: силуэт → подпись → вещь в руках ---------- */
    const LOD_DARK=new T.Color(0x15171B),lodC=new T.Color();
    function stepLOD(){const px=P.x,pz=P.z;for(let i=0;i<LODS.length;i++){const L=LODS[i],g=L.grp;if(!g.parent)continue;const d=Math.hypot(g.position.x-px,g.position.z-pz);
        const k=d<=5.2?0:d>=6.4?1:(d-5.2)/1.2,a=d<=2.3?1:d>=3?0:(3-d)/.7;
        if(k!==L.k&&(Math.abs(k-L.k)>.03||k===0||k===1)){L.k=k;
          if(!L.ms){const seen=new Set();L.ms=[];L.th.traverse(x=>{const mm=x.material;if(mm&&mm.color&&!seen.has(mm)){seen.add(mm);L.ms.push([mm,mm.color.clone()])}})}
          L.ms.forEach(([mm,c0])=>{mm.color.copy(c0).lerp(LOD_DARK,k)});if(L.pp){const v=1-k*.94;L.pp.material.color.setRGB(v,v,v)}}
        if(a!==L.a&&(Math.abs(a-L.a)>.03||a===0||a===1)){L.a=a;L.pl.material.opacity=a;L.pl.visible=a>.01}}}
    const INS={on:false,id:null,S:null,cam:null,hold:null,yaw:0,pitch:0,t0:0};
    const OBJM={};opt.objs.forEach(o=>{OBJM[o.id]=o});
    /* оборот: то, чего нет в подписи. Своё поле o.back важнее; иначе — инвентарный номер, след на вещи по её роду и куда она возвращается */
    function insBackLines(o){if(typeof o.back==="string"&&o.back.trim())return o.back.trim().split(/\n+/).slice(0,7);
      const nm=String(o.name||"").toLowerCase();let h=0;for(const ch of String(o.id||o.name))h=(h*31+ch.charCodeAt(0))>>>0;
      const L=["инв. "+String(o.h||"").toUpperCase()+"-"+(o.n||0)+"/"+(h%900+100)];
      if(/печень|oreo|бутыл|банк|упаков|пакет|короб|чек|билет|этикет|таблет|лекарств|доставк/.test(nm))L.push("цена: "+(h%380+39)+",90","штрихкод наполовину стёрт");
      else if(/круж|чашк|стакан|тарел|блюд|бокал|ваз/.test(nm))L.push("скол на ободке","донышко в мелких царапинах");
      else if(/тетрад|письм|записк|книг|блокнот|фото|снимок|открытк|распечат|лист|конверт|афиш|каталог/.test(nm))L.push("на обороте карандашом — дата, без года","угол загнут");
      else if(/одеял|рубашк|халат|шарф|куртк|бель|носок|кофт|плать|футболк|плед/.test(nm))L.push("ярлык срезан","нитка у шва другого цвета");
      else if(/телефон|ноутбук|наушник|заряд|станц|экран|кабел|датчик|клавиат|камер/.test(nm))L.push("царапина у разъёма","наклейка снята, след остался");
      else if(/ключ|замок|часы|очки|ручк|ножниц|отвёрт|отверт|ложк|вилк|нож/.test(nm))L.push("потёрто там, где держат");
      else if(/ракушк|камен|ветк|лист[ьо]|шишк/.test(nm))L.push("песок в завитке","подписи не было");
      else L.push("потёртость по нижнему краю");
      if(o.ret)L.push("возвращается: "+String(o.ret).replace(/\s+/g," ").slice(0,150));
      return L}
    function insCanvas(lines,head,bg){const c=document.createElement("canvas");c.width=736;c.height=552;const g=c.getContext("2d");g.fillStyle=bg||"#EDE6D6";g.fillRect(0,0,736,552);
      g.strokeStyle="rgba(40,36,30,.22)";g.lineWidth=2;g.strokeRect(18,18,700,516);let y=74;
      if(head){g.fillStyle="#7A7062";g.font="500 22px ui-monospace,Menlo,monospace";g.fillText(head,44,y);y+=46}
      g.fillStyle="#26221C";lines.forEach((ln,i)=>{g.font=(i===0&&!head?"600 30px":"400 28px")+" Georgia,serif";let cur="";String(ln).split(" ").forEach(w=>{const t=cur?cur+" "+w:w;if(g.measureText(t).width>640&&cur){if(y<510)g.fillText(cur,44,y);y+=38;cur=w}else cur=t});if(cur&&y<510)g.fillText(cur,44,y);y+=50});
      return c}
    function insOpen(src){const o=OBJM[src.userData.id];if(!o||WORLD)return false;
      if(!INS.S){INS.S=new T.Scene();INS.cam=new T.PerspectiveCamera(32,cam.aspect,.05,12);INS.S.add(new T.HemisphereLight(0xFFFFFF,0x5A544C,1.05));const dl=new T.DirectionalLight(0xFFFFFF,.75);dl.position.set(.6,1,.9);INS.S.add(dl);
        const dim=new T.Mesh(new T.PlaneGeometry(9,9),new T.MeshBasicMaterial({color:0x07080A,transparent:true,opacity:.64,depthWrite:false}));dim.position.z=-3;INS.S.add(dim)}
      insDrop();const hold=new T.Group();hold.position.set(0,0,-1.08);
      const edge=new T.MeshLambertMaterial({color:0xD9D1C0}),backT=new T.CanvasTexture(insCanvas(insBackLines(o),"оборот"));
      const pu=opt.photo&&opt.photo(o.id);let front,bw=.46,bh=.345,bz=0;
      if(pu){const tx=new T.TextureLoader().load(pu);if(T.sRGBEncoding)tx.encoding=T.sRGBEncoding;front=new T.MeshBasicMaterial({map:tx})}
      else{front=new T.MeshBasicMaterial({map:new T.CanvasTexture(insCanvas([o.name],"",null))});
        const th=thing(o),bb=new T.Box3().setFromObject(th),sz=bb.getSize(new T.Vector3()),ct=bb.getCenter(new T.Vector3()),sc=.2/Math.max(sz.x,sz.y,sz.z,.05);
        th.scale.setScalar(sc);th.position.set(-ct.x*sc,-ct.y*sc,-ct.z*sc+.02);hold.add(th);bw=.34;bh=.255;bz=-(sz.z*sc/2+.07)}
      const bd=new T.Mesh(new T.BoxGeometry(bw,bh,.008),[edge,edge,edge,edge,front,new T.MeshBasicMaterial({map:backT})]);bd.position.z=bz;hold.add(bd);
      INS.S.add(hold);INS.hold=hold;INS.on=true;INS.id=o.id;INS.yaw=pu?0:.5;INS.pitch=pu?0:.12;INS.t0=performance.now();wrap.classList.add("mz-insp");
      const touch=coarse.matches;nearEl.hidden=false;nearEl.textContent="В руках: "+(o.name.length>40?o.name.slice(0,38)+"…":o.name)+(touch?" · ведите пальцем — повернуть · «смотреть» — запись · касание — вернуть":" · тяните мышью или ←/→ — повернуть · E — запись · Esc — вернуть");
      return true}
    function insDrop(){if(!INS.hold)return;INS.S.remove(INS.hold);INS.hold.traverse(x=>{if(x.geometry)x.geometry.dispose();const mm=x.material;(Array.isArray(mm)?mm:mm?[mm]:[]).forEach(q=>{if(q.map)q.map.dispose();q.dispose()})});INS.hold=null}
    function insClose(){if(!INS.on)return;INS.on=false;INS.id=null;insDrop();wrap.classList.remove("mz-insp");nearEl.hidden=true;nearObj=null;frame._t=null}
    function insCard(){const id=INS.id;insClose();if(id&&opt.onObj)opt.onObj(id)}
    function insTurn(dx,dy){INS.yaw+=dx*.009;INS.pitch=Math.max(-.75,Math.min(.75,INS.pitch+dy*.007))}
    function insStep(){if(joy&&Math.abs(joy.dx)+Math.abs(joy.dy)>.25){insClose();return}const k=Math.min(1,(performance.now()-INS.t0)/220),e=1-Math.pow(1-k,3);INS.hold.rotation.set(INS.pitch,INS.yaw,0);INS.hold.scale.setScalar(.72+.28*e);
      if(INS.cam.aspect!==cam.aspect){INS.cam.aspect=cam.aspect;INS.cam.updateProjectionMatrix()}INS.cam.fov=cam.aspect<.8?46:32;INS.cam.updateProjectionMatrix()}
    stopFns.push(()=>{insDrop();INS.on=false});
    /* ---------- этап 20: взять вещь в руку (T): фигура держит её перед собой, в виде от первого лица вещь видна внизу справа; T ещё раз — положить на место ---------- */
    const HOLD={on:false,id:"",g:null,fp:null,S:null,cam:null,lod:null,restore:null,home:null};
    /* этап 34: брошенное и положенное лежит, где упало (LOOSE); через 5 минут возвращается на место; T рядом с местом — положить на место */
    const LOOSE=[],LOOSE_MS=300000;
    function holdMake(id){let g=null;if(id.slice(0,5)==="prop:"){g=new T.Group();g.add(new T.Mesh(new T.CylinderGeometry(.04,.035,.13,16),new T.MeshLambertMaterial({color:parseInt(id.slice(5),16)||0xDCE8EE})))}else if(id.slice(0,5)==="book:"){g=new T.Group();const c=parseInt(id.slice(5),16)||0x6B2A22;const b=new T.Mesh(new T.BoxGeometry(.05,.21,.15),new T.MeshLambertMaterial({color:c})),pg=new T.Mesh(new T.BoxGeometry(.04,.19,.145),new T.MeshLambertMaterial({color:0xE9E0CC}));pg.position.set(.004,0,.004);g.add(b);g.add(pg)}
      else{const o=OBJM[id];if(!o)return null;const th=thing(o),bb=new T.Box3().setFromObject(th),sz=bb.getSize(new T.Vector3()),ct=bb.getCenter(new T.Vector3()),sc=Math.min(1,.24/Math.max(sz.x,sz.y,sz.z,.05));th.scale.setScalar(sc);th.position.set(-ct.x*sc,-ct.y*sc,-ct.z*sc);g=new T.Group();g.add(th)}
      return g}
    /* мелкая вещь обстановки (стакан, бутылка, книга на полке…): то, на что смотрит точка, не больше полуметра. Берётся вместе с соседними частями; на месте исчезает, T возвращает */
    const prRay=new T.Raycaster(),prV=new T.Vector2(),prS=new T.Vector3(),prP=new T.Vector3(),prQ=new T.Quaternion();
    function propTake(dry){const list=((PROPS&&PROPS.meshes)||[]).filter(me=>me.visible&&me.userData.items);if(!list.length)return null;prV.set(0,0);prRay.layers.enableAll();prRay.setFromCamera(prV,cam);prRay.far=C.d+2.6;const hs_=prRay.intersectObjects(list,false).slice(0,5);let h=null,hit=null;
      const small=it=>{if(it.geo===PROPS.G.plane||it.v0==null||it.taken)return false;it.m.decompose(prP,prQ,prS);return Math.max(Math.abs(prS.x),Math.abs(prS.y),Math.abs(prS.z))<=.8};
      /* ближайшая мелкая вещь на луче: крупное (стол, полка) луч проходит насквозь */
      for(const x of hs_){if(!x.face)continue;const vi=x.face.a,it=x.object.userData.items.find(it=>it.v0!=null&&vi>=it.v0&&vi<it.v0+it.vn);if(it&&small(it)){h=x;hit=it;break}}
      /* этап 35: луч мимо — ближайшая мелочь перед собой в 1,6 м (на уровне рук), чтобы не целиться пикселем */
      if(!hit){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);let bd=1e9;list.forEach(me=>me.userData.items.forEach(it=>{if(!small(it))return;const ex=it.m.elements;const x=ex[12],y=ex[13],z=ex[14],dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(d>1.6||d<.15)return;const dy=y-(P.y||0);if(dy<.15||dy>2.1)return;const dot=(dx*fx+dz*fz)/d;if(dot<.35)return;const sc=d*(1.6-dot)+Math.abs(dy-1.1)*.4;if(sc<bd){bd=sc;hit=it;h={object:me}}}))}
      if(!hit)return null;const items=h.object.userData.items;hit.m.decompose(prP,prQ,prS);const c0=prP.clone();if(dry)return {x:c0.x,y:c0.y,z:c0.z};
      const cl=items.filter(it=>small(it)&&Math.hypot(prP.x-c0.x,prP.z-c0.z)<.2&&Math.abs(prP.y-c0.y)<.42).slice(0,14);
      const pos=h.object.geometry.attributes.position,save=[],g=new T.Group(),inv=new T.Matrix4().makeTranslation(-c0.x,-c0.y,-c0.z),glass=!!h.object.material.transparent;let ext=.05;
      const hideL=[];cl.forEach(it=>{it.taken=true;save.push([it,pos.array.slice(it.v0*3,(it.v0+it.vn)*3)]);hideL.push(it);
        const me=new T.Mesh(it.geo,new T.MeshLambertMaterial({color:it.c.getHex(),transparent:glass,opacity:glass?.55:1}));me.matrixAutoUpdate=false;me.matrix.copy(inv).multiply(it.m);g.add(me);
        it.m.decompose(prP,prQ,prS);ext=Math.max(ext,Math.abs(prS.x),Math.abs(prS.y),Math.abs(prS.z),Math.abs(prP.y-c0.y)*2)});
      /* этап 52: вещь исчезает с места только когда рука до неё дотянулась; в руке — того же размера и формы */
      const hide=()=>{hideL.forEach(it=>{if(!it.taken)return;for(let i=it.v0;i<it.v0+it.vn;i++)pos.setXYZ(i,c0.x,-50,c0.z)});pos.needsUpdate=true};setTimeout(hide,HUM.TAKE*500);const w=new T.Group();w.userData.shared=true;w.add(g);
      return {group:w,color:hit.c.getHex(),home:{x:c0.x,y:c0.y,z:c0.z},restore(){save.forEach(([it,a])=>{pos.array.set(a,it.v0*3);it.taken=false});pos.needsUpdate=true}}}
    /* этап 52: вещь в руке — копия самой вещи сцены в её настоящем размере и повороте (без пересборки и уменьшения) */
    function holdClone(src){src.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(src),ct=bb.getCenter(new T.Vector3()),c=src.clone(true);
      src.matrixWorld.decompose(prP,prQ,prS);c.position.copy(prP).sub(ct);c.quaternion.copy(prQ);c.scale.copy(prS);c.visible=true;c.traverse(x=>{x.visible=true;if(x.material)x.material=Array.isArray(x.material)?x.material.map(q=>q.clone()):x.material.clone()});
      const w=new T.Group();w.add(c);w.userData.shared=true;w.userData.hs=1;w.userData.ws=1;return w}
    /* держать за край: центр вещи — чуть ниже и впереди ладони, крупное не протыкает руку */
    function holdGrip(g){g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.setScalar(1);g.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g),sz=b.getSize(new T.Vector3());g.position.set(0,-Math.max(0,sz.y*.32-.03),-Math.max(0,sz.z*.25-.02))}
    function holdAttach(fig,g){g.scale.setScalar(g.userData.hs||1);if(fig.hand){holdGrip(g);fig.hand.add(g);return}g.position.set(0,-.6,.1);g.rotation.set(-1.15,0,0);fig.armR.add(g)}
    function holdFree(g){if(!g)return;if(g.parent)g.parent.remove(g);const sh=!!g.userData.shared;g.traverse(x=>{if(x.geometry&&!sh)x.geometry.dispose();const mm=x.material;(Array.isArray(mm)?mm:mm?[mm]:[]).forEach(q=>q.dispose())})}
    function holdPut(){if(!HOLD.on)return;holdFree(HOLD.g);holdFree(HOLD.fp);HOLD.g=HOLD.fp=null;if(HOLD.lod)HOLD.lod.th.visible=true;HOLD.lod=null;if(HOLD.restore){HOLD.restore();HOLD.restore=null}HOLD.on=false;HOLD.id="";HOLD.home=null;P.hd="";snd.cue("chat");frame._t=null}
    /* отпустить вещь, не возвращая её на место: g остаётся живой (лежит в мире или летит) */
    function holdRelease(){const it={g:HOLD.g,id:HOLD.id,restore:HOLD.restore,lod:HOLD.lod,home:HOLD.home};if(HOLD.g&&HOLD.g.parent)HOLD.g.parent.remove(HOLD.g);holdFree(HOLD.fp);HOLD.fp=null;HOLD.g=null;HOLD.restore=null;HOLD.lod=null;HOLD.home=null;HOLD.on=false;HOLD.id="";P.hd="";frame._t=null;return it}
    function looseAdd(it,x,y,z,ry){const g=it.g;g.position.set(x,y,z);g.rotation.set(0,ry||0,0);g.scale.setScalar(g.userData.ws||1);if(!g.parent)S.add(g);it.t0=performance.now();LOOSE.push(it);return it}
    function looseBack(it){const j=LOOSE.indexOf(it);if(j>=0)LOOSE.splice(j,1);if(it.g.parent)it.g.parent.remove(it.g);holdFree(it.g);if(it.lod)it.lod.th.visible=true;if(it.restore)try{it.restore()}catch(e){}}
    function looseStep(now){for(let i=LOOSE.length-1;i>=0;i--)if(now-LOOSE[i].t0>LOOSE_MS)looseBack(LOOSE[i])}
    stopFns.push(()=>{LOOSE.slice().forEach(looseBack)});
    /* положить: рядом с местом — на место, иначе — на пол (или на стол) перед собой */
    function holdDrop(){if(!HOLD.on)return;const h=HOLD.home;if(!h||Math.hypot(P.x-h.x,P.z-h.z)<1.7){holdPut();return}
      const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),x=P.x+fx*.65,z=P.z+fz*.65,it=holdRelease(),g=it.g;g.scale.setScalar(g.userData.ws||1);g.rotation.set(0,0,0);g.position.set(0,0,0);g.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(g),hh=(bb.max.y-bb.min.y)||.1;
      const y=groundAt(x,z,(P.y||0)+1.2,1.3);looseAdd(it,x,y+hh/2+.01,z,P.yaw);snd.cue("chat")}
    /* взять с пола: ближайшая лежащая вещь в 1,7 м */
    function looseNear(){let best=null,bd=1.7;LOOSE.forEach(it=>{const d=Math.hypot(it.g.position.x-P.x,it.g.position.z-P.z);if(d<bd&&Math.abs(it.g.position.y-(P.y||0))<1.8){bd=d;best=it}});return best}
    function looseTake(it){const j=LOOSE.indexOf(it);if(j>=0)LOOSE.splice(j,1);if(it.g.parent)it.g.parent.remove(it.g);HOLD.g=it.g;HOLD.id=it.id;HOLD.restore=it.restore;HOLD.lod=it.lod;HOLD.home=it.home;HOLD.on=true;P.hd=it.id;me.userData.reach=it.g.position.clone();holdAttach(me.userData.fig,it.g);holdFp();snd.cue("chat")}
    /* любая отдельная мелочь сцены (бутылка, чашка, книга, коробка), на которую смотрит точка: не больше 0,75 м, не фигура и не кнопка */
    const mtRay=new T.Raycaster(),mtB=new T.Box3(),mtS=new T.Vector3();
    const MTC={t:-1e9,c:null,hi:-1};
    function meshTake(dry){const nowT=performance.now();if(dry&&MTC.c&&nowT-MTC.t<1500)return meshPick(MTC.c,dry);const skip=new Set();[me,...Object.values(AV),...NPC.map(n=>n.g),...(window.__mzFightG||[]).map(n=>n.g)].forEach(o=>o&&o.traverse(x=>skip.add(x)));clickable.forEach(o=>o.traverse(x=>skip.add(x)));LOOSE.forEach(it=>it.g.traverse(x=>skip.add(x)));
      const fl=new Set(floors),c=[];S.traverse(o=>{if(!o.isMesh||!o.visible||skip.has(o)||fl.has(o)||!o.geometry||o.geometry.type==="PlaneGeometry"||!o.material||Array.isArray(o.material)||o.material.isMeshBasicMaterial)return;let v=o.parent,ok=true;while(v&&v!==S){if(!v.visible){ok=false;break}v=v.parent}if(ok)c.push(o)});MTC.c=c;MTC.t=nowT;return meshPick(c,dry)}
    function meshPick(c,dry){
      prV.set(0,0);mtRay.setFromCamera(prV,cam);mtRay.far=C.d+2.6;const hs_=mtRay.intersectObjects(c,false).slice(0,6);
      for(const h of hs_){const o=h.object;mtB.setFromObject(o);mtB.getSize(mtS);const mx=Math.max(mtS.x,mtS.y,mtS.z);if(mx>.75||mx<.03)continue;if(Math.hypot(h.point.x-P.x,h.point.z-P.z)>2.8||!o.visible)continue;if(dry){const q=mtB.getCenter(new T.Vector3());return {x:q.x,y:mtB.min.y,z:q.z}}
        const ct=mtB.getCenter(new T.Vector3()),cl=new T.Mesh(o.geometry,o.material.clone());o.matrixWorld.decompose(prP,prQ,prS);cl.quaternion.copy(prQ);cl.scale.copy(prS);cl.position.set(prP.x-ct.x,prP.y-ct.y,prP.z-ct.z);
        const w=new T.Group(),inner=new T.Group();inner.add(cl);w.add(inner);w.userData.shared=true;w.userData.hs=1;w.userData.ws=1;setTimeout(()=>{if(w.parent)o.visible=false},HUM.TAKE*500);
        return {group:w,color:(o.material.color?o.material.color.getHex():0xCCCCCC),home:{x:ct.x,y:ct.y,z:ct.z},restore(){o.visible=true}}}
      return null}
    function holdToggle(){if(pmTake())return;if(HOLD.on){holdDrop();return}{const it=looseNear();if(it){looseTake(it);return}}if(FIGHT_HOOK.take&&FIGHT_HOOK.take())return;let id="",pr=null,home=null;
      if(INS.on){id=INS.id;insClose()}else if(!WORLD&&nearObj&&nearObj.userData.id&&OBJM[nearObj.userData.id]){id=nearObj.userData.id;if(BOOKPED[id]!==nearObj){const n_=nearObj,bs_=new T.Box3().setFromObject(n_).getSize(new T.Vector3());/* в руку — то, что в руку помещается: не стена, не башня */
          if(Math.max(bs_.x,bs_.y,bs_.z)>1.7)id=null;else{HOLD.src=n_;setTimeout(()=>{if(HOLD.src===n_&&HOLD.on)n_.visible=false},HUM.TAKE*500);HOLD.restore=()=>{n_.visible=true};home={x:n_.position.x,y:n_.position.y,z:n_.position.z}}}}
      else if(LB){const b=libPickC();if(b)id="book:"+b.color.toString(16)}
      if(!id){pr=propTake();if(pr){id="prop:"+pr.color.toString(16);home=pr.home;const inner=pr.group.children[0];pr.group.userData.hs=1;pr.group.userData.ws=1}}
      if(!id){pr=meshTake();if(pr){id="prop:"+pr.color.toString(16);home=pr.home}}
      if(!id){nearEl.hidden=false;nearEl.textContent=LB?"Наведите точку на том и нажмите T":"Подойдите к вещи или наведите на неё точку и нажмите T";frame._t=null;return}
      const g=pr?pr.group:(HOLD.src?holdClone(HOLD.src):holdMake(id));HOLD.src=null;if(!g){if(HOLD.restore){HOLD.restore();HOLD.restore=null}return}if(pr)HOLD.restore=pr.restore;if(!pr&&!g.userData.ws){const o_=nearObj;let k=1;if(o_&&!LB){const bs=new T.Box3().setFromObject(o_).getSize(new T.Vector3());k=Math.max(1,Math.min(4,Math.max(bs.x,bs.y,bs.z)/.24))}g.userData.ws=1;g.userData.hs=1}
      {const hm=home||(pr&&pr.home);me.userData.reach=hm&&isFinite(hm.x)?new T.Vector3(hm.x,hm.y!=null?hm.y:.8,hm.z):null;/* этап 61: повернуться к вещи, прежде чем тянуться */if(me.userData.reach){const dx=me.userData.reach.x-P.x,dz=me.userData.reach.z-P.z;if(Math.hypot(dx,dz)>.15&&!fpMode())P.yaw=Math.atan2(-dx,-dz)}}
      HOLD.g=g;HOLD.id=id;HOLD.on=true;HOLD.home=home||(LB?null:{x:P.x,y:P.y||0,z:P.z});P.hd=id;holdAttach(me.userData.fig,g);
      HOLD.lod=LODS.find(L=>L.grp===BOOKPED[id])||null;if(HOLD.lod)HOLD.lod.th.visible=false;
      if(!HOLD.S){HOLD.S=new T.Scene();HOLD.cam=new T.PerspectiveCamera(50,cam.aspect,.05,5);HOLD.S.add(new T.HemisphereLight(0xFFFFFF,0x5A544C,1));const dl=new T.DirectionalLight(0xFFFFFF,.6);dl.position.set(.5,1,.8);HOLD.S.add(dl)}
      holdFp();if(markFound(id))snd.cue("found");else snd.cue("chat")}
    function holdFp(){if(!HOLD.S){HOLD.S=new T.Scene();HOLD.cam=new T.PerspectiveCamera(50,cam.aspect,.05,5);HOLD.S.add(new T.HemisphereLight(0xFFFFFF,0x5A544C,1));const dl=new T.DirectionalLight(0xFFFFFF,.6);dl.position.set(.5,1,.8);HOLD.S.add(dl)}
      const g=HOLD.g.clone();g.userData=Object.assign({},HOLD.g.userData,{shared:true});g.traverse(x=>{if(x.material)x.material=x.material.clone()});g.scale.setScalar(1);g.position.set(0,0,0);g.rotation.set(0,0,0);g.updateMatrixWorld(true);const fb=new T.Box3().setFromObject(g).getSize(new T.Vector3()),fm=Math.max(fb.x,fb.y,fb.z);g.position.set(.22+fm*.25,-.14-fm*.3,-.55-fm*.9);g.rotation.set(.1,-.5,0);g.userData.fpB=g.position.clone();HOLD.fpT0=performance.now();HOLD.fp=g;HOLD.S.add(g)}
    /* этап 61: вещь в руке от первого лица — поднимается снизу при взятии, при броске уходит назад-вверх и выбрасывается вперёд */
    function holdFpAnim(now){const g=HOLD.fp,B=g&&g.userData.fpB;if(!B)return;const e=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};const tin=e((now-(HOLD.fpT0||0))/380);
      g.position.set(B.x+.05*(1-tin),B.y-.32*(1-tin),B.z+.12*(1-tin));g.rotation.set(.1-.5*(1-tin),-.5,0);
      if(HOLD.thr){const p=(now-HOLD.thr)/(HUM.THROW*1000),ph=thPh(p);g.position.x+=.1*ph.w-.06*ph.s;g.position.y+=.2*ph.w+.05*ph.s;g.position.z+=.28*ph.w-.55*ph.s;g.rotation.x+=-.7*ph.w+.5*ph.s}}
    window.__mzSmallProps=()=>{const out=[];((PROPS&&PROPS.meshes)||[]).forEach(me=>{if(!me.visible)return;(me.userData.items||[]).forEach(it=>{if(it.geo===PROPS.G.plane||it.v0==null)return;it.m.decompose(prP,prQ,prS);if(Math.max(Math.abs(prS.x),Math.abs(prS.y),Math.abs(prS.z))<=.3&&Math.min(Math.abs(prS.x),Math.abs(prS.y),Math.abs(prS.z))>=.07&&prP.y>.7&&prP.y<1.3)out.push([+prP.x.toFixed(2),+prP.y.toFixed(2),+prP.z.toFixed(2)])})});return out};
    stopFns.push(()=>{holdFree(HOLD.g);holdFree(HOLD.fp);if(HOLD.lod)HOLD.lod.th.visible=true;if(HOLD.restore)try{HOLD.restore()}catch(e){}});
    function activate(o){if(locked())document.exitPointerLock();pause();if(pmAct(o))return;if(o.userData.lift){liftOpen();return}if(o.userData.pill){pillCard();return}if(o.userData.dno){dnoOpen();return}if(o.userData.mkc){mkCard(o.userData.mkc);return}if(o.userData.gofl){goFloor(o.userData.gofl,o.userData.label);return}if(o.userData.tele){teleGo(o.userData.tele);return}if(o.userData.sobj){wOpenObj(o);return}if(o.userData.photo){openPhoto(o.userData.photo);return}if(o.userData.go){snd.cue("chat");const nav=(window.__APP&&window.__APP.go)||window.__goMsgs;if(nav)nav(o.userData.go);return}if(o.userData.id){if(INS.on&&INS.id===o.userData.id){insCard();return}if(markFound(o.userData.id))snd.cue("found");if(opt.onObj)opt.onObj(o.userData.id)}}

    /* ---------- этап 27: таблетка и регулируемый сон ---------- */
    const DREAM={k:0,t0:0,dur:0,el:null,line:-1};
    const DREAM_L=["всё на своих местах","никто ничего не ждёт","можно не думать","решать не нужно","здесь всё так, как ты хочешь","тепло","свет ровный, ни одной сбитой ноты","ну и ладно"];
    function pillMesh(x,y,z,ry){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry||0;
      const cb=new T.Mesh(new T.BoxGeometry(.16,.055,.11),mat(0xF4F5F7));cb.position.y=.03;g.add(cb);
      const st=new T.Mesh(new T.BoxGeometry(.161,.012,.111),mat(0x3B6FB0));st.position.y=.046;g.add(st);
      const bl=new T.Mesh(new T.BoxGeometry(.12,.008,.075),mat(0xC9CED4));bl.position.set(.13,.006,.02);bl.rotation.y=.4;g.add(bl);
      for(let i=0;i<6;i++){const d=new T.Mesh(new T.CylinderGeometry(.011,.011,.012,10),mat(0xFFFFFF));d.position.set(.13+((i%3)-1)*.03*Math.cos(.4)+(i<3?-.012:.012)*Math.sin(.4),.014,.02+((i%3)-1)*-.03*Math.sin(.4)+(i<3?-.012:.012)*Math.cos(.4));g.add(d)}
      g.userData={pill:true,label:"Таблетки · «фон»"};S.add(g);clickable.push(g);return g}
    function bookPill(){const h=HALLZ.find(q=>q.k==="kl");if(h){const x=HW-.75,z=h.cz+2.2;box(.62,.82,.46,mat(0xF0EFEC),x,.41,z,true);pillMesh(x-.02,.82,z,-Math.PI/2)}
      /* конец «Красоты»: проём, как между залами, за ним — светлый переход в супермаркет */
      const k=HALLZ.find(q=>q.k==="kr");if(k&&opt.lift){walk.push([-1.3,1.3,k.z1-1.2,k.z1+.6]);
        if(EZ)textPlane(textCanvas("Супермаркет · Зал поединков","прямо, затем у правой стены",{nosign:1,w:1000,h:220,ts:52,bs:30,pad:26,bg:"#141619",fg:"#E9EDF0",fg2:"#E0473A",font:"Golos Text, sans-serif"}),2.3,.5,0,3.9,k.z1+.17,0,true);
        k.pools.push({x:0,z:k.z1+2,r:2.6,w:1.3,c:[.25,.28,.32],lc:0xF4F8FF})}}
    const KRD={z:0,on:false,busy:false};
    function goFloor(k,label){const go=WORLD?WORLD.onLift:(opt.lift&&opt.lift.go);if(!go)return;CARRY={at:Date.now(),fs:FS&&FS.mode?1:0,view:C.want};snd.cue("chat");
      if(CARRY.fs){let cv=document.getElementById("mzCarry");if(!cv){cv=document.createElement("div");cv.id="mzCarry";cv.setAttribute("aria-hidden","true");cv.style.cssText="position:fixed;inset:0;z-index:2147483000;background:#0C0E10;color:#CFC6B4;display:grid;place-items:center;font:500 14px/1 system-ui,sans-serif;letter-spacing:.08em";cv.textContent=label||"переход";document.body.appendChild(cv)}clearTimeout(window.__mzCarryT);window.__mzCarryT=setTimeout(()=>{const c=document.getElementById("mzCarry");if(c)c.remove()},9000)}
      go(k)}
    function krDoorStep(now){return;if(!KRD.on||KRD.busy)return;if(P.z<KRD.z-5.4&&Math.abs(P.x)<3.5){KRD.busy=true;goFloor("mk","супермаркет")}}
    function pillCard(){if(locked())document.exitPointerLock();pause();const old=wrap.querySelector(".mz-pill");if(old)old.remove();
      const d=document.createElement("div");d.className="mz-pill mz-mkc";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Таблетки");
      const n=+(lsGet("cv2_pills")||0);
      d.innerHTML=`<div class="mz-mkcb"><b>Таблетки · «фон»</b><p>Регуляция сна. По одной перед сном. Сны становятся спокойнее и предсказуемее; днём — ровнее.</p>
        <p class="mz-mkcs">Оборот: «Партия −7 · 23 · 41. Годен до: май 2028. Не является лекарственным средством».</p>${n?`<p class="mz-mkcs">Принято: ${n}</p>`:""}
        <div class="mz-mkcr"><button type="button" data-p="take">Принять</button><button type="button" data-p="x">Положить</button></div></div>`;
      wrap.appendChild(d);const close=()=>{d.remove();try{canvas.focus({preventScroll:true})}catch(e){}};
      d.addEventListener("click",ev=>{const b=ev.target.closest("[data-p]");if(ev.target===d||(b&&b.dataset.p==="x")){close();return}if(b&&b.dataset.p==="take"){close();pillTake()}});
      d.addEventListener("keydown",ev=>{if(ev.key==="Escape"){ev.preventDefault();close()}});setTimeout(()=>{const b=d.querySelector("[data-p=take]");if(b)b.focus()},20)}
    function pillTake(){lsSet("cv2_pills",String(+(lsGet("cv2_pills")||0)+1));try{if(window.Backend&&Backend.track)Backend.track("obj","pill")}catch(e){}
      DREAM.t0=performance.now();DREAM.dur=reduce?40000:120000;DREAM.line=-1;snd.cue("found");
      if(!DREAM.el){DREAM.el=document.createElement("div");DREAM.el.className="mz-dream";DREAM.el.setAttribute("aria-live","polite");wrap.appendChild(DREAM.el)}}
    function dreamStep(now){if(!DREAM.t0){return}const t=now-DREAM.t0,D=DREAM.dur,fi=6000,fo=9000;let k=t<fi?t/fi:t>D-fo?Math.max(0,(D-t)/fo):1;k=k*k*(3-2*k);DREAM.k=k;
      canvas.style.filter=k>.01?`saturate(${(1+.5*k).toFixed(3)}) brightness(${(1+.07*k).toFixed(3)}) hue-rotate(${(-14*k).toFixed(1)}deg) blur(${(.7*k).toFixed(2)}px)`:"";
      if(!reduce&&k>.05)C.yaw+=Math.sin(now/2600)*.00045*k;
      const li=Math.floor(t/9000);if(DREAM.el){if(li!==DREAM.line&&t<D-fo){DREAM.line=li;DREAM.el.textContent=DREAM_L[li%DREAM_L.length];DREAM.el.classList.remove("on");void DREAM.el.offsetWidth;DREAM.el.classList.add("on")}DREAM.el.style.opacity=String(k)}
      if(t>=D){DREAM.t0=0;DREAM.k=0;canvas.style.filter="";if(DREAM.el){DREAM.el.remove();DREAM.el=null}}}
    stopFns.push(()=>{canvas.style.filter=""});

    /* ---------- этап 27: вход в клуб через библиотеку. Адрес — на обороте упаковки таблеток; книга со светлым корешком появляется после минуты тишины ---------- */
    const DNO={q:23,r:41,L:-7,still:0,shown:false,grp:null,whisper:null,hinted:false};
    function libJump(q,r,L){if(!LB)return;LB.cells.forEach(libDrop);LB.cells.clear();LB.q=q|0;LB.r=r|0;LB.L=L|0;LB.oy=0;LB.climb=null;LB.rail=null;LB.glide=null;
      P.x=0;P.z=2.4;P.y=0;V.x=V.z=V.vy=0;V.ground=true;target=null;piv.set(P.x,1.55,P.z);libWid();libSync();libSave();mapDirty=true;snd.cue("chat")}
    function dnoWhisper(t){if(!DNO.whisper){DNO.whisper=document.createElement("div");DNO.whisper.className="mz-dream on";wrap.appendChild(DNO.whisper)}DNO.whisper.textContent=t;DNO.whisper.style.opacity="1";
      clearTimeout(DNO.wt);DNO.wt=setTimeout(()=>{if(DNO.whisper){DNO.whisper.remove();DNO.whisper=null}},6000)}
    function dnoHide(){if(DNO.grp){S.remove(DNO.grp);const i=clickable.indexOf(DNO.grp);if(i>=0)clickable.splice(i,1);DNO.grp=null}DNO.shown=false}
    function dnoStep(dt,now){const here=LB.q===DNO.q&&LB.r===DNO.r&&LB.L===DNO.L&&!LB.climb;
      if(!here){if(DNO.grp||DNO.shown)dnoHide();DNO.still=0;DNO.t0=0;DNO.hinted=false;return}
      if(DNO.shown)return;const moving=Math.hypot(V.x,V.z)>.06||target;if(moving||!DNO.t0)DNO.t0=now;DNO.still=(now-DNO.t0)/1000;
      if(!DNO.hinted&&DNO.still>3){DNO.hinted=true;dnoWhisper("Здесь тихо. Постойте.")}
      if(DNO.still>=40)dnoShow()}
    function dnoShow(){const G=LB.G;let dx=-G.SX,dz=-G.SZ,dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;let x=dx*(G.SH+1.2),z=dz*(G.SH+1.2);
      for(let a=0;a<12&&!libValid(x,z);a++){const t=a*.5;x=Math.cos(t)*(G.SH+1.2);z=Math.sin(t)*(G.SH+1.2)}
      const g=new T.Group();g.position.set(x,0,z);g.rotation.y=Math.atan2(-x,-z);
      const lec=new T.Mesh(new T.BoxGeometry(.5,1.02,.38),mat(0x3A2A1E));lec.position.y=.51;g.add(lec);
      const bk=new T.Mesh(new T.BoxGeometry(.34,.06,.25),new T.MeshLambertMaterial({color:0xF3E6C4,emissive:0xFFE9B0,emissiveIntensity:.55}));bk.position.y=1.06;bk.rotation.x=-.18;g.add(bk);
      g.userData={dno:true,label:"Книга со светлым корешком"};S.add(g);clickable.push(g);DNO.grp=g;DNO.shown=true;snd.cue("found");dnoWhisper("На пюпитре — книга. Корешок светлее остальных.")}
    function dnoOpen(){if(locked())document.exitPointerLock();pause();const d=document.createElement("div");d.className="mz-mkc";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Книга со светлым корешком");
      d.innerHTML=`<div class="mz-mkcb mz-dnob"><b>Страница 1 из 410</b><p>Все остальные книги здесь случайны. Эта — нет, и ты это понял, потому что стоял и молчал. Молчание засчитывается как согласие.</p>
        <p>Ты прочитал номер партии как адрес. Ты поверил дежурному, который задаёт скучные вопросы. Ты не спросил, кто ты снаружи, — и мы не спросим.</p>
        <p>Ниже берега, воды и глубины есть комната, о которой остальные не знают. Капли туда не приносят. Туда спускаются.</p>
        <p class="mz-mkcs">До среды.</p><div class="mz-mkcr"><button type="button" data-d="go">Спуститься на дно</button><button type="button" data-d="x">Закрыть книгу</button></div></div>`;
      wrap.appendChild(d);const close=()=>{d.remove();try{canvas.focus({preventScroll:true})}catch(e){}};
      d.addEventListener("click",ev=>{const b=ev.target.closest("[data-d]");if(ev.target===d||(b&&b.dataset.d==="x")){close();return}
        if(b&&b.dataset.d==="go"){lsSet("cv2_dno","1");try{if(window.Backend&&Backend.track)Backend.track("view","dno")}catch(e){}close();
          if(FS&&FS.mode)try{FS.exit()}catch(e){}try{history.pushState(null,"","#club/dno")}catch(e){}if(window.ClubDno)window.ClubDno.show();else location.hash="#club/dno"}});
      d.addEventListener("keydown",ev=>{if(ev.key==="Escape"){ev.preventDefault();close()}});setTimeout(()=>{const b=d.querySelector("[data-d=go]");if(b)b.focus()},20)}

    /* ---------- этап 27: большой супермаркет (WORLD.market) ---------- */
    function mkLayout(){const W=MK.W,L=MK.L,H=MK.H;WN.wmk="Супермаркет";WID="f:mk";
      const pools=[];for(let z=-6;z>-L+2;z-=9)for(let x=-W/2+6;x<W/2-2;x+=9)pools.push({x,z,r:5.2,w:1});
      HALLZ.push({k:"wmk",side:true,bz:0,world:"c",wid:WID,floor:"smtiles",D:L,z0:0,z1:-L,x0:-W/2,x1:W/2,H,cz:-L/2,cx:0,pools,name:"Супермаркет",short:"Супермаркет",spawn:{x:0,z:-3.2,yaw:0},hit:[-W/2,W/2,-L,0]});
      WHI[WID]=0;
      const g=new T.PlaneGeometry(W,L,Math.ceil(W/1.2),Math.ceil(L/1.2));const fm=new T.Mesh(g,bmat({map:tex("smtiles","",[W/2.4,L/2.4])}));fm.rotation.x=-Math.PI/2;fm.position.set(0,0,-L/2);S.add(fm);floors.push(fm);surf.push(fm);
      walk.push([-W/2+.45,W/2-.45,-L+.45,-.55]);walk.push([-1.3,1.3,-1.0,-.1])}
    const MKDEP=[["Память","то, что было, — без пыли",[0x8A6A4A,0xB89A72,0x6B5238,0xD8C8AE,0x5A4532]],["Голоса","любимые, 0,5 л",[0x2F6E73,0x5FA8A8,0x9FD3C8,0x1E4A4E,0xC9E6E0]],["Сны","по рецепту и без",[0x5B5FA8,0x8C8FD6,0xB9BBEA,0x3A3D7A,0xE0E1F7]],["Утешение","тёплое, мягкое",[0xE08A6A,0xF2B48C,0xC95A4A,0xF7D2B8,0xA84A3A]],
      ["Внимание","концентрат",[0xD23A2A,0xF2C230,0x1E1E1E,0xF7F2E0,0xB0302A]],["Детство","как в девять лет",[0x2E6DB4,0xE0B020,0xC0392B,0x3C9A4A,0xF2F2F2]],["Тишина","без добавок",[0xF2F2F0,0xD8DCE0,0xB9BEC4,0xE9EBEE,0xA9AEB3]],["Согласие второй стороны","нет в наличии",[0xE9EBEE]]];

    /* этап 47: товары супермаркета — атлас упаковок 8×8 (отдел × вариант), коробки, банки и бутылки пачками (InstancedMesh),
       ценники вдоль полок. Названия — отделов книги, без настоящих марок */
    const MKV=["классика","домашнее","отборное","лёгкое","крепкое","мягкое","новинка","семейное"],MKWT=["450 г","0,5 л","1 л","250 г","900 г","330 мл","200 г","1,5 л"];
    function mkAtlas(){const N=8,C=256,cv=document.createElement("canvas");cv.width=cv.height=N*C;const g=cv.getContext("2d");let sd=5;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
      for(let d=0;d<N;d++){const dep=MKDEP[d%MKDEP.length],pal=dep[2];for(let v=0;v<N;v++){const x=v*C,y=d*C,hex=n=>"#"+n.toString(16).padStart(6,"0"),c0=hex(pal[v%pal.length]),c1=hex(pal[(v+2)%pal.length]);
          const gr=g.createLinearGradient(x,y,x,y+C);gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;g.fillRect(x,y,C,C);
          g.fillStyle="rgba(255,255,255,.88)";g.fillRect(x+14,y+C*.36,C-28,C*.3);g.fillStyle="rgba(0,0,0,.18)";g.fillRect(x,y+C-10,C,10);
          g.beginPath();g.fillStyle="rgba(255,255,255,.35)";g.arc(x+C*.72,y+C*.2,C*.13,0,7);g.fill();
          g.fillStyle="#1E242A";g.font="700 34px Golos Text, sans-serif";g.textAlign="center";const nm=dep[0].length>12?dep[0].split(" ")[0]:dep[0];g.fillText(nm,x+C/2,y+C*.47);
          g.font="500 22px Golos Text, sans-serif";g.fillStyle="#3A4048";g.fillText(MKV[v],x+C/2,y+C*.6);
          g.fillStyle="#FFFFFF";g.font="600 22px Golos Text, sans-serif";g.fillText(MKWT[(v+d)%8],x+C/2,y+C*.86);
          g.fillStyle="#FFFFFF";g.fillRect(x+C-74,y+C-58,56,40);g.fillStyle="#111";for(let k=0;k<20;k++){const bw=1+Math.floor(r()*3);g.fillRect(x+C-70+k*2.6,y+C-54,bw*.8,30)}g.textAlign="left"}}
      const t=new T.CanvasTexture(cv);t.anisotropy=4;if(T.sRGBEncoding)t.encoding=T.sRGBEncoding;return t}
    let MKG=null;function mkGoods(MKP){const tex_=mkAtlas(),mat_=new T.MeshLambertMaterial({map:tex_});
      mat_.onBeforeCompile=sh=>{sh.vertexShader="attribute vec2 iuv;\n"+sh.vertexShader.replace("#include <uv_vertex>","#include <uv_vertex>\n#ifdef USE_UV\n vUv=uv*.125+iuv;\n#endif")};mat_.customProgramCacheKey=()=>"mkgoods";
      const box=new T.BoxGeometry(1,1,1).translate(0,.5,0),can=new T.CylinderGeometry(1,1,1,10).translate(0,.5,0);
      const bot=new T.LatheGeometry([[0,0],[.92,0],[1,.05],[1,.6],[.9,.7],[.42,.82],[.36,.9],[.38,.96],[.38,1],[0,1]].map(p=>new T.Vector2(p[0],p[1])),8);
      const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),Sc=new T.Vector3();
      /* этап 59: товары видны только в супермаркете и рядом — раньше 2,3 млн треугольников рисовались из любого зала */const grp=new T.Group();grp.name="mkgoods";S.add(grp);MKG={g:grp,ch:[],hi:H_.wmk?HALLZ.indexOf(H_.wmk):-1};grp.visible=MKG.hi<0;try{if(MKG.hi>=0)grp.visible=adj(MKG.hi,lastHall)}catch(e){}
      /* этап 59: товары кусками по 8×8 м — у каждого куска своя граница, невидимые с камеры куски не рисуются */
      const mk1=(geo0,list)=>{const geo=geo0.clone(),im=new T.InstancedMesh(geo,mat_,list.length),uv=new Float32Array(list.length*2);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;
        list.forEach((p,i)=>{E.set(0,p[7]>0?Math.PI/2:-Math.PI/2,0);Q.setFromEuler(E);M.compose(V.set(p[0],p[1],p[2]),Q,Sc.set(p[5],p[4],p[3]));im.setMatrixAt(i,M);uv[i*2]=(p[6]%8)/8;uv[i*2+1]=1-(Math.floor(p[6]/8)%8+1)/8;
          const r=Math.max(p[3],p[4],p[5]);x0=Math.min(x0,p[0]-r);x1=Math.max(x1,p[0]+r);y0=Math.min(y0,p[1]-r);y1=Math.max(y1,p[1]+r*2);z0=Math.min(z0,p[2]-r);z1=Math.max(z1,p[2]+r)});
        geo.setAttribute("iuv",new T.InstancedBufferAttribute(uv,2));im.instanceMatrix.needsUpdate=true;
        geo.boundingSphere=new T.Sphere(new T.Vector3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),Math.hypot(x1-x0,y1-y0,z1-z0)/2);geo.boundingBox=new T.Box3(new T.Vector3(x0,y0,z0),new T.Vector3(x1,y1,z1));
        im.frustumCulled=true;im.userData.mkc=[(x0+x1)/2,(z0+z1)/2];grp.add(im);MKG.ch.push(im);stopFns.push(()=>{geo.dispose()})};
      const mk=(geo,list)=>{if(!list.length)return;const B={};list.forEach(p=>{const k=Math.floor(p[0]/8)+"_"+Math.floor(p[2]/8);(B[k]=B[k]||[]).push(p)});Object.values(B).forEach(l=>mk1(geo,l));geo.dispose()};
      mk(box,MKP.box);mk(can,MKP.can);mk(bot,MKP.bottle);
      /* ценники: белые и жёлтые, цена крупно */
      const pc=document.createElement("canvas");pc.width=1024;pc.height=64;const pg=pc.getContext("2d");pg.fillStyle="#2A2E33";pg.fillRect(0,0,1024,64);let sd=9;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
      for(let i=0;i<8;i++){const x=i*128+6,y_=r()<.3;pg.fillStyle=y_?"#F6D33C":"#FFFFFF";pg.fillRect(x,6,116,52);pg.fillStyle="#111";pg.font="700 30px Golos Text, sans-serif";pg.fillText(String(49+Math.floor(r()*450))+",99",x+8,44);pg.font="12px Golos Text, sans-serif";pg.fillText("₽",x+98,44)}
      const pt=new T.CanvasTexture(pc);pt.wrapS=T.RepeatWrapping;if(T.sRGBEncoding)pt.encoding=T.sRGBEncoding;const pm=new T.MeshBasicMaterial({map:pt});
      MKP.tag.forEach(([x,cz,len,s_])=>{const t2=pt.clone();t2.needsUpdate=true;t2.repeat.set(len/1.1,1);const m2=pm.clone();m2.map=t2;for(let k=0;k<4;k++){const pl=new T.Mesh(new T.PlaneGeometry(len,.045),m2);pl.position.set(x,.22+k*.5-.01,cz);pl.rotation.y=s_>0?Math.PI/2:-Math.PI/2;S.add(pl)}});
      stopFns.push(()=>{tex_.dispose();mat_.dispose();pt.dispose();pm.dispose()})}
    function mkDecor(){const K=PROPS.kit("wmk",MK.ez),W=MK.W,L=MK.L,H=MK.H,lite=matchMedia("(pointer:coarse)").matches;let sd=11;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
      const R=(x0,x1,z0,z1,kind)=>MK.rects.push([x0,x1,z0,z1,kind]);
      /* стены, потолок, колонны, световые полосы */
      [-1,1].forEach(sg=>{const a=1.75,b=W/2;K.box(sg*(a+b)/2,0,0,b-a,H,.2,0xE6ECF0);K.solid(sg>0?a:-b,sg>0?b:-a,-.05,.3,H,"ns")});K.box(0,3.4,0,3.5,H-3.4,.2,0xE6ECF0);K.box(0,0,.6,3.5,.01,1.2,0xD8DEE3);K.box(0,0,-L,W,H,.2,0xE6ECF0);K.solid(-W/2,W/2,-L-.3,-L+.05,H,"ns");
      [-1,1].forEach(s=>{if(s>0&&MK.emb){const g0=-61.4,g1=-58.6;K.box(W/2,0,g1/2,.2,H,-g1,0xE6ECF0);K.solid(W/2-.05,W/2+.3,g1,0,H,"ns");K.box(W/2,0,(-L+g0)/2,.2,H,g0+L,0xE6ECF0);K.solid(W/2-.05,W/2+.3,-L,g0,H,"ns");K.box(W/2,3.2,-60,.2,H-3.2,2.8,0xE6ECF0);K.box(W/2-.12,0,g1/2,.06,.3,-g1,0x9AA3AB);K.box(W/2-.12,0,(-L+g0)/2,.06,.3,g0+L,0x9AA3AB);
          textPlane(textCanvas("Зал поединков","",{nosign:1,w:700,h:170,ts:58,pad:26,bg:"#16191D",fg:"#F4EFE6",font:"Golos Text, sans-serif"}),1.6,.39,W/2-.13,3.6,-60,-Math.PI/2);
          textPlane(textCanvas("→ Зал поединков","вдоль правой стены, за аптекой",{nosign:1,w:900,h:220,ts:56,bs:30,pad:26,bg:"#C0392B",fg:"#FFFFFF",fg2:"#FFE3DE",font:"Golos Text, sans-serif"}),2.2,.54,W/2-6,3.6,-3,0,true);
          for(let z=-6;z>-58;z-=5)K.box(W/2-3,0,z,.5,.012,1.6,0xC0392B);walk.push([W/2-1.2,W/2+.6,-61.25,-58.75]);return}
        K.box(s*W/2,0,-L/2,.2,H,L,0xE6ECF0);K.solid(s>0?W/2-.05:-W/2-.3,s>0?W/2+.3:W/2*-1+.05,-L,0,H,"ns");K.box(s*(W/2-.12),0,-L/2,.06,.3,L,0x9AA3AB)});
      K.quad(0,H-.01,-L/2,W,L,0xF2F5F8,{rx:Math.PI/2});
      for(let z=-12;z>-L+4;z-=12)[-W/2+6,0,W/2-6].forEach(x=>{if(Math.abs(x)<1&&z>-14)return;K.box(x,0,z,.5,H,.5,0xD8DEE3);K.solid(x-.25,x+.25,z-.25,z+.25,H,"ns");R(x-.25,x+.25,z-.25,z+.25,"col")});
      for(let x=-W/2+3;x<W/2-1;x+=6)K.box(x,H-.18,-L/2,.22,.06,L-4,0xFFFFFF,{em:.9});
      /* вход: стеклянная стена, двери, лифт, тележки, корзины */
      [-1,1].forEach(s=>{for(let i=0;i<4;i++)K.box(s*(3+i*2.6),.6,-.18,2.5,2.4,.04,0xBFD8E6,{glass:true})});
      K.box(0,3.05,-.25,4.4,.5,.08,0x1E242A);liftAt(W/2-3.2,-.02,Math.PI,"Супермаркет · выход");
      for(let i=0;i<7;i++){const x=-W/2+3+i*.55,z=-2.4;K.box(x,.12,z,.5,.04,.85,0x9AA3AB);K.box(x,.16,z,.5,.5,.85,0xB9BEC4,{glass:true});K.box(x,.66,z+.35,.5,.3,.05,0x8D969E)}
      K.solid(-W/2+2.7,-W/2+7,-2.9,-1.9,.95);R(-W/2+2.7,-W/2+7,-2.9,-1.9,"cart");
      for(let i=0;i<6;i++)K.box(-W/2+8.2,i*.09,-2.4,.45,.24,.35,0xC0392B);
      /* кассы */
      for(let i=0;i<6;i++){const x=-16+i*6.4,z=-8.5;K.box(x,0,z,.85,.9,3.2,0x55606A);K.box(x,.9,z+.2,.8,.03,2.6,0x22262B);K.box(x+.55,0,z+1.25,.4,.75,.4,0x3A3D41);K.box(x,.95,z-1.3,.3,.35,.05,0x111111);K.box(x,1.6,z-1.5,.05,1.6,.05,0x9AA3AB);
        K.solid(x-.45,x+.45,z-1.6,z+1.6,.9,"ns");R(x-.45,x+.45,z-1.6,z+1.6,"till");realPlace("register","wmk",x+.1,z+1.15,-Math.PI/2,.9);
        const tp=textPlane(textCanvas("Касса "+(i+1),i===2?"работает":"",{w:420,h:160,ts:54,bs:28,pad:22,bg:"#1E242A",fg:"#F2F5F8",fg2:"#9FD3C8",font:"Golos Text, sans-serif"}),.8,.3,x,2.55,z-1.5,0)}
      mkSpecial(-16+2*6.4+.7,1.05,-8.5+.6,"Касса 3 · пластырь","Кассирша с пластырем на пальце. Во всём зале это единственная неровность: всё остальное лежит так, как ты хотел.",154,0x3A3D41,[.25,.2,.25]);
      /* ряды: шесть стеллажей, у каждого две половины с поперечным проходом */
      const gx=[-15,-9,-3,3,9,15],segs=[[-15,-33],[-37,-55]];let di=0;const MKP={box:[],can:[],bottle:[],tag:[]};
      gx.forEach(x=>segs.forEach(([z0,z1])=>{const dep=MKDEP[di%MKDEP.length];di++;const len=z0-z1,cz=(z0+z1)/2,empty=dep[2].length===1;
        K.box(x,0,cz,1.2,.12,len,0xB9BEC4);K.box(x,0,cz,.08,2.2,len,0xD8DEE3);K.solid(x-.6,x+.6,z1,z0,2.2,"ns");R(x-.6,x+.6,z1,z0,"g");
        [-1,1].forEach(s=>{for(let k=0;k<4;k++){const y=.22+k*.5;K.box(x+s*.33,y,cz,.52,.025,len,0xC9CCCF);
            if(empty){K.box(x+s*.6,y+.05,cz,.01,.05,len,0xF2C230);continue}
            /* этап 47: товары — упаковки с этикетками из атласа, рядами «фейсингом» к проходу, как выставляют в магазине */
            let zz=z0-.25;while(zz>z1+.2){const t=rnd(),v=Math.floor(rnd()*8),cell=(di-1)%8*8+v,n=1+Math.floor(rnd()*3);const kind=t<.42?0:t<.72?2:t<.9?1:3;
              const w_=kind===0?.2:kind===3?.16:kind===2?.075:.075,h_=kind===0?.2+rnd()*.12:kind===3?.09:kind===2?.26+rnd()*.06:.12,dd=kind===0?.07+rnd()*.03:kind===3?.14:w_;
              for(let q=0;q<n&&zz>z1+.2;q++){for(let r=0;r<(lite?1:2);r++){const px=x+s*(.48-dd/2-r*(dd+.012));(kind===2?MKP.bottle:kind===1?MKP.can:MKP.box).push([px,y+.013,zz-w_/2,kind===0||kind===3?dd:w_/2,h_,kind===0||kind===3?w_:w_/2,cell,s])}zz-=w_+.012}
              zz-=.02}}});
        [-1,1].forEach(s_=>MKP.tag.push([x+s_*.595,cz,len,s_]));
        [z0+.3,z1-.3].forEach((zs,e)=>textPlane(textCanvas(dep[0],dep[1],{w:900,h:240,ts:66,bs:32,pad:30,bg:empty?"#F7F2E0":"#FFFFFF",fg:"#1E242A",fg2:empty?"#B0302A":"#5A6470",font:"Golos Text, sans-serif"}),1.6,.42,x,3.4,zs+(e?-.05:.05),e?Math.PI:0));
        if(empty)mkSpecial(x+.62,1.2,cz,"Полка «Согласие второй стороны»","Нет в наличии. Поставок не ожидается. Ценник висит — на случай, если кто-то спросит.",85,0xF2C230,[.05,.5,1.2])}));
      /* холодильники вдоль дальней стены */
      for(let x=-W/2+2;x<W/2-2;x+=2.1){const z=-L+.7;K.box(x,0,z,2,2.3,.9,0x2B3138);K.box(x,.2,z+.46,1.86,1.95,.02,0xD8F0FF,{glass:true,em:.35});
        for(let k=0;k<4;k++){const y=.32+k*.48;K.box(x,y,z,1.86,.02,.7,0x9AA3AB);for(let i=0;i<11;i++)for(let r=0;r<(lite?1:2);r++)MKP.bottle.push([x-.84+i*.168,y+.02,z+.22-r*.16,.034,.25,.034,8+((i*3+k*5+r)%48),1])}}
      K.solid(-W/2,W/2,-L,-L+1.2,2.3,"ns");R(-W/2+1,W/2-1,-L+.2,-L+1.2,"fr");
      /* фрукты и выпечка вдоль левой стены */
      for(let z=-14;z>-58;z-=5){const x=-W/2+1.6;K.box(x,0,z,1.6,.75,3.2,0x7A5A3A);K.solid(x-.8,x+.8,z-1.6,z+1.6,.75,"ns");R(x-.8,x+.8,z-1.6,z+1.6,"fruit");
        /* этап 47: настоящие фрукты горкой в трёх ящиках на лотке (Poly Haven) */
        const FR=["apple","lemon","pear","avocado","pomegr","lime","onion","kiwi","sweetp"],fi=Math.round((-14-z)/5)%FR.length;
        const CR=[];let ci=0;(lite?[0]:[-.38,.38]).forEach(cx_=>[-1.05,0,1.05].forEach(oz=>{const kind=FR[(fi+ci*2)%FR.length];ci++;CR.push([x+cx_,.44,z+oz,0,1]);const L_=[];
          for(let a=0;a<3;a++)for(let b=0;b<6;b++)L_.push([x+cx_-.13+a*.13+(rnd()-.5)*.03,.8,z+oz-.34+b*.136+(rnd()-.5)*.03,rnd()*6.3,.92+rnd()*.16,(rnd()-.5)*.5,(rnd()-.5)*.5]);
          if(!lite)for(let a=0;a<2;a++)for(let b=0;b<3;b++)L_.push([x+cx_-.065+a*.13,.87,z+oz-.2+b*.15,rnd()*6.3,.92+rnd()*.16,(rnd()-.5)*.5,(rnd()-.5)*.5]);realInst(kind,"wmk",L_)}));realInst("crate","wmk",CR);
        }
      for(let z=-60;z>-70;z-=3.4){const x=-W/2+1.4;/* этап 47: открытый деревянный стеллаж с полками */K.box(x-.55,0,z,.08,1.7,3,0x8A6038);K.box(x+.05,0,z-1.48,1.2,1.7,.05,0x8A6038);K.box(x+.05,0,z+1.48,1.2,1.7,.05,0x8A6038);for(let k=0;k<3;k++)K.box(x+.05,.34+k*.5,z,1.1,.035,2.9,0xA87A4A);K.box(x+.05,0,z,1.1,.12,2.9,0x6E4C2C);K.solid(x-.6,x+.6,z-1.5,z+1.5,1.6,"ns");{const L_=[];for(let k=0;k<3;k++)for(let i=0;i<10;i++)for(let r=0;r<3;r++)L_.push([x-.25+r*.27,.375+k*.5,z-1.25+i*.27,Math.PI/2+(rnd()-.5)*.5,.95+rnd()*.15]);realInst("croissant","wmk",L_)}}
      /* аптека и цветы вдоль правой стены */
      {const x=W/2-1.6,z=-44;K.box(x,0,z,1.2,1.05,5,0xF4F5F7);K.solid(x-.6,x+.6,z-2.5,z+2.5,1.05,"ns");R(x-.6,x+.6,z-2.5,z+2.5,"ph");K.box(W/2-.35,0,z,.5,2.4,6,0xE9EEF2);
        for(let k=0;k<4;k++)for(let i=0;i<14;i++)K.box(W/2-.4,.4+k*.5,z-2.7+i*.4,.12,.16,.22,[0x3B6FB0,0xF4F5F7,0x3A9A6A,0xD23A2A][(i+k)%4]);
        textPlane(textCanvas("Аптека","",{w:900,h:170,ts:66,bs:32,pad:30,bg:"#FFFFFF",fg:"#1E242A",fg2:"#3B6FB0",font:"Golos Text, sans-serif"}),1.6,.3,W/2-.6,3,z,-Math.PI/2);
        pillMesh(x-.2,1.05,z+.6,-Math.PI/2);pillMesh(x-.1,1.05,z-.8,-Math.PI/2)}
      for(let z=-16;z>-30;z-=3.5){const x=W/2-1.4;K.box(x,0,z,1,.6,2.6,0x3A4A3A);K.solid(x-.5,x+.5,z-1.3,z+1.3,.6,"ns");[-.85,0,.85].forEach((dz,i)=>realPlace(i%2?"plant4":"pot","wmk",x,z+dz,i*1.3,.6))}
      /* остров у входа: пирамида колы с именем, печенье, ракушка, кружки */
      {const z=-12.5;K.box(0,0,z,3.2,.5,1.6,0xC0392B);K.solid(-1.6,1.6,z-.8,z+.8,.5);R(-1.6,1.6,z-.8,z+.8,"isle");
        {const bG=new T.LatheGeometry([[0,0],[.028,0],[.033,.012],[.033,.13],[.03,.155],[.015,.195],[.012,.215],[.0125,.225],[0,.225]].map(p=>new T.Vector2(p[0],p[1])),12);
          /* этап 50: две пирамиды бутылок по 0,5 л на картонных подложках (тёмная газировка, красная этикетка и крышка) */
          [-.75,.75].forEach(cx=>{let y=.5;for(let l=0;l<4;l++){const n=10-2*l;K.box(cx,y,z,n*.072+.02,.025,.24,0x9A7A52);y+=.025;
            for(let i=0;i<n;i++)for(let j=-1;j<=1;j++){const bx=cx-(n-1)*.036+i*.072,bz=z+j*.072;K.geo(bG,bx,y,bz,1,1,1,0x2A140E,{});K.cyl(bx,y+.06,bz,.0345,.065,0xC0392B);K.cyl(bx,y+.215,bz,.0135,.018,0xC0392B)}
            y+=.23}})}
        mkSpecial(0,1.3,z,"Бутылки «Viktor»","В январе Vera нашла на полке бутылку с его именем. Здесь их целая пирамида — и на всех то же имя: ни одной чужой.",79,0xC0392B,[2.6,1.2,.9])}
      {const x=-4.5,z=-12.5;K.box(x,0,z,1.4,.9,1,0x2B2B2B);K.solid(x-.7,x+.7,z-.5,z+.5,.9);R(x-.7,x+.7,z-.5,z+.5,"isle");for(let i=0;i<12;i++){const px=x-.5+(i%6)*.2,py=.9+Math.floor(i/6)*.065,pz=z+((i%2)-.5)*.1;K.box(px,py,pz,.075,.06,.26,0x1E2A6A);K.box(px,py+.02,pz,.077,.02,.2,0xF2F2F0);K.cyl(px,py+.03,pz+.13,.028,.004,0x2A2A2A,{rx:Math.PI/2})}
        mkSpecial(x,1.05,z,"Печенье, которое берёт Vera","Чёрное печенье с белым кремом. Vera разламывает его пополам и отдаёт половину без крема. Всегда. Здесь все упаковки уже разломаны правильно.",79,0x1E1A18,[1.2,.3,.8])}
      {const x=4.5,z=-12.5;K.box(x,0,z,1.4,.9,1,0xE9EEF2);K.solid(x-.7,x+.7,z-.5,z+.5,.9);R(x-.7,x+.7,z-.5,z+.5,"isle");{const tG=new T.TorusGeometry(.03,.007,6,14,Math.PI*1.1);for(let i=0;i<8;i++){const mx=x-.5+(i%4)*.33,mz=z-.2+Math.floor(i/4)*.4,c=[0xF2F2F2,0x2E6DB4,0xE0B020,0xC0392B][i%4];K.cyl(mx,.9,mz,.045,.095,c);K.cyl(mx,.991,mz,.04,.004,0x3A2A22);K.geo(tG,mx+.045,.948,mz,1,1,1,c,{rz:-Math.PI*.55})}}
        mkSpecial(x,1.05,z,"Полка с посудой","Та самая полка, где Vera выбирает не ту кружку. Кружки возвращаются в книге: записи 51, 243, 253.",253,0x2E6DB4,[1.2,.3,.8])}
      {const x=0,z=-58.5;K.box(x,0,z,.6,1,.6,0xF0EFEC);K.solid(x-.3,x+.3,z-.3,z+.3,1);R(x-.3,x+.3,z-.3,z+.3,"isle");K.sph(x,1.06,z,.06,0xEDE2D2);
        mkSpecial(x,1.1,z,"Постамент «запах подъезда»","Пустые постаменты здесь заполнены. Запах подъезда — такой, каким он его помнит. Ракушек нет: дом, откуда ушли, сюда не завозят.",154,0xEDE2D2,[.5,.4,.5])}
      /* цифровая Vera — у полки «Детство» */
      {const f=figure(0xE0B020,null);f.scale.setScalar(.66);f.position.set(-7.2,0,-24);f.rotation.y=Math.PI/2;S.add(f);
        mkSpecial(-7.2,.6,-24,"Цифровая Vera","Берёт то, что берёт всегда. Не спрашивает, зачем ты здесь. Ей восемь, и ей будет восемь.",154,0xE0B020,[.5,1.2,.5])}
      /* этап 30: ещё вещи из записи 253 и возвращающиеся предметы */
      {const x=-16+2*6.4-1.2,z=-8.5+2.2;for(let i=0;i<3;i++)K.box(x+i*.05,.0,z+i*.05,.5,.45-i*.05,.3,[0xF2F2EE,0xE9E2D0,0xF2F2EE][i]);
        mkSpecial(x,.5,z,"Пакеты, которые не кончаются","Пакет снизу — мешки, которые не кончаются (запись 155). Здесь пакет всегда полный и всегда лёгкий.",155,0xF2F2EE,[.8,.9,.8])}
      {const x=W/2-4,z=-3.2;K.box(x,0,z,.36,.34,.24,0xB89468);K.box(x,.34,z-.11,.36,.06,.02,0xB89468);for(let i=0;i<5;i++)realPlace("apple","wmk",x-.1+(i%3)*.1,z-.04+(i%2)*.08,i,.3+Math.floor(i/3)*.06);
        mkSpecial(x,.5,z,"Пакет с яблоками у двери","Июльский пакет с яблоками у двери (запись 56) — здесь он стоит у выхода, как будто его кто-то ждёт.",56,0xC0392B,[.6,.8,.6])}
      {const x=-16+2*6.4,z=-8.5-1.1;K.box(x+.35,.92,z,.12,.002,.3,0xFFFFFF);
        mkSpecial(x+.35,1.0,z,"Чек","Чек как чек: надписи читаются, ничего не стёрто. Как квитанция Valentina (запись 241) — только без её почерка.",241,0xFFFFFF,[.3,.2,.4])}
      mkGoods(MKP);
      {const x=-2.2,z=-1.2;K.box(x,0,z,1.2,.02,.3,0x55606A);for(let i=0;i<8;i++)K.box(x-.52+i*.15,.021,z,.04,.004,.26,0x22262B);
        mkSpecial(x,.2,z,"Водосток с краю","У входа решётка водостока — та, что с краю (запись 242). Единственное место, куда что-то уходит.",242,0x55606A,[1.2,.3,.4])}
      {const x=6,z=-15.4;mkSpecial(x,5.4,z,"Колонка под потолком","Из колонок — то, что он любил в девять лет, гармонизированное: ни одной сбитой ноты. Наушники и девяностые начинались в прологе (запись 1).",1,0x222222,[.6,.6,.6]);K.box(x,5.5,z,.4,.3,.3,0x222222)}
      {const x=W/2-1.4,z=-33;K.box(x,0,z,.6,1.8,.6,0xD8DEE3);for(let k=0;k<5;k++)for(let i=0;i<3;i++)K.box(x-.31,.3+k*.3,z-.18+i*.18,.02,.2,.14,[0xF2C230,0xE05A8A,0xF4F5F7][(i+k)%3]);K.solid(x-.3,x+.3,z-.3,z+.3,1.8);
        mkSpecial(x,1,z,"Открытки «Спасибо, что вы рядом»","Стойка открыток с одной надписью на всех. Этот же текст в последнее утро в 9:00 публикуют все его аккаунты.",154,0xF2C230,[.8,1.8,.8])}
      {const x=-W/2+3.2,z=-20.5;K.box(x,0,z,.5,.9,.4,0xB9BEC4);K.box(x,.9,z,.5,.04,.4,0xE9EEF2);K.box(x,.95,z-.15,.3,.2,.04,0x22262B);
        mkSpecial(x,1.1,z,"Весы в овощном","Сколько ни положи — показывают ровно столько, сколько вы хотели взять.",154,0xB9BEC4,[.6,1,.6])}
      {const x=W/2-4.5,z=-9.5;K.box(x,0,z,1.4,1.3,.4,0x8D969E);for(let i=0;i<8;i++)K.box(x-.6+(i%4)*.4,.5+Math.floor(i/4)*.45,z+.21,.32,.4,.02,0xF4F1EA);K.solid(x-.7,x+.7,z-.2,z+.2,1.3);
        mkSpecial(x,1,z,"Газетный стенд","Все заголовки — хорошие новости. Ни одной даты: в этом магазине всегда тот же день.",154,0xF4F1EA,[1.4,1.3,.6])}
      /* островные морозильники и паллеты — плотнее товар */
      for(let i=0;i<4;i++){const x=-15+i*10,z=-60.5;K.box(x,0,z,3.2,.85,1.2,0xE9EEF2);K.box(x,.85,z,3.1,.02,1.1,0xD8F0FF,{glass:true});for(let j=0;j<14;j++)K.box(x-1.4+(j%7)*.42,.6,z-.3+Math.floor(j/7)*.5,.34,.2,.36,[0x2E6DB4,0xF2F2F2,0xC0392B,0x3C9A4A][(i+j)%4]);K.solid(x-1.6,x+1.6,z-.6,z+.6,.9);MK.rects.push([x-1.6,x+1.6,z-.6,z+.6,"fr"])}
      for(let i=0;i<5;i++){const x=-12+i*6,z=-35;K.box(x,0,z,1.2,.12,1.2,0xA0784A);for(let l=0;l<4;l++)for(let j=0;j<4;j++)K.box(x-.42+(j%2)*.84*.5+(j>1?.42:0)-.21,.12+l*.3,z-.3+(j%2)*.6,.38,.28,.5,[0xE0B020,0xC98A4A,0xF2F2EE,0x8DBF3A,0xD23A2A][(i+l)%5]);K.solid(x-.6,x+.6,z-.6,z+.6,1.3);MK.rects.push([x-.6,x+.6,z-.6,z+.6,"isle"])}
      /* банки «голоса» у отдела «Голоса» */
      mkSpecial(-15+.62,1.2,-24,"Голоса · 0,5 л","Голос Valentina, голос отца, голос N — консервированные, без шумов. Читать состав не нужно: всё то же, что вы помните.",80,0x5FA8A8,[.1,1.2,1.4]);
      0}
    /* особые вещи супермаркета: невидимый объём для выбора + карточка */
    function mkSpecial(x,y,z,title,text,n,col,sz){const s=sz||[.4,.4,.4];const me=new T.Mesh(new T.BoxGeometry(s[0],s[1],s[2]),new T.MeshBasicMaterial({visible:false}));me.position.set(x,y,z);S.add(me);
      me.userData={mkc:{title,text,n},label:title};clickable.push(me);MK.cards.push([x,z]);return me}
    function mkCard(c){if(locked())document.exitPointerLock();pause();const d=document.createElement("div");d.className="mz-mkc";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label",c.title);
      d.innerHTML=`<div class="mz-mkcb"><b>${c.title.replace(/[&<>]/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[s]))}</b><p>${c.text.replace(/[&<>]/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[s]))}</p><div class="mz-mkcr">${c.go?`<button type="button" data-k="go">${(c.btn||"Открыть на сайте").replace(/[&<>]/g,"")} →</button>`:""}${c.n?`<button type="button" data-k="open">Запись ${c.n} →</button>`:""}<button type="button" data-k="x">Закрыть</button></div></div>`;
      wrap.appendChild(d);const close=()=>{d.remove();try{canvas.focus({preventScroll:true})}catch(e){}};
      d.addEventListener("click",ev=>{const b=ev.target.closest("[data-k]");if(ev.target===d||(b&&b.dataset.k==="x")){close();return}if(b&&b.dataset.k==="open"){close();if(FS&&FS.mode)try{FS.exit()}catch(e){}location.hash="#e"+c.n}if(b&&b.dataset.k==="go"){close();if(FS&&FS.mode)try{FS.exit()}catch(e){}location.hash="#"+c.go}});
      d.addEventListener("keydown",ev=>{if(ev.key==="Escape"){ev.preventDefault();close()}});setTimeout(()=>{const b=d.querySelector("[data-k]");if(b)b.focus()},20)}
    function mkStep(now){if(MK.emb)return;if(now-(mkStep.t||0)<200)return;mkStep.t=now;if(P.z>-.9&&Math.abs(P.x)<2.2&&!mkStep.busy){mkStep.busy=true;try{sessionStorage.setItem("mz_arrive","mk")}catch(e){}goFloor("book","музей книги")}}
    function mkMap(){const P=locP(MK.ez),W=mapC.clientWidth||232,dpr=Math.min(2,window.devicePixelRatio||1),Hh=MTOT,g=mg;if(!W)return;if(mapC.width!==Math.round(W*dpr)||mapC.height!==Math.round(Hh*dpr)){mapC.width=Math.round(W*dpr);mapC.height=Math.round(Hh*dpr);mapC.style.height=Hh+"px"}
      g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle="#EEF2F6";g.fillRect(0,0,W,Hh);const sc=Math.min((W-16)/MK.W,(Hh-26)/MK.L),ox=W/2,oy=8,mx=x=>ox+x*sc,my=z=>oy-z*sc;
      g.strokeStyle="#5A6470";g.lineWidth=1.5;g.strokeRect(mx(-MK.W/2),my(0),MK.W*sc,MK.L*sc);
      const C2={g:"#B9BEC4",till:"#55606A",fr:"#2B3138",fruit:"#C98A4A",ph:"#3B6FB0",isle:"#C0392B",cart:"#9AA3AB",col:"#D8DEE3"};
      MK.rects.forEach(([x0,x1,z0,z1,k])=>{g.fillStyle=C2[k]||"#B9BEC4";g.fillRect(mx(x0),my(z1),(x1-x0)*sc,(z1-z0)*sc)});
      g.fillStyle="#E03A1E";MK.cards.forEach(([x,z])=>{g.beginPath();g.arc(mx(x),my(z),2.2,0,7);g.fill()});
      PEERS.forEach(p=>{g.fillStyle=p.color||"#8AB";g.beginPath();g.arc(mx(p.x),my(p.z),3,0,7);g.fill()});
      {const x=mx(P.x),y=my(P.z),c=Math.cos(P.yaw),sn=-Math.sin(P.yaw);g.save();g.translate(x,y);g.rotate(Math.atan2(sn,c)+Math.PI/2);g.fillStyle="#1E242A";g.beginPath();g.moveTo(0,-6);g.lineTo(4,4);g.lineTo(0,2);g.lineTo(-4,4);g.closePath();g.fill();g.restore()}
      g.fillStyle="#1E242A";g.font="11px ui-monospace,Menlo,monospace";g.textBaseline="middle";g.fillText("супермаркет · вход снизу · красные — особые вещи",6,Hh-9);g.textBaseline="alphabetic";mapDirty=false}


    function clLayout(){WN.wcl="Клуб энтузиастов";WN.wbch="Берег океана";WID="f:cl";const B=CLB;
      HALLZ.push({k:"wcl",side:true,bz:0,world:"c",wid:WID,floor:"darkwood",D:-B.z1,z0:B.z0,z1:B.z1,x0:B.x0,x1:B.x1,H:B.H,cz:B.z1/2,cx:(B.x0+B.x1)/2,
        pools:CLR.filter(r=>!r.beach).flatMap(r=>{const o=[],w=r.x1-r.x0,d=r.z0-r.z1;for(let z=r.z0-2.5;z>r.z1+1;z-=Math.max(4.5,d/3))for(let x=r.x0+Math.min(3,w/4);x<r.x1-1;x+=Math.max(5,w/3))o.push({x,z,r:Math.min(4,Math.max(2.2,w/3)),w:1,c:r.c});return o}),
        name:"Клуб энтузиастов",short:"Клуб",spawn:{x:0,z:-2.4,yaw:0},hit:[B.x0,B.x1,B.z1,B.z0]});
      HALLZ.push({k:"wbch",side:true,bz:0,world:"c",wid:WID,floor:"sand",D:80,z0:B.z1,z1:-140,x0:-40,x1:40,H:60,cz:-90,cx:0,pools:[],name:"Берег океана",short:"Берег",spawn:{x:0,z:-70,yaw:0},hit:[-40,40,-140,B.z1-.3]});WHI[WID]=0;
      /* пол зон — одним полотном; берег — песок */
      CLR.filter(r=>!r.beach).forEach(r=>{const w=r.x1-r.x0,d=r.z0-r.z1;const g=new T.PlaneGeometry(w,d,Math.ceil(w/1.2),Math.ceil(d/1.2));const fm=new T.Mesh(g,bmat({map:tex(r.fl,"",[w/2.4,d/2.4])}));fm.rotation.x=-Math.PI/2;fm.position.set((r.x0+r.x1)/2,r.k==="cor"?.001:0,(r.z0+r.z1)/2);S.add(fm);floors.push(fm);surf.push(fm)});
      {const w=B.x1-B.x0,d=B.z0-B.z1;const g=new T.PlaneGeometry(w,d,Math.ceil(w/1.2),Math.ceil(d/1.2));const fm=new T.Mesh(g,bmat({map:tex("concreteDark","",[w/2.4,d/2.4])}));fm.rotation.x=-Math.PI/2;fm.position.set((B.x0+B.x1)/2,-.012,(B.z0+B.z1)/2);S.add(fm);floors.push(fm);surf.push(fm)}
      {const cv=document.createElement("canvas");cv.width=cv.height=256;const g=cv.getContext("2d");g.fillStyle="#E4D3A8";g.fillRect(0,0,256,256);for(let i=0;i<5000;i++){g.fillStyle=`rgba(${120+Math.random()*80|0},${100+Math.random()*60|0},${60+Math.random()*40|0},${Math.random()*.25})`;g.fillRect(Math.random()*256,Math.random()*256,1.5,1.5)}
        const tx=new T.CanvasTexture(cv);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(20,8);const sm=new T.Mesh(new T.PlaneGeometry(80,34),new T.MeshLambertMaterial({map:tx}));sm.rotation.x=-Math.PI/2;sm.position.set(0,0,-80);S.add(sm);floors.push(sm);stopFns.push(()=>{tx.dispose();sm.geometry.dispose()})}
      walk.push([B.x0+.45,B.x1-.45,B.z1+.45,B.z0-.45]);walk.push([-5.6,5.6,-1.0,-.2]);walk.push([-9.6,9.6,B.z1-.8,B.z1+.8]);walk.push([-38,38,-94.6,B.z1-.3]);walk.push([-.8,.8,-131.5,-94]);
}
    const sign=()=>null,signOld=(t,sub,x,y,z,ry,w,dark)=>textPlane(textCanvas(t,sub||"",{nosign:!!dark,w:900,h:sub?240:170,ts:62,bs:30,pad:28,bg:dark?"#16191D":"#F4EFE6",fg:dark?"#F4EFE6":"#16191D",fg2:dark?"#C9B98F":"#6B5A40",font:"Golos Text, sans-serif"}),w||1.8,(w||1.8)*(sub?240:170)/900,x,y,z,ry||0);
    function clSpecial(x,y,z,title,text,o,sz){const s=sz||[.5,.5,.5];const me=new T.Mesh(new T.BoxGeometry(s[0],s[1],s[2]),new T.MeshBasicMaterial({visible:false}));me.position.set(x,y,z);S.add(me);
      me.userData={mkc:Object.assign({title,text},o||{}),label:title};clickable.push(me);CL.cards.push([x,z]);return me}
    function clDecor(){const K=PROPS.kit("wcl",CL.ez),B=CLB,t=.25,wc=0x2B2D33;
      /* внешние стены: вход с юга, широкий проём к океану на севере */
      const wallX=(z,a,b)=>{K.box((a+b)/2,0,z,b-a,B.H,t,wc);K.solid(a,b,z-t/2,z+t/2,B.H,"ns")},wallZ=(x,a,b)=>{K.box(x,0,(a+b)/2,t,B.H,b-a,wc);K.solid(x-t/2,x+t/2,a,b,B.H,"ns")};
      if(CL.emb){wallX(B.z0+t/2,B.x0,-1.3);wallX(B.z0+t/2,1.3,B.x1);K.box(0,3.0,B.z0+t/2,2.6,B.H-3.0,t,wc)}else{wallX(B.z0+t/2,B.x0,-6);wallX(B.z0+t/2,6,B.x1)}
      wallX(B.z1-t/2,B.x0,-10);wallX(B.z1-t/2,10,B.x1);K.box(0,4.6,B.z1-t/2,20,B.H-4.6,t,wc);
      if(CL.emb){wallZ(B.x0-t/2,B.z1,-13.2);wallZ(B.x0-t/2,-10.8,B.z0);K.box(B.x0-t/2,3.2,-12,t,B.H-3.2,2.4,wc);[-13.25,-10.75].forEach(z=>K.box(B.x0+.04,0,z,.12,3.3,.14,0xC9A24A,{em:.25}));K.box(B.x0+.04,3.2,-12,.12,.14,2.64,0xC9A24A,{em:.25});K.box(B.x0+.06,3.05,-12,.04,.05,2.2,0xFFD49A,{em:1.4});[-13.7,-10.3].forEach(z=>K.box(B.x0+.05,2.2,z,.08,.3,.12,0xFFD49A,{em:1.2}));K.box(-23.3,.012,-12,7.2,.012,1.2,0x7A2E22);sign("Библиотека","проход в стене · бесконечные залы",-26.75,3.7,-12,Math.PI/2,2.2,true)}else wallZ(B.x0-t/2,B.z1,B.z0);wallZ(B.x1+t/2,B.z1,B.z0);
      K.quad((B.x0+B.x1)/2,B.H-.01,(B.z0+B.z1)/2,B.x1-B.x0,B.z0-B.z1,0x1C1D21,{rx:Math.PI/2});
      for(let x=-24;x<22;x+=6)for(let z=-4;z>-62;z-=6)K.box(x,B.H-.08,z,.8,.04,.8,0xFFF1D6,{em:.9});
      const hang=()=>{};
      /* — галерея ядра: ковровая дорожка и таблички ядра на стойках — */
      K.cyl(0,0,-13,3.2,.012,0x5A2020);
      const CORE=[["Zerg","Одно проверяемое утверждение"],["Anton","Кто давал согласие?"],["«Mosaic»","Медленно"],["«Shield»","Сбудется у кого?"],["«Лектор»","Можно я перескажу?"],["«Инженер»","У меня вопрос скучный"],["«Omega»","Вы спорите о годе"],["«Wave»","Внесите в протокол"]];
      CORE.forEach((c,i)=>{const a=Math.PI*(.12+.76*i/7),R=7,x=-Math.cos(a)*R,z=-13-Math.sin(a)*R*.55,ry=Math.atan2(-x,-13-z);K.box(x,0,z,.08,1.1,.08,0x9A8466);K.box(x,1.1,z,.9,.9,.06,0xB89A62,{ry});K.solid(x-.3,x+.3,z-.3,z+.3,2,"ns");sign(c[0],"«"+c[1].replace(/[«»]/g,"")+"»",x+Math.sin(ry)*.05,1.55,z+Math.cos(ry)*.05,ry,.8,true)});
      clSpecial(0,1.2,-3,"Вход для своих","Снаружи у клуба названия нет. Внутри говорят «среда». Не спрашивать, кто ты снаружи, — первое правило.",{go:"club"},[3,2,.4]);
      sign("Клуб энтузиастов","вход для своих · до среды",0,3.4,-.3,Math.PI,2.6,true);
      /* — предбанник: вешалка имён, доски на стойках, скамьи — */
      {const z=-25.2;K.box(-4.6,0,z,.08,1.8,.08,0x6B5238);K.box(-2.3,0,z,.08,1.8,.08,0x6B5238);K.box(-6.9,0,z,.08,1.8,.08,0x6B5238);K.box(-4.6,1.74,z,4.8,.06,.08,0x6B5238);K.solid(-7,-2.2,z-.2,z+.2,1.8,"ns");
        ["Пророк","Пятеро","Shield","Лектор","Wave","Инженер"].forEach((n,i)=>{const x=-6.4+i*.72;K.box(x,1.06,z-.06,.42,.58,.06,[0x3A3D41,0x6B2A22,0x2E4A5A,0x4A3A2A,0x22457A,0x5A5A30][i]);sign(n,"",x,1.2,z-.1,Math.PI,.38,true)});
        clSpecial(-4.6,1.2,z-.4,"Вешалка имён","Имя в клубе не выбирают: его даёт тот, кто привёл, или тот, кто первым посмеялся. Viktor получил «Пророк» за апрельский прогноз — в насмешку, и оно осталось до мая.",{n:136},[4.6,1.4,.6])}
      [[-5,-35],[5,-35]].forEach(([x,z])=>{K.box(x,.42,z,2.6,.06,.6,0x6B5238);K.box(x,0,z,2.5,.42,.5,0x3A2A1E);K.solid(x-1.3,x+1.3,z-.3,z+.3,.48)});
      const q=(window.ClubLive&&ClubLive.question)?ClubLive.question(Date.now()):"Что осталось человеку?";
      [[5.2,-27.5,"Вопрос недели",q.length>48?q.slice(0,46)+"…":q,false],[-1.5,-30.5,"Три загадки","ответ — не слово, а поступок",true]].forEach(([x,z,a,b,d])=>{K.box(x-.9,0,z,.08,2.4,.08,0x6B5238);K.box(x+.9,0,z,.08,2.4,.08,0x6B5238);K.box(x,1.3,z,2,1.1,.05,d?0x2A2A2E:0x8A6A44);K.solid(x-1,x+1,z-.1,z+.1,2.4,"ns");sign(a,b,x,1.85,z+.04,0,1.9,!d)});
      clSpecial(5.2,1.8,-27.5,"Доска объявлений","Вопрос недели меняется каждую среду. Живая среда клуба — по средам с 21:00 до 22:00 по Москве; протоколы — на странице клуба.",{go:"club"},[2,1.6,.4]);
      clSpecial(-1.5,1.8,-30.5,"Три загадки","1. Оставить компьютер включённым на ночь. 2. Прислать страницу почерка человека, которого уже нет. 3. Сутки молчать в чате, куда тебя добавили. Одна из загадок спрятана на этом сайте — в номере партии на упаковке.",null,[2,1.6,.4]);
      hang("Амфитеатр","лекции «Лектора»",-8.4,-32,Math.PI/2);hang("Приливная","серверная",8.4,-32,-Math.PI/2);hang("Архив протоколов","",-2,-38.4,0);hang("Берег океана","проект «Океан» · север",0,-58,0);
      K.cyl(0,0,-31,.9,.04,0x8A6A44);K.cyl(0,.04,-31,.06,.9,0x8A6A44);K.cyl(0,.94,-31,.5,.03,0xC9B98F);K.solid(-.5,.5,-31.5,-30.5,.97);
      /* — амфитеатр: ярусы спускаются к сцене, проходы со ступенями ко всем рядам — */
      LEC.blocks.forEach(b=>{const [x0,x1,z0,z1,h]=b;K.box((x0+x1)/2,0,(z0+z1)/2,x1-x0,h,z1-z0,0x2E2622);K.solid(x0,x1,z0,z1,h)});
      LEC.steps.forEach(s=>{K.box((s[0]+s[1])/2,s[4]-.02,(s[2]+s[3])/2,s[1]-s[0],.02,s[3]-s[2],0xB89A62)});
      LEC.seats.forEach(([x,h,z,len])=>{K.box(x,h,z,.5,.45,len-.1,0x6B2A22);K.box(x+.28,h+.45,z,.08,.5,len-.1,0x6B2A22);K.solid(x-.25,x+.32,z-len/2,z+len/2,h+.45)});
      K.box(-25,0,-32,3.2,.36,12,0x3A2A22);K.box(-23.15,0,-32,.5,.18,12,0x3A2A22);
      K.box(-26.6,1.0,-32,.06,3.4,6.4,0x111111);
      const SL=[["Можно я перескажу?","«Лектор»: язык для новичков"],["Капли","вклад не возвращается"],["Одно проверяемое утверждение","остальное — настроение"],["Кто давал согласие?","Anton, каждую среду"],["Принести можно только своё","правило 2"],["Как собрать свою копию","лекция сегодня · страница клуба"]];
      SL.forEach((s,i)=>{const m=textPlane(textCanvas(s[0],s[1],{w:1200,h:640,ts:84,bs:40,pad:60,bg:"#F4EFE6",fg:"#16191D",fg2:"#B0302A",font:"Golos Text, sans-serif"}),6,3.2,-26.55,2.7,-32,Math.PI/2,true);m.visible=i===0;CL.slides.push(m)});
      K.box(-24.4,.36,-34.6,.8,1.15,.6,0x5A4A3A);K.box(-24.4,1.51,-34.6,.9,.05,.7,0x3A2A1E);K.solid(-24.8,-24,-34.9,-34.3,1.6);
      clSpecial(-24.4,1.6,-34.6,"Кафедра «Лектора»","«Можно я перескажу?» Пересказал. Стало понятнее и неправда. Сегодняшняя лекция — как собрать свою цифровую копию и решить, зачем.",{go:"club/copy",btn:"Открыть лекцию"},[1,1.2,1]);
      /* — приливная — */
      for(let r=0;r<3;r++)for(let i=0;i<5;i++){const x=11.5+r*3.6,z=-25-i*3.3;K.box(x,0,z,.9,2.2,1.1,0x15181B);K.solid(x-.45,x+.45,z-.55,z+.55,2.2,"ns");
        for(let l=0;l<6;l++){const m=new T.Mesh(new T.BoxGeometry(.04,.025,.025),new T.MeshBasicMaterial({color:[0x7FE3CC,0xF2C230,0x7FE3CC,0xE03A1E][(r+i+l)%4]}));m.position.set(x-.46,.4+l*.3,z-.3+((l*7)%5)*.12);S.add(m);CL.leds.push(m)}}
      K.tube(9.5,22.5,3.6,-27,.12,0x3A3D41);K.tube(9.5,22.5,3.6,-38,.12,0x3A3D41);
      sign("Прилив","ночь на воскресенье · 01:00–06:00 · утром одна цифра",22.8,2.4,-32,-Math.PI/2,2.8,true);
      clSpecial(22.2,1.6,-32,"Прилив","В ночь на воскресенье, с часу до шести, все отдают машины в общий пул разом. Утром в ленте одна цифра, без слов. Вклад считают в каплях: их нельзя потратить, подарить или забрать.",{n:85},[1,2,3]);
      /* — архив — */
      [-5.4,1.4].forEach(x=>{for(let k=0;k<5;k++){K.box(x,.3+k*.72,-45,.5,.04,12,0x3A2A1E);for(let j=0;j<22;j++){const c=[0x6B2A22,0x22457A,0x3F6B4E,0x8A7A2E,0x5A5A60][(j+k)%5];K.box(x,.34+k*.72,-39.6-j*.5,.36,.5,.12,c)}}K.solid(x-.3,x+.3,-51,-39,4,"ns")});
      K.box(-2,0,-46,1.6,.76,.9,0x5A4A3A);K.solid(-2.8,-1.2,-46.45,-45.55,.8);K.box(-2,.78,-46,.6,.02,.42,0xF4EFE6);K.rod(-1.4,.8,-45.8,-1.5,1.2,-45.9,.012,0x2A2A2A);K.sph(-1.55,1.22,-45.95,.08,0xF2D28A,{em:.9});
      clSpecial(-2,1.0,-46,"Протокол среды · 9 февраля","«Инженер»: у меня вопрос скучный — кто постоит молча, у того корешок светлеет. Адрес — на упаковке. Молчание засчитано.",{n:80},[1.6,.6,.9]);
      clSpecial(1.1,1.6,-42,"Протоколы","Протокол ведёт агент клуба. Настоящих имён в нём нет. Прощаются словами «до среды». Протоколы живых сред читателей — на странице клуба.",{go:"club"},[.6,3,4]);
      /* — «Двадцать минут» — */
      for(let i=0;i<12;i++){const a=i/12*Math.PI*2,x=-2+Math.cos(a)*3,z=-57.5+Math.sin(a)*3;K.box(x,0,z,.45,.45,.45,0x3A3030);K.solid(x-.23,x+.23,z-.23,z+.23,.45)}
      K.box(-2,0,-57.5,.5,.48,.5,0x8A2A22);K.box(-2,.48,-57.72,.5,.55,.06,0x8A2A22);K.solid(-2.25,-1.75,-57.75,-57.25,.48);K.cyl(-2,B.H-.05,-57.5,.3,.05,0xFFE9B0,{em:1});
      clSpecial(-2,.8,-57.5,"Двадцать минут","Первые двадцать минут на среде — новичку: он рассказывает то, чего не рассказывал дома. Остальные молчат. Молчание засчитывается как согласие.",null,[1,1.4,1]);
      hang("Двадцать минут","",-2,-53,0);hang("Пожертвования","данные, предметы, записи ушедших",-16,-45,0);
      /* — пожертвования — */
      [-24,-10].forEach(x=>[-49.6,-54.6].forEach(zc=>{const L=1.8,c=0x8A6A4A;K.box(x,0,zc-L/2,.5,2.9,.04,c);K.box(x,0,zc+L/2,.5,2.9,.04,c);K.box(x+(x<-20?-.23:.23),0,zc,.04,2.9,L,c);K.box(x,0,zc,.5,.08,L,0x5A4430);K.box(x,2.86,zc,.5,.04,L,c);for(let k=0;k<4;k++)K.box(x,.4+k*.8,zc,.5,.04,L-.04,0xC9B08A);K.solid(x-.27,x+.27,zc-L/2,zc+L/2,2.9,"ns")}));
      K.box(-24,1.22,-49,.3,.3,.4,0xC2B49A);K.box(-24,1.22,-50,.3,.3,.4,0xC2B49A);
      K.cyl(-10,2.04,-51.5,.12,.02,0x3A2A1E);K.cyl(-10,2.06,-51.5,.012,.36,0x3A2A1E);K.cyl(-10,2.42,-51.5,.14,.18,0xF2D28A,{em:.7});
      K.box(-10,1.24,-54.5,.24,.02,.32,0xF4EFE6);K.box(-24,2.04,-55,.12,.18,.06,0x2A2A2A);
      clSpecial(-10,2.3,-51.5,"Лампа","Первое пожертвование Viktor — цифровой отец. В общем пространстве он голос в хоре; здесь — лампа, которую включают, когда говорят о нём.",{n:44},[.5,.8,.5]);
      clSpecial(-10,1.3,-54.5,"Страница почерка","Вторая загадка клуба: прислать страницу почерка человека, которого уже нет. Принести можно только своё — свою машину, свои данные, своих мёртвых.",null,[.5,.4,.5]);
      clSpecial(-24,1.4,-49.5,"Коробки «кухня»","Коробки с двойной надписью «кухня» — вещь, которая возвращается в книге пять раз.",{n:109},[.6,.6,1.6]);
      clSpecial(-24,2.1,-55,"Диктофон","Голосовые, которые некому дослушать. Пожертвованные записи не возвращаются, как капли.",null,[.4,.4,.4]);
      /* портал в библиотеку убран (этап 38): библиотека — за проёмом в стене крыла */
      sign("Музей книги","назад — в зал «Клуб энтузиастов»",0,2.95,-.32,0,1.9,false);
      clBeach(PROPS.kit("wbch",CL.ez));
      wrap.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-clr]");if(!b)return;const r=CLR[+b.dataset.clr];if(!r)return;
        const SP={cor:[0,-3],hub:[0,-27],lec:[-22,-24],srv:[9.5,-24],arc:[-2,-39.5],tw:[-2,-53.5],don:[-16,-46],lib:[-22,-12],bch:[0,-68],pier:[0,-98]}[r.k]||[(r.x0+r.x1)/2,r.z0-2];
        {const w_=ezW(CL.ez,SP[0],SP[1]);P.x=w_[0];P.z=w_[1]}P.y=0;V.x=V.z=V.vy=0;V.ground=true;target=null;mapDirty=true;try{canvas.focus({preventScroll:true})}catch(e){}})}
    /* берег океана: песок, кромка пены, вода с волнами до горизонта, причал «Океан», буи «Вода» и «Глубина» */
    function clBeach(K){NAT.tag="bch";natSky(0,-260,1500);/* этап 61: до горизонта — только океан, без гор; вблизи — частая сетка с волнами, дальше — крупная до края видимости */
      natSea({x0:-420,x1:420,z0:-94.6,z1:-640,y:-.25,shore:-95,nx:300,nz:220});natSea({x0:-2300,x1:2300,z0:-639,z1:-2350,y:-.25,shore:-95,nx:90,nz:60,amp:.25});
      [[-2300,-420],[420,2300]].forEach(([x0,x1])=>natSea({x0,x1,z0:-94.6,z1:-640,y:-.26,shore:-95,nx:70,nz:30,amp:.25}));CL.water=null;natClouds(0,-700,260,5200,{k:.65,sp:3.2,cov:.44});
      const fm=new T.Mesh(new T.PlaneGeometry(80,1.2),new T.MeshBasicMaterial({color:0xFFFFFF,transparent:true,opacity:.6}));fm.rotation.x=-Math.PI/2;fm.position.set(0,-.18,-95.2);fm.visible=false;S.add(fm);CL.foam=fm;
      
      /* причал */
      for(let z=-94.5;z>-132;z-=.5)K.box(0,-.02,z,1.9,.08,.42,0x8A6A44);[-1,1].forEach(s=>{for(let z=-95;z>-132;z-=3)K.box(s*.9,-1.6,z,.18,1.7,.18,0x5A4A3A)});
      sign("Глубина","дальше — только копии",0,1.7,-131.6,0,1.4,true);
      clSpecial(0,1.2,-130.5,"Конец причала","Берег — те, кто читают; вода — те, кто отдаёт мощности, данные, время; глубина — те, кто работает в проектах. Ниже глубины — дно: туда не плывут, туда спускаются — из библиотеки.",{go:"club/dno",btn:"Дно"},[1.8,1.6,1]);
      [[-9,-112,"Вода",0xF2F2F2],[11,-150,"Глубина",0xC0392B]].forEach(([x,z,t,c])=>{K.sph(x,-.1,z,.5,c);K.cyl(x,.3,z,.05,1.2,0x333333)});
      /* берег: вывеска проекта, шезлонги, спасательный круг */
      sign("Океан","проект Клуба энтузиастов",-6,2.05,-71.96,0,2.3,false);
      clSpecial(-6,1.6,-72,"«Океан»","Проект клуба. Лестница проектов идёт дальше: подмена → «Легион» → «Благая весть» → общее сакральное пространство. С берега это выглядит как развитие. С причала — как спуск.",null,[2.4,1,.6]);
      [[6,-76],[8.5,-76]].forEach(([x,z])=>{K.box(x,.25,z,.7,.06,1.8,0xF4EFE6);K.box(x,.45,z-.7,.7,.06,.6,0xF4EFE6,{rx:.6});K.solid(x-.35,x+.35,z-.9,z+.9,.32)});
      K.cyl(12,0,-80,.06,1.8,0x8A8F96);K.cyl(12,1.5,-79.94,.36,.1,0xE03A1E,{rx:Math.PI/2});
      clSpecial(12,1.4,-80,"Спасательный круг","Капли нельзя потратить, подарить или забрать. Круг тоже не выдают — он висит, чтобы было видно, что он есть.",null,[.8,1,.6]);
      sign("Берег","лента без имён · вопрос недели",-1,1.6,-66,Math.PI,2.2,true)}
    function clRoomAt(x,z){return CLR.find(r=>x>=r.x0&&x<=r.x1&&z<=r.z0&&z>=r.z1)}
    function clStep(now){const P=locP(CL.ez);if(now-CL.t>4000){CL.t=now;CL.slides.forEach(m=>m.visible=false);CL.sl=(CL.sl+1)%Math.max(1,CL.slides.length);if(CL.slides[CL.sl])CL.slides[CL.sl].visible=true}
      if(!reduce&&CL.leds.length&&Math.random()<.3)CL.leds[Math.floor(Math.random()*CL.leds.length)].visible=Math.random()>.35;
      if(CL.water&&!reduce&&P.z<-40){const a=CL.water.geometry.attributes.position,o=CL.w0,t=now/1000;for(let i=0;i<a.count;i++){const x=o[i*3],y=o[i*3+1];a.array[i*3+2]=Math.sin(x*.06+t*1.1)*.22+Math.sin(y*.09-t*1.6)*.18}a.needsUpdate=true;if(CL.foam)CL.foam.material.opacity=.4+.3*Math.sin(t*1.6)}
      const r=clRoomAt(P.x,P.z);if(r&&r.name!==CL.cur){CL.cur=r.name;mapDirty=true}
      if(!CL.emb&&!CL.busy&&P.z>-.9&&Math.abs(P.x)<6){CL.busy=true;try{sessionStorage.setItem("mz_arrive","cl")}catch(e){}goFloor("book","музей книги")}
      }
    function clMap(){const P=locP(CL.ez),W=mapC.clientWidth||232,dpr=Math.min(2,window.devicePixelRatio||1),Hh=MTOT,g=mg;if(!W)return;if(mapC.width!==Math.round(W*dpr)||mapC.height!==Math.round(Hh*dpr)){mapC.width=Math.round(W*dpr);mapC.height=Math.round(Hh*dpr);mapC.style.height=Hh+"px"}
      g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle="#1A1C20";g.fillRect(0,0,W,Hh);const X0=-40,X1=40,Z1=-134,sc=Math.min((W-12)/(X1-X0),(Hh-24)/(-Z1)),ox=W/2,oy=6,mx=x=>ox+x*sc,my=z=>oy-z*sc;
      g.fillStyle="#2E6F8E";g.fillRect(mx(-40),my(-95),80*sc,(134-95)*sc);g.fillStyle="#BFAE84";g.fillRect(mx(-40),my(-64),80*sc,31*sc);
      g.fillStyle="#2C2E34";g.fillRect(mx(CLB.x0),my(0),(CLB.x1-CLB.x0)*sc,64*sc);
      CLR.filter(r=>!r.beach).forEach(r=>{g.fillStyle=r.name===CL.cur?"#4A3A2A":"rgba(255,255,255,.04)";g.fillRect(mx(r.x0),my(r.z0),(r.x1-r.x0)*sc,(r.z0-r.z1)*sc);g.strokeStyle="rgba(255,255,255,.18)";g.lineWidth=1;g.strokeRect(mx(r.x0),my(r.z0),(r.x1-r.x0)*sc,(r.z0-r.z1)*sc)});
      g.fillStyle="#8A6A44";g.fillRect(mx(-1),my(-95),2*sc,37*sc);
      g.fillStyle="#E0B98A";CL.cards.forEach(([x,z])=>{g.beginPath();g.arc(mx(x),my(z),1.8,0,7);g.fill()});
      {const x=mx(P.x),y=my(P.z),c=Math.cos(P.yaw),sn=-Math.sin(P.yaw);g.save();g.translate(x,y);g.rotate(Math.atan2(sn,c)+Math.PI/2);g.fillStyle="#F4EFE6";g.beginPath();g.moveTo(0,-6);g.lineTo(4,4);g.lineTo(0,2);g.lineTo(-4,4);g.closePath();g.fill();g.restore()}
      g.fillStyle="#E9E4DA";g.font="11px ui-monospace,Menlo,monospace";g.textBaseline="middle";g.fillText((CL.cur||"Галерея ядра")+" · вход сверху, океан внизу",6,Hh-9);g.textBaseline="alphabetic";mapDirty=false}
    /* дверь в крыло клуба в западной стене зала «Клуб энтузиастов» */
    const KLD={z:0,on:false,busy:false};
    /* проход в крыло клуба: проём в западной стене, за ним — короткий тёмный переход с красной дорожкой; дальше — само крыло */
    function vestCanvas(kind){const c=document.createElement("canvas");c.width=1024;c.height=768;const g=c.getContext("2d");
      if(kind==="cl"){const gr=g.createLinearGradient(0,0,0,768);gr.addColorStop(0,"#15161A");gr.addColorStop(1,"#22201E");g.fillStyle=gr;g.fillRect(0,0,1024,768);
        for(let i=0;i<9;i++){const k=i/9,w=900*(1-k*.9),y=60+k*260;g.fillStyle=`rgba(255,241,214,${.75-k*.6})`;for(let j=-2;j<=2;j++)g.fillRect(512+j*w/5-w/40,y,w/20,6*(1-k))}
        g.fillStyle="#5A2020";g.beginPath();g.moveTo(330,768);g.lineTo(694,768);g.lineTo(530,420);g.lineTo(494,420);g.fill();
        g.fillStyle="rgba(244,239,230,.85)";g.font="600 44px Golos Text, sans-serif";g.textAlign="center";g.fillText("КЛУБ ЭНТУЗИАСТОВ",512,380)}
      else{g.fillStyle="#F2F5F8";g.fillRect(0,0,1024,768);g.fillStyle="#E6EAEE";g.fillRect(0,420,1024,348);
        for(let i=0;i<7;i++){const k=i/7,x0=60+k*340,x1=964-k*340,y0=150+k*200,y1=700-k*240,cols=[0xC0392B,0x2E6DB4,0xE0B020,0x3C9A4A,0x8A6A4A];
          [[x0,1],[x1,-1]].forEach(([x,sg])=>{const w=(90-k*70);for(let r=0;r<5;r++){g.fillStyle="#"+cols[(i+r)%5].toString(16).padStart(6,"0");g.fillRect(sg>0?x:x-w,y0+r*(y1-y0)/5,w,(y1-y0)/5-6)}})}
        g.fillStyle="#C0392B";g.fillRect(312,40,400,90);g.fillStyle="#FFFFFF";g.font="700 54px Golos Text, sans-serif";g.textAlign="center";g.fillText("СУПЕРМАРКЕТ",512,104)}
      return c}
    function vestBuild(o){/* o: {x0,x1,z0,z1,H,floor,wall,ceil,far:"x-"|"z-",kind,hi} */const {x0,x1,z0,z1,H}=o,w=x1-x0,d=z0-z1;
      const ft=tex(o.floor,"",[w/2.4,d/2.4]),fl=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:ft,color:new T.Color(o.kind==="cl"?0x9A8E86:0xF4F6F8)}));fl.rotation.x=-Math.PI/2;fl.position.set((x0+x1)/2,0,(z0+z1)/2);S.add(fl);floors.push(fl);
      const ce=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color:new T.Color(o.ceil)}));ce.rotation.x=Math.PI/2;ce.position.set((x0+x1)/2,H,(z0+z1)/2);S.add(ce);
      const wm=new T.MeshBasicMaterial({color:new T.Color(o.wall)});const wall=(L,x,z,ry)=>{const m=new T.Mesh(new T.PlaneGeometry(L,H),wm);m.position.set(x,H/2,z);m.rotation.y=ry;S.add(m);camBlock.push(m)};
      const farT=new T.CanvasTexture(vestCanvas(o.kind)),farM=new T.MeshBasicMaterial({map:farT});stopFns.push(()=>{farT.dispose();farM.dispose()});
      if(o.far==="x-"){wall(w,(x0+x1)/2,z0,Math.PI);wall(w,(x0+x1)/2,z1,0);const f=new T.Mesh(new T.PlaneGeometry(d,H),farM);f.position.set(x0,H/2,(z0+z1)/2);f.rotation.y=Math.PI/2;S.add(f);
        block(x0-.3,x1+.2,z0-.05,z0+.3,H,"ns");block(x0-.3,x1+.2,z1-.3,z1+.05,H,"ns");block(x0-.3,x0+.05,z1,z0,H,"ns")}
      else{wall(d,x0,(z0+z1)/2,Math.PI/2);wall(d,x1,(z0+z1)/2,-Math.PI/2);const f=new T.Mesh(new T.PlaneGeometry(w,H),farM);f.position.set((x0+x1)/2,H/2,z1);S.add(f);
        block(x0-.3,x0+.05,z1-.3,z0,H,"ns");block(x1-.05,x1+.3,z1-.3,z0,H,"ns");block(x0,x1,z1-.3,z1+.05,H,"ns")}
      const lm=new T.MeshBasicMaterial({color:o.kind==="cl"?0xFFE9C4:0xFFFFFF});for(let i=0;i<Math.floor((o.far==="x-"?w:d)/2.2);i++){const q=new T.Mesh(new T.PlaneGeometry(o.far==="x-"?.5:1.6,o.far==="x-"?1.6:.5),lm);q.rotation.x=Math.PI/2;
        if(o.far==="x-")q.position.set(x1-1.1-i*2.2,H-.01,(z0+z1)/2);else q.position.set(0,H-.01,z0-1.1-i*2.2);S.add(q)}
      walk.push([x0+.45,x1-.1,z1+.45,z0-.45]);VEST.push([x0-.01,x1,z1-.01,z0+.01,o.hi])}
    function bookClubDoor(){const h=HALLZ.find(q=>q.k==="kl");if(!h||!opt.lift)return;const z=h.z0-5.1;KLD.z=z;KLD.on=true;
      walk.push([-HW-1.3,-HW+.6,z-1.2,z+1.2]);
      const rug=new T.Mesh(new T.PlaneGeometry(HW*.5+2,1.2),new T.MeshLambertMaterial({color:0x7A1E1E}));rug.rotation.x=-Math.PI/2;rug.position.set(-HW*.75-1,.012,z);S.add(rug);
      textPlane(textCanvas("Клуб энтузиастов","крыло клуба · до среды",{nosign:1,w:900,h:220,ts:62,bs:30,pad:28,bg:"#16191D",fg:"#F4EFE6",fg2:"#E0B98A",font:"Golos Text, sans-serif"}),1.9,.46,-HW+.02,3.45,z,Math.PI/2,true);
      HALLZ[HALLZ.indexOf(h)].pools.push({x:-HW+1.2,z,r:2.2,w:1.2,c:[.55,.25,.18]})}
    function klDoorStep(){return;if(!KLD.on||KLD.busy)return;if(P.x<-HW-5.4&&Math.abs(P.z-KLD.z)<1.9){KLD.busy=true;goFloor("cl","крыло клуба")}}

    /* кнопки залов */
    /* «База Героев» в полосе залов — сразу после «Квартир», как ответвление */
    /* этап 9: ветка у «Квартир» — «↳ Коридор» и квартиры — тоже ответвления после «Базы» */
    const BRI=HALLZ.map((h,i)=>h.branch&&!(h.room&&h.room.bar===false)?i:-1).filter(i=>i>=0);
    /* этап 13: ветка зала автора — сразу после своего зала */
    const ABI=p=>BRQ.filter(Q=>Q.br.i===p).map(Q=>Q.hi);
    bar.innerHTML=LB?'<button type="button" data-h="0">Библиотека</button>':MKW?'<button type="button" data-h="0">Супермаркет</button>':CLW?CLR.map((r,i)=>`<button type="button" data-clr="${i}">${r.name}</button>`).join(""):WORLD?wBar():[0,...BRI.filter(i=>!HALLZ[i].abr),...ABI(0),...HALLZ.slice(1,NH).flatMap((_,i)=>(i+1===BASE_HALL&&!NOBASE?[i+1,IB,IB2]:[i+1]).concat(ABI(i+1)))].map(i=>{const h=HALLZ[i],bs=i===IB||i===IB2,br=bs||h.branch;
      return `<button type="button" data-h="${i}"${br?` class="mz-branch" title="${bs?"Боковой зал у «Предметов» · "+TN(h.k):h.abr?"Зал автора у зала «"+HN(SPEC[h.par].k)+"» · "+HN(h.k):"Боковая ветка у «Квартир» · "+HN(h.k)}"`:""}>${br?"↳ ":""}${h.branch?h.short:bs?BASE_T[h.k][1]:HN(h.k)}</button>`}).join("");
    if(BOOK&&opt.lift){const kl=[...bar.querySelectorAll("button")].find(b=>b.textContent.trim()==="Клуб энтузиастов"),kr=[...bar.querySelectorAll("button")].find(b=>b.textContent.trim()==="Красота");
      const mk=(k,t)=>{const b=document.createElement("button");b.type="button";b.dataset.gofl=k;b.className="mz-gofl";b.textContent=t;return b};if(kl)kl.after(mk("cl","↳ Крыло клуба →"));if(kr)kr.after(mk("mk","↳ Супермаркет →"));
      bar.addEventListener("click",ev=>{const b=ev.target.closest("[data-gofl]");if(b){ev.stopPropagation();goFloor(b.dataset.gofl,b.textContent)}},true)}
    function goHall(i){const hz=HALLZ[i];if(!hz)return;const sd=!!hz.side,sp=hz.spawn;P.x=sp?sp.x:sd?BASE.x0+1.2:0;P.z=sp?sp.z:sd?BASE.DZ:hz.z0-2.2;P.yaw=sp?sp.yaw:sd?-Math.PI/2:0;P.y=0;C.yaw=P.yaw;C.pitch=clampPitch(-.2);V.x=V.z=V.vy=0;V.ground=true;target=null;piv.set(P.x,1.55,P.z);try{canvas.focus({preventScroll:true})}catch(e){}}
    bar.querySelectorAll("button").forEach(b=>b.onclick=()=>goHall(+b.dataset.h));

    let nearObj=null,lastHall=-1,last=performance.now();
    /* своя фигура */
    let me=figure(0x3F7F8E,curLook());me.position.set(P.x,0,P.z);S.add(me);P.k=lookStr(curLook());P.av=myAv();if(P.av)avAttach(me,{key:P.av});
    /* смена облика (панель «персонаж»): фигура пересобирается на месте, облик уходит в присутствие (поле k) */
    onLook=L=>{if(stopped)return;const old=me;me=figure(0x3F7F8E,L);me.position.copy(old.position);me.rotation.y=old.rotation.y;avDetach(old);S.remove(old);old.userData.fig.mats.forEach(m=>m.dispose());S.add(me);P.av=myAv();if(P.av)avAttach(me,{key:P.av});P.k=lookStr(L);canvas.__mz.me=me};
    const piv=new T.Vector3(P.x,1.55,P.z),pivT=new T.Vector3(),back=new T.Vector3(),cray=new T.Raycaster();
    canvas.__mz={P,C,V,me,get dno(){return typeof DNO!=="undefined"&&DNO.grp?[DNO.grp.position.x,DNO.grp.position.z]:null},get lib(){return LB?[LB.L,LB.q,LB.r,DNO.still]:null},get dream(){return typeof DREAM!=="undefined"?DREAM.k:0},get near(){return nearObj},get fp(){return fpMode()}};
    canvas.__mz.setAv=k=>{avDetach(me);avAttach(me,{key:k});return (avSpec(k)||{}).key};canvas.__mz.objs=()=>clickable.filter(o=>o.userData.id&&OBJM[o.userData.id]).map(o=>{const p=o.getWorldPosition(new T.Vector3());return [o.userData.id,+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2)]});canvas.__mz.arm=()=>{const A=me.userData.av;if(!A||!A.bn)return null;me.updateMatrixWorld(true);return ["Bip01_R_UpperArm","Bip01_R_Forearm","Bip01_R_Hand","Bip01_R_Finger0"].map(n=>{const b=A.bn[n];if(!b)return null;const v=b.getWorldPosition(new T.Vector3());me.worldToLocal(v);return [+v.x.toFixed(3),+v.y.toFixed(3),+v.z.toFixed(3)]}).concat([A.tk,A.hw,A.cur])};canvas.__mz.prv=()=>PR.filter(p=>/^w/.test(HALLZ[p.hi].k)).map(p=>HALLZ[p.hi].k+":"+p.core.map(m=>m.visible?1:0).join("")+"/"+p.extra.length);canvas.__mz.go=(w,x,z,yaw,pt)=>{const zz=w==="cl"?EZ&&EZ.cl:w==="mk"?EZ&&EZ.mk:null;const q=zz?ezW(zz,x,z):[x,z];P.x=q[0];P.z=q[1];P.y=0;P.yaw=C.yaw=yaw+(zz?zz.rot:0);if(pt!=null)C.pitch=pt;return q};canvas.__mz.sp=k=>{const h=HALLZ.find(q=>q.k===k);return h?{x:h.spawn.x,z:h.spawn.z,yaw:h.spawn.yaw,x0:h.x0,x1:h.x1,z0:h.z0,z1:h.z1}:null};canvas.__mz.rf=k=>{const R=BR.rooms.find(q=>q.r.k===k);return R?{ox:R.F.ox,oz:R.F.oz,rot:R.F.rot,w:R.r.w,d:R.r.d}:null};canvas.__mz.canTake=()=>{MTC.t=-1e9;return meshTake(true)};canvas.__mz.holdI=()=>{const sz=o=>{if(!o)return null;o.updateMatrixWorld(true);const v=new T.Box3().setFromObject(o).getSize(new T.Vector3());return [+v.x.toFixed(2),+v.y.toFixed(2),+v.z.toFixed(2)]};const L=LOOSE[LOOSE.length-1];return {on:HOLD.on,id:HOLD.id,held:sz(HOLD.g),loose:L?sz(L.g):null,n:LOOSE.length,hs:HOLD.g&&HOLD.g.userData.hs,ws:HOLD.g&&HOLD.g.userData.ws}};canvas.__mz.hz=()=>HALLZ.map(h=>({k:h.k,z0:h.z0}));canvas.__mz.real=()=>REAL.items.map(it=>[it.key,it.loaded,it.g.visible,!!it.req]);canvas.__mz.realTry=k=>realSrc(k).then(()=>'ok',e=>String(e&&e.stack||e));canvas.__mz.lift=()=>liftOpen();
    /* другие посетители: та же фигура своего цвета, имя, реплика */
    const AV={};
    const nameTex=n=>new T.CanvasTexture(textCanvas(n,"",{w:512,h:96,ts:44,pad:22,bg:"#141619",fg:"#E9EDF0",font:"Golos Text, sans-serif"}));
    function avatar(p){const lk=lookParse(p.k),g=figure(p.color,lk);g.userData.k=lk?p.k:"";g.userData.avk=(avSpec(p.av)||{}).key||"";if(g.userData.avk)avAttach(g,{key:g.userData.avk});
      const lab=new T.Sprite(new T.SpriteMaterial({map:nameTex(p.name),depthTest:false}));lab.scale.set(.9,.17,1);lab.position.y=1.95;g.add(lab);
      Object.assign(g.userData,{name:p.name,lab,sayT:"",sayAt:0,spd:0});S.add(g);return g}
    /* ---------- этап 7: реплики над головой. Последняя фраза посетителя из чата зала висит над его фигурой 30 с от момента, когда сказана
       (время сообщения — из live.js), последнюю секунду гаснет; новая заменяет старую и запускает отсчёт заново. Своя фраза — над своей фигурой
       в виде из-за спины. Пузырь всегда к камере, не туманится, сидит над именем; рисуется не больше 12 ближайших. Текстура холста делается
       только при смене текста и освобождается, когда реплика истекла или посетитель ушёл. Двойники пузырей не получают ---------- */
    const SAY_MS=30000,BUB_MAX=12,BUB_PX=.0028,BUB_Y=2.12;const BUB={};
    function bubCanvas(txt){let s_=String(txt).replace(/\s+/g," ").trim();if(s_.length>120){let k=s_.lastIndexOf(" ",119);if(k<90)k=119;s_=s_.slice(0,k).replace(/[\s,.;:—-]+$/,"")+"…"}
      const MW=620,pad=20,lh=36,font='500 29px "Golos Text", system-ui, sans-serif',c=document.createElement("canvas"),g=c.getContext("2d");g.font=font;
      const fits=t=>g.measureText(t).width<=MW;const lines=[];let cur="";
      s_.split(" ").forEach(w=>{const t=cur?cur+" "+w:w;if(fits(t)){cur=t;return}if(cur)lines.push(cur);cur=w;while(!fits(cur)){let k=cur.length-1;while(k>1&&!fits(cur.slice(0,k)))k--;lines.push(cur.slice(0,k));cur=cur.slice(k)}});
      if(cur)lines.push(cur);if(lines.length>3){lines.length=3;let l=lines[2].replace(/…$/,"");while(l&&!fits(l+"…"))l=l.slice(0,l.lastIndexOf(" ")>8?l.lastIndexOf(" "):l.length-1);lines[2]=l.replace(/[\s,.;:—-]+$/,"")+"…"}
      const tw=Math.max(...lines.map(l=>g.measureText(l).width)),tail=14,w=Math.ceil(Math.max(96,tw+pad*2))+4,h=lines.length*lh+pad*2-6+tail+4;
      c.width=w;c.height=h;g.font=font;const r=18,x0=2,y0=2,x1=w-2,y1=h-tail-2;
      g.beginPath();g.moveTo(x0+r,y0);g.arcTo(x1,y0,x1,y1,r);g.arcTo(x1,y1,x0,y1,r);g.lineTo(w/2+12,y1);g.lineTo(w/2,h-2);g.lineTo(w/2-12,y1);g.arcTo(x0,y1,x0,y0,r);g.arcTo(x0,y0,x1,y0,r);g.closePath();
      g.fillStyle="#FFFFFF";g.fill();g.lineWidth=2;g.strokeStyle="rgba(20,22,25,.35)";g.stroke();
      g.fillStyle="#16191D";g.textBaseline="alphabetic";lines.forEach((l,i)=>g.fillText(l,pad+2,pad+2+i*lh+27));
      return {c,w,h,lines,shown:lines.join(" ")}}
    function bubDrop(id){const b=BUB[id];if(!b)return;S.remove(b.spr);b.spr.material.map.dispose();b.spr.material.dispose();delete BUB[id]}
    function bubSet(id,txt,at){let b=BUB[id];const key=txt+"\u0001"+at;if(b&&b.key===key)return b;if(b)bubDrop(id);
      const bc=bubCanvas(txt),tx=new T.CanvasTexture(bc.c);tx.minFilter=T.LinearFilter;tx.generateMipmaps=false;if(T.sRGBEncoding)tx.encoding=T.sRGBEncoding;
      const spr=new T.Sprite(new T.SpriteMaterial({map:tx,fog:false,transparent:true,depthWrite:false,toneMapped:false}));spr.center.set(.5,0);spr.renderOrder=6;spr.userData.bub=id;S.add(spr);
      b=BUB[id]={spr,key,at,w:bc.w*BUB_PX,h:bc.h*BUB_PX,text:bc.shown,lines:bc.lines.length};return b}
    const bubV=new T.Vector3();
    function stepBubbles(fp){const now=Date.now(),want=[];
      Object.keys(AV).forEach(id=>{const a=AV[id],sy=a.userData.sayT,at=a.userData.sayAt;if(sy&&now-at<SAY_MS)want.push({id,g:a,text:sy,at})});
      const own=opt.multi&&opt.multi.mine?opt.multi.mine():null;if(own&&own.text&&!fp&&me.visible&&now-own.at<SAY_MS)want.push({id:"__me",g:me,text:own.text,at:own.at});
      want.forEach(w=>{w.d=cam.position.distanceTo(bubV.set(w.g.position.x,w.g.position.y+BUB_Y,w.g.position.z))});want.sort((a,b)=>a.d-b.d);
      const draw=new Set(want.slice(0,BUB_MAX).filter(w=>w.d<40).map(w=>w.id));
      /* истёкшие, ушедшие и вытесненные — убрать (текстура освобождается) */
      Object.keys(BUB).forEach(id=>{if(!draw.has(id))bubDrop(id)});
      /* размер: строка ≈17 css-пикселей на экране от ~3 до ~12 м (ближе — не крупнее, дальше — мельче) */
      const tanH=Math.tan(cam.fov*Math.PI/360),ch=Math.max(200,canvas.clientHeight||600);
      want.forEach(w=>{if(!draw.has(w.id))return;const b=bubSet(w.id,w.text,w.at),k=Math.max(.6,Math.min(4,17*(2*w.d*tanH/ch)/(36*BUB_PX))),age=now-w.at;
        b.spr.position.set(w.g.position.x,w.g.position.y+BUB_Y,w.g.position.z);b.spr.scale.set(b.w*k,b.h*k,1);b.spr.material.opacity=Math.max(0,Math.min(1,(SAY_MS-age)/1000))})}
    stopFns.push(()=>Object.keys(BUB).forEach(bubDrop));
    /* ---------- этап 11: голос. Кнопка-микрофон рядом с видом камеры, M — то же; по умолчанию выключен; только для вошедших.
       Движок — live.js (WebRTC, сигналинг через канал присутствия); здесь — кнопка, строка состояния, раз в 200 мс положение и соседи, «говорит» над фигурой ---------- */
    const VO=opt.multi&&opt.multi.voice||null;let micB=null,vNote=null,vNoteT=0,vStepT=0;
    (function(){const ctl=hud.querySelector(".mz-ctl"),vw=hud.querySelector(".mz-view");if(!ctl||!vw)return;
      micB=document.createElement("button");micB.type="button";micB.className="mz-mic";micB.setAttribute("aria-pressed","false");
      micB.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5.5" y="1.5" width="5" height="8.5" rx="2.5" fill="currentColor"/><path d="M3 7.5a5 5 0 0 0 10 0M8 12.5V15" fill="none" stroke="currentColor" stroke-width="1.5"/></svg><span class="mz-lf">микрофон</span><span class="mz-ls">голос</span>';
      const pad=hud.querySelector(".mz-pad");const put=()=>{if(coarse.matches&&pad)pad.appendChild(micB);else vw.after(micB)};put();on(coarse,"change",put);
      vNote=document.createElement("div");vNote.className="mz-vnote";vNote.setAttribute("role","status");vNote.setAttribute("aria-live","polite");vNote.hidden=true;ctl.appendChild(vNote);
      on(micB,"click",()=>micToggle());micSync()})();
    function micSync(){if(!micB)return;const v=!!(VO&&VO.on),can=!!(VO&&VO.can());micB.setAttribute("aria-pressed",String(v));
      micB.setAttribute("aria-label",v?"Микрофон включён: выключить (M)":can?"Микрофон выключен: включить (M)":"Микрофон: войдите, чтобы говорить");micB.title=can||v?"Микрофон (M)":"Войдите, чтобы говорить"}
    function vSay(t,ms){if(!vNote)return;vNote.textContent=t||"";vNote.hidden=!t;vNoteT=t&&ms?performance.now()+ms:0}
    async function micToggle(){if(!VO){vSay("Войдите, чтобы говорить.",4000);return}const r=await VO.toggle();micSync();vSay(r.msg,r.on?3500:5000)}
    function voiceStep(now,hi){if(!VO)return;if(vNoteT&&now>vNoteT){vNoteT=0;vSay("")}if(!VO.on||now-vStepT<200)return;vStepT=now;
      VO.step({x:P.x,z:P.z,yaw:C.yaw,hall:String(window.__curHall||""),w:WORLD?WID:""},PEERS);if(!vNoteT){const n=VO.note;if(n!==(vNote&&vNote.textContent))vSay(n)}}
    stopFns.push(()=>{if(micB)micB.remove();if(vNote)vNote.remove()});
    function peersStep(dt,hi,t){const hz=HALLZ[hi];window.__curHall=WORLD?hz.wid:HN(hz.k);window.__curHallName=HN(hz.k);if(WORLD)opt.multi.tick(P,window.__curHall,{w:WID,hn:window.__curHallName});else opt.multi.tick(P,window.__curHall);
      const list=PEERS=wPeers(hi),seen=new Set();
      list.forEach(p=>{seen.add(p.id);let a=AV[p.id];
        /* облик посетителя (поле k) сменился — фигура пересобирается там же; неверный облик — прежняя фигура по цвету */
        if(a&&(a.userData.k!==(lookParse(p.k)?p.k:"")||a.userData.avk!==((avSpec(p.av)||{}).key||""))){const ps=a.position.clone(),ry=a.rotation.y,sT=a.userData.sayT,sA=a.userData.sayAt;avDetach(a);S.remove(a);a.userData.fig.mats.forEach(m=>m.dispose());a.userData.lab.material.map.dispose();a.userData.lab.material.dispose();a=AV[p.id]=avatar(p);a.position.copy(ps);a.rotation.y=ry;a.userData.sayT=sT;a.userData.sayAt=sA}
        if(!a){a=AV[p.id]=avatar(p);a.position.set(p.x,0,p.z);a.rotation.y=p.yaw||0}
        const pn=VO&&VO.on&&VO.speaking(p.id)?p.name+" · говорит":p.name;
        if(a.userData.name!==pn){a.userData.name=pn;a.userData.lab.material.map.dispose();a.userData.lab.material.map=nameTex(pn);a.userData.lab.material.needsUpdate=true}
        const k=Math.min(1,dt*8),ox=a.position.x,oz=a.position.z;a.position.x+=(p.x-a.position.x)*k;a.position.z+=(p.z-a.position.z)*k;a.position.y+=((gOk(p.g)==="sit"&&p.sy>0?Math.min(1.05,p.sy):0)-a.position.y)*k;a.rotation.y+=angDiff(a.rotation.y,p.yaw||0)*k;
        const sp=dt>0?Math.hypot(a.position.x-ox,a.position.z-oz)/dt:0;a.userData.spd+=(Math.min(6,sp)-a.userData.spd)*Math.min(1,dt*6);animFig(a,dt,a.userData.spd,false,t);poseFig(a,dt,gOk(p.g),t);a.userData.g=gOk(p.g);avStep(a,dt,a.userData.spd,false,gOk(p.g),p.sy>0,false,0);
        {const hd=typeof p.hd==="string"?p.hd:"",u_=a.userData;if(u_.hd!==hd){holdFree(u_.hg);u_.hg=hd?holdMake(hd):null;u_.hd=hd}if(u_.hg){if(u_.hg.parent!==(u_.fig.hand||u_.fig.armR))holdAttach(u_.fig,u_.hg);u_.fig.armR.rotation.x=1.15}}
        /* реплика: старый live.js не передаёт sayAt — тогда отсчёт идёт с момента, когда фраза впервые пришла */
        if(p.say!==a.userData.sayT||(p.sayAt&&p.sayAt!==a.userData.sayAt)){a.userData.sayT=p.say||"";a.userData.sayAt=+p.sayAt||Date.now();if(p.say&&a.userData.fig)a.userData.fig.speak=Math.min(5,.8+String(p.say).length*.06)}});
      Object.keys(AV).forEach(id=>{if(!seen.has(id)){avDetach(AV[id]);S.remove(AV[id]);AV[id].userData.fig.mats.forEach(m=>m.dispose());const lb=AV[id].userData.lab;lb.material.map.dispose();lb.material.dispose();delete AV[id];bubDrop(id)}})}

    /* ---------- этап 3: двойники книги стоят в залах. Та же фигура, но собранная в три меша (тело, голова, визор),
       холодная подсветка «экрана», ромб над головой, имя вблизи. Разговор — чат сайта (msgs:<ключ>) ---------- */
    const DBL0=[
     {k:"v1",name:"Viktor-1",h:"dv",x:-5.3,dz:6.8,c:0x2F7D55},
     {k:"v2",name:"Viktor-2",h:"dv",x:-5.3,dz:10.2,c:0x3E6B4F},
     {k:"team",name:"Hottie · копия",h:"dv",x:4.3,dz:12.4,c:0x4C5D8A},
     {k:"vm",name:"Viktor от Mark",h:"id",x:-3.3,dz:9.4,c:0x7A5A8C},
     {k:"father",name:"Цифровой отец",h:"ot",x:-2.4,dz:6.3,c:0x1F2A6E},
     {k:"vv",name:"Viktor от Valentina",h:"se",x:-3.4,dz:4.6,c:0xA04A5C},
     {k:"vl",name:"Viktor от Lina-Alexandra",h:"se",x:-3.2,dz:11.2,c:0xC9A24A},
     {k:"ncopy",name:"N · копия",h:"dv",x:4.3,dz:3.4,c:0x5D5D5D},
     {k:"vn",name:"Viktor от N",h:"dv",x:-5.3,dz:14.6,c:0x6E6E73},
     {k:"mcopy",name:"Маша · копия",h:"dv",x:4.3,dz:7.9,c:0x3E7D5A}];
    const DBL=(Array.isArray(opt.doubles)?opt.doubles:DBL0).filter(d=>d&&d.k&&H_[d.h]);
    function mergeBoxes(parts){let nv=0,ni=0;const gs=parts.map(p=>{const g=p[0].clone();g.translate(p[1],p[2],p[3]);nv+=g.attributes.position.count;ni+=g.index.count;return [g,p[4]]});
      const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),idx=new Uint16Array(ni);let vo=0,io=0;
      gs.forEach(([g,c])=>{const n=g.attributes.position.count;pos.set(g.attributes.position.array,vo*3);nor.set(g.attributes.normal.array,vo*3);for(let i=0;i<n;i++){col[(vo+i)*3]=c.r;col[(vo+i)*3+1]=c.g;col[(vo+i)*3+2]=c.b}
        const ix=g.index.array;for(let i=0;i<ix.length;i++)idx[io+i]=ix[i]+vo;vo+=n;io+=ix.length;g.dispose()});
      const out=new T.BufferGeometry();out.setAttribute("position",new T.BufferAttribute(pos,3));out.setAttribute("normal",new T.BufferAttribute(nor,3));out.setAttribute("color",new T.BufferAttribute(col,3));out.setIndex(new T.BufferAttribute(idx,1));out.computeBoundingSphere();return out}
    const DM={body:new T.MeshLambertMaterial({vertexColors:true,emissive:0x1C4F4A,transparent:true,opacity:.9}),glow:new T.MeshBasicMaterial({color:0xA6F4E2}),mark:new T.MeshBasicMaterial({color:0x7FE3CC,transparent:true,opacity:.92})};
    const DG={visor:new T.BoxGeometry(.28,.055,.02),mark:new T.OctahedronGeometry(.085,0),hair:new T.BoxGeometry(.35,.07,.33)};
    function dblLabel(name){const c=cnv(768,150,(g,w,h)=>{g.fillStyle="rgba(10,24,26,.88)";g.fillRect(0,0,w,h);g.fillStyle="#7FE3CC";g.fillRect(0,0,6,h);let fs=50;g.font=`500 ${fs}px Golos Text, sans-serif`;while(fs>26&&g.measureText(name).width>w-50){fs-=2;g.font=`500 ${fs}px Golos Text, sans-serif`}
        g.fillStyle="#EAF7F4";g.fillText(name,26,70);g.fillStyle="#7FE3CC";g.font="26px JetBrains Mono, monospace";g.fillText("двойник",26,124)});
      return new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true}))}
    const NPC=[];
    /* этап 40: двойники с реалистичной моделью (пилот — Viktor-1); прочие — прежние фигуры */
    /* этап 45: облики всех двойников — копии Виктора с одной головой (m14) в разной одежде; пока показываются только с ?dblav=1, до одобрения автора */
    const DBL_ALL={v1:"m14",v2:"m13.m14",vm:"m02.m14",vv:"m01.m14",vl:"m10.m14",vn:"m12.m14",father:"fold",ncopy:"f07",team:"f02",mcopy:"f13"};
    const DBL_AV=/[?&]dblav=1/.test(location.search)?DBL_ALL:{v1:"m14",v2:"m13.m14",father:"fold",ncopy:"f07",mcopy:"f13",team:"f02",vn:"m12.m14"};/* этап 51: отец, Viktor-1 и Viktor-2 — живые модели */
    DBL.forEach((d,i)=>{const h=H_[d.h];let x=d.x,zz=h.z0-d.dz;
      /* страховка: если место занято (постамент, проём), ищем ближайшее свободное по спирали */
      if(!canStand(x,zz)){let ok=false;for(let rr=.4;rr<3&&!ok;rr+=.4)for(let a=0;a<12&&!ok;a++){const nx=x+Math.cos(a/12*Math.PI*2)*rr,nz=zz+Math.sin(a/12*Math.PI*2)*rr;if(Math.abs(nx)>1.9&&canStand(nx,nz)){x=nx;zz=nz;ok=true}}}
      const base=new T.Color(d.c||0x557788),main=base.clone().lerp(new T.Color(0xA9C2CA),.4),pale=new T.Color(0xD3E2E8),leg=main.clone().multiplyScalar(.55),shoe=new T.Color(0x1A1D22),hair=base.clone().multiplyScalar(.45),glow=new T.Color(0xBFF6EA);
      const bodyG=mergeBoxes([[FG.torso,0,.9,0,main],[FG.badge,.11,.98,-.136,glow],[FG.arm,-.3,.9,0,main],[FG.arm,.3,.9,0,main],[FG.hand,-.3,.63,0,pale],[FG.hand,.3,.63,0,pale],
        [FG.leg,-.11,.33,0,leg],[FG.leg,.11,.33,0,leg],[FG.shoe,-.11,.04,-.03,shoe],[FG.shoe,.11,.04,-.03,shoe]]);
      const headG=mergeBoxes([[FG.head,0,.17,0,pale],[DG.hair,0,.355,0,hair]]);
      const g=new T.Group(),body=new T.Mesh(bodyG,DM.body),head=new T.Group(),hm=new T.Mesh(headG,DM.body),vis=new T.Mesh(DG.visor,DM.glow);
      g.add(body);head.position.set(0,1.18,0);head.add(hm);vis.position.set(0,.19,-.168);head.add(vis);body.add(head);
      const blob=new T.Mesh(FG.blob,FM.blob);blob.rotation.x=-Math.PI/2;blob.position.y=.013;g.add(blob);
      const mk=new T.Mesh(DG.mark,DM.mark);mk.position.y=1.92;g.add(mk);
      const lab=dblLabel(d.name);lab.scale.set(1.38,.27,1);lab.position.y=2.22;lab.visible=false;lab.renderOrder=3;g.add(lab);
      const rest=Math.atan2(-(0-x),-((h.z0-2)-zz));g.position.set(x,0,zz);g.rotation.y=rest;S.add(g);
      Object.assign(g.userData,{go:"msgs:"+d.k,label:d.name,dbl:true,key:d.k,hb:{x,z:zz,top:1.9,r:.55}});
      block(x-.3,x+.3,zz-.3,zz+.3);clickable.push(g);
      NPC.push({k:d.k,name:d.name,h:d.h,hi:HALLZ.indexOf(h),x,z:zz,g,body,head,mk,lab,rest,ph:i*1.7,geos:[bodyG,headG],beh:dblBeh(d.k,x,zz)});if(DBL_AV[d.k])avAttach(g,{key:DBL_AV[d.k],npc:true,body,tint:0x0B3A33})});
    stopFns.push(()=>{NPC.forEach(n=>{n.geos.forEach(g=>g.dispose());n.lab.material.map.dispose();n.lab.material.dispose()});Object.values(DM).forEach(m=>m.dispose());Object.values(DG).forEach(g=>g.dispose())});

    /* ---------- этап 5: обстановка залов. Всё из примитивов, слито по материалу в несколько мешей на зал:
       «запечённый» свет зала в цветах вершин (как у стен), один атлас-холст на все надписи и картинки,
       светящееся — просто яркий цвет без света; без ламп и карт теней. Видны только текущий и соседние залы,
       в облегчённом режиме — без мелочей (x). Низкое участвует в прыжках, высокое держит ---------- */
    const PROPS=(function(){
      const AW=1024,AH=4096,U=128;/* этап 10: атлас вырос до 4096 px (ряды 16…23 — вторая квартира и две арены «Базы») *//* этап 6: атлас вырос вниз на три ряда — ячейки «Базы Героев»; этап 9: ещё на четыре — коридор и квартира */
      /* атлас: ячейки [кол, ряд, ширина, высота] в единицах по 128 px */
      const CELL={winMarch:[0,0,2,2],winDay:[2,0,2,2],clock:[4,0,1,1],drawing:[4,1,1,1],schema1:[5,0,3,2],schema2:[0,2,2,2],call:[2,2,3,2],
        term:[5,2,2,1],chess:[7,2,1,1],schedule:[5,3,1,1],sheet:[6,3,1,1],card:[7,3,1,1],photos:[0,4,4,1],prints:[4,4,4,1],contact:[0,5,2,1],
        lKitchen:[2,5,1,1],lDacha:[3,5,1,1],lTop:[4,5,1,1],lCash:[5,5,2,1],l96:[7,5,1,1],lNotice:[0,6,2,1],glow:[2,6,1,1],nums:[0,7,8,1],
        sign:[0,8,4,1],splash:[4,8,2,2],emblem:[6,8,1,1],hexstar:[7,8,1,1],cloth:[0,9,4,2],target:[6,9,1,1],warn:[7,9,1,1],hazard:[4,10,2,1],darts:[6,10,2,1],screen:[0,11,2,1],soft:[2,11,1,1],
        ftitle:[0,12,3,1],walnut:[3,12,2,1],teak:[5,12,2,1],conc:[7,12,1,1],vase:[3,13,1,1],oven:[4,13,1,1],mat:[5,13,2,1],fab:[7,13,1,1],aptn:[0,14,6,1],soon:[6,14,2,1],csign:[0,15,4,1],kvsign:[4,15,4,1],
        ftitles:[0,16,6,2],night:[6,16,2,3],oakw:[0,18,2,1],glassG:[2,18,2,1],ovenB:[4,18,1,1],tray:[5,18,1,1],books:[0,19,4,1],ledglow:[4,19,1,1],
        ars:[0,20,4,1],arsF:[4,20,4,1],info:[0,21,3,2],peg:[3,21,2,2],labA:[5,21,3,1],exitS:[5,22,2,1],monO:[0,23,2,1],shutter:[2,23,2,2],towA:[4,23,1,2],towB:[5,23,1,2],
        /* этап 48: ковры, покрывала, экраны и мелочи квартир по фото */
        persA:[0,25,2,2],persB:[2,25,2,2],flrug:[4,25,2,2],georug:[6,25,2,2],quilt:[0,27,2,1],tvold:[2,27,1,1],picsea:[3,27,1,1],picman:[4,27,1,1],picred:[5,27,1,1],mirrorR:[6,27,1,1],mirror:[7,27,1,1],dayB:[0,28,2,2],bookW:[2,28,4,1],glassSov:[6,28,2,1],clothes:[2,29,4,1]};
      const atlas=cnv(AW,AH,(g)=>{g.fillStyle="#808080";g.fillRect(0,0,AW,AH);
        const R=(k,f)=>{const c=CELL[k],x=c[0]*U,y=c[1]*U,w=c[2]*U,h=c[3]*U;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);f(w,h);g.restore()};
        let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
        /* мартовское окно: серое плоское небо, мокрые крыши, снег пятнами */
        R("winMarch",(w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#C9CFD4");gr.addColorStop(1,"#E2E4E2");g.fillStyle=gr;g.fillRect(0,0,w,h);
          g.fillStyle="#6D7378";for(let i=0;i<6;i++){const bx=i*46-8,bh=60+rnd()*70;g.fillRect(bx,h-bh,40,bh)}g.fillStyle="#E9ECEC";for(let i=0;i<6;i++)g.fillRect(i*46-8,h-60-rnd()*70,40,5);
          g.fillStyle="#3E4347";g.fillRect(0,h-26,w,26);g.fillStyle="rgba(240,242,242,.8)";for(let i=0;i<14;i++)g.fillRect(rnd()*w,h-24+rnd()*20,10+rnd()*30,3);noise(g,w,h,10)});
        /* дневное окно: небо, двор, дерево */
        R("winDay",(w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#8FB7DA");gr.addColorStop(1,"#DCEAF2");g.fillStyle=gr;g.fillRect(0,0,w,h);
          g.fillStyle="#B9A58C";g.fillRect(150,90,106,166);g.fillStyle="#7E8F9A";for(let r=0;r<4;r++)for(let c=0;c<3;c++)g.fillRect(162+c*32,104+r*36,18,22);
          g.fillStyle="#5B7A4A";g.beginPath();g.ellipse(70,140,62,70,0,0,7);g.fill();g.fillStyle="#4A3A2A";g.fillRect(64,170,12,86);noise(g,w,h,8)});
        /* циферблат: метки без цифр */
        R("clock",(w,h)=>{g.fillStyle="#3A2E25";g.fillRect(0,0,w,h);g.fillStyle="#F2EEE4";g.beginPath();g.arc(64,64,58,0,7);g.fill();g.strokeStyle="#222";g.lineWidth=3;
          for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.beginPath();g.moveTo(64+Math.sin(a)*46,64-Math.cos(a)*46);g.lineTo(64+Math.sin(a)*54,64-Math.cos(a)*54);g.stroke()}
          g.lineWidth=5;g.beginPath();g.moveTo(64,64);g.lineTo(64+26,64-14);g.stroke();g.lineWidth=3;g.beginPath();g.moveTo(64,64);g.lineTo(64-8,64-42);g.stroke();g.strokeStyle="#B0302A";g.lineWidth=1.5;g.beginPath();g.moveTo(64,64);g.lineTo(64+20,64+40);g.stroke()});
        /* детский рисунок: дом, солнце, две фигурки */
        R("drawing",(w,h)=>{g.fillStyle="#FBF8EF";g.fillRect(0,0,w,h);g.lineWidth=4;g.strokeStyle="#E0B020";g.beginPath();g.arc(100,26,14,0,7);g.stroke();
          g.strokeStyle="#C0392B";g.strokeRect(22,62,48,40);g.beginPath();g.moveTo(18,64);g.lineTo(46,36);g.lineTo(74,64);g.stroke();g.strokeStyle="#2E6DB4";[86,104].forEach((x,i)=>{g.beginPath();g.arc(x,74-i*4,6,0,7);g.moveTo(x,80-i*4);g.lineTo(x,104);g.moveTo(x-8,90);g.lineTo(x+8,90);g.stroke()});
          g.strokeStyle="#3C9A4A";g.beginPath();g.moveTo(0,112);g.bezierCurveTo(40,104,80,118,128,108);g.stroke()});
        /* схемы на досках: прямоугольники, круги, стрелки, дерево — без слов */
        const arrow=(x1,y1,x2,y2)=>{g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();const a=Math.atan2(y2-y1,x2-x1);g.beginPath();g.moveTo(x2,y2);g.lineTo(x2-10*Math.cos(a-.4),y2-10*Math.sin(a-.4));g.moveTo(x2,y2);g.lineTo(x2-10*Math.cos(a+.4),y2-10*Math.sin(a+.4));g.stroke()};
        R("schema1",(w,h)=>{g.fillStyle="#F7F8F6";g.fillRect(0,0,w,h);g.lineWidth=3;g.strokeStyle="#22457A";[[30,40],[30,160],[160,100],[290,40],[290,160]].forEach(([x,y])=>g.strokeRect(x,y,70,46));
          arrow(100,63,160,115);arrow(100,183,160,130);arrow(230,115,290,70);arrow(230,130,290,180);g.strokeStyle="#B0302A";g.beginPath();g.arc(195,123,48,0,7);g.stroke();
          g.strokeStyle="#5A5F66";g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();g.moveTo(34,58+i*0);g.lineTo(34,58);g.stroke()}[[38,56],[38,64],[38,176],[38,184],[298,56],[298,176]].forEach(([x,y])=>{g.beginPath();g.moveTo(x,y);g.lineTo(x+40+rnd()*12,y);g.stroke()});
          g.fillStyle="#2E2E2E";g.fillRect(0,h-10,w,10)});
        R("schema2",(w,h)=>{g.fillStyle="#F7F8F6";g.fillRect(0,0,w,h);g.strokeStyle="#333";g.lineWidth=3;arrow(30,226,30,24);arrow(30,226,236,226);
          g.strokeStyle="#22457A";g.beginPath();g.moveTo(30,200);g.bezierCurveTo(90,190,120,60,226,48);g.stroke();g.strokeStyle="#B0302A";g.setLineDash([8,6]);g.beginPath();g.moveTo(30,210);g.bezierCurveTo(100,206,150,150,226,120);g.stroke();g.setLineDash([]);
          g.strokeStyle="#3C7A4A";g.lineWidth=2;const tr=(x,y,d)=>{if(d>3)return;[-1,1].forEach(s=>{const nx=x+s*(36-d*8),ny=y+30;g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();tr(nx,ny,d+1)})};tr(150,96,0)});
        /* созвон: сетка 3×3, одна клетка — чёрный квадрат */
        R("call",(w,h)=>{g.fillStyle="#10151B";g.fillRect(0,0,w,h);const cw=(w-16)/3,ch=(h-16)/3;for(let r=0;r<3;r++)for(let c=0;c<3;c++){const x=4+c*(cw+4),y=4+r*(ch+4);
          if(r===1&&c===2){g.fillStyle="#000";g.fillRect(x,y,cw,ch);continue}const hue=[200,30,140,260,90,10,180,320][(r*3+c)%8];g.fillStyle=`hsl(${hue},18%,${30+rnd()*14}%)`;g.fillRect(x,y,cw,ch);
          g.fillStyle=`hsl(${hue},20%,62%)`;g.beginPath();g.arc(x+cw/2,y+ch*.42,ch*.17,0,7);g.fill();g.beginPath();g.ellipse(x+cw/2,y+ch*.95,cw*.26,ch*.32,0,Math.PI,0);g.fill()}});
        /* экран журнала: строки-полоски без букв */
        R("term",(w,h)=>{g.fillStyle="#061210";g.fillRect(0,0,w,h);g.fillStyle="#4F7F6A";g.fillRect(8,8,90,7);for(let i=0;i<9;i++){g.fillStyle=i%4===3?"#8FE6CC":"#B6E3C3";g.globalAlpha=.75;g.fillRect(8,24+i*11,30+rnd()*200,5)}g.globalAlpha=1;g.fillStyle="#7FE3CC";g.fillRect(8+rnd()*120,118,8,4)});
        R("chess",(w,h)=>{for(let r=0;r<8;r++)for(let c=0;c<8;c++){g.fillStyle=(r+c)%2?"#5A3A22":"#E8D6B0";g.fillRect(c*16,r*16,16,16)}});
        /* расписание: таблица с цветными клетками, без слов */
        R("schedule",(w,h)=>{g.fillStyle="#FCFCF8";g.fillRect(0,0,w,h);g.strokeStyle="#9AA";g.lineWidth=1;for(let i=0;i<=7;i++){g.beginPath();g.moveTo(8+i*16,10);g.lineTo(8+i*16,118);g.stroke()}for(let j=0;j<=6;j++){g.beginPath();g.moveTo(8,10+j*18);g.lineTo(120,10+j*18);g.stroke()}
          for(let k=0;k<12;k++){g.fillStyle=["#E9B4B4","#B9D2E6","#D8E2B0","#F0D79A"][k%4];g.fillRect(9+Math.floor(rnd()*7)*16,11+Math.floor(rnd()*6)*18,15,17)}});
        R("sheet",(w,h)=>{g.fillStyle="#FAF8F2";g.fillRect(0,0,w,h);g.fillStyle="#9AA0A6";for(let i=0;i<7;i++)g.fillRect(14,22+i*14,60+rnd()*44,3);g.fillStyle="#C0392B";g.beginPath();g.arc(64,8,5,0,7);g.fill()});
        R("card",(w,h)=>{g.fillStyle="#FFFFFF";g.fillRect(0,0,w,h);g.fillStyle="#E0A030";g.fillRect(0,0,w,18);g.fillStyle="#8A9098";for(let i=0;i<4;i++)g.fillRect(10,36+i*20,50+rnd()*56,4)});
        /* фотографии в рамках: мягкие силуэты, сепия и холодные тона */
        R("photos",(w,h)=>{for(let i=0;i<4;i++){const x=i*128,base=["#C8B08A","#9FB0BC","#D2C2A6","#B7A796"][i];g.fillStyle=base;g.fillRect(x,0,128,128);
          const n=i===2?3:i===3?1:2;for(let k=0;k<n;k++){const cx=x+64+(k-(n-1)/2)*34;g.fillStyle="rgba(60,45,35,.55)";g.beginPath();g.arc(cx,54,13,0,7);g.fill();g.beginPath();g.ellipse(cx,112,22,36,0,Math.PI,0);g.fill()}noise(g,128,128,12)}});
        /* отпечатки N: дворы, рамка, угол окна — ч/б */
        R("prints",(w,h)=>{for(let i=0;i<4;i++){const x=i*128;g.fillStyle="#EFEDE8";g.fillRect(x,0,128,128);g.fillStyle="#1C1C1C";g.fillRect(x+8,8,112,112);
          const gr=g.createLinearGradient(x,8,x,120);gr.addColorStop(0,"#9A9A98");gr.addColorStop(1,"#2A2A2A");g.fillStyle=gr;
          if(i===0){g.fillRect(x+8,8,112,112);g.fillStyle="#141414";g.fillRect(x+20,40,30,80);g.fillRect(x+70,30,40,90);g.fillStyle="#bbb";g.fillRect(x+76,40,8,10)}
          else if(i===1){g.fillRect(x+8,8,112,112);g.strokeStyle="#ddd";g.lineWidth=3;g.strokeRect(x+30,26,66,76)}
          else if(i===2){g.fillRect(x+8,8,112,112);g.strokeStyle="#111";g.lineWidth=2;g.beginPath();g.moveTo(x+50,8);g.lineTo(x+50,70);g.moveTo(x+80,8);g.lineTo(x+80,70);g.stroke();g.fillStyle="#111";g.fillRect(x+44,70,42,6)}
          else{g.fillRect(x+8,8,112,112);g.fillStyle="#d8d8d8";g.fillRect(x+8,8,60,56);g.fillStyle="#222";g.fillRect(x+36,8,4,56);g.fillRect(x+8,34,60,4)}noise(g,128,128,16)}});
        R("contact",(w,h)=>{g.fillStyle="#F2F0EA";g.fillRect(0,0,w,h);for(let r=0;r<3;r++)for(let c=0;c<6;c++){const x=10+c*40,y=10+r*38;g.fillStyle="#141414";g.fillRect(x,y,36,32);g.fillStyle=`rgb(${90+rnd()*90|0},${90+rnd()*90|0},${90+rnd()*90|0})`;g.globalAlpha=.6;g.fillRect(x+3,y+5,30,22);g.globalAlpha=1}
          g.strokeStyle="#C0392B";g.lineWidth=2.5;g.strokeRect(48,46,40,36)});
        /* короткие надписи (их список — в отчёте) */
        const lab=(k,lines,font,col,bg)=>R(k,(w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=col;g.textAlign="center";g.textBaseline="middle";lines.forEach((t,i)=>{g.font=font;g.fillText(t,w/2,h/2+(i-(lines.length-1)/2)*(h/lines.length*.82))})});
        lab("lKitchen",["кухня","кухня"],"44px Caveat, cursive","#2B3A70","#C8A878");
        lab("lDacha",["на дачу"],"40px Caveat, cursive","#2B3A70","#C8A878");
        lab("lTop",["верх ↑"],"600 40px Golos Text, sans-serif","#1A1A1A","#B99A6A");
        lab("lCash",["Касса"],"600 64px Golos Text, sans-serif","#FFFFFF","#B8322A");
        lab("l96",["96"],"76px Caveat, cursive","#222","#F3EEE2");
        lab("lNotice",["Объявления"],"600 40px Golos Text, sans-serif","#14181D","#F4F1EA");
        R("glow",(w,h)=>{const gr=g.createRadialGradient(64,84,4,64,84,70);gr.addColorStop(0,"#FFE2A8");gr.addColorStop(.35,"#B8743A");gr.addColorStop(1,"#120C0A");g.fillStyle=gr;g.fillRect(0,0,w,h)});
        /* этап 6, «База Героев»: вывеска простым жирным шрифтом; абстрактный плакат-брызги без надписей; звезда в круге;
           маркеры-шестиугольники со звездой и круглые мишени (белые — цвет даёт материал); лента «осторожно»; скатерть с геометрией;
           дротики в ящиках сверху; тёмный экран; мягкое пятно для подсветки ниши */
        R("sign",(w,h)=>{g.fillStyle="#13254F";g.fillRect(0,0,w,h);g.fillStyle="#F08A24";g.fillRect(0,h-12,w,12);g.fillStyle="#FFFFFF";g.textAlign="center";g.textBaseline="middle";g.font="800 66px Golos Text, Arial, sans-serif";g.fillText("База Героев",w/2,h/2-4)});
        R("splash",(w,h)=>{g.fillStyle="#1D3E9C";g.fillRect(0,0,w,h);const bl=(x,y,r,c,a)=>{g.globalAlpha=a;g.fillStyle=c;g.beginPath();for(let i=0;i<=24;i++){const t=i/24*Math.PI*2,rr=r*(.7+.5*rnd());g.lineTo(x+Math.cos(t)*rr,y+Math.sin(t)*rr)}g.fill();g.globalAlpha=1};
          for(let i=0;i<14;i++)bl(rnd()*w,rnd()*h,20+rnd()*60,["#2E63D9","#0F2A70","#4C86F0"][i%3],.6);for(let i=0;i<9;i++)bl(w*(.45+rnd()*.6),h*(.2+rnd()*.8),16+rnd()*46,["#F07A1E","#FF9A3C","#E0601A"][i%3],.85);
          for(let i=0;i<120;i++){g.fillStyle=rnd()<.5?"#F5F7FA":"#FF8A2A";g.globalAlpha=.7;g.beginPath();g.arc(rnd()*w,rnd()*h,1+rnd()*3.5,0,7);g.fill()}g.globalAlpha=1;
          g.strokeStyle="#F5F7FA";g.lineWidth=10;g.beginPath();g.moveTo(10,h*.78);g.lineTo(w-16,h*.62);g.stroke();noise(g,w,h,14)});
        const star=(cx,cy,R1,R2)=>{g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?R2:R1;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}g.closePath()};
        R("emblem",(w,h)=>{g.clearRect(0,0,w,h);g.fillStyle="#B7BDC3";g.fillRect(0,0,w,h);g.fillStyle="#F4F6F8";g.beginPath();g.arc(64,64,60,0,7);g.fill();g.fillStyle="#2445B5";g.beginPath();g.arc(64,64,52,0,7);g.fill();g.fillStyle="#E8642A";star(64,66,40,17);g.fill()});
        R("hexstar",(w,h)=>{g.fillStyle="#000";g.fillRect(0,0,w,h);const hx=r=>{g.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;g.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)}g.closePath()};g.strokeStyle="#FFF";g.lineWidth=9;hx(54);g.stroke();g.lineWidth=3;hx(40);g.stroke();g.fillStyle="#FFF";star(64,67,30,13);g.fill()});
        R("target",(w,h)=>{g.fillStyle="#000";g.fillRect(0,0,w,h);const gr=g.createRadialGradient(64,64,10,64,64,62);gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(.55,"rgba(255,255,255,.95)");gr.addColorStop(.8,"rgba(255,255,255,.7)");gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.beginPath();g.arc(64,64,62,0,7);g.fill();g.fillStyle="#111";g.beginPath();g.arc(64,64,12,0,7);g.fill()});
        R("warn",(w,h)=>{g.fillStyle="#C9CCCF";g.fillRect(0,0,w,h);g.fillStyle="#F2C21B";g.beginPath();g.moveTo(64,14);g.lineTo(116,110);g.lineTo(12,110);g.closePath();g.fill();g.strokeStyle="#111";g.lineWidth=6;g.stroke();g.fillStyle="#111";g.fillRect(60,46,8,36);g.fillRect(60,90,8,8)});
        R("hazard",(w,h)=>{g.fillStyle="#F2C21B";g.fillRect(0,0,w,h);g.fillStyle="#141414";for(let x=-h;x<w+h;x+=48){g.beginPath();g.moveTo(x,h);g.lineTo(x+24,h);g.lineTo(x+24+h,0);g.lineTo(x+h,0);g.closePath();g.fill()}});
        R("cloth",(w,h)=>{const C=["#1E4FC2","#F2B21E","#E2452C","#2BA36B","#7A3FC9","#18A9D6","#F4F1EA"];const s=48;for(let r=0;r<h/s+1;r++)for(let c=0;c<w/s+1;c++){const x=c*s,y=r*s;
            g.fillStyle=C[(r*3+c*5)%C.length];g.beginPath();g.moveTo(x,y);g.lineTo(x+s,y);g.lineTo(x,y+s);g.fill();g.fillStyle=C[(r*5+c*2+3)%C.length];g.beginPath();g.moveTo(x+s,y);g.lineTo(x+s,y+s);g.lineTo(x,y+s);g.fill();
            if((r+c)%3===0){g.fillStyle="#F4F1EA";g.beginPath();g.arc(x+s/2,y+s/2,7,0,7);g.fill()}}g.strokeStyle="rgba(0,0,0,.25)";g.lineWidth=2;for(let x=0;x<w;x+=s*2){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}});
        R("darts",(w,h)=>{[[0,"#2F5FE0","#1A3A9A"],[128,"#F0742A","#C6531A"]].forEach(([x0,c1,c2])=>{g.fillStyle="#1C1D20";g.fillRect(x0,0,128,h);for(let i=0;i<70;i++){const x=x0+8+rnd()*112,y=8+rnd()*112,a=rnd()*Math.PI;g.save();g.translate(x,y);g.rotate(a);g.fillStyle=rnd()<.5?c1:c2;g.fillRect(-14,-3.5,28,7);g.fillStyle="#E8E8E8";g.fillRect(12,-3.5,5,7);g.restore()}})});
        R("screen",(w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,"#1A1F27");gr.addColorStop(.55,"#0B0D11");gr.addColorStop(1,"#151A21");g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle="rgba(255,255,255,.06)";g.beginPath();g.moveTo(30,0);g.lineTo(110,0);g.lineTo(40,h);g.lineTo(0,h);g.fill()});
        R("soft",(w,h)=>{g.fillStyle="#000";g.fillRect(0,0,w,h);const gr=g.createRadialGradient(64,64,2,64,64,62);gr.addColorStop(0,"#FFFFFF");gr.addColorStop(.45,"rgba(255,255,255,.45)");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.fillRect(0,0,w,h)});
        /* этап 9: табличка с названием квартиры у её двери (первая открытая квартира с названием; номер — отдельной латунной табличкой) */
        R("ftitle",(w,h)=>{const f=FL.find(q=>q.title&&(q.rooms||[]).length);g.fillStyle="#2A2622";g.fillRect(0,0,w,h);g.fillStyle="#C9A75A";g.fillRect(8,8,w-16,h-16);g.fillStyle="#2A2622";
          let fs=58;g.font=`600 ${fs}px Golos Text, sans-serif`;const t=f?String(f.title):"";while(fs>24&&g.measureText(t).width>w-40){fs-=2;g.font=`600 ${fs}px Golos Text, sans-serif`}g.textAlign="center";g.textBaseline="middle";g.fillText(t,w/2,h/2+2)});
        /* шпон ореха (верхние шкафы, колонна), тик комода, серый «бетон» фартука, ваза с чешуёй, стекло духовки, коврик, рогожка обивки */
        const grain=(w,h,base,dk,n)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){const y=rnd()*h;g.strokeStyle=`rgba(${dk},${.1+rnd()*.18})`;g.lineWidth=.8+rnd()*1.6;g.beginPath();g.moveTo(0,y);
          g.bezierCurveTo(w*.3,y+(rnd()-.5)*10,w*.7,y+(rnd()-.5)*10,w,y+(rnd()-.5)*6);g.stroke()}noise(g,w,h,8)};
        R("walnut",(w,h)=>grain(w,h,"#7A5438","40,22,10",60));R("teak",(w,h)=>grain(w,h,"#A9643A","70,30,10",70));
        R("conc",(w,h)=>{g.fillStyle="#B4B2AD";g.fillRect(0,0,w,h);for(let i=0;i<30;i++){g.fillStyle=`rgba(${rnd()<.5?255:60},${rnd()<.5?255:60},${rnd()<.5?255:60},.05)`;g.beginPath();g.arc(rnd()*w,rnd()*h,4+rnd()*20,0,7);g.fill()}noise(g,w,h,14)});
        R("vase",(w,h)=>{g.fillStyle="#9EA4A0";g.fillRect(0,0,w,h);g.strokeStyle="#DCDFDA";g.lineWidth=3;for(let r=0;r<9;r++)for(let c=0;c<7;c++){const x=c*19+(r%2)*9.5,y=r*15;g.beginPath();g.arc(x,y,9,0,Math.PI);g.stroke()}});
        R("oven",(w,h)=>{g.fillStyle="#0C0D0F";g.fillRect(0,0,w,h);g.fillStyle="#1B1D21";g.fillRect(8,30,w-16,h-40);g.fillStyle="rgba(255,255,255,.07)";g.beginPath();g.moveTo(20,30);g.lineTo(60,30);g.lineTo(30,h-10);g.lineTo(8,h-10);g.fill();
          g.fillStyle="#3C7FD0";g.fillRect(20,10,22,6);g.fillStyle="#9AA0A6";g.beginPath();g.arc(70,14,5,0,7);g.fill();g.fillRect(10,24,w-20,2)});
        R("mat",(w,h)=>{g.fillStyle="#3E3A34";g.fillRect(0,0,w,h);g.fillStyle="#8C7254";g.fillRect(10,10,w-20,h-20);for(let i=0;i<900;i++){g.fillStyle=rnd()<.5?"rgba(60,40,20,.25)":"rgba(200,170,120,.18)";g.fillRect(10+rnd()*(w-22),10+rnd()*(h-22),1.5,3)}});
        R("fab",(w,h)=>{g.fillStyle="#C0C0C0";g.fillRect(0,0,w,h);for(let i=0;i<w;i+=3){g.fillStyle="rgba(0,0,0,.06)";g.fillRect(i,0,1,h);g.fillRect(0,i,w,1)}noise(g,w,h,22)});
        /* номера квартир на латунных табличках, «скоро», таблички над проёмами */
        for(let i=0;i<6;i++)R("aptn",(w,h)=>{const x=i*128;g.fillStyle="#2A2622";g.fillRect(x,0,128,128);g.fillStyle="#C9A75A";g.fillRect(x+14,14,100,100);g.fillStyle="#2A2622";g.font="600 64px Golos Text, sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(String(i+1),x+64,68)});
        R("soon",(w,h)=>{g.fillStyle="#F4F2EC";g.fillRect(0,0,w,h);g.strokeStyle="#9A958C";g.lineWidth=4;g.strokeRect(4,4,w-8,h-8);g.fillStyle="#3A3D42";g.font="500 56px Golos Text, sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText("скоро",w/2,h/2+2)});
        R("csign",(w,h)=>{g.fillStyle="#F2F0EA";g.fillRect(0,0,w,h);g.fillStyle="#6B774C";g.fillRect(0,h-10,w,10);g.fillStyle="#22262B";g.font="600 50px Golos Text, sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText("Дом",w/2,h/2-4)});
        R("kvsign",(w,h)=>{g.fillStyle="#141619";g.fillRect(0,0,w,h);g.fillStyle="#E9EDF0";g.font="500 52px Golos Text, sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText((opt.halls&&opt.halls.kv)||"Квартиры",w/2,h/2)});
        /* ---- этап 10 ---- */
        /* таблички с названиями квартир у дверей: до четырёх открытых квартир с названием (сетка 2×2 ячеек 3×1) */
        FL.filter(q=>q.title&&(q.rooms||[]).length).slice(0,4).forEach((f,i)=>R("ftitles",(w,h)=>{const x=(i%2)*384,y=Math.floor(i/2)*128,W=384,Hh=128;g.fillStyle="#2A2622";g.fillRect(x,y,W,Hh);g.fillStyle="#C9A75A";g.fillRect(x+8,y+8,W-16,Hh-16);g.fillStyle="#2A2622";
          let fs=58;const t=String(f.title);g.font=`600 ${fs}px Golos Text, sans-serif`;while(fs>22&&g.measureText(t).width>W-40){fs-=2;g.font=`600 ${fs}px Golos Text, sans-serif`}g.textAlign="center";g.textBaseline="middle";g.fillText(t,x+W/2,y+Hh/2+2)}));
        /* ночной вид из окна: тёмное небо с отсветом города, далёкие многоэтажки, тёплые и редкие холодные огни окон (впечатление, без узнаваемых мест) */
        R("night",(w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#070A14");gr.addColorStop(.55,"#121829");gr.addColorStop(1,"#2A2630");g.fillStyle=gr;g.fillRect(0,0,w,h);
          const blk=(x,y,bw,bh,c,dens,ws)=>{g.fillStyle=c;g.fillRect(x,y,bw,h-y);for(let r=y+5;r<h-4;r+=ws+3)for(let cc=x+3;cc<x+bw-ws;cc+=ws+3){if(rnd()<dens){g.fillStyle=rnd()<.82?["#FFC870","#FFDFA0","#F2B860"][Math.floor(rnd()*3)]:"#BFD4FF";g.globalAlpha=.55+rnd()*.45;g.fillRect(cc,r,ws,ws*.8);g.globalAlpha=1}}};
          for(let i=0;i<9;i++)blk(i*30-10+rnd()*8,h*.42+rnd()*h*.12,24+rnd()*14,0,"#1A1F2C",.22,3);
          blk(20,h*.36,92,0,"#20242F",.32,5);blk(150,h*.31,80,0,"#1D212B",.28,5);blk(-20,h*.6,70,0,"#272A33",.4,6);blk(196,h*.55,70,0,"#252831",.35,6);
          g.fillStyle="rgba(255,190,120,.08)";g.fillRect(0,h*.4,w,h*.2)});
        R("oakw",(w,h)=>grain(w,h,"#C99A62","110,70,30",80));
        /* зелёное крашеное стекло фартука: светлее у подсветки сверху, блики */
        R("glassG",(w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#9ED9C4");gr.addColorStop(.18,"#5FAE96");gr.addColorStop(1,"#2F7863");g.fillStyle=gr;g.fillRect(0,0,w,h);
          g.fillStyle="rgba(255,255,255,.08)";for(let i=0;i<5;i++){const x=rnd()*w;g.beginPath();g.moveTo(x,0);g.lineTo(x+30,0);g.lineTo(x-10,h);g.lineTo(x-40,h);g.fill()}
          for(let i=0;i<14;i++){g.fillStyle="rgba(255,240,210,.5)";g.beginPath();g.arc(rnd()*w,4+rnd()*20,1.5+rnd()*2,0,7);g.fill()}});
        R("ovenB",(w,h)=>{g.fillStyle="#0B0C0E";g.fillRect(0,0,w,h);g.fillStyle="#17191C";g.fillRect(8,34,w-16,h-44);g.fillStyle="rgba(255,255,255,.07)";g.beginPath();g.moveTo(22,34);g.lineTo(58,34);g.lineTo(30,h-10);g.lineTo(8,h-10);g.fill();
          g.fillStyle="#2B2F33";g.fillRect(10,6,w-20,20);g.fillStyle="#C9CED2";[28,64,100].forEach(x=>{g.beginPath();g.arc(x,16,5,0,7);g.fill()});g.fillStyle="#B9C0C6";g.fillRect(12,28,w-24,3)});
        /* круглый узорный поднос (медь, гравировка) */
        R("tray",(w,h)=>{g.fillStyle="#3A2E25";g.fillRect(0,0,w,h);const gr=g.createRadialGradient(56,52,6,64,64,62);gr.addColorStop(0,"#E9C99A");gr.addColorStop(1,"#A9805A");g.fillStyle=gr;g.beginPath();g.arc(64,64,62,0,7);g.fill();
          g.strokeStyle="rgba(90,60,30,.6)";g.lineWidth=2;for(let r=10;r<60;r+=9){g.beginPath();g.arc(64,64,r,0,7);g.stroke()}for(let i=0;i<24;i++){const a=i/24*Math.PI*2;g.beginPath();g.arc(64+Math.cos(a)*44,64+Math.sin(a)*44,5,0,7);g.stroke()}});
        /* корешки книг без надписей */
        R("books",(w,h)=>{let x=0;while(x<w){const bw=10+rnd()*16,bh=h*(.62+rnd()*.38);g.fillStyle=["#7A2E2A","#2E4A6E","#D8D2C2","#3F5E3A","#C9A04A","#1E1E22","#8A6A9A","#E5E1D6","#B5553A"][Math.floor(rnd()*9)];g.fillRect(x,h-bh,bw-1,bh);g.fillStyle="rgba(255,255,255,.18)";g.fillRect(x+2,h-bh+8,bw-5,3);x+=bw}});
        R("ledglow",(w,h)=>{const gr=g.createLinearGradient(0,h,0,0);gr.addColorStop(0,"#FFFFFF");gr.addColorStop(.25,"rgba(255,255,255,.45)");gr.addColorStop(1,"rgba(0,0,0,1)");g.fillStyle="#000";g.fillRect(0,0,w,h);g.fillStyle=gr;g.fillRect(0,0,w,h)});
        /* «База»: трафаретные надписи (их список — в отчёте), инфодоска, перфопанель, экран, жалюзи, грани башен */
        const sten=(t,col,bg,fs)=>(w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=col;g.font=`700 ${fs}px Golos Text, Arial, sans-serif`;g.textAlign="center";g.textBaseline="middle";g.fillText(t,w/2,h/2+2);
          g.fillStyle=bg;for(let i=0;i<6;i++)g.fillRect(w*(.18+i*.13),0,3,h)};
        R("ars",sten("[АРСЕНАЛ]","#E58A2C","#B9BFC5",78));R("arsF",sten("[АРСЕНАЛ]","#D8503A","#2E4F9E",76));R("labA",sten("БАЗА [А]","#2B55C8","#B9BFC5",66));
        R("exitS",(w,h)=>{g.fillStyle="#0E3A1E";g.fillRect(0,0,w,h);g.fillStyle="#48E07A";g.font="700 58px Golos Text, Arial, sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText("ВЫХОД",w/2,h/2+2)});
        R("info",(w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,"#6A4FC9");gr.addColorStop(1,"#3B3F9E");g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle="rgba(255,255,255,.12)";g.fillRect(14,14,w-28,30);
          const pts=[];for(let i=0;i<9;i++)pts.push([40+rnd()*(w-80),70+rnd()*(h-100)]);g.strokeStyle="rgba(220,210,255,.7)";g.lineWidth=2;g.setLineDash([6,5]);for(let i=1;i<pts.length;i++){g.beginPath();g.moveTo(...pts[i-1]);g.lineTo(...pts[i]);g.stroke()}g.setLineDash([]);
          pts.forEach(([x,y],i)=>{g.fillStyle=["#F08A2A","#E8E4FF","#2BC3E0"][i%3];g.beginPath();g.arc(x,y,11,0,7);g.fill();g.strokeStyle="#FFFFFF";g.lineWidth=2.5;g.beginPath();g.arc(x,y,16,0,7);g.stroke()});
          g.fillStyle="rgba(255,255,255,.5)";for(let i=0;i<6;i++)g.fillRect(w-110,70+i*22,60+rnd()*30,6)});
        R("peg",(w,h)=>{g.fillStyle="#141518";g.fillRect(0,0,w,h);g.fillStyle="#3E2E7A";g.fillRect(0,h*.55,w*.42,h*.45);g.fillStyle="#000";for(let y=6;y<h;y+=12)for(let x=6;x<w;x+=12){g.beginPath();g.arc(x,y,2.2,0,7);g.fill()}});
        R("monO",(w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,"#FF7A2E");gr.addColorStop(1,"#E2581C");g.fillStyle=gr;g.fillRect(0,0,w,h)});
        R("shutter",(w,h)=>{g.fillStyle="#C7CACE";g.fillRect(0,0,w,h);for(let y=0;y<h;y+=9){g.fillStyle="rgba(0,0,0,.22)";g.fillRect(0,y,w,2);g.fillStyle="rgba(255,255,255,.35)";g.fillRect(0,y+2,w,1)}});
        const tow=(c)=>(w,h)=>{g.fillStyle="#F2F3F5";g.fillRect(0,0,w,h);g.fillStyle=c;g.fillRect(w*.3,0,w*.4,h);g.fillStyle="#FFFFFF";g.fillRect(w*.27,0,w*.03,h);g.fillRect(w*.7,0,w*.03,h);g.fillStyle=c;g.fillRect(0,h-10,w,10)};
        R("towA",tow("#D12A26"));R("towB",tow("#2450C6"));

        /* ---- этап 48: квартиры по фото ---- */
        const pers=(bg,bd,acc,acc2)=>(w,h)=>{g.fillStyle=bd;g.fillRect(0,0,w,h);g.fillStyle=bg;g.fillRect(16,16,w-32,h-32);g.strokeStyle=acc;g.lineWidth=6;g.strokeRect(26,26,w-52,h-52);
          for(let i=0;i<36;i++){const x=34+((i*37)%(w-68)),y=34+((i*53)%(h-68));g.fillStyle=i%3?acc2:acc;g.beginPath();g.moveTo(x,y-9);g.lineTo(x+9,y);g.lineTo(x,y+9);g.lineTo(x-9,y);g.fill()}
          g.fillStyle=acc;g.beginPath();g.ellipse(w/2,h/2,w*.2,h*.14,0,0,7);g.fill();g.fillStyle=bg;g.beginPath();g.ellipse(w/2,h/2,w*.13,h*.08,0,0,7);g.fill();g.fillStyle=acc2;g.beginPath();g.ellipse(w/2,h/2,w*.06,h*.04,0,0,7);g.fill();
          for(let i=0;i<1600;i++){g.fillStyle=`rgba(${rnd()<.5?"40,20,10":"255,240,220"},.08)`;g.fillRect(rnd()*w,rnd()*h,2,2)}};
        R("persA",pers("#7E2A22","#3B1612","#D9B98A","#2E3E6A"));R("persB",pers("#C9B9A0","#5A4A3A","#7A4A3A","#3E5A4A"));
        R("flrug",(w,h)=>{g.fillStyle="#D9D3E6";g.fillRect(0,0,w,h);for(let i=0;i<26;i++){const x=rnd()*w,y=rnd()*h,r=10+rnd()*22;g.fillStyle=["#6A4E9E","#8C6FB8","#4E3A7A","#B39ACB"][i%4];for(let k=0;k<5;k++){const a=k/5*Math.PI*2;g.beginPath();g.ellipse(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,r*.45,r*.22,a,0,7);g.fill()}}noise(g,w,h,10)});
        R("georug",(w,h)=>{g.fillStyle="#EDEBE6";g.fillRect(0,0,w,h);g.strokeStyle="#2A2A2A";g.lineWidth=5;for(let y=-20;y<h+20;y+=28)for(let x=-20;x<w+20;x+=28){g.beginPath();g.moveTo(x,y+14);g.lineTo(x+14,y);g.lineTo(x+28,y+14);g.lineTo(x+14,y+28);g.closePath();g.stroke()}g.strokeStyle="#2A2A2A";g.lineWidth=10;g.strokeRect(5,5,w-10,h-10)});
        R("quilt",(w,h)=>{g.fillStyle="#E7B23E";g.fillRect(0,0,w,h);g.strokeStyle="rgba(150,100,20,.35)";g.lineWidth=2;for(let y=0;y<h;y+=14){g.beginPath();for(let x=0;x<=w;x+=8)g.lineTo(x,y+Math.sin(x/9)*3);g.stroke()}noise(g,w,h,10)});
        R("tvold",(w,h)=>{g.fillStyle="#111";g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,"#2A2E35");gr.addColorStop(1,"#0C0D10");g.fillStyle=gr;g.fillRect(10,10,w-20,h-20)});
        R("picsea",(w,h)=>{g.fillStyle="#6A5030";g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#C9D6DC");gr.addColorStop(.55,"#7E9AA8");gr.addColorStop(1,"#4E6A5A");g.fillStyle=gr;g.fillRect(10,10,w-20,h-20);g.fillStyle="#3E5236";g.beginPath();g.moveTo(10,h-30);g.lineTo(60,h-56);g.lineTo(w-10,h-40);g.lineTo(w-10,h-10);g.lineTo(10,h-10);g.fill()});
        R("picman",(w,h)=>{g.fillStyle="#2A1E14";g.fillRect(0,0,w,h);g.fillStyle="#D8CDB8";g.fillRect(12,12,w-24,h-24);g.fillStyle="#8A6A4A";g.beginPath();g.ellipse(w/2,h*.38,18,24,0,0,7);g.fill();g.fillStyle="#3A4A6A";g.fillRect(w/2-28,h*.55,56,h*.35)});
        R("picred",(w,h)=>{g.fillStyle="#1A1A1A";g.fillRect(0,0,w,h);g.fillStyle="#B8322C";g.fillRect(8,8,w-16,h-16);g.fillStyle="#3E6A3A";for(let i=0;i<7;i++){g.beginPath();g.ellipse(w/2+(rnd()-.5)*40,h*.4+(rnd()-.5)*40,8,26,rnd()*3,0,7);g.fill()}g.fillStyle="#2A1A14";g.fillRect(w/2-14,h*.62,28,h*.26)});
        const mir=(round)=>(w,h)=>{g.fillStyle="#9AA3A8";g.fillRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,"#E4EAEE");gr.addColorStop(.5,"#9DA9B0");gr.addColorStop(1,"#C9D2D7");g.fillStyle=gr;
          if(round){g.fillStyle="#FFFFFF";g.beginPath();g.arc(64,64,62,0,7);g.fill();g.fillStyle=gr;g.beginPath();g.arc(64,64,56,0,7);g.fill()}else g.fillRect(0,0,w,h);g.fillStyle="rgba(255,255,255,.25)";g.beginPath();g.moveTo(20,0);g.lineTo(50,0);g.lineTo(10,h);g.lineTo(-20,h);g.fill()};
        R("mirrorR",mir(1));R("mirror",mir(0));
        R("dayB",(w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#BFD3E4");gr.addColorStop(1,"#E8EEF0");g.fillStyle=gr;g.fillRect(0,0,w,h);
          for(let i=0;i<5;i++){const x=i*55-10,y=h*.3+rnd()*h*.15;g.fillStyle="#C9C6BE";g.fillRect(x,y,48,h-y);g.fillStyle="#9AA4AC";for(let r=y+6;r<h;r+=12)for(let c=x+4;c<x+44;c+=10)g.fillRect(c,r,6,7)}
          g.fillStyle="#4E7A3A";for(let i=0;i<40;i++){g.beginPath();g.arc(rnd()*w,h*.7+rnd()*h*.3,10+rnd()*18,0,7);g.fill()}});
        R("bookW",(w,h)=>{let x=0;while(x<w){const bw=9+rnd()*10,bh=h*(.75+rnd()*.25);g.fillStyle=["#5A2A1E","#2E3A5A","#7A5A2A","#3A4A2E","#8A7A5A","#1E1E1E","#6A2A3A"][Math.floor(rnd()*7)];g.fillRect(x,h-bh,bw-1,bh);g.fillStyle="rgba(230,200,120,.5)";g.fillRect(x+2,h-bh+10,bw-5,2);g.fillRect(x+2,h-bh+16,bw-5,1);x+=bw}});
        R("glassSov",(w,h)=>{g.fillStyle="#2A1A10";g.fillRect(0,0,w,h);g.fillStyle="rgba(200,220,230,.35)";g.fillRect(6,6,w-12,h-12);for(let i=0;i<14;i++){g.fillStyle=["#E9E2D0","#C9A86A","#8A9AB0","#F4F0E6"][i%4];g.fillRect(14+i*16,h*.5-rnd()*20,10,22+rnd()*20)}});
        R("clothes",(w,h)=>{g.fillStyle="#D8D6D2";g.fillRect(0,0,w,h);let x=0;while(x<w){const bw=10+rnd()*16;g.fillStyle=["#2E3A5A","#C93A3A","#E8E2D6","#3A5A3A","#1E1E22","#D87A2A","#6A7A9A","#E05A8A","#2A8AC9","#8A6A4A"][Math.floor(rnd()*10)];g.fillRect(x,6,bw-2,h*(.55+rnd()*.4));g.fillStyle="#9A9A9A";g.fillRect(x+bw/2-1,0,2,8);x+=bw}});
        R("nums",(w,h)=>{for(let i=0;i<32;i++){const x=(i%8)*128,y=Math.floor(i/8)*32;g.fillStyle="#F1ECE0";g.fillRect(x+2,y+2,124,28);g.fillStyle="#22252A";g.font="600 22px JetBrains Mono, monospace";g.textAlign="center";g.textBaseline="middle";g.fillText(String(i+1).padStart(2,"0"),x+64,y+17)}})});
      const atlasTex=new T.CanvasTexture(atlas);atlasTex.anisotropy=4;
      /* UV ячейки (с отступом в 2 px от краёв); sub — часть ячейки [i, из n по горизонтали, j, из m по вертикали] */
      const uvOf=(k,sub)=>{const c=CELL[k];let x=c[0]*U,y=c[1]*U,w=c[2]*U,h=c[3]*U;if(sub){w/=sub[1];h/=sub[3]||1;x+=sub[0]*w;y+=(sub[2]||0)*h}const p=2;return [(x+p)/AW,1-(y+h-p)/AH,(x+w-p)/AW,1-(y+p)/AH]};
      const M={plain:new T.MeshBasicMaterial({vertexColors:true}),tex:new T.MeshBasicMaterial({vertexColors:true,map:atlasTex}),
        glass:new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.2,depthWrite:false}),gtex:new T.MeshBasicMaterial({vertexColors:true,map:atlasTex,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),blink:new T.MeshBasicMaterial({vertexColors:true})};
      /* этап 6: ниша с мишенями — четыре группы (кольца, центр, маркеры, засветка), у каждой свой цвет материала */
      const CM={nT:new T.MeshBasicMaterial({vertexColors:true,map:atlasTex}),nC:new T.MeshBasicMaterial({vertexColors:true,map:atlasTex}),nM:new T.MeshBasicMaterial({vertexColors:true,map:atlasTex}),
        nW:new T.MeshBasicMaterial({vertexColors:true,map:atlasTex,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}),
        /* этап 10: огоньки башен «А» и «Б» — две группы на башню, мигают поочерёдно */
        tA1:new T.MeshBasicMaterial({vertexColors:true}),tA2:new T.MeshBasicMaterial({vertexColors:true}),tB1:new T.MeshBasicMaterial({vertexColors:true}),tB2:new T.MeshBasicMaterial({vertexColors:true})};
      /* треугольники экономим: у стоящих на полу коробок нет дна, мелкие цилиндры — шестигранные, индикаторы — плоские */
      const G={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(.5,.5,1,10),cyl6:new T.CylinderGeometry(.5,.5,1,6),cone:new T.ConeGeometry(.5,1,6),sph:new T.SphereGeometry(.5,7,5),plane:new T.PlaneGeometry(1,1)};
      G.box5=G.box.clone();
      /* этап 6: икосаэдр (крона, облака), треугольная призма (клин-бункер), звезда из фольги; у многогранников нет индекса — даём его */
      const idx=g=>{if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);return g};
      G.ico=idx(new T.IcosahedronGeometry(.5,0));G.tri=new T.CylinderGeometry(.5,.5,1,3,1,false,Math.PI/6);
      G.star=(function(){const sh=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.21:.5;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}const g=new T.ExtrudeGeometry(sh,{depth:.08,bevelEnabled:true,bevelThickness:.05,bevelSize:.04,bevelSegments:1,curveSegments:1});g.translate(0,0,-.04);return idx(g)})();
G.box5.setIndex(Array.from(G.box.index.array).filter((_,i)=>i<18||i>=24));
      const halls=[];const v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3(),q=new T.Quaternion(),eu=new T.Euler(),sc=new T.Vector3(),ps=new T.Vector3(),o3=[0,0,0],LD=new T.Vector3(.35,.85,.4).normalize();
      /* этап 9: xf — своя система координат комнаты квартиры {ox,oz,rot}: x поперёк от двери, z — вглубь (минус); поворот кратен 90° */
      function kit(k,xf){const h=H_[k],hi=HALLZ.indexOf(h),A=AIR[k],Z0=xf?0:h.side?(h.bz||0):h.z0;
        const XF=xf?new T.Matrix4().makeRotationY(xf.rot).setPosition(xf.ox,0,xf.oz):null,cR=xf?Math.round(Math.cos(xf.rot)):1,sR=xf?Math.round(Math.sin(xf.rot)):0;
        const tp=(x,z)=>xf?[xf.ox+x*cR+z*sR,xf.oz-x*sR+z*cR]:[x,Z0+z];const L={c:{plain:[],tex:[]},x:{plain:[],tex:[]},glass:[],gtex:[],blink:[],cm:{}};const sky=new T.Color(A.sky);
        const put=(geo,x,y,dz,sx,sy,sz,col,o)=>{o=o||{};eu.set(o.rx||0,o.ry||0,o.rz||0,"YXZ");q.setFromEuler(eu);const m=new T.Matrix4().compose(ps.set(x,y,Z0+dz),q,sc.set(sx,sy,sz));if(XF)m.premultiply(XF);
          const it={geo,m,c:new T.Color(col),uv:o.uv?uvOf(o.uv,o.sub):null,em:o.em||(o.glass&&o.uv?.45:0),blink:o.blink};
          (o.cm?(L.cm[o.cm]=L.cm[o.cm]||[]):o.glass?(it.uv?L.gtex:L.glass):o.blink?L.blink:L[o.x?"x":"c"][it.uv?"tex":"plain"]).push(it);return it};
        const K={h,hi,z:dz=>Z0+dz,
          /* любая геометрия по центру (этап 6) и труба вдоль x */
          geo:(g,x,y,dz,sx,sy,sz,col,o)=>put(g,x,y,dz,sx,sy,sz,col,o),
          tube:(x1,x2,y,dz,r,col,o)=>put(r<.08?G.cyl6:G.cyl,(x1+x2)/2,y,dz,r*2,Math.abs(x2-x1),r*2,col,Object.assign({rz:Math.PI/2},o)),
          /* коробка: x, низ y, dz (от входа в зал), размеры */
          box:(x,y,dz,w,hh,d,col,o)=>put(y<=.001&&!(o&&(o.rx||o.rz))?G.box5:G.box,x,y+hh/2,dz,w,hh,d,col,o),
          quad:(x,y,dz,w,hh,col,o)=>put(G.plane,x,y,dz,w,hh,1,col,o),
          cyl:(x,y,dz,r,hh,col,o)=>put((o&&o.seg6)||r<.08?G.cyl6:G.cyl,x,y+hh/2,dz,r*2,hh,r*2,col,o),
          cone:(x,y,dz,r,hh,col,o)=>put(G.cone,x,y+hh/2,dz,r*2,hh,r*2,col,o),
          sph:(x,y,dz,r,col,o)=>put(G.sph,x,y,dz,r*2,r*2,r*2,col,o),
          /* картинка из атласа: центр, ширина, высота; ry — куда смотрит лицевая сторона */
          pic:(x,y,dz,w,hh,cell,o)=>put(G.plane,x,y,dz,w,hh,1,(o&&o.tint)||0xFFFFFF,Object.assign({},o,{uv:cell})),
          /* этап 61: матрица той же плоскости, что у pic, — для окна-панорамы поверх */
          pm:(x,y,dz,w,hh,o)=>{o=o||{};eu.set(o.rx||0,o.ry||0,o.rz||0,"YXZ");q.setFromEuler(eu);const m=new T.Matrix4().compose(ps.set(x,y,Z0+dz),q,sc.set(w,hh,1));if(XF)m.premultiply(XF);return m},
          /* тонкая палка от точки к точке (верёвка, шнур, растяжка) */
          rod:(x1,y1,z1,x2,y2,z2,t,col,o)=>{const dx=x2-x1,dy=y2-y1,dzz=z2-z1,len=Math.hypot(dx,dy,dzz);const it=put(G.box,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,t,t,len,col,o);
            const dir=new T.Vector3(dx,dy,dzz).normalize();it.m.compose(ps.set((x1+x2)/2,(y1+y2)/2,Z0+(z1+z2)/2),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),dir),sc.set(t,t,len));if(XF)it.m.premultiply(XF);return it},
          /* препятствие (dz от входа): верх ≤ LOW_TOP — можно встать; иначе держит. Высокое ещё и останавливает камеру */
          solid:(x0,x1,dz0,dz1,top,stand,bot)=>{const a=tp(x0,dz0),b=tp(x1,dz1),X0=Math.min(a[0],b[0]),X1=Math.max(a[0],b[0]),za=Math.min(a[1],b[1]),zb=Math.max(a[1],b[1]);block(X0,X1,za,zb,top,stand,bot);
            const y0=bot>0?bot:0;if(top-y0>1.2||(bot>0&&top-y0>.3)){const p=new T.Mesh(G.box,M.plain);p.visible=false;p.scale.set(X1-X0,top-y0,zb-za);p.position.set((X0+X1)/2,(top+y0)/2,(za+zb)/2);p.updateMatrixWorld(true);camBlock.push(p);propProxy.push(p)}return blockers[blockers.length-1]},
          tp,xf};
        halls.push({k,hi,L,A,sky,h});return K}
      /* свет в вершине: база зала и пятна (как у стен) + немного направленности, чтобы грани различались */
      function shadeV(H,x,y,z,nx,ny,nz,o){lightAt(H.h,x,y,z,ny>.7?0:ny<-.7?2:1,o);const d=.8+.2*Math.max(0,nx*LD.x+ny*LD.y+nz*LD.z),ao=.78+.22*ss(0,.35,y);
        const fl=H.A.em*.55;o[0]=Math.max(o[0]*d*ao,H.sky.r*fl);o[1]=Math.max(o[1]*d*ao,H.sky.g*fl);o[2]=Math.max(o[2]*d*ao,H.sky.b*fl)}
      /* слияние: позиции и нормали в мир, цвет вершины = альбедо × свет (или чистый цвет у светящегося), UV в ячейку атласа */
      function merge(H,items,tex){if(!items.length)return null;let nv=0,ni=0;items.forEach(it=>{nv+=it.geo.attributes.position.count;ni+=it.geo.index.count});
        const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),uv=tex?new Float32Array(nv*2):null,idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let vo=0,io=0;
        items.forEach(it=>{const g=it.geo,P=g.attributes.position,N=g.attributes.normal,UVa=g.attributes.uv,cnt=P.count;nm.getNormalMatrix(it.m);it.v0=vo;it.vn=cnt;
          for(let i=0;i<cnt;i++){v.fromBufferAttribute(P,i).applyMatrix4(it.m);n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();const j=(vo+i)*3;pos[j]=v.x;pos[j+1]=v.y;pos[j+2]=v.z;nor[j]=n.x;nor[j+1]=n.y;nor[j+2]=n.z;
            if(it.em){col[j]=it.c.r*it.em;col[j+1]=it.c.g*it.em;col[j+2]=it.c.b*it.em}else{shadeV(H,v.x,v.y,v.z,n.x,n.y,n.z,o3);col[j]=it.c.r*o3[0];col[j+1]=it.c.g*o3[1];col[j+2]=it.c.b*o3[2]}
            if(uv){const u=UVa.getX(i),w=UVa.getY(i),r=it.uv;uv[(vo+i)*2]=r[0]+(r[2]-r[0])*u;uv[(vo+i)*2+1]=r[1]+(r[3]-r[1])*w}}
          const ix=g.index.array;for(let i=0;i<ix.length;i++)idx[io+i]=ix[i]+vo;vo+=cnt;io+=ix.length});
        const out=new T.BufferGeometry();out.setAttribute("position",new T.BufferAttribute(pos,3));out.setAttribute("normal",new T.BufferAttribute(nor,3));out.setAttribute("color",new T.BufferAttribute(col,3));
        if(uv)out.setAttribute("uv",new T.BufferAttribute(uv,2));out.setIndex(new T.BufferAttribute(idx,1));out.computeBoundingSphere();return out}
      const propProxy=[],PM=[];
      function finish(){const out=[];halls.forEach(H=>{const ms=[],xs=[];const mk=(items,mat,tex,lst)=>{const g=merge(H,items,tex);if(!g)return null;const me=new T.Mesh(g,mat);me.matrixAutoUpdate=false;me.userData.prop=H.k;me.userData.items=items;PM.push(me);S.add(me);lst.push(me);return me};
          mk(H.L.c.plain,M.plain,false,ms);mk(H.L.c.tex,M.tex,true,ms);mk(H.L.glass,M.glass,false,ms);mk(H.L.gtex,M.gtex,true,ms);mk(H.L.x.plain,M.plain,false,xs);mk(H.L.x.tex,M.tex,true,xs);
          const bm=mk(H.L.blink,M.blink,false,ms);
          /* свои материалы (этап 6: мишени в нише меняют цвет материала — без перезаливки буферов) */
          Object.keys(H.L.cm).forEach(n=>{const cmM=CM[n];if(cmM)mk(H.L.cm[n],cmM,!!cmM.map,ms)});
          out.push({k:H.k,hi:H.hi,core:ms,extra:xs,blink:bm?{mesh:bm,items:H.L.blink}:null,parts:H.L.c.plain.length+H.L.c.tex.length+H.L.glass.length+H.L.gtex.length+H.L.blink.length+H.L.x.plain.length+H.L.x.tex.length,nx:H.L.x.plain.length+H.L.x.tex.length})});
        return out}
      return {kit,finish,atlasTex,M,G,propProxy,CELL,CM,meshes:PM}})();

    /* ---------- этап 10: эмблема «Базы Героев» — только файл автора (img/base_emblem.webp) как текстура: на экранах мониторов, на стене и у вывески над входом.
       Грузится лениво, когда посетитель в «Квартирах» или в «Базе»; пока не загрузилась или если не загрузилась — ровная оранжевая панель. Уходит вместе с музеем ---------- */
    const EMB=[],EMB_SRC="img/base_emblem.webp";let embTex=null,embState="wait";
    const embZ=(x,y,z,s_,ry,hi)=>emb(x,y,z+BZ,s_,ry,hi);/* этап 11: эмблемы арен — в их прежней системе координат */
    function emb(x,y,z,s_,ry,hi){const mt=new T.MeshBasicMaterial({color:0xEE5F1E}),me=new T.Mesh(new T.PlaneGeometry(s_,s_),mt);me.position.set(x,y,z);me.rotation.y=ry;S.add(me);EMB.push({mesh:me,mat:mt,hi});return me}
    function stepEmb(hi){if(embState!=="wait"||!(hi===BASE_HALL||hi===IB||hi===IB2))return;embState="loading";
      new T.TextureLoader().load(EMB_SRC,tx=>{if(stopped){tx.dispose();return}embTex=tx;EMB.forEach(e=>{e.mat.map=tx;e.mat.color.set(0xFFFFFF);e.mat.needsUpdate=true});embState="ok"},undefined,()=>{embState="fail"})}
    stopFns.push(()=>{EMB.forEach(e=>{e.mat.dispose();e.mesh.geometry.dispose()});if(embTex)embTex.dispose()});
    /* — обстановка по залам: что именно и почему — в отчёте этапа 5; координаты dz — от входа в зал — */
    const C_={wood:0x7A5A3C,dark:0x24211F,white:0xEDEAE3,steel:0x9AA1A8,paper:0xF2EEE4,card:0xB89468};
    /* Квартиры: мартовское окно над кухней, батарея, часы, чайник и банки, телевизор на холодильнике; крючки с куртками,
       чемодан и обувь у входа; окно и занавески в съёмной; коробки «кухня» и кепка на крючке у квартиры отца */
    BOOK&&(function(){const K=PROPS.kit("kv");
      const win=(x,dz,w,hh,y0,cell,sgn,curt)=>{const xf=x+sgn*.012;K.pic(xf,y0+hh/2,dz,w,hh,cell,{ry:sgn>0?Math.PI/2:-Math.PI/2,em:.95});
        [[0,hh+.06],[0,-.03]].forEach(([_,yy])=>K.box(x+sgn*.03,y0+yy-.03,dz,.06,.06,w+.12,C_.white));[-1,1].forEach(s=>K.box(x+sgn*.03,y0,dz+s*(w/2+.03),.06,hh,.06,C_.white));
        K.box(x+sgn*.03,y0+hh/2-.025,dz,.05,.05,w,C_.white);K.box(x+sgn*.03,y0,dz,.05,hh,.05,C_.white);
        K.box(x+sgn*.11,y0-.06,dz,.24,.05,w+.3,0xE2DDD2);/* подоконник */
        [-1,1].forEach(s=>{for(let f=0;f<3;f++)K.box(x+sgn*(.07+(f%2)*.04),y0-.5,dz+s*(w/2+.12+f*.12),.06,hh+.82,.13,curt)});K.box(x+sgn*.12,y0+hh+.3,dz,.03,.03,w+1.1,0x6B5A48)};
      /* кухня: окно между столешницей и холодильником (3, 5, 19) */
      win(-7.97,-5.6,1.4,1.5,1.05,"winMarch",1,0xC9B9A0);
      K.pic(-6.9,.016,-5.6,1.3,1.4,"glow",{rx:-Math.PI/2,glass:1,tint:0xFFF4DD,x:1});
      for(let i=0;i<8;i++)K.box(-7.9,.18,-5.1-i*.14,.09,.55,.07,0xEDEDEA);K.box(-7.9,.2,-5.6,.05,.04,1.1,0xDADAD6);/* батарея */
      K.cyl(-7.94,3.33,-5.6,.19,.04,0x3A2E25,{rz:Math.PI/2});K.pic(-7.91,3.35,-5.6,.32,.32,"clock",{ry:Math.PI/2});/* часы (14, 34) */
      realPlace("kettle","kv",-7.25,-3.8,Math.PI/2,.94);/* чайник — модель Poly Haven (этап 44) */
      [[-6.75,0],[-6.55,1],[-6.35,2]].forEach(([x,i])=>{K.cyl(x,.94,-3.75,.065,.16+i*.02,0xD8E6EA,{x:1});K.cyl(x,1.1+i*.02,-3.75,.068,.025,[0xB03A2E,0xD7B13A,0x5F8B4E][i],{x:1})});/* банки с крышками (19, 20, 22) */
      K.cyl(-5.95,.94,-3.75,.07,.09,0xF2F0EA,{x:1});K.cyl(-5.95,1.03,-3.75,.035,.025,0xF2F0EA,{x:1});/* сахарница (42) */
      realPlace("tv","kv",-7.5,-7.6,0,1.8);/* этап 43: телевизор — модель Poly Haven *//* телевизор без звука на холодильнике (3, 19) */
      /* у входа: крючки, две куртки и шарф (2, 14); чемодан с биркой (2); ботинки носками к выходу (95), тапки для гостей (22) */
      K.box(7.94,1.72,-2.2,.05,.12,1.7,C_.wood);for(let i=0;i<4;i++)K.box(7.86,1.66,-1.6-i*.4,.12,.04,.03,0x9A8A6A);
      K.box(7.8,.85,-1.95,.22,.85,.48,0x3E4A57);K.box(7.82,1.5,-1.95,.16,.2,.36,0x3E4A57);K.box(7.8,.95,-2.75,.2,.75,.44,0x7A5A40);K.box(7.82,1.5,-2.75,.15,.17,.3,0x7A5A40);
      K.box(7.86,1.18,-3.15,.06,.5,.14,0xB4483A);K.solid(7.6,8,-1.6,-3.1,1.8,"ns");
      K.box(2.6,.08,-1.2,.44,.62,.26,0x2F4F6F);K.box(2.6,.7,-1.2,.2,.03,.04,0x1A1A1A);[-1,1].forEach(s=>{K.box(2.6+s*.09,.66,-1.2,.025,.05,.025,0x1A1A1A);K.cyl(2.6+s*.17,0,-1.08,.04,.07,0x111111,{rx:Math.PI/2})});
      K.box(2.9,.46,-1.07,.1,.07,.005,0xF4F1EA);K.rod(2.82,.68,-1.12,2.9,.5,-1.07,.008,0xC0392B);K.solid(2.38,2.82,-1.33,-1.07,.7);
      [[1.75,-.75,0x2A2A2A],[1.95,-.75,0x2A2A2A],[3.4,-.7,0x9AA8B8],[3.6,-.7,0x9AA8B8]].forEach(([x,dz,c])=>K.box(x,0,dz,.12,.07,.28,c,{x:1}));
      /* съёмная: окно с другими занавесками, свет пятном (5) */
      win(7.97,-15.2,1.3,1.5,1.0,"winMarch",-1,0x8C9BA5);K.pic(7.1,.017,-15.2,1.4,1.3,"glow",{rx:-Math.PI/2,glass:1,tint:0xFFF4DD,x:1});
      K.cyl(3.25,.77,-13.2,.05,.1,0xE9E2D2,{x:1});/* кружка с неровным дном (5) */
      /* у квартиры отца: коробки «кухня» и «на дачу» (5, 109), кепка на крючке и светлое пятно на обоях (14) */
      realPlace("box46","kv",-6.95,-22.9,Math.PI/2);K.pic(-6.95,.24,-22.6,.4,.3,"lKitchen",{});realPlace("box40","kv",-6.15,-22.95,Math.PI/2);K.pic(-6.15,.21,-22.6,.38,.18,"lDacha",{});
      K.solid(-7.26,-6.64,-22.65,-23.15,.46);K.solid(-6.43,-5.87,-22.71,-23.19,.4);
      K.box(-7.985,1.1,-18.8,.01,.75,.45,0xF1E9D8);K.box(-7.93,1.62,-18.8,.1,.03,.03,0x8A7A5A);K.box(-7.86,1.52,-18.8,.2,.08,.24,0x3B3F44);K.box(-7.86,1.52,-18.66,.12,.02,.12,0x3B3F44);
      /* этап 9: проём в коридор квартир в левой стене — светлая рама сквозь толщу стены и табличка «Коридор · квартиры» над ним */
      {const C=CORR,fx2=(-HW+.04+C.x1-.04)/2,fw2=-C.x1-HW+.08,la=C.DZ-C.DW,lb=C.DZ+C.DW,fc=0xDCD8CF;
        K.box(fx2,0,lb-.05,Math.abs(fw2),C.DH,.1,fc);K.box(fx2,0,la+.05,Math.abs(fw2),C.DH,.1,fc);K.box(fx2,C.DH-.1,C.DZ,Math.abs(fw2),.1,lb-la,fc);
        K.solid(C.x1-.04,-HW+.04,lb-.1,lb,4,"ns");K.solid(C.x1-.04,-HW+.04,la,la+.1,4,"ns");
        /* табличка «Дом» убрана (этап 53) */}})();

    /* Предметы: стеллажи с номерными коробками и бирками вдоль стен, каталожный стол с лампой у выхода,
       ящики у входа, часы с секундной стрелкой над дверью (4) */
    /* этап 6/11: проём в «Базу Героев» в правой стене «Предметов» — тёмная рама сквозь толщу стены, вывеска и эмблема над ним; dz — от входа в «Предметы» */
    BOOK&&!NOBASE&&(function(){const K=PROPS.kit("pr"),Z0=K.z(0),B=BASE,fx=(HW-.04+B.x0+.04)/2,fw=B.x0-HW+.08,dz=B.DZ-Z0,da=dz-B.DW,db=dz+B.DW;
      K.box(fx,0,db-.05,fw,B.DH,.1,0x30353C);K.box(fx,0,da+.05,fw,B.DH,.1,0x30353C);K.box(fx,B.DH-.1,dz,fw,.1,db-da,0x30353C);
      K.solid(HW-.04,B.x0+.04,db-.1,db,4,"ns");K.solid(HW-.04,B.x0+.04,da,da+.1,4,"ns");K.solid(HW-.04,B.x0+.04,da,db,4.2,"ns",B.DH);
      K.box(HW-.03,2.72,dz,.04,.52,1.9,0x0E1A36);K.pic(HW-.055,2.98,dz,1.8,.45,"sign",{ry:-Math.PI/2,em:1});
      K.box(HW-.03,2.7,dz-1.27,.04,.6,.62,0x0E1A36);emb(HW-.056,3.0,B.DZ-1.27,.52,-Math.PI/2,BASE_HALL)})();
    BOOK&&(function(){const K=PROPS.kit("pr");let num=0;
      const rack=(sgn,dz0,len)=>{const x=sgn*7.77,f=sgn*7.56;K.box(x,0,dz0-len/2,.42,2.6,len,0x5D5246);
        for(let s=0;s<5;s++)K.box(x-sgn*.02,.08+s*.6,dz0-len/2,.4,.04,len-.04,0x8A7A66);
        for(let s=0;s<4;s++)for(let b=0;b<4;b++){const bz=dz0-.35-b*(len-.2)/4,y=.12+s*.6,c=[0xB89468,0xA9835A,0xC7A57A,0x9C7B55][(b+s+num)%4],hh=.3+((b*7+s)%3)*.04;
          K.box(x-sgn*.04,y,bz,.36,hh,.5,c);K.pic(f-sgn*.046,y+hh*.6,bz,.3,.075,"nums",{ry:sgn>0?-Math.PI/2:Math.PI/2,sub:[num%8,8,Math.floor(num/8)%4,4],x:1});
          if((b+s)%3===0)K.box(f-sgn*.03,y+.04,bz+.18,.005,.07,.05,0xF4F1EA,{x:1});num++}
        K.solid(sgn>0?7.52:-8,sgn>0?8:-7.52,dz0,dz0-len,2.6)};
      rack(1,-3.0,2.6);rack(1,-6.4,2.6);rack(1,-9.8,2.6);rack(-1,-3.8,2.4);rack(-1,-6.8,2.6);rack(-1,-10.2,2.6);
      /* каталожный стол: лампа, раскрытая книга описи, картотека, бирки на шнурке; стул за столом */
      K.box(5.2,.72,-16.4,1.5,.05,.7,C_.wood);[[-.68,-.3],[.68,-.3],[-.68,.3],[.68,.3]].forEach(([a,b])=>K.box(5.2+a,0,-16.4+b,.05,.72,.05,0x4A3727));
      realPlace("desklamp","pr",4.7,-16.55,Math.PI*.15,.77);/* этап 45: настольная лампа — модель Poly Haven */
      K.pic(4.9,.016,-16.25,1.1,.9,"glow",{rx:-Math.PI/2,glass:1,tint:0xFFE2A0,x:1});
      K.box(5.15,.77,-16.35,.36,.02,.26,0xF2EBD8);K.box(5.15,.775,-16.35,.01,.025,.26,0x6A5A44);K.box(5.65,.77,-16.5,.22,.14,.32,0x6B4A2E);for(let i=0;i<6;i++)K.box(5.65,.8,-16.39-i*.04,.18,.12,.004,0xF4F1EA,{x:1});
      for(let i=0;i<4;i++){K.box(5.45+i*.06,.77,-16.15,.05,.004,.08,0xF1E6C8,{x:1});}K.rod(5.4,.775,-16.12,5.7,.775,-16.12,.004,0xC0392B,{x:1});
      K.solid(4.45,5.95,-16.05,-16.75,.77);
      K.box(5.2,.44,-17.1,.44,.05,.44,C_.wood);K.box(5.2,.48,-17.3,.44,.48,.05,C_.wood);[[-.19,-.19],[.19,-.19],[-.19,.19],[.19,.19]].forEach(([a,b])=>K.box(5.2+a,0,-17.1+b,.04,.44,.04,0x4A3727));K.solid(4.98,5.42,-16.88,-17.27,.49);K.solid(4.98,5.42,-17.27,-17.33,.96);
      /* ящики у входа — низкие, на них можно встать */
      K.box(-6.8,0,-1.3,.7,.42,.55,0x9C7B55);K.pic(-6.8,.24,-1.022,.3,.075,"nums",{sub:[4,8,1,4]});K.box(-6.05,0,-1.1,.55,.36,.5,0xB89468);K.pic(-6.05,.2,-.847,.3,.075,"nums",{sub:[5,8,1,4]});
      K.solid(-7.15,-6.45,-1.025,-1.575,.42);K.solid(-6.325,-5.775,-.85,-1.35,.36);
      /* часы над дверью в «Идеи» (4: «часы с секундной стрелкой над дверью») */
      K.cyl(0,3.98,-17.83,.24,.04,0x222222,{rx:Math.PI/2});K.pic(0,3.98,-17.805,.42,.42,"clock",{})})();

    /* Идеи: карточки рядами над тезисами с нитками между ними, длинный стол с бумагами и водой, табуреты;
       доска со схемой и пробковая доска на задней стене, передвижная доска со вторым чертежом */
    BOOK&&(function(){const K=PROPS.kit("id");
      [-1,1].forEach(side=>{const x=side*(7.965),ry=side>0?-Math.PI/2:Math.PI/2;for(let k=0;k<6;k++){const zc=-2.6-k*2.6;const pts=[];
        for(let r=0;r<2;r++)for(let c=0;c<3;c++){const y=2.85+r*.42+((k+c)%2)*.05,zz=zc+(c-1)*.62+(r?.12:0);K.pic(x-side*.004,y,zz,.3,.2,"card",{ry,x:1});K.box(x-side*.012,y+.07,zz,.012,.025,.025,0xC0392B,{x:1});pts.push([y+.07,zz])}
        [[0,1],[1,5],[3,4],[0,4],[2,5]].forEach(([a,b])=>K.rod(x-side*.014,pts[a][0],pts[a][1],x-side*.014,pts[b][0],pts[b][1],.008,0xB0302A,{x:1}))}});
      /* длинный стол (4,4 м) вдоль стены тезисов */
      K.box(3.6,.72,-5.4,.9,.05,4.4,0xE8E6E0);[[-.4,-2.1],[.4,-2.1],[-.4,2.1],[.4,2.1]].forEach(([a,b])=>K.box(3.6+a,0,-5.4+b,.05,.72,.05,0x2A2A2A));K.solid(3.15,4.05,-3.2,-7.6,.77);
      for(let i=0;i<7;i++){K.box(3.45+(i%2)*.2,.77,-3.7-i*.55,.21,.012+(i%3)*.012,.3,0xF6F4EE,{ry:(i%3-1)*.15});if(i%2)K.box(3.75,.79,-3.8-i*.55,.15,.006,.006,0xE0B020,{x:1,ry:.4})}
      K.cyl(3.85,.77,-4.6,.035,.24,0xCFE4EE,{x:1});K.cyl(3.85,1.01,-4.6,.016,.03,0x2E6DB4,{x:1});K.cyl(3.4,.77,-6.3,.035,.24,0xCFE4EE,{x:1});K.cyl(3.4,1.01,-6.3,.016,.03,0x2E6DB4,{x:1});K.cyl(3.72,.77,-6.5,.035,.1,0xDCEBF0,{x:1});
      [-4.0,-5.4,-6.8].forEach((dz,i)=>{realPlace("stool","id",4.75,dz,i*.7);K.solid(4.55,4.95,dz+.2,dz-.2,.48)});/* табуреты — модель Poly Haven (этап 44) */
      /* задняя стена: доска со схемой слева, пробковая доска с карточками и нитками справа */
      const zb=-18+.16;K.box(-4.6,1.15,zb-.02,3.1,1.5,.03,0xBFC3C7);K.pic(-4.6,1.9,zb,3.0,1.4,"schema1",{});K.box(-4.6,1.08,zb+.04,2.4,.04,.1,0x9AA1A8);
      K.box(4.6,1.15,zb-.02,3.0,1.45,.03,0xB08A5A);const cp=[];for(let i=0;i<9;i++){const x=3.5+(i%3)*1.05+(i%2)*.1,y=1.45+Math.floor(i/3)*.42;K.pic(x,y,zb+.006,.3,.2,"card",{x:1});K.box(x,y+.07,zb+.015,.025,.025,.012,0xC0392B,{x:1});cp.push([x,y+.07])}
      [[0,4],[4,8],[1,5],[2,4],[3,7],[6,4]].forEach(([a,b])=>K.rod(cp[a][0],cp[a][1],zb+.02,cp[b][0],cp[b][1],zb+.02,.008,0xB0302A,{x:1}));
      /* передвижная доска между тезисами слева */
      K.box(-5.2,1.0,-11.7,1.7,1.15,.04,0xD0D3D6);K.pic(-5.2,1.575,-11.675,1.6,1.05,"schema2",{});[-1,1].forEach(s=>{K.box(-5.2+s*.84,0,-11.7,.04,2.2,.04,0x777777);K.box(-5.2+s*.84,0,-11.7,.06,.04,.5,0x555555)});K.solid(-6.06,-4.34,-11.45,-11.95,2.2,"ns")})();

    /* Святилище: лавки рядами к часам, подсвечники по углам, ниши с лампадой, тяжёлые драпировки */
    BOOK&&(function(){const K=PROPS.kit("sv");const cz=-7;
      [[-2.6],[2.6],[-4.3],[4.3]].forEach(([x])=>{{const ry=x<0?Math.PI/2:-Math.PI/2;realPlace("bench","sv",x,cz,ry);SEATF.push({x,z:H_.sv.z0+cz,ry})}K.solid(x-.2,x+.2,cz+.57,cz-.57,.55)});/* лавки — модель Poly Haven (этап 44) */
      [[-6.6,-1.6],[6.6,-1.6],[-6.6,-12.4],[6.6,-12.4]].forEach(([x,dz],i)=>{K.cyl(x,0,dz,.18,.04,0x2A221C);K.cyl(x,0,dz,.025,1.0,0x5A4632);K.cyl(x,1.0,dz,.24,.03,0x6B5638);
        realPlace("candela","sv",x,dz,i*.9,1.03);/* этап 45: подсвечник — модель Poly Haven, огонь дрожит */
        K.solid(x-.25,x+.25,dz+.25,dz-.25,1.2,"ns")});
      [-1,1].forEach(s=>{const x=s*7.96,ry=s>0?-Math.PI/2:Math.PI/2;
        K.box(x,.5,cz,.06,2.0,1.3,0x4A3C34);K.pic(x-s*.035,1.4,cz,.95,1.6,"glow",{ry,em:.9});K.cyl(x-s*.25,.9,cz,.2,.03,0x4A3C34);K.cyl(x-s*.25,.93,cz,.05,.06,0xC9A27A);K.cone(x-s*.25,.99,cz,.02,.06,0xFFD890,{blink:"flame",em:1.5});
        for(let f=0;f<6;f++){const dd=.11+(f%2)*.08,c=f%2?0x4A1418:0x3A0F12;K.box(x-s*dd/2,0,cz+.9+f*.17,dd,4.5,.18,c);K.box(x-s*dd/2,0,cz-.9-f*.17,dd,4.5,.18,c)}});
      [-1,1].forEach(s=>{for(let f=0;f<7;f++)K.box(s*(1.9+f*.18),0,-.3-(f%2)*.06,.18,4.5,.12+(f%2)*.06,f%2?0x4A1418:0x3A0F12)});
      for(let i=0;i<7;i++){const x=-.9+i*.3;K.cyl(x,0,-13.3,.04,.07,0xB8432E,{x:1});K.cone(x,.07,-13.3,.013,.035,0xFFC870,{blink:"flame",em:1.3,x:1})}})();

    /* Двойники: серверная за стеклом (стойки с мигающими индикаторами), кабели по полу к пульту,
       пульт с тремя мониторами и станцией, два операторских кресла */
    BOOK&&(function(){const K=PROPS.kit("dv");
      const rack=(x,dz)=>{K.box(x,0,dz,.62,2.1,.9,0x1A1D21);K.box(x,0,dz+.452,.6,2.08,.006,0x39424B);K.quad(x+.12,1.95,dz+.459,.22,.05,0x7FE0C8,{em:.7});for(let r=0;r<9;r++)K.box(x,.15+r*.21,dz+.456,.54,.03,.004,0x0E1013);
        for(let r=0;r<8;r++)for(let c=0;c<3;c++)K.quad(x-.2+c*.06,.25+r*.21,dz+.459,.025,.025,(r+c)%5?0x4CFF8A:0xFFB347,{blink:"led",em:1.3})};
      [-7.3,-6.62,-5.94,-5.26,-4.58,-3.9].forEach(x=>rack(x,-17.5));[-7.3,-6.62,-5.94,-5.26].forEach(x=>rack(x,-15.55));
      K.box(-5.6,2.12,-17.5,4.1,.06,.3,0x3A3F45);K.box(-5.4,4.45,-16.0,4.2,.05,.12,0x9FF2DC,{em:.85});K.pic(-5.4,.016,-16.3,4.6,3.2,"glow",{rx:-Math.PI/2,glass:1,tint:0x5FD8C0,em:.5});K.box(-5.6,2.12,-15.55,2.8,.06,.3,0x3A3F45);for(let i=0;i<5;i++)K.rod(-7.3+i*.9,2.18,-17.4,-7.3+i*.9,4.6,-17.4,.03,0x101214,{x:1});
      /* стеклянная перегородка с переплётами */
      K.box(-5.49,0,-14.4,4.98,4.6,.04,0x9FD6E6,{glass:1});K.box(-3.0,0,-16.12,.04,4.6,3.45,0x9FD6E6,{glass:1});
      for(let i=0;i<=4;i++)K.box(-7.98+i*1.245,0,-14.4,.05,4.6,.06,0x2A2F35);for(let i=1;i<=2;i++)K.box(-3.0,0,-14.4-i*1.15,.06,4.6,.05,0x2A2F35);K.box(-5.49,2.4,-14.4,4.98,.06,.07,0x2A2F35);
      K.solid(-8,-2.95,-14.35,-14.45,4.6,"ns");K.solid(-3.05,-2.95,-14.4,-18,4.6,"ns");K.solid(-7.65,-3.55,-17.05,-18,2.1);K.solid(-7.65,-4.9,-15.1,-16,2.1);
      /* кабели по полу от серверной к пульту — плоские, не мешают ходить */
      [[0,0x15181B],[.07,0x2A3B4A],[.13,0x3A2A2A]].forEach(([o,c])=>{K.box(-2.9,0,-15.1-o,.05,.022,.05,c);K.rod(-2.85,.012,-15.1-o,3.2,.012,-15.25-o,.04,c);K.rod(3.2,.012,-15.25-o,6.2,.012,-11.4+o,.04,c);K.rod(6.2,.012,-11.4+o,6.7,.012,-10.9,.04,c)});
      /* пульт оператора: три монитора с журналом, станция с индикатором ожидания (122, 147) */
      K.box(7.05,.72,-9.6,.9,.05,2.4,0x2A2D31);K.box(7.05,0,-9.6,.85,.72,.06,0x1E2124);[-1,1].forEach(s=>K.box(7.05,0,-9.6+s*1.15,.85,.72,.06,0x1E2124));K.solid(6.6,7.5,-8.4,-10.8,.77);K.solid(7.08,7.36,-8.5,-10.7,1.33,"ns");
      [-8.85,-9.6,-10.35].forEach((dz,i)=>{K.box(7.25,.77,dz,.18,.02,.22,0x111111);K.box(7.25,.79,dz,.04,.22,.04,0x111111);K.box(7.22,.97,dz,.04,.36,.62,0x0D0F11,{ry:(i-1)*-.18});K.pic(7.195,1.15,dz,.56,.32,"term",{ry:-Math.PI/2+(i-1)*-.18,em:1})});
      K.box(6.75,.77,-8.6,.3,.08,.2,0xEDEFF0);K.box(6.6,.82,-8.6,.004,.015,.015,0x4CFF8A,{blink:"led",em:1.5});K.box(6.8,.77,-10.6,.32,.015,.18,0x2B2E32,{x:1});
      [[5.95,-9.0],[5.95,-10.2]].forEach(([x,dz])=>{K.cyl(x,0,dz,.28,.04,0x222222,{seg6:1});K.cyl(x,0,dz,.03,.46,0x555555);K.box(x,.46,dz,.46,.07,.46,0x2F3338);K.box(x-.21,.53,dz,.06,.55,.44,0x2F3338);K.solid(x-.18,x+.25,dz+.25,dz-.25,.53);K.solid(x-.25,x-.18,dz+.25,dz-.25,1.08)})})();

    /* Отец: на столе фотографии, очки, магнитофон с кассетой, квитанции; кресло у окна, столик с шахматами и
       стаканом с ложкой; витрина с сервизом и листом «96»; часы с маятником над стулом; занавески и вечерний свет из окна */
    BOOK&&(function(){const K=PROPS.kit("ot");const D=-6;
      [[.62,-5.72,0],[.84,-5.86,1]].forEach(([x,dz,i])=>{K.box(x,.83,dz,.18,.22,.02,0x3A2A1C,{rx:-.2,ry:-.3+i*.25});K.pic(x+.004,.94,dz+.016,.14,.17,"photos",{rx:-.2,ry:-.3+i*.25,sub:[i,4]})});
      [-1,1].forEach(s=>K.cyl(.52+s*.06,.84,D-.32,.032,.006,0x1A1A1A,{rx:Math.PI/2}));K.box(.52,.84,D-.32,.03,.008,.008,0x1A1A1A);[-1,1].forEach(s=>K.box(.52+s*.09,.836,D-.24,.005,.005,.12,0x1A1A1A));
      K.box(-.62,.83,D+.2,.34,.12,.2,0x2A2724);[-1,1].forEach(s=>K.cyl(-.62+s*.07,.95,D+.2,.035,.012,0x8A8A88));K.box(-.62,.9,D+.302,.14,.05,.004,0x9AB0B8);
      for(let i=0;i<4;i++)K.box(-.62,.83+i*.004,D-.3,.22,.003,.12,[0xF1E9D6,0xE8DEC6,0xF4EEDF,0xEADFC8][i],{ry:(i-1.5)*.12,x:1});
      /* часы с маятником над стулом у стены (14, 34) */
      K.box(-7.93,1.7,-9,.12,.95,.42,0x5A3A22);K.pic(-7.865,2.42,-9,.3,.3,"clock",{ry:Math.PI/2});K.box(-7.87,1.82,-9,.01,.4,.02,0xC9A54A);K.cyl(-7.87,1.8,-9,.06,.012,0xC9A54A,{rz:Math.PI/2});
      /* кресло у окна (41) — сиденье низкое, спинка и подлокотники держат */
      /* этап 41: кресло — настоящая модель (Khronos, CC-BY 4.0) вместо коробок */
      const ax=6.3,az=-14.95;realPlace("chair","ot",ax,az-.1,0);SEATF.push({x:ax,z:H_.ot.z0+az,ry:0,one:true});
      K.solid(ax-.3,ax+.3,az+.35,az-.32,.48);K.solid(ax-.48,ax+.48,az-.32,az-.52,.72);K.solid(ax-.48,ax-.36,az+.35,az-.32,.62);K.solid(ax+.36,ax+.48,az+.35,az-.32,.62);
      /* столик под окном (41): шахматы (39), стакан с ложкой (151) */
      K.cyl(4.6,.58,-15.05,.32,.04,0x5A3A22);K.cyl(4.6,0,-15.05,.03,.58,0x3A2616);K.cyl(4.6,0,-15.05,.18,.03,0x3A2616);K.solid(4.28,4.92,-14.73,-15.37,.62);
      realPlace("chess","ot",4.55,-15.0,.3,.62);/* этап 43: шахматы — модель Poly Haven */
      K.cyl(4.82,.623,-15.18,.03,.09,0xD6E6EA,{x:1});K.rod(4.82,.66,-15.18,4.85,.75,-15.16,.006,0xB8B8B8,{x:1});
      /* витрина с сервизом на девяносто шесть предметов (7, 151), лист «96» за стеклом, банка варенья (47) */
      const vx=7.72,vz=-7.9;realPlace("cabinet","ot",vx+.02,vz,-Math.PI/2);/* этап 45: сервант — модель Poly Haven; лист «96» — за стеклом дверцы */
      K.pic(vx-.25,1.22,vz-.25,.16,.18,"l96",{ry:-Math.PI/2});K.solid(7.45,8,vz+.72,vz-.72,1.95,"ns");
      /* занавески по бокам окна и тёплое пятно на полу */
      [-1,1].forEach(s=>{for(let f=0;f<3;f++)K.box(4.6+s*(.78+f*.12),.55,-15.88+(f%2)*.05,.13,2.75,.07,0x7A2E22)});K.box(4.6,3.33,-15.85,2.2,.03,.03,0x3A2A1C);K.box(4.6,1.04,-15.77,1.4,.05,.2,0x4A3727);
      K.pic(4.6,.016,-14.0,1.6,2.4,"glow",{rx:-Math.PI/2,glass:1,tint:0xFFC890});
      /* торшер у кресла */
      K.cyl(6.95,0,-14.0,.13,.03,0x2A2A2A);K.cyl(6.95,0,-14.0,.015,1.45,0x2A2A2A);K.cone(6.95,1.4,-14.0,.2,.26,0xE8C890,{em:.9});K.solid(6.8,7.1,-13.85,-14.15,1.6,"ns");
      /* тапки у двери (34, 96) */
      K.box(2.0,0,-.9,.12,.06,.27,0x6A4A3A,{x:1});K.box(2.18,0,-.92,.12,.06,.27,0x6A4A3A,{x:1,ry:.1})})();

    /* Семья: обеденный стол со стульями (один отодвинут), холодильник с рисунком и расписанием, окно с градусником,
       батарея, сушилка с купальником и носками, кубики-город на ковре, спортивная сумка, торшер, гирлянда, фото */
    BOOK&&(function(){const K=PROPS.kit("se");
      realPlace("dtable","se",4.9,-13.5,0);/* этап 43: стол со скатертью и стулья — модели Poly Haven */
      K.solid(4.1,5.7,-13.05,-13.95,.77);
      const chair=(x,dz,fz,ry)=>{realPlace("dchair","se",x,dz,(fz>0?Math.PI:0)+ry);SEATF.push({x,z:H_.se.z0+dz,ry:(fz>0?Math.PI:0)+ry,one:true});const e=ry?.3:.22;K.solid(x-e,x+e,dz+e,dz-e,.49);const bx=x+Math.sin(ry)*.19*fz,bz=dz+Math.cos(ry)*.19*fz;if(ry)K.solid(bx-.1,bx+.1,bz-.1,bz+.1,.95);else K.solid(x-e,x+e,bz-.04,bz+.04,.95)};
      chair(4.5,-12.62,1,0);chair(5.3,-12.62,1,0);chair(4.5,-14.38,-1,0);chair(5.3,-14.38,-1,0);chair(6.55,-12.3,1,.55);
      [[4.4,-13.3],[5.0,-13.7],[5.45,-13.25]].forEach(([x,dz],i)=>{K.cyl(x,.78,dz,.045,.09,[0xF2F2EE,0x9AB8D6,0xE8D9B0][i],{x:1});if(i===1)K.box(x+.05,.8,dz,.02,.04,.012,0x9AB8D6,{x:1})});K.cyl(4.75,.78,-13.6,.12,.015,0xF4F1EA,{x:1});K.sph(4.75,.83,-13.6,.06,0xD9A45A,{x:1});
      /* холодильник: рисунок (54) и расписание недели (54, 56), фотография (55) */
      K.box(7.6,0,-14.55,.7,1.75,.7,0xEEEEEA);K.box(7.24,1.05,-14.55,.01,.02,.6,0xBFC3C7);K.pic(7.244,1.4,-14.4,.24,.24,"drawing",{ry:-Math.PI/2});K.pic(7.244,.75,-14.6,.26,.26,"schedule",{ry:-Math.PI/2});K.pic(7.244,1.42,-14.75,.12,.14,"photos",{ry:-Math.PI/2,sub:[2,4]});
      K.solid(7.25,7.95,-14.2,-14.9,1.75);
      /* окно, которое не открывается (132), градусник на подоконнике (130), батарея (54) */
      const zb=-15.84;K.pic(-4.6,1.85,zb,1.4,1.4,"winDay",{em:.95});K.box(-4.6,1.1,zb+.03,1.52,.06,.06,C_.white);K.box(-4.6,2.56,zb+.03,1.52,.06,.06,C_.white);[-1,0,1].forEach(s=>K.box(-4.6+s*.73,1.1,zb+.03,.06,1.5,.06,C_.white));
      K.box(-4.6,1.04,zb+.11,1.7,.05,.24,0xE2DDD2);K.box(-4.1,1.09,zb+.12,.03,.16,.012,0xF4F4F4,{x:1});K.box(-4.1,1.11,zb+.127,.006,.08,.004,0xC0392B,{x:1});
      for(let i=0;i<9;i++)K.box(-5.16+i*.14,.18,zb+.06,.07,.6,.09,0xEDEDEA);[-1,1].forEach(s=>{for(let f=0;f<3;f++)K.box(-4.6+s*(.85+f*.12),.6,zb+.06+(f%2)*.04,.13,2.4,.06,0xC9A9A0)});
      K.pic(-4.6,.017,-14.6,1.4,1.6,"glow",{rx:-Math.PI/2,glass:1,tint:0xFFF0D0,x:1});
      /* сушилка с купальником (34), белыми носками (54, 130), полотенцем */
      const dx=-6.4,dz=-13.6;[-1,1].forEach(s=>{K.rod(dx-.58,0,dz+s*.24,dx-.58,1.0,dz,.025,0xC9CED2);K.rod(dx+.58,0,dz+s*.24,dx+.58,1.0,dz,.025,0xC9CED2)});for(let i=0;i<4;i++)K.rod(dx-.58,1.0-i*.04,dz+(i%2?-.06:.06)*(i+1)/2,dx+.58,1.0-i*.04,dz+(i%2?-.06:.06)*(i+1)/2,.012,0xC9CED2);
      K.box(dx-.25,.6,dz+.03,.28,.4,.02,0x1F8A9A);K.box(dx+.05,.82,dz-.03,.06,.16,.02,0xF8F8F8);K.box(dx+.14,.82,dz-.03,.06,.16,.02,0xF8F8F8);K.box(dx+.38,.45,dz+.05,.3,.55,.02,0xE8B24A);K.solid(dx-.62,dx+.62,dz+.3,dz-.3,1.05,"ns");
      /* кубики и «город» на ковре (34) — мелкие, не мешают */
      for(let i=0;i<14;i++){const c=[0xC0392B,0x2E6DB4,0xE0B020,0x3C9A4A][i%4],s=.08+(i%3)*.02,st=i>10?1:0;K.box(1.45+(i%5)*.15,st?.1:0,-7.1-Math.floor(i/5)*.17,s,s,s,c,{ry:i*.4,x:1})}K.box(1.9,0,-7.55,.1,.32,.1,0xE0B020,{x:1});
      /* спортивная сумка у входа (56) — низкая */
      K.box(2.8,0,-1.3,.6,.3,.32,0x23395B);K.rod(2.6,.3,-1.3,2.8,.46,-1.3,.02,0x111111);K.rod(2.8,.46,-1.3,3.0,.3,-1.3,.02,0x111111);K.solid(2.5,3.1,-1.14,-1.46,.3);
      /* торшер у дивана */
      K.cyl(1.95,0,-10.45,.14,.03,0x2A2A2A);K.cyl(1.95,0,-10.45,.015,1.5,0x2A2A2A);K.cone(1.95,1.45,-10.45,.22,.28,0xF3E2C0,{em:.95});K.solid(1.8,2.1,-10.3,-10.6,1.7,"ns");
      /* гирлянда флажков над дверью и два шара у отодвинутого стула — праздник (35, 53) */
      const fl=[0xC0392B,0xE0B020,0x2E6DB4,0x3C9A4A,0xE07A9A];let pv=null;for(let i=0;i<=24;i++){const t=i/24,x=-6.4+t*12.8,y=3.9-.42*(1-(2*t-1)*(2*t-1)),z=-15.78;if(pv)K.rod(pv[0],pv[1],z,x,y,z,.01,0xEDE6D6);pv=[x,y];if(i<24)K.box(x+.27,y-.14,z+.01,.14,.14,.01,fl[i%5],{rz:Math.PI/4})}
      [[6.75,-12.1,1.75,0xE07A9A],[6.9,-12.35,1.6,0x2E6DB4]].forEach(([x,dz,y,c])=>{K.sph(x,y,dz,.16,c,{x:1});K.rod(x,y-.16,dz,6.6,.9,-12.3,.005,0xEDEDED,{x:1})});
      /* фотографии на правой стене над постаментами (35 «Фотографии») */
      [[-4.0,2.1,0],[-4.75,2.25,1],[-5.4,2.05,3]].forEach(([dz,y,i])=>{K.box(7.97,y-.2,dz,.03,.4,.32,0x2B2018);K.pic(7.952,y,dz,.26,.34,"photos",{ry:-Math.PI/2,sub:[i,4]})})})();

    /* N: тёмная комната — стол с кюветами и увеличителем, красный фонарь над ним, контактные листы;
       две верёвки с отпечатками на прищепках; штатив с камерой; ящики «верх», уровень и скотч, каталоги в плёнке; пустая рама */
    BOOK&&H_.n&&(function(){const K=PROPS.kit("n");
      K.box(-7.64,0,-8.7,.68,.88,3.0,0x1C1C1E);K.box(-7.64,.88,-8.7,.72,.04,3.04,0x2E2E30);K.solid(-8,-7.28,-7.2,-10.2,.92);K.solid(-7.82,-7.38,-9.5,-10.0,1.75,"ns");
      [-7.5,-8.2,-8.9].forEach((dz,i)=>{K.box(-7.62,.92,dz,.34,.05,.44,[0xEDEDED,0xEDEDED,0xD8D8D8][i]);K.box(-7.62,.955,dz,.3,.004,.4,0x3A1210,{em:.9});if(i===1)K.box(-7.62,.96,dz,.18,.002,.24,0xE8E4DC)});
      K.box(-7.6,.92,-9.75,.42,.03,.5,0x2A2A2A);K.box(-7.75,.95,-9.75,.06,1.05,.06,0x8A8A8A);K.box(-7.6,1.45,-9.75,.3,.24,.26,0x222222);K.cyl(-7.6,1.27,-9.75,.07,.18,0x111111);K.box(-7.6,1.69,-9.75,.22,.12,.2,0x333333);
      K.box(-7.9,2.15,-8.6,.12,.14,.3,0x2A0A08);K.box(-7.83,2.17,-8.6,.02,.1,.24,0xFF2A12,{em:1.6});K.pic(-7.6,.94,-8.6,.8,1.6,"glow",{rx:-Math.PI/2,glass:1,tint:0xFF3A20,x:1});
      [[-7.6,0],[-8.1,1],[-8.6,0],[-9.1,1]].forEach(([dz,i],k)=>K.pic(-7.965,1.55+(k%2)*.36,dz-.4,.42,.26,"contact",{ry:Math.PI/2,x:k>1,em:.65,tint:0xFFA898}));
      /* верёвки с отпечатками на прищепках */
      [-6.6,-11.8].forEach((dz,li)=>{K.rod(-6.9,2.95,dz,6.9,2.95,dz,.008,0xD8D2C6);[-1,1].forEach(s=>K.box(s*6.95,2.9,dz,.04,.1,.04,0x777777));
        for(let i=0;i<9;i++){const x=-5.6+i*1.4+(li?.5:0),port=(i+li)%2===0,w=port?.3:.4,hh=port?.4:.3,sub=[(i+li*2)%4,4];
          const yc=2.91-hh/2;K.pic(x,yc,dz+.003,w,hh,"prints",{sub,em:.75,tint:0xFFA898});K.box(x,yc-hh/2,dz-.003,w,hh,.002,0xEFEDE8,{x:1});K.box(x,2.91,dz,.025,.07,.02,0xB8956A,{x:i%2===1})}});
      /* штатив с камерой */
      const tx=5.8,tz=-5.0;[[0,.35],[2.1,.35],[4.2,.35]].forEach(([a])=>K.rod(tx,1.15,tz,tx+Math.sin(a)*.32,0,tz+Math.cos(a)*.32,.025,0x2A2A2A));K.box(tx,1.15,tz,.1,.08,.1,0x2A2A2A);realPlace("camera","n",tx,tz,0,1.19);/* этап 43: фотоаппарат — модель Poly Haven */
      K.solid(tx-.3,tx+.3,tz+.3,tz-.3,1.4,"ns");
      /* ящики у правой стены: «верх» (ящик «верх»), уровень и скотч, стопка каталогов в плёнке */
      K.box(6.7,0,-16.6,.8,.5,.6,0x9C7B55);K.pic(6.7,.27,-16.297,.34,.1,"lTop",{});K.box(5.95,0,-17.0,.6,.42,.5,0xB89468);K.solid(6.3,7.1,-16.3,-16.9,.5);K.solid(5.65,6.25,-16.75,-17.25,.42);
      K.box(6.6,.5,-16.6,.6,.04,.06,0xE0B020,{x:1});K.cyl(6.95,.5,-16.7,.06,.05,0xC9B98A,{x:1});for(let i=0;i<5;i++)K.box(5.95,.42+i*.03,-17.0,.32,.028,.24,0xE8E8EC,{ry:i*.05,x:1});K.box(5.95,.42,-17.0,.34,.15,.26,0xDCEAF0,{glass:1});
      /* пустая рама, прислонённая к стене */
      K.box(7.86,.05,-14.6,.05,.9,.04,0xDAD6CE,{rz:-.1});K.box(7.86,.05,-15.3,.05,.9,.04,0xDAD6CE,{rz:-.1});K.box(7.82,.06,-14.95,.05,.04,.74,0xDAD6CE,{rz:-.1});K.box(7.9,.88,-14.95,.05,.04,.74,0xDAD6CE,{rz:-.1});K.solid(7.6,8,-14.5,-15.4,1.0,"ns")})();

    /* Клуб: сцена-ступенька с экраном (созвон, одна клетка — чёрный квадрат, 136), кафедра с ноутбуком, проектор,
       два ряда стульев, кофейный угол (45), доска объявлений, полка с книгой плашмя (136), ноутбуки на стульях (111) */
    BOOK&&(function(){const K=PROPS.kit("kl");
      K.box(4.6,0,-15.1,4.4,.18,1.8,0x3A3F46);K.box(4.6,.18,-14.2,4.4,.004,.04,0xE8E2D2);K.solid(2.4,6.8,-14.2,-16,.18);
      K.box(4.6,3.5,-15.8,4.2,.12,.12,0x22262B);K.pic(4.6,2.35,-15.83,4.0,2.25,"call",{em:1});
      K.box(6.15,.18,-14.75,.55,1.05,.42,0x2A2D31);K.box(6.15,1.23,-14.7,.6,.03,.5,0x2A2D31,{rx:.15});K.box(6.15,1.26,-14.7,.32,.015,.22,0x2B2E32,{x:1});K.pic(6.15,1.36,-14.82,.3,.18,"term",{rx:-.2,em:.9,x:1});K.solid(5.85,6.45,-14.5,-15.0,1.25,"ns");
      K.rod(4.6,4.2,-9.5,4.6,3.9,-9.5,.04,0x333333);K.box(4.6,3.72,-9.5,.42,.16,.36,0xE8E8E8);K.cyl(4.6,3.8,-9.72,.06,.06,0xFFFFFF,{rx:Math.PI/2,em:1.3});
      for(let r=0;r<2;r++)for(let c=0;c<5;c++){const x=3.0+c*.85,dz=-11.2-r*1.2;realPlace("schoolchair","kl",x,dz,Math.PI);SEATF.push({x,z:H_.kl.z0+dz,ry:Math.PI,one:true});/* этап 43: стулья — модель Poly Haven */
        if((r*5+c)%4===1){K.box(x,.49,dz-.02,.32,.015,.22,0x2B2E32,{x:1});K.box(x,.5,dz+.09,.32,.2,.012,0x2B2E32,{rx:-.3,x:1})}}
      K.solid(2.78,6.62,-11.02,-11.42,.49);K.solid(2.78,6.62,-10.98,-11.02,.93);K.solid(2.78,6.62,-12.22,-12.62,.49);K.solid(2.78,6.62,-12.18,-12.22,.93);
      /* кофейный угол */
      K.box(-7.67,0,-11.7,.62,.9,2.2,0x5A4A3C);K.box(-7.67,.9,-11.7,.66,.05,2.24,0xE6E2DA);K.solid(-8,-7.34,-10.6,-12.8,.95);K.solid(-7.93,-7.57,-10.83,-11.17,1.4,"ns");K.solid(-7.83,-7.57,-11.52,-11.78,1.4,"ns");
      K.box(-7.75,.95,-11.0,.36,.45,.34,0x1E2124);K.box(-7.56,1.05,-11.0,.02,.14,.16,0x2A2D31);K.box(-7.56,1.3,-11.12,.004,.03,.03,0xFF5A3C,{em:1.4});K.cyl(-7.7,.95,-11.65,.13,.42,0xB8BCC0);K.cyl(-7.7,1.37,-11.65,.06,.04,0x333333);
      for(let i=0;i<5;i++)K.cyl(-7.62,.95+i*.04,-12.15,.045,.04,0xF4F1EA,{x:1});K.cyl(-7.5,.95,-12.45,.045,.09,0xF4F1EA,{x:1});K.cyl(-7.5,1.04,-12.45,.041,.003,0x3A2214,{x:1});
      /* доска объявлений: пустые листы с полосками, заголовок */
      K.box(7.965,1.05,-3.4,.03,1.25,2.2,0xB08A5A);K.pic(7.945,2.5,-3.4,.9,.22,"lNotice",{ry:-Math.PI/2});for(let i=0;i<6;i++)K.pic(7.945,1.45+Math.floor(i/3)*.5,-2.75-(i%3)*.62+(i%2)*.06,.32,.4,i%2?"sheet":"card",{ry:-Math.PI/2+(i%3-1)*.04,x:i>3});
      /* полка с книгой плашмя (136) */
      K.box(7.78,0,-11.5,.36,1.5,1.8,0x6E5038);for(let s=0;s<3;s++){K.box(7.76,.05+s*.48,-11.5,.32,.03,1.74,0x8A6A4A);for(let b=0;b<9;b++)if(!(s===1&&b>5))K.box(7.78,.08+s*.48,-12.25+b*.17,.24,.3+((b*5+s)%3)*.05,.12,[0x7A2E22,0x2E4A6B,0x3C6A4A,0xB89468,0x4A3A5A][(b+s)%5],{x:s===2})}
      K.box(7.78,.56,-11.25,.26,.05,.34,0xC0392B);K.solid(7.58,8,-10.6,-12.4,1.5)})();
    /* этап 11: полка «Философские эссе» у левой стены «Клуба энтузиастов» — только при window.SITE_FLAGS.essays.
       Каркас — в обстановке зала; 28 корешков — один InstancedMesh (цвет по виду: эссе, схема, записи), названия и порядок — из essays/index.json
       (грузится лениво). У каждого корешка — невидимая «рамка» для выбора: E/клик открывают #club/essay-NN, как у других предметов */
    const ESH={on:false,n:0,books:[]};
    BOOK&&window.SITE_FLAGS&&window.SITE_FLAGS.essays&&window.Essays&&(function(){const h=H_.kl,K=PROPS.kit("kl"),xw=-HW,dep=.34,xc=xw+.02+dep/2,d0=-3.6,L=3.0,Hs=1.9,dzc=d0-L/2,wood=0x5B4636,COL={essay:0x2F6F6A,scheme:0x27489A,notes:0x9A6B2E};
      ESH.on=true;K.box(xw+.03,0,dzc,.04,Hs,L,0x3E3027);[-1,1].forEach(e=>K.box(xc,0,dzc+e*(L/2-.02),dep,Hs,.04,wood));
      [0,.62,1.3,Hs-.04].forEach(y=>K.box(xc,y,dzc,dep,.04,L-.04,0x6E5442));K.solid(xw,xw+.04+dep,d0,d0-L,Hs,"ns");
      textPlane(textCanvas("Философские эссе","28 текстов · подойдите к корешку: E или клик — читать",{nosign:1,w:900,h:220,ts:52,bs:28,pad:30,bg:"#1E2A2A",fg:"#F2EFE6",fg2:"#B8C9C4"}),1.9,.46,xw+.025,2.28,h.z0+dzc,Math.PI/2);
      Essays.load().then(list=>{if(stopped||!list||!list.length)return;const n=Math.min(28,list.length),per=Math.ceil(n/2),slot=(L-.12)/(per+.5),geo=new T.BoxGeometry(1,1,1),mt=new T.MeshLambertMaterial({color:0xFFFFFF}),im=new T.InstancedMesh(geo,mt,n),mm=new T.Matrix4(),cc=new T.Color(),hid=new T.MeshBasicMaterial({visible:false});
        list.slice(0,n).forEach((e,i)=>{const row=i<per?0:1,j=row?i-per:i,hh=.36+((i*7)%4)*.035,th=slot*.82,y=(row?.66:.04)+hh/2,z=h.z0+d0-.06-slot*(j+.5+row*.5),x=xc+.02;
          mm.makeScale(dep*.78,hh,th);mm.setPosition(x,y,z);im.setMatrixAt(i,mm);cc.setHex(COL[e.kind]||COL.essay).offsetHSL(0,0,((i*5)%3-1)*.05);im.setColorAt(i,cc);
          const px=new T.Mesh(geo,hid);px.scale.set(dep*.8,hh,th);px.position.set(x,y,z);px.userData.go="essay:"+e.nn;px.userData.label="Эссе · "+e.title;px.userData.hb={x:x+.2,z,top:y+hh/2,r:.42};S.add(px);clickable.push(px);ESH.books.push(px)});
        im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.layers.set(1);S.add(im);ESH.n=n;ESH.im=im;MPX++;
        stopFns.push(()=>{geo.dispose();mt.dispose();hid.dispose()})}).catch(()=>{})})();

    /* Красота: в галерее — кадки с растениями, столбики с канатами вдоль стен, две лавки лицом к стенам;
       в супермаркете — два стеллажа-острова с безымянным товаром, ценники, корзины, тележка, табличка «Касса»;
       у настенных полок появилась коллизия */
    BOOK&&(function(){const K=PROPS.kit("kr");
      const plant=(x,dz)=>{realPlace("plant","kr",x,dz,x*.7);K.solid(x-.3,x+.3,dz+.3,dz-.3,1.4,"ns")};/* этап 41: растение в кадке — настоящая модель */
      plant(-3.0,-1.4);plant(3.0,-1.4);plant(-3.0,-30.4);plant(3.0,-30.4);
      [-1,1].forEach(s=>{const x=s*6.4;let pv=null;for(let i=0;i<8;i++){const dz=-1.2-i*4.2;K.cyl(x,0,dz,.14,.03,0xB8962E);K.cyl(x,0,dz,.03,.92,0xB8962E);K.cyl(x,.92,dz,.05,.06,0xB8962E);
        if(pv!==null){for(let k=0;k<3;k++){const a=pv+(dz-pv)*k/3,b=pv+(dz-pv)*(k+1)/3,ya=.85-.12*Math.sin(Math.PI*k/3),yb=.85-.12*Math.sin(Math.PI*(k+1)/3);K.rod(x,ya,a,x,yb,b,.03,0x7A1E1E)}}pv=dz}
        K.solid(x-.06,x+.06,-1.2,-30.6,.95,"ns")});
      [[-4.9,-7.2],[4.9,-24.0]].forEach(([x,dz])=>{{const ry=x<0?-Math.PI/2:Math.PI/2;realPlace("bench","kr",x,dz,ry);SEATF.push({x,z:H_.kr.z0+dz,ry})}K.solid(x-.2,x+.2,dz+.57,dz-.57,.55)});/* лавки лицом к стенам — модель Poly Haven (этап 44) */
      })();

    /* — этап 6: «База Героев» — игровая арена по фотографиям автора, без торговых марок и персонажей.
       Зоны: вход (синий ковролин x 8,3…12,6): ниша с мишенями, монитор, щиток, ящики с дротиками, стойка с игрушечными бластерами;
       арена (x 12,6…22,4): стенки из оранжевых блоков ступенями, надувные бункеры, дерево, облака, жёлтые рамки, пунктир на полу;
       северо-восток: лестница в пять ступеней и площадка 1 м с парапетом; юго-восток: комната праздников. Координаты — абсолютные — */
    const NICHE={};
    BOOK&&(function(){const K=PROPS.kit("hb"),B=BASE_L,BASE2=BASE2_L,emb=embZ;
      const OR=[0xE8722A,0xEE7C34,0xDF6A22,0xF08038,0xE5772F],STEEL=0xB9BFC5,YEL=0xF2C21B,GREY=0xB7BDC3;
      /* стенка из блоков: от (x,z) вдоль +x (dir "x") или вдоль −z (dir "z"); cols — высота столбцов (в рядах по 0,2 м); holes — выпавшие блоки [столбец, ряд].
         Каждый столбец — отдельное препятствие со своим верхом: до 0,7 м — можно встать, выше — держит */
      const BR=.4,RH=.2,BT=.22;
      const bricks=(x,z,dir,cols,o)=>{o=o||{};const holes=o.holes||[],y0=o.y0||0;let n=0;
        cols.forEach((hc,c)=>{const cx=dir==="x"?x+BR*(c+.5):x,cz=dir==="x"?z:z-BR*(c+.5);
          for(let r=0;r<hc;r++){n++;if(holes.some(h=>h[0]===c&&h[1]===r))continue;K.box(cx,y0+r*RH,cz,dir==="x"?BR-.014:BT,RH-.01,dir==="x"?BT:BR-.014,OR[(c*7+r*3+n)%OR.length])}
          const ty=y0+hc*RH;[-1,1].forEach(s=>K.cyl(cx+(dir==="x"?s*.1:0),ty-.005,cz+(dir==="z"?s*.1:0),.055,.045,OR[(c+r0(c))%OR.length],{seg6:1}));
          const hx=dir==="x"?BR/2:BT/2,hz=dir==="x"?BT/2:BR/2;K.solid(cx-hx,cx+hx,cz+hz,cz-hz,ty,o.ns?"ns":0)})};
      const r0=c=>c%3;
      /* — арена: стенки ступенями (низ — встать, верх — укрытие), отдельные столбики, чтобы прыгать с блока на блок — */
      bricks(14.4,-3.0,"z",[2,4,6,6,6,6],{holes:[[3,2],[4,4]]});
      bricks(13.4,-13.4,"x",[1,2,3,3,6,7,7,5,2],{holes:[[5,3]]});
      bricks(16.6,-8.4,"x",[5,6,7,7,6,6],{holes:[[2,5],[4,1]]});
      
      bricks(17.6,-4.4,"x",[2,6,6,6,6,5,3,1],{holes:[[3,3]]});
      /* проход: низкие парные вставки убраны, чтобы между стенками оставались проходы шире фигуры */
      /* надувные бункеры: барабан, клин (серые скаты, синие торцы), большая подушка */
      const drum=(x,z)=>{K.cyl(x,0,z,.72,1.08,0x2C4FB8);K.cyl(x,1.08,z,.74,.16,0xC9CDD2);K.cyl(x,1.24,z,.6,.04,0x2C4FB8);K.solid(x-.66,x+.66,z+.66,z-.66,1.3)};
      drum(15.3,-6.2);drum(21.2,-14.6);
      const wedge=(x,z,len,h,w,ry)=>{const sx=h/.75,sz=w/.866;K.geo(PROPS.G.tri,x,.25*sx,z,sx,len,sz,0xBCC2C8,{rz:-Math.PI/2,ry});[-1,1].forEach(e=>K.geo(PROPS.G.tri,x+Math.cos(ry||0)*e*(len/2+.03),.25*sx*1.04,z-Math.sin(ry||0)*e*(len/2+.03),sx*1.04,.07,sz*1.04,0x2C4FB8,{rz:-Math.PI/2,ry}))};
      wedge(18.6,-14.7,1.8,1.05,1.4,0);K.solid(17.65,19.55,-14.05,-15.35,1.05);
      K.box(21.3,0,-8.6,1.2,1.0,1.1,0x2C4FB8);K.box(21.3,1.0,-8.6,1.24,.05,1.14,0xC9CDD2);K.solid(20.68,21.92,-8.03,-9.17,1.05);
      /* дерево: чёрный ствол, низкополигональная зелёная крона на круглом зелёном основании */
      const tx=18.2,tz=-10.8;K.cyl(tx,0,tz,.62,.05,0x3E8A3A);K.cyl(tx,.05,tz,.17,2.25,0x151515);K.cyl(tx,.05,tz,.22,.5,0x1C1C1C);K.geo(PROPS.G.ico,tx,2.86,tz,1.75,1.6,1.75,0x3F8B34,{ry:.4});K.solid(tx-.2,tx+.2,tz+.2,tz-.2,3,"ns");
      /* жёлтые рамки-ворота и пунктир на полу */
      const gate=(x,z,alongZ)=>{const ox=alongZ?0:.48,oz=alongZ?.48:0;[-1,1].forEach(e=>{K.box(x+e*ox,0,z+e*oz,.06,2.1,.06,YEL);K.solid(x+e*ox-.03,x+e*ox+.03,z+e*oz+.03,z+e*oz-.03,2.1,"ns")});K.box(x,2.07,z,alongZ?.06:1.02,.06,alongZ?1.02:.06,YEL)};
      gate(22.0,-6.9,true);gate(16.4,-14.9,false);
      for(let x=12.9;x<22.1;x+=.55)K.box(x,0,-9.75,.3,.006,.05,YEL,{x:x>20});
      /* облака под потолком: несколько икосаэдров, белые и серые, на тонких подвесах */
      const cloud=(x,y,z,s,col,xo)=>{[[0,0,0,1],[-.55,-.08,.1,.72],[.6,-.1,-.05,.76],[.15,.12,-.25,.6]].forEach(([a,b,c,k])=>K.geo(PROPS.G.ico,x+a*s,y+b*s,z+c*s,1.25*s*k,.82*s*k,1.0*s*k,col,{ry:a*2+x,x:xo}));K.rod(x,y+.3*s,z,x,B.H,z,.008,0x555A60,{x:1})};
      cloud(11.4,4.05,-6.2,1.0,0xF4F5F7);cloud(15.6,3.85,-4.2,1.25,0xF4F5F7);cloud(19.2,4.15,-7.6,1.1,0xEDEFF2,1);cloud(16.4,3.95,-13.4,1.0,0x9EA4AC);cloud(21.3,3.75,-11.9,.9,0xA8AEB5,1);cloud(26.4,4.1,-7.9,.95,0xF4F5F7,1);
      /* потолок: серебристые воздуховоды с хомутами и диффузорами, плафоны */
      [[-5.0,.28],[-12.5,.24]].forEach(([z,r])=>{K.tube(8.5,28.1,4.55,z,r,0xBFC4C9);for(let x=9.6;x<28;x+=2.2){K.tube(x-.05,x+.05,4.55,z,r+.025,0xA2A8AE,{x:1});K.rod(x,4.55+r,z,x,B.H,z,.02,0x6A7076,{x:1})}
        for(let x=11;x<27;x+=4.4)K.cyl(x,4.55-r-.22,z,.13,.22,0xD2D6DA,{x:1})});
      HALLZ[IB].pools.forEach(p=>{if(!p.c)K.cyl(p.x,B.H-.05,p.z-BZ,.22,.04,0xFFFFFF,{em:1.3})});
      /* стены: синий пояс под потолком, оранжевый кабель-канал, опуски кабеля */
      K.quad(18.3,4.55,B.z0-.012,20,.9,0x2445B5,{ry:Math.PI});K.quad(18.3,4.55,B.z1+.012,20,.9,0x2445B5);K.quad(B.x1-.012,4.55,-9,14,.9,0x2445B5,{ry:-Math.PI/2});K.quad(B.x0+.012,4.55,-9,14,.9,0x2445B5,{ry:Math.PI/2});
      K.box(18.3,3.96,B.z0-.03,20,.04,.04,0xE8622A);K.box(18.3,3.96,B.z1+.03,20,.04,.04,0xE8622A);K.box(B.x1-.03,3.96,-9,.04,.04,14,0xE8622A);K.box(B.x0+.03,3.96,-9,.04,.04,14,0xE8622A);
      [[12.45,B.z0-.03],[17.2,B.z0-.03],[23.0,B.z1+.03]].forEach(([x,z])=>K.box(x,.3,z,.035,3.66,.035,0xE8622A));
      /* — вход: проём изнутри, вывеска «База Героев» над ним, ковролин, низкая белая стенка с проходом на арену — */
      K.box(B.x0+.02,2.72,B.DZ,.04,.52,1.9,0x0E1A36);K.pic(B.x0+.045,2.98,B.DZ,1.8,.45,"sign",{ry:Math.PI/2,em:1});
      K.box(B.x0+.02,2.7,B.DZ+1.27,.04,.6,.62,0x0E1A36);emb(B.x0+.046,3.0,B.DZ+1.27,.52,Math.PI/2,IB);
      [[-4.1,4.2],[-14.9,2.2]].forEach(([z,d])=>{K.box(12.6,0,z,.12,1.1,d,0xE9EBED);K.box(12.6,1.1,z,.18,.04,d+.04,0xC9CDD2);K.solid(12.54,12.66,z+d/2,z-d/2,1.14,"ns")});
      /* ниша-шестиугольник: оранжевая рама, чёрное нутро, светящиеся мишени и маркеры (цвета меняются) */
      const nx=10.3,ny=1.95,nzF=B.z0-.5,R=.95,ap=R*Math.cos(Math.PI/6);NICHE.c=[nx,ny,nzF+BZ];
      for(let k=0;k<6;k++){const a=Math.PI/2+k*Math.PI/3,b=a+Math.PI/3,mx=(Math.cos(a)+Math.cos(b))/2*R,my=(Math.sin(a)+Math.sin(b))/2*R,ang=Math.atan2(Math.sin(b)-Math.sin(a),Math.cos(b)-Math.cos(a)),u=[mx/ap,my/ap];
        K.geo(PROPS.G.box,nx+u[0]*(ap+.08),ny+u[1]*(ap+.08),B.z0-.25,R+.2,.16,.5,0xF0801E,{rz:ang});
        K.geo(PROPS.G.box,nx+u[0]*(ap-.006),ny+u[1]*(ap-.006),B.z0-.25,R,.012,.48,0x0B0B0C,{rz:ang})}
      K.geo(PROPS.G.cyl6,nx,ny,B.z0-.02,2*R,.03,2*R,0x070708,{rx:Math.PI/2});
      K.box(nx+.55,0,B.z0-.2,.5,ny-ap-.06,.38,0xF0801E);K.box(nx-.45,0,B.z0-.15,.7,.62,.28,0xD5D9DD);K.solid(nx-R-.1,nx+R+.1,B.z0-.55,B.z0,3,"ns");
      [[0,-.12,.44,"nC"],[-.36,-.06,.24,"nT"],[.36,-.06,.24,"nT"],[0,.3,.24,"nT"],[0,.58,.2,"nT"]].forEach(([a,b,sz,m])=>K.pic(nx+a,ny+b,B.z0-.05,sz,sz,"target",{ry:Math.PI,em:1,cm:m}));
      [[-.56,.3],[.56,.3],[0,-.6]].forEach(([a,b])=>K.pic(nx+a,ny+b,B.z0-.05,.34,.34,"hexstar",{ry:Math.PI,em:1,cm:"nM"}));
      [[-.5,.35,.0],[.45,-.3,0],[0,-.55,0],[.1,.55,0]].forEach(([a,b])=>K.pic(nx+a,ny+b,B.z0-.06,.9,.9,"soft",{ry:Math.PI,em:.8,cm:"nW"}));
      /* монитор, щиток с лентой «осторожно» и треугольником, ящики с дротиками */
      K.box(11.95,1.84,B.z0-.04,.92,.56,.06,0xD8DCE0);K.pic(11.95,2.12,B.z0-.072,.84,.48,"screen",{ry:Math.PI,em:.8});K.box(11.95,1.7,B.z0-.03,.04,.14,.04,0x333333);
      K.box(11.95,0,B.z0-.17,.08,.36,.08,STEEL);K.box(11.95,.36,B.z0-.17,.6,1.0,.3,0xC9CCCF);K.pic(12.21,.86,B.z0-.322,.07,.98,"hazard",{ry:Math.PI});K.pic(11.84,1.18,B.z0-.322,.11,.1,"warn",{ry:Math.PI});
      K.solid(11.6,12.3,B.z0-.33,B.z0,1.36,"ns");
      [[11.0,0x1A1A1C,0],[11.62,YEL,1]].forEach(([x,c,i])=>{K.box(x,0,-3.35,.58,.82,.52,c);K.box(x,.62,-3.35,.5,.18,.44,0xDDE6EA,{glass:1});K.pic(x,.8,-3.35,.46,.4,"darts",{rx:-Math.PI/2,sub:[i,2]});K.solid(x-.29,x+.29,-3.09,-3.61,.84,"ns");
        for(let d=0;d<5;d++)K.cyl(x-.15+d*.07,.81,-3.3+(d%2)*.06,.022,.1,i?0xF0742A:0x2F5FE0,{rz:1.2+d*.3,x:1})});
      /* этап 10: арсенал у входа (южная стена входной зоны; прежняя стойка с бластерами влилась сюда): трафарет «[АРСЕНАЛ]», чёрная перфопанель
         с игрушечными бластерами (обобщённые формы — без марок, названий и надписей), под ней информационная доска (абстрактная схема),
         высокий оранжевый шкаф с открытыми ячейками, ящиками и белой панелью, вешалка с чёрными плечиками, чёрный кейс на полу, трафарет на полу */
      const blaster=(x,y,z,c1,c2,s)=>{K.geo(PROPS.G.box,x,y,z,.44*s,.11*s,.05,c1);K.geo(PROPS.G.box,x+.29*s,y+.025*s,z,.16*s,.05*s,.04,c2);K.geo(PROPS.G.box,x-.13*s,y-.1*s,z,.06*s,.15*s,.045,c2,{rz:-.28});
        K.geo(PROPS.G.box,x+.04*s,y-.09*s,z,.06*s,.12*s,.04,0x2A2A2C);K.geo(PROPS.G.box,x-.02*s,y+.07*s,z,.2*s,.03*s,.03,c2);K.geo(PROPS.G.box,x-.27*s,y-.01*s,z,.1*s,.08*s,.045,c1)};
      const AZ=B.z1+.012;
      K.pic(10.1,2.88,AZ+.002,1.25,.31,"ars",{});
      K.box(10.1,1.32,AZ+.012,1.22,1.22,.024,0x101114);K.pic(10.1,1.93,AZ+.026,1.18,1.18,"peg",{});
      [[1.18,0xF2D21E,0xF07A1E,1.25,9.85],[1.48,0xF2D21E,0xF07A1E,1.25,9.85],[1.78,0xE8481E,0xF4F4F4,1.15,9.88],[2.1,0xE8481E,0x2A2A2C,1.15,9.88]].forEach(([y,c1,c2,s_,x])=>blaster(x,y+.2,AZ+.06,c1,c2,s_));
      K.geo(PROPS.G.box,10.55,1.95,AZ+.06,.1,.62,.06,0x2C5BD8);K.geo(PROPS.G.box,10.55,1.95,AZ+.07,.05,.5,.05,0xF4F4F4);K.geo(PROPS.G.box,10.55,1.62,AZ+.06,.12,.12,.05,0x2A2A2C);
      K.box(10.1,.5,AZ+.015,1.3,.84,.03,0xA9AEB4);K.pic(10.1,.92,AZ+.032,1.22,.76,"info",{em:.2});
      /* шкаф: оранжевый корпус 1,4 × 0,6 × 2,4 м */
      const CX0=10.85,CX1=12.25,CZ0=AZ+.02,CZ1=CZ0+.6,OR_=0xF08A1E,cz_=(CZ0+CZ1)/2,fz_=CZ1;
      K.box((CX0+CX1)/2,0,cz_,CX1-CX0,.08,.6,0xC96A12);K.box((CX0+CX1)/2,2.34,cz_,CX1-CX0,.06,.6,OR_);[CX0+.03,CX1-.03,11.3].forEach(x=>K.box(x,.08,cz_,.06,2.26,.6,OR_));
      K.box(11.075,1.2,cz_-.04,.4,1.1,.5,0x111214);K.box(11.075,.12,fz_-.03,.4,1.0,.02,0xF2F2F0);
      [[11.06,2.05,0xE8481E],[11.06,1.75,0xF07A1E],[11.06,1.45,0xF2D21E]].forEach(([x,y,c])=>blaster(x,y,fz_-.06,c,0x2A2A2C,.62));
      [[11.0,.85,0x2C5BD8],[11.12,.55,0xF07A1E],[11.0,.3,0xF2D21E]].forEach(([x,y,c])=>K.geo(PROPS.G.box,x,y,fz_-.05,.06,.22,.05,c,{rz:.5}));
      [[1.55,2.3],[1.0,1.5]].forEach(([y0,y1])=>{K.box(11.775,y1,cz_,.95,.04,.6,OR_);K.box(11.775,y0-.04,cz_,.95,.04,.6,OR_);K.box(11.775,y0,cz_,.04,y1-y0,.6,OR_);
        [11.54,12.01].forEach(x=>{K.box(x,y0,cz_-.06,.42,y1-y0,.46,0x111214);blaster(x,y0+(y1-y0)*.55,fz_-.12,[0xE8481E,0xF07A1E][Math.round(x)%2],0xF4F4F4,.75)})});
      K.box(11.525,.1,fz_-.01,.44,.9,.02,0xF4A040);[.4,.7].forEach(y=>K.box(11.525,y,fz_+.001,.42,.006,.004,0x8A4A10,{x:1}));K.box(12.0,.1,fz_-.01,.5,.9,.02,0xF2F2F0);K.box(11.3,.55,fz_+.005,.03,.04,.01,0x111111);
      K.solid(CX0,CX1,CZ0-.02,CZ1,2.4,"ns");
      /* вешалка: хромированная рама, чёрные плечики */
      const RX=8.95,RZ=AZ+.48;[-1,1].forEach(e=>{K.box(RX+e*.42,0,RZ,.03,1.62,.03,0xC9CDD1);K.box(RX+e*.42,0,RZ,.04,.03,.5,0xC9CDD1)});K.box(RX,1.6,RZ,.88,.025,.025,0xC9CDD1);
      for(let i=0;i<6;i++)K.box(RX-.3+i*.05,1.42,RZ,.012,.18,.38,0x141414,{rx:.05,x:1});K.solid(RX-.45,RX+.45,RZ-.25,RZ+.25,1.62,"ns");
      /* чёрный кейс и трафарет на полу */
      K.box(11.5,0,CZ1+.45,.78,.36,.5,0x151618);[-.2,0,.2].forEach(a=>K.box(11.5+a,.36,CZ1+.45,.06,.02,.52,0x222326,{x:1}));K.box(11.5,.38,CZ1+.45,.6,.06,.3,0x7A6A5A,{uv:"fab",tint:0x8A6A5A,rz:.1,x:1});K.solid(11.11,11.89,CZ1+.2,CZ1+.7,.38);
      K.pic(10.4,.004,AZ+1.55,1.3,.32,"arsF",{rx:-Math.PI/2});
      /* «База А» по новым фото: красные бочки с жёлтыми крышками, башня с огоньками, монитор с эмблемой, надписи «БАЗА [А]»,
         двойные серые двери «ВЫХОД», лента «осторожно» вокруг проёмов, чёрные шестиугольные таблички с белой звездой */
      const barrel=(K2,x,z)=>{K2.cyl(x,0,z,.29,.86,0xC8261E);[.2,.43,.66].forEach(y=>K2.cyl(x,y,z,.3,.03,0xA81E18,{x:1}));K2.cyl(x,.86,z,.29,.02,0xF2C21B);K2.solid(x-.29,x+.29,z+.29,z-.29,.88)};
      const tower=(K2,x,z,cell,c,cmA,cmB,lit)=>{K2.cyl(x,0,z,.52,.12,0x1A1B1E);K2.box(x,.12,z,.44,1.42,.36,0xFFFFFF,{uv:cell});
        K2.geo(PROPS.G.box,x,1.62,z-.06,.46,.36,.04,0xF2F3F5,{rx:-.5});K2.geo(PROPS.G.tri,x,1.62,z-.04,.44,.06,.42,c,{rx:Math.PI/2-.5});
        [[0,1.7],[-.1,1.62],[.1,1.62],[-.05,1.54],[.05,1.54],[0,1.46]].forEach(([a,b],i)=>K2.sph(x+a,b,z-.09-(1.7-b)*.55,.036,lit,{cm:i%2?cmB:cmA,em:1.5}));
        K2.solid(x-.22,x+.22,z+.18,z-.24,1.8,"ns");K2.solid(x-.52,x+.52,z+.52,z-.52,.12)};
      barrel(K,13.6,-7.3);/* этап 14: бочка у щели между клином и барабаном отодвинута — проход в карман у южной стены честный (≈1 м) */barrel(K,19.0,-12.55);barrel(K,24.0,-9.0);tower(K,17.3,-9.0,"towA",0xD12A26,"tA1","tA2",0xFFF0D8);
      K.box(19.5,1.86,B.z0-.04,1.0,.6,.06,0x151618);K.pic(19.5,2.16,B.z0-.072,.92,.52,"monO",{ry:Math.PI,em:1});emb(19.5,2.16,B.z0-.08,.44,Math.PI,IB);
      K.pic(B.x1-.014,3.25,BASE2.DZ,2.0,.5,"labA",{ry:-Math.PI/2});K.pic(15.2,3.3,B.z1+.014,2.0,.5,"labA",{});
      /* проём в «Базу Б»: откосы с лентой «осторожно» */
      [-1,1].forEach(e=>{const zz=BASE2.DZ+e*BASE2.DW;K.box(B.x1+.15,0,zz,.3,BASE2.DH,.02,0x9EA3AA);K.pic(B.x1-.013,BASE2.DH/2,zz+e*.06,.12,BASE2.DH,"hazard",{ry:-Math.PI/2})});
      K.pic(B.x1-.013,BASE2.DH+.06,BASE2.DZ,BASE2.DW*2+.24,.12,"hazard",{ry:-Math.PI/2});
      [-1,1].forEach(e=>K.pic(B.x0+.013,B.DH/2,B.DZ+e*(B.DW+.06),.12,B.DH,"hazard",{ry:Math.PI/2}));K.pic(B.x0+.013,B.DH+.06,B.DZ,B.DW*2+.24,.12,"hazard",{ry:Math.PI/2});
      /* двойные серые двери выхода (закрыты, на стене) и зелёная табличка */
      const EX=16.9,EZ=B.z0-.012;K.box(EX,0,EZ-.02,1.56,2.16,.04,0x6E7378);[-1,1].forEach(e=>{K.box(EX+e*.37,0,EZ-.045,.72,2.08,.03,0xA9AEB3);K.box(EX+e*.12,1.02,EZ-.07,.16,.03,.03,0x2A2A2A)});
      [-1,1].forEach(e=>K.pic(EX+e*.84,1.1,EZ-.004,.1,2.2,"hazard",{ry:Math.PI}));K.pic(EX,2.25,EZ-.004,1.78,.1,"hazard",{ry:Math.PI});K.box(EX,2.38,EZ-.04,.6,.18,.04,0x0E3A1E);K.pic(EX,2.47,EZ-.065,.56,.15,"exitS",{ry:Math.PI,em:1.2});
      /* шестиугольные таблички со звездой */
      const plaque=(K2,x,y,z,ry)=>{const dx=Math.sin(ry),dz=Math.cos(ry);K2.geo(PROPS.G.cyl6,x,y,z,.5,.03,.5,0x0E0E10,{rx:Math.PI/2,ry});K2.pic(x+dx*.02,y,z+dz*.02,.34,.34,"hexstar",{ry,em:.6})};
      plaque(K,13.2,3.05,B.z0-.02,Math.PI);plaque(K,23.4,3.05,B.z0-.02,Math.PI);plaque(K,B.x1-.02,3.05,-12.4,-Math.PI/2);plaque(K,B.x1-.02,3.05,-3.6,-Math.PI/2);plaque(K,18.5,3.05,B.z1+.02,0);
      PROPS.base={barrel,tower,plaque,blaster};

      /* — северо-восток: лестница (пять ступеней по 0,2 м, оранжевые проступи, стальные поручни) и площадка высотой 1 м — */
      const PX0=24.4,PZ1=-6.6,PH=1.0,SX0=22.4,SZ0=-3.0,SZ1=-4.8;
      K.box((PX0+B.x1)/2,0,(B.z0+PZ1)/2,B.x1-PX0,PH-.04,B.z0-PZ1,0x8F959C);K.box((PX0+B.x1)/2,PH-.04,(B.z0+PZ1)/2,B.x1-PX0+.02,.04,B.z0-PZ1+.02,0xC4532E);K.solid(PX0,B.x1,PZ1,B.z0,PH,1);
      for(let k=1;k<=5;k++){const x0=SX0+(k-1)*.4,top=.2*k;K.box(x0+.2,0,(SZ0+SZ1)/2,.4,top-.035,SZ0-SZ1,0x9AA0A6);K.box(x0+.2,top-.035,(SZ0+SZ1)/2,.42,.035,SZ0-SZ1+.01,0xD0582F);K.solid(x0,x0+.4,SZ1,SZ0,top,1)}
      [SZ0,SZ1].forEach(z=>{K.cyl(SX0+.05,0,z,.025,1.12,STEEL);K.cyl(PX0-.02,0,z,.025,1.92,STEEL);K.rod(SX0+.05,1.1,z,PX0-.02,1.9,z,.045,STEEL);K.solid(SX0,PX0,z+.04,z-.04,3,"ns")});
      bricks(PX0-.05,PZ1+.11,"x",[3,3,3,3,3,3,3,3,3,3],{y0:PH,ns:1});bricks(PX0+.11,B.z0,"z",[3,3],{y0:PH,ns:1});
      K.pic(PX0+.07,PH+.003,(SZ1+PZ1+.22)/2,.14,SZ1-PZ1-.24,"hazard",{rx:-Math.PI/2});
      K.box(22.9,0,-2.45,.55,.9,.5,0x1A1A1C);K.box(22.9,.66,-2.45,.46,.2,.4,0xDDE6EA,{glass:1});K.solid(22.62,23.18,-2.2,-2.7,.92,"ns");
      K.box(22.0,0,-5.5,.5,.92,.5,0xF2B01E);K.solid(21.75,22.25,-5.25,-5.75,.92);
      /* плакат-брызги над площадкой и звезда в круге на стене */
      K.box(B.x1-.03,1.95,-4.3,.03,1.9,2.7,0xD8DCE0);K.pic(B.x1-.05,2.9,-4.3,2.6,1.8,"splash",{ry:-Math.PI/2,em:.85});
      emb(21.0,2.9,B.z0-.014,.9,Math.PI,IB);
      /* — комната праздников: белые перегородки, синяя светодиодная лента, длинный стол со скатертью, тарелки и стаканы, жёлтые пуфы, звёзды из фольги — */
      const QX=22.8,QZ=-9.4,QH=2.8;K.box((QX+B.x1)/2,0,QZ,B.x1-QX,QH,.1,0xEEF0F2);K.solid(QX,B.x1,QZ+.05,QZ-.05,QH,"ns");
      [[QZ,-11.6],[-13.4,B.z1]].forEach(([a,b])=>{K.box(QX,0,(a+b)/2,.1,QH,a-b,0xEEF0F2);K.solid(QX-.05,QX+.05,a,b,QH,"ns")});
      K.box((QX+B.x1)/2,QH,QZ,B.x1-QX,.04,.12,0xD5D9DD);K.box(QX,QH,(QZ+B.z1)/2,.12,.04,QZ-B.z1,0xD5D9DD);
      K.box((QX+B.x1)/2,2.55,QZ-.065,B.x1-QX-.1,.03,.02,0x3FB8FF,{em:1.5});K.box(QX+.065,2.55,(QZ+B.z1)/2,.02,.03,QZ-B.z1,0x3FB8FF,{em:1.5});K.box(B.x1-.03,2.55,(QZ+B.z1)/2,.02,.03,QZ-B.z1,0x3FB8FF,{em:1.5});K.box((QX+B.x1)/2,2.55,B.z1+.03,B.x1-QX,.03,.02,0x3FB8FF,{em:1.5});
      for(let i=0;i<8;i++)K.box(QX-.3,0,-11.75-i*.2,.12,.006,.1,i%2?0x141414:YEL,{x:1});
      const tcx=25.8,tcz=-12.9;K.box(tcx,.71,tcz,1.0,.04,2.4,0xEDEDED);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>K.box(tcx+a*.44,0,tcz+b*1.1,.05,.71,.05,0x9AA0A6));
      K.pic(tcx,.755,tcz,1.12,2.52,"cloth",{rx:-Math.PI/2});[-1,1].forEach(e=>{K.pic(tcx+e*.565,.55,tcz,2.52,.42,"cloth",{ry:e*Math.PI/2,sub:[0,1,0,2]});K.pic(tcx,.55,tcz+e*1.265,1.12,.42,"cloth",{ry:e>0?0:Math.PI,sub:[0,1,1,2]})});
      K.solid(tcx-.57,tcx+.57,tcz+1.27,tcz-1.27,.76);
      for(let i=0;i<6;i++){const px=tcx+(i%2?.27:-.27),pz=tcz-.8+Math.floor(i/2)*.8;K.cyl(px,.756,pz,.11,.012,0xF6F6F6,{x:1});K.cyl(px,.762,pz,.07,.006,[0x2C5BD8,0xE2452C,0x2BA36B][i%3],{x:1});K.cyl(px+(i%2?-.15:.15),.756,pz+.16,.04,.1,[0x2C5BD8,0xF2B21E,0x2BA36B][(i+1)%3],{x:1})}
      [[24.75,-12.2],[24.75,-13.6],[26.85,-12.2],[26.85,-13.6]].forEach(([x,z])=>{K.cyl(x,0,z,.26,.42,0xF2B61E);K.cyl(x,.42,z,.24,.012,0xE0A417);K.solid(x-.24,x+.24,z+.24,z-.24,.42)});
      [[23.7,1.95,-10.2,0x2B53D6,.62,.2],[24.3,1.7,-10.0,0xD9A62A,.5,-.3],[27.6,1.9,-10.2,0x2B53D6,.55,.4],[27.8,1.65,-15.2,0xD9A62A,.6,-.2],[23.5,1.8,-15.3,0xD9A62A,.5,.1]].forEach(([x,y,z,c,s,r])=>{
        K.geo(PROPS.G.star,x,y,z,s,s,s,c,{ry:r,rz:r*.3});K.rod(x,y-.24*s,z,x+.06,0,z+.04,.006,0xC9D6F0,{x:1})});
      K.sph(23.4,.13,-14.9,.13,0x2E5BD8,{x:1})})();
    /* — этап 10: «База Б» по фото: симметричная расстановка блоков (П-образный форт у входа со ступенчатыми столбиками, пары стенок слева и справа,
       задняя стенка), бело-синяя башня с огоньками, стопка красно-коричневых кирпичей у правой (северной) стены, монитор с эмблемой, красные бочки,
       две серые рулонные шторы на сиреневой стене, фиолетовая светодиодная лента вдоль пола, серебристые воздуховоды и ряды линейных ламп,
       жёлтый пунктир на полу, шестиугольные таблички. Блоки — те же, что в «А»: столбец — препятствие со своим верхом (до 0,96 м достаётся прыжком) — */
    BOOK&&(function(){const K=PROPS.kit("hb2"),B=BASE2_L,BASE=BASE_L,emb=embZ,Q=PROPS.base,OR=[0xE8722A,0xEE7C34,0xDF6A22,0xF08038,0xE5772F],YEL=0xF2C21B,BR=.4,RH=.2,BT=.22;
      const bricks=(x,z,dir,cols)=>{let n=0;cols.forEach((hc,c)=>{const cx=dir==="x"?x+BR*(c+.5):x,cz=dir==="x"?z:z-BR*(c+.5);
          for(let r=0;r<hc;r++){n++;K.box(cx,r*RH,cz,dir==="x"?BR-.014:BT,RH-.01,dir==="x"?BT:BR-.014,OR[(c*7+r*3+n)%OR.length])}
          K.box(cx,0,cz,dir==="x"?BR+.002:BT-.06,hc*RH-.03,dir==="x"?BT-.06:BR+.002,0xB8561C,{x:1});/* сердцевина: щели между блоками не просвечивают */
          const ty=hc*RH;[-1,1].forEach(s_=>K.cyl(cx+(dir==="x"?s_*.1:0),ty-.005,cz+(dir==="z"?s_*.1:0),.055,.045,OR[c%OR.length],{seg6:1}));
          const hx_=dir==="x"?BR/2:BT/2,hz_=dir==="x"?BT/2:BR/2;K.solid(cx-hx_,cx+hx_,cz+hz_,cz-hz_,ty)})};
      /* П-образный форт: стенка поперёк оси и два крыла со ступенями к входу */
      bricks(32.6,-6.8,"z",[7,7,7,7,7,7]);bricks(31.0,-6.69,"x",[1,2,4,7]);bricks(31.0,-9.31,"x",[1,2,4,7]);
      /* пары стенок справа (север) и слева (юг) — зеркально относительно оси z = −8 */
      [1,-1].forEach(e=>{bricks(35.0,-8+e*3.4,"x",[2,4,5,5,5,4,2]);bricks(35.8,-8+e*4.4,"x",[6,6,6,6])});
      bricks(41.6,-6.8,"z",[5,6,7,7,6,5]);
      Q.tower(K,38.6,-8,"towB",0x2450C6,"tB1","tB2",0xFFFFFF);
      Q.barrel(K,34.2,-2.6);Q.barrel(K,44.6,-12.9);Q.barrel(K,39.9,-10.7);
      /* стопка красно-коричневых кирпичей у северной стены */
      const RB=[0x8E3A2E,0x9C4434,0x7E3226,0xA04A38];for(let r=0;r<5;r++)for(let c=0;c<2;c++)for(let k=0;k<2;k++)K.box(43.75+c*.42,r*.22,-2.05-k*.3,.4,.21,.28,RB[(r+c*2+k)%4]);K.solid(43.54,44.38,-1.9,-2.5,1.1);
      /* монитор с эмблемой (северная стена), дверь «ВЫХОД» (восточная стена) */
      K.box(45.2,1.9,B.z0-.04,1.1,.64,.06,0x151618);K.pic(45.2,2.22,B.z0-.072,1.02,.56,"monO",{ry:Math.PI,em:1});emb(45.2,2.22,B.z0-.08,.48,Math.PI,IB2);
      const DZ_=-3.4;K.box(B.x1-.02,0,DZ_,.04,2.12,1.0,0x6E7378);K.box(B.x1-.045,0,DZ_,.03,2.06,.9,0xA9AEB3);K.box(B.x1-.07,1.0,DZ_+.3,.03,.03,.14,0x2A2A2A);
      [-1,1].forEach(e=>K.pic(B.x1-.004,1.1,DZ_+e*.56,.1,2.2,"hazard",{ry:-Math.PI/2}));K.box(B.x1-.04,2.3,DZ_,.04,.18,.6,0x0E3A1E);K.pic(B.x1-.065,2.39,DZ_,.56,.15,"exitS",{ry:-Math.PI/2,em:1.2});
      /* две рулонные шторы на сиреневой (южной) стене, на каждой — эмблема, как на фото */
      [31.6,34.9].forEach(x=>{K.box(x,2.65,B.z1+.12,2.7,.32,.24,0xB9BDC2);K.pic(x,1.33,B.z1+.016,2.5,2.62,"shutter",{});[-1,1].forEach(e=>K.box(x+e*1.27,0,B.z1+.04,.06,2.65,.08,0x9EA3AA));emb(x,1.6,B.z1+.03,.9,0,IB2)});
      /* откосы проёма из «А» — лента «осторожно» */
      [-1,1].forEach(e=>K.pic(B.x0+.013,B.DH/2,B.DZ+e*(B.DW+.06),.12,B.DH,"hazard",{ry:Math.PI/2}));K.pic(B.x0+.013,B.DH+.06,B.DZ,B.DW*2+.24,.12,"hazard",{ry:Math.PI/2});
      /* фиолетовая светодиодная лента вдоль пола и её отсвет на полу */
      const PU=0xB45CFF,W=B.x1-B.x0,D=B.z0-B.z1,cx=(B.x0+B.x1)/2,cz=(B.z0+B.z1)/2;
      K.box(cx,.03,B.z0-.02,W,.025,.02,PU,{em:1.7});K.box(cx,.03,B.z1+.02,W,.025,.02,PU,{em:1.7});K.box(B.x1-.02,.03,cz,.02,.025,D,PU,{em:1.7});
      [[B.z0-B.DZ-B.DW,B.z0],[B.DZ-B.DW,B.z1]].forEach(([a,b])=>{});K.box(B.x0+.02,.03,(B.z0+B.DZ+B.DW)/2,.02,.025,B.z0-B.DZ-B.DW,PU,{em:1.7});K.box(B.x0+.02,.03,(B.z1+B.DZ-B.DW)/2,.02,.025,B.DZ-B.DW-B.z1,PU,{em:1.7});
      K.pic(cx,.006,B.z0-.3,W,.6,"ledglow",{rx:-Math.PI/2,glass:1,tint:0x7A30C8});K.pic(cx,.006,B.z1+.3,W,.6,"ledglow",{rx:-Math.PI/2,ry:Math.PI,glass:1,tint:0x7A30C8});K.pic(B.x1-.3,.006,cz,D,.6,"ledglow",{rx:-Math.PI/2,ry:Math.PI/2,glass:1,tint:0x7A30C8});
      /* потолок: воздуховоды, линейные лампы */
      [-6.2,-9.8].forEach((z,i)=>{K.tube(B.x0+.1,B.x1-.1,4.45,z,.27-i*.04,0xC4C9CE);for(let x=B.x0+1.2;x<B.x1;x+=2.4){K.tube(x-.05,x+.05,4.45,z,.3-i*.04,0xA2A8AE,{x:1});K.rod(x,4.6,z,x,B.H,z,.02,0x6A7076,{x:1})}});
      HALLZ[IB2].pools.forEach(p=>{if(!p.c){p={x:p.x,z:p.z-BZ};K.box(p.x,4.82,p.z,1.5,.05,.12,0xD5D9DD);K.box(p.x,4.815,p.z,1.42,.01,.08,0xFFFFFF,{em:1.4});K.rod(p.x-.6,4.87,p.z,p.x-.6,B.H,p.z,.008,0x555A60,{x:1});K.rod(p.x+.6,4.87,p.z,p.x+.6,B.H,p.z,.008,0x555A60,{x:1})}});
      /* жёлтый пунктир */
      for(let x=33.2;x<41.2;x+=.55)K.box(x,0,-5.6,.3,.006,.05,YEL,{x:x>37});for(let x=33.2;x<41.2;x+=.55)K.box(x,0,-10.4,.3,.006,.05,YEL,{x:x>37});
      for(let z=-3;z>-13.2;z-=.55)K.box(43.2,0,z,.05,.006,.3,YEL,{x:z<-8});
      /* шестиугольные таблички со звездой */
      Q.plaque(K,33.5,3.1,B.z0-.02,Math.PI);Q.plaque(K,40.5,3.1,B.z0-.02,Math.PI);Q.plaque(K,B.x1-.02,3.1,-11.2,-Math.PI/2);Q.plaque(K,B.x0+.02,3.1,-3.4,Math.PI/2);Q.plaque(K,40.0,3.1,B.z1+.02,0)})();

    /* ---- сборщики предметов комнаты (ROOMB): (K — набор комнаты, R_ — комната, x, z, параметры). Препятствия — по видимым поверхностям;
       многоуровневые (диван со спинкой и подлокотниками, стул) — несколькими коробками; R_.list — перечень с высотами (для отчёта и проверок) ---- */
    const PHOTOS=[];
    const ROOMB=(function(){const G=PROPS.G,hx=c=>new T.Color(c).getHex();
      const sol=(K,R_,lab,x0,x1,z0,z1,top,ns,bot)=>{K.solid(Math.min(x0,x1),Math.max(x0,x1),z0,z1,top,ns?"ns":0,bot);R_.list.push([lab,+top.toFixed(3),bot||0,ns?"нельзя встать":"можно встать"])};
      const leaf=(K,x,y,z,s,c,ry,rx)=>K.geo(G.sph,x,y,z,s*.42,s*.05,s*.22,c,{ry,rx,x:1});
      return {
      /* диван вдоль стены: x — стена, z — ближний край, l — длина вдоль стены, d — глубина */
      sofa(K,R_,x,z,o){const l=o.l||2.6,d=o.d||.95,c=o.c||"#D88878",c2=o.c2||c,sg=x<0?1:-1,xm=x+sg*d/2,zc=z-l/2,sl=(l-.5)/2;
        K.box(xm,0,zc,d,.28,l,c);K.box(x+sg*.13,0,zc,.26,.85,l,c);[z-.125,z-l+.125].forEach(az=>K.box(xm,0,az,d,.62,.25,c));
        [0,1].forEach(i=>{const cz=z-.25-sl/2-i*sl;K.box(x+sg*(.26+(d-.26)/2),.28,cz,d-.28,.17,sl-.02,c2);K.box(x+sg*.36,.42,cz,.18,.4,sl-.04,c2,{rz:-sg*.13})});
        K.box(x+sg*.48,.45,z-.48,.14,.42,.42,o.cushion||"#E7E2D7",{rz:-sg*.3,ry:.25});K.box(x+sg*.47,.45,z-.48,.15,.004,.43,0xC9B9A6,{rz:-sg*.3,ry:.25,x:1});
        sol(K,R_,"диван: сиденье",x+sg*.26,x+sg*d,z-.25,z-l+.25,.45);sol(K,R_,"диван: спинка",x,x+sg*.26,z,z-l,.85);
        sol(K,R_,"диван: подлокотник",x,x+sg*d,z,z-.25,.62);sol(K,R_,"диван: подлокотник",x,x+sg*d,z-l+.25,z-l,.62)},
      /* комод на ножках у стены x: две дверцы, колонка из четырёх ящиков, на нём пальма, горшочки, свеча, ваза с узором */
      sideboard(K,R_,x,z,o){const l=o.l||1.45,d=o.d||.46,h=o.h||.78,sg=x>0?-1:1,xm=x+sg*d/2,zc=z-l/2,fx=x+sg*d,TK=0xFFFFFF;
        [[.08,.08],[.08,l-.08],[d-.08,.08],[d-.08,l-.08]].forEach(([a,b])=>K.box(x+sg*a,0,z-b,.035,.21,.035,0x6A3A1C,{rz:sg*(a<.1?.06:-.06)}));
        K.box(xm,.2,zc,d,h-.22,l,0xC7835A,{uv:"teak"});K.box(xm,h-.02,zc,d+.02,.02,l+.02,0xC9875C,{uv:"teak"});
        const dW=(l-.5)/2;[[z-dW/2],[z-l+dW/2]].forEach(([cz])=>K.pic(fx+sg*.002,.2+(h-.22)/2,cz,dW-.02,h-.26,"teak",{ry:sg>0?Math.PI/2:-Math.PI/2,tint:0xE2A070}));
        for(let i=0;i<4;i++){const y=.22+i*(h-.24)/4;K.box(fx+sg*.004,y,zc,.006,.006,.48,0x4A2A14,{x:1});K.box(fx+sg*.006,y+(h-.24)/8,zc,.006,.018,.12,0x2A1608)}
        [z-dW,z-l+dW].forEach(sz=>K.box(fx+sg*.004,.2,sz,.006,h-.22,.006,0x4A2A14));
        const top=h,ix=x+sg*d/2;
        K.cyl(ix,top,z-.2,.09,.17,0x8E9296);for(let i=0;i<9;i++)leaf(K,ix+Math.sin(i*.7)*.05,top+.3+i%3*.06,z-.2+Math.cos(i*.7)*.05,1.0,[0x4E8A3E,0x5E9A48,0x3E7A34][i%3],i*.7,.5+i%3*.25);
        K.cyl(ix,top,z-.42,.045,.07,0xEDEDEA,{x:1});K.cone(ix,top+.07,z-.42,.04,.08,0x5E8A4E,{x:1});K.cyl(ix-.02*sg,top,z-.56,.04,.06,0xF0E6E6,{x:1});K.cyl(ix-.02*sg,top+.04,z-.56,.038,.02,0xD87A8A,{x:1});
        K.cyl(ix,top,z-l+.55,.06,.16,0x6E7A5E);K.cyl(ix,top,z-l+.25,.12,.26,0xFFFFFF,{uv:"vase",tint:0xE8EAE6});
        sol(K,R_,"комод",x,x+sg*d,z,z-l,h)},
      /* фотография владельца на стене (картина, снимок): своя текстура из файла, грузится лениво, когда посетитель в коридоре или в комнате;
         пока не загрузилась или если не загрузилась — тёмная панель. interactive — подсветка ближайшего и E / «смотреть» открывают крупно */
      photo(K,R_,x,z,o){const F=R_.F,w=R_.r.w,d=R_.r.d,W_=o.w||1,H_=o.h||1,y=o.y||1.6;let nx=0,nz=0;
        if(Math.abs(x)>=w/2-.05)nx=x>0?-1:1;else if(z>=-.05)nz=-1;else nz=1;
        const p=frameP(F,x+nx*.032,z+nz*.032),ry=F.rot+Math.atan2(nx,nz),mat=new T.MeshBasicMaterial({color:0x26221E}),me=new T.Mesh(new T.PlaneGeometry(W_,H_),mat);
        me.position.set(p[0],y,p[1]);me.rotation.y=ry;S.add(me);K.box(x+nx*.015,y-H_/2,z+nz*.015,nx?.03:W_,H_,nx?W_:.03,0x1E1A16);
        const ph={src:String(o.src||""),caption:String(o.caption||""),mesh:me,mat,tex:null,state:o.src?"wait":"none",hi:R_.hi};PHOTOS.push(ph);BR.surf.push({hi:R_.hi,m:me});
        const q=frameP(F,x+nx*.62,z+nz*.62);me.userData.hb={x:q[0],z:q[1],top:y+H_/2,r:.7};
        if(o.interactive!==false&&o.src){me.userData.photo=ph;me.userData.label=ph.caption||"Фотография";clickable.push(me)}
        R_.list.push(["фотография: "+(ph.caption||ph.src),+(y+H_/2).toFixed(2),+(y-H_/2).toFixed(2),"на стене"])},
      /* ёлка (по дате) или большое растение в углу */
      tree(K,R_,x,z,o){const on=o.season===true||(o.season!==false&&treeSeason());R_.tree=on;
        if(on){K.cyl(x,0,z,.5,.12,0x1D3A2A);K.cyl(x,.1,z,.06,.2,0x2A2018);
          const lv=[[.58,.25,.62],[.5,.62,.55],[.4,.98,.5],[.3,1.3,.45],[.2,1.58,.4],[.11,1.82,.3]];
          lv.forEach(([rr,y,hh],i)=>{K.cone(x,y,z,rr,hh,i%2?0x18251D:0x1C2A21);K.cone(x+.02,y+.02,z-.02,rr*.92,hh*.95,0x121C16,{ry:.5,x:1})});
          K.cone(x,2.08,z,.025,.2,0xE8E4DC);K.sph(x,2.1,z,.035,0xE8E4DC);
          const BC=[0x2E5ECC,0x2A9A9A,0xC98A30,0xB8403A,0xC9CED4,0x3A7AD0,0xD8B04A];
          for(let i=0;i<16;i++){const t=(i*.618)%1,y=.4+t*1.45,rr=.6*(1-t*.78)+.02,a=i*2.4;K.sph(x+Math.sin(a)*rr,y,z+Math.cos(a)*rr,.04+(i%3)*.012,BC[i%BC.length])}
          const LC=[0x4FA8FF,0x55E8C8,0xFFD27A,0xFF7AC8,0x8AE860,0x6A8CFF];
          for(let i=0;i<46;i++){const t=(i*.381)%1,y=.32+t*1.6,rr=.62*(1-t*.8)+.03,a=i*1.7;K.sph(x+Math.sin(a)*rr,y,z+Math.cos(a)*rr,.016,LC[i%LC.length],{blink:"led",em:1.6})}
          sol(K,R_,"ёлка",x-.55,x+.55,z-.55,z+.55,2.1,1)}
        else{K.cyl(x,0,z,.27,.48,0x3C3B39);K.cyl(x,.48,z,.25,.02,0x2E2418);
          for(let i=0;i<14;i++){const a=i*2.39,rr=.12+(i%4)*.06,y=.62+(i%5)*.18;leaf(K,x+Math.sin(a)*rr,y,z+Math.cos(a)*rr,1.55-(i%4)*.15,[0x2E6B34,0x3C7E3E,0x285E2E,0x4A8C46][i%4],a,.35+(i%3)*.3);K.rod(x,.5,z,x+Math.sin(a)*rr*.8,y-.05,z+Math.cos(a)*rr*.8,.012,0x3C5E30,{x:1})}
          sol(K,R_,"большое растение",x-.45,x+.45,z-.45,z+.45,1.55,1)}},
      plant(K,R_,x,z,o){const h=o.h||.9,s=o.s||.7;K.cyl(x,0,z,.17,.32,0xDCD9D2);K.cyl(x,.32,z,.15,.02,0x2E2418);
        for(let i=0;i<9;i++){const a=i*2.39,rr=.05+(i%3)*.05;leaf(K,x+Math.sin(a)*rr,.4+(i%4)*(h-.4)/4,z+Math.cos(a)*rr,s+.25,[0x3E7E3A,0x4E8E42,0x346E30][i%3],a,.4+(i%3)*.25)}
        sol(K,R_,"растение в горшке",x-.22,x+.22,z-.22,z+.22,h,1)},
      /* обеденный стол светлого дуба на расставленных ножках */
      table(K,R_,x,z,o){const w=o.w||.8,l=o.l||1.3,h=o.h||.75,tc=o.top?hx(o.top):0xD2A066;K.box(x,h-.035,z,w,.035,l,tc);K.box(x,h-.1,z,w-.12,.065,l-.2,o.top?new T.Color(tc).multiplyScalar(.86).getHex():0xB8874F);
        [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>K.box(x+a*(w/2-.1),0,z+b*(l/2-.14),o.legc?.035:.045,h-.06,o.legc?.035:.045,o.legc?hx(o.legc):0xC99A60,{rz:-a*.07,rx:b*.05}));
        /* этап 10: мелочи на столе — растение в сером горшке, чашки */
        (o.decor||[]).forEach(([t,a,b])=>{const X=x+a,Z=z+b;if(t==="plant"){K.cyl(X,h,Z,.085,.09,0x8E9296);for(let i=0;i<7;i++)leaf(K,X+Math.sin(i*2.4)*.04,h+.13+(i%3)*.03,Z+Math.cos(i*2.4)*.04,.55,[0x4E8A3E,0x5E9A48][i%2],i*2.4,.6)}
          else if(t==="cup")K.cyl(X,h,Z,.04,.07,0xE9E1CF,{x:1});else if(t==="bowl")K.cyl(X,h,Z,.06,.035,0xD9D2C2,{x:1})});
        sol(K,R_,"обеденный стол",x-w/2,x+w/2,z-l/2,z+l/2,h)},
      /* стул: мягкая чаша-сиденье, спинка, тонкие тёмные ножки; face — куда смотрит сидящий (r — +x, l — −x) */
      chair(K,R_,x,z,o){const f=o.face==="l"?-1:1,c=o.c||"#6A6E74",bx=x-f*.2;
        [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>K.box(x+a*.17,0,z+b*.17,o.legc?.03:.022,.41,o.legc?.03:.022,o.legc?hx(o.legc):0x1E1E20,{rz:-a*.06,rx:b*.06}));
        K.box(x,.39,z,.46,.08,.44,c,{uv:"fab",tint:c});K.box(bx,.45,z,.07,.4,.44,c,{rz:f*.12,uv:"fab",tint:c});
        sol(K,R_,"стул: сиденье",x-.23,x+.23,z-.22,z+.22,.47);sol(K,R_,"стул: спинка",bx-.05,bx+.05,z-.22,z+.22,.85)},
      /* люстра-«спутник»: латунная втулка, лучи с тёплыми лампочками; висит — под ней проходят, если хватает места над головой */
      chandelier(K,R_,x,z,o){const y=o.y||2.06,H=R_.r.H||2.8,br=o.col?hx(o.col):0xB89A5A,n=o.n||10,L0=o.L||.32,bs=o.bulb||.025;K.rod(x,y,z,x,H,z,.012,o.rod?hx(o.rod):0x2A2A2A);K.sph(x,y,z,.05,br);
        if(o.rod)K.cyl(x,H-.03,z,.06,.03,br);
        for(let i=0;i<n;i++){const a=i/n*Math.PI*2+.2,L=L0+(i%3)*.08,dy=((i*7)%5-2)*.04,ex=x+Math.cos(a)*L,ez=z+Math.sin(a)*L;K.rod(x,y,z,ex,y+dy,ez,.01,br);
          K.cyl(ex,y+dy-.015,ez,.014,.03,br,{x:1});K.sph(ex,y+dy+.015+bs,ez,bs,0xFFE2B0,{em:1.4})}
        if(o.L)sol(K,R_,"люстра (висит)",x-.42,x+.42,z-.42,z+.42,H,1,y-.07);else sol(K,R_,"люстра (висит)",x-.2,x+.2,z-.38,z+.38,H,1,y-.07)},
      /* кухня буквой Г: графитовые нижние шкафы, чёрная столешница, фартук «бетон», мойка и смеситель, ореховые верхние шкафы,
         чёрная вытяжка-цилиндр, кондиционер, колонна с духовкой; мелочи на столешнице */
      kitchen(K,R_,x_,z_,o){const r=R_.r,w=r.w,d=r.d,H=r.H||2.8,dep=o.dep||.62,h=o.h||.9,r0=o.run[0],r1=o.run[1],rz=o.ret,GR=0x3B3F44,WT=0x161719;
        const base=(cx,cz,lx,lz,fr)=>{K.box(cx,0,cz,lx,.1,lz,0x17181A);K.box(cx,.1,cz,lx,h-.14,lz,GR);K.box(cx,h-.04,cz,lx+.02,.04,lz+.02,WT)};
        base((r0+r1)/2,-d+dep/2,r1-r0,dep);base(-w/2+dep/2,(rz+(-d+dep))/2,dep,(-d+dep)-rz);
        const fz=-d+dep+.003;for(let xx=r0+dep;xx<r1-.05;xx+=.6)K.box(xx,.1,fz,.008,h-.14,.004,0x24272B,{x:1});[.48,.7].forEach(y=>K.box((r0+dep+r1)/2,y,fz,r1-r0-dep-.02,.006,.004,0x24272B,{x:1}));
        const fxr=-w/2+dep+.003;[.48,.7].forEach(y=>K.box(fxr,y,(rz-d+dep)/2,.004,.006,(-d+dep)-rz-.02,0x24272B,{x:1}));
        for(let xx=r0;xx<r1-.05;xx+=1.1){const ww=Math.min(1.1,r1-xx);K.pic(xx+ww/2,h+.31,-d+.012,ww-.01,.6,"conc",{})}
        K.pic(-w/2+.012,h+.31,(rz-d)/2,Math.abs(rz+d),.6,"conc",{ry:Math.PI/2});
        /* мойка и смеситель, варочная панель */
        const sx=-.05;K.box(sx,h,-d+.32,.52,.004,.4,0x0B0B0C);K.rod(sx,h,-d+.08,sx,h+.3,-d+.08,.016,0x111111);K.rod(sx,h+.3,-d+.08,sx,h+.27,-d+.25,.014,0x111111);
        K.box(-w/2+dep/2,h,(rz-d+dep)/2,.5,.006,.56,0x0A0A0B);
        /* верхние шкафы ореха (три дверцы) и швы */
        const u0=o.uppers[0],u1=o.uppers[1];K.box((u0+u1)/2,1.52,-d+.15,u1-u0,.45,.3,0xFFFFFF,{uv:"walnut"});for(let i=1;i<3;i++)K.box(u0+(u1-u0)*i/3,1.52,-d+.302,.006,.45,.004,0x2A1A10,{x:1});
        sol(K,R_,"верхние шкафы (висят)",u0,u1,-d,-d+.3,1.97,1,1.52);
        /* вытяжка-цилиндр */
        const hx_=o.hood[0],hz_=o.hood[1];K.cyl(hx_,1.62,hz_,.17,H-1.62,0x151617);sol(K,R_,"вытяжка (висит)",hx_-.18,hx_+.18,hz_-.18,hz_+.18,H,1,1.62);
        /* кондиционер */
        const ax=o.ac[0],ay=o.ac[1];K.box(ax,ay,-d+.11,.92,.3,.22,0xF2F3F1);K.box(ax,ay+.03,-d+.222,.84,.02,.004,0xC9CCCC,{x:1});sol(K,R_,"кондиционер (висит)",ax-.46,ax+.46,-d,-d+.22,ay+.3,1,ay);
        /* колонна с духовкой до потолка */
        const c0=o.col[0],c1=o.col[1],cz=o.col[2];K.box((c0+c1)/2,0,(cz-d)/2,c1-c0,H,cz+d,0xFFFFFF,{uv:"walnut"});
        [.9,1.55,2.1,2.5].forEach(y=>K.box((c0+c1)/2,y,cz+.003,c1-c0-.02,.006,.004,0x2A1A10,{x:1}));K.box((c0+c1)/2,.9,cz+.003,.006,H-.92,.004,0x2A1A10,{x:1});
        K.pic(c0+(c1-c0)*.27,1.2,cz+.006,(c1-c0)*.46,.56,"oven",{em:.35});sol(K,R_,"колонна с духовкой",c0,c1,-d,cz,H,1);
        sol(K,R_,"кухня: столешница",r0,r1,-d,-d+dep,h);sol(K,R_,"кухня: столешница (угол)",-w/2,-w/2+dep,rz,-d+dep,h);
        /* мелочи: гортензии в вазе, тостер, чайник, кувшин, дозатор, подставка с ножами, розовый горшок с растением, тарелка с апельсинами */
        const tz=-d+.28,hy=h;K.cyl(-w/2+.3,hy,rz+.18,.06,.2,0xDCE8EC,{glass:1,x:1});[[0,0],[.08,.05],[-.07,.06],[.03,-.08],[-.05,-.05]].forEach(([a,b],i)=>K.sph(-w/2+.3+a,hy+.32+(i%2)*.06,rz+.18+b,.085,[0xE7B8C0,0xB8C8A0,0xD9A0B0,0xC8D6B2,0xE0C0C8][i],{x:1}));
        K.box(-1.25,hy,tz,.28,.18,.17,0xB9BCBF);K.cyl(-.8,hy,tz,.075,.22,0xC9CDD0);K.cyl(-.55,hy,tz,.06,.18,0xDCE8EC,{glass:1,x:1});K.cyl(.22,hy,tz-.05,.03,.14,0xF2F2F0,{x:1});
        K.box(.55,hy,tz-.04,.11,.2,.13,0x141414);for(let i=0;i<4;i++)K.box(.52+i*.022,hy+.2,tz-.04,.012,.08,.03,0x2A2A2A,{x:1});
        K.cyl(.92,hy,tz,.07,.12,0xE8A0B0,{x:1});K.cone(.92,hy+.12,tz,.07,.14,0x4E8A44,{x:1});K.cyl(1.04,hy,tz+.12,.11,.012,0xF4F2EE,{x:1});[[0,0],[.05,.03],[-.04,.04]].forEach(([a,b])=>K.sph(1.04+a,hy+.04,tz+.12+b,.035,0xF08A2A,{x:1}))},
      /* треки: чёрные шинопроводы на потолке, споты-цилиндры, развёрнутые к стенам */
      track(K,R_,x_,z_,o){const H=R_.r.H||2.8;(o.rails||[]).forEach(([x1,z1,x2,z2])=>{const L=Math.hypot(x2-x1,z2-z1);K.box((x1+x2)/2,H-.035,(z1+z2)/2,Math.abs(x2-x1)+.035,.035,Math.abs(z2-z1)+.035,0x111112)});
        (o.spots||[]).forEach(([x,z,dir])=>{const rz=dir===-1?.6:dir===1?-.6:0,rx=dir===-2?-.6:0;K.box(x,H-.1,z,.025,.07,.025,0x111112);K.cyl(x,H-.27,z,.045,.15,0x111112,{rz,rx});
          K.sph(x-(dir===-1?.07:dir===1?-.07:0),H-.32,z-(dir===-2?.07:0),.018,0xFFEBC4,{em:1.3,x:1})})},
      /* розетки и выключатели (чёрные рамки) */
      sockets(K,R_,x_,z_,o){const w=R_.r.w,d=R_.r.d,c=o.c?hx(o.c):0x161616;(o.list||[]).forEach(([wl,u,y])=>{if(wl==="l")K.box(-w/2+.008,y,u,.012,.085,.085,c,{x:1});else if(wl==="r")K.box(w/2-.008,y,u,.012,.085,.085,c,{x:1});else K.box(u,y,-d+.008,.085,.085,.012,c,{x:1})})},
      /* ---- этап 10: «Маршала Захарова» ---- */
      /* накладные споты на потолке: белые цилиндры (или квадраты — sq) со светящимся низом */
      spots(K,R_,x_,z_,o){const H=R_.r.H||2.8;(o.list||[]).forEach(([x,z])=>{if(o.sq){K.box(x,H-.07,z,.11,.07,.11,0xF2F2F0);K.box(x,H-.074,z,.07,.004,.07,0xFFF4E0,{em:1.4})}
        else{K.cyl(x,H-.1,z,.045,.1,0xF2F2F0);K.cyl(x,H-.104,z,.03,.005,0xFFEBC4,{em:1.4})}})},
      /* Г-образная кухня: нога A вдоль дальней стены (x runA, угол у левой стены), нога B вдоль левой стены (z runB от угла к двери);
         матовые светлые фасады без ручек (швы ящиков), дубовая столешница, зелёный стеклянный фартук с подсветкой под верхними шкафами,
         варочная панель над чёрной духовкой со стальной ручкой, белая мойка и белый смеситель, верхние шкафы двумя группами, колонна; мелочи — items */
      kitchenL(K,R_,x_,z_,o){const r=R_.r,w=r.w,d=r.d,dep=o.dep||.62,h=o.h||.9,a0=o.runA[0],a1=o.runA[1],b1=o.runB[1],L=-w/2,FR=0xEEEBE3,SEAM=0xB9B5AC,PL=0xD3D0C8,uy0=o.uy[0],uy1=o.uy[1];
        const fzA=-d+dep,fxB=L+dep;
        /* корпуса и цоколь */
        K.box((a0+a1)/2,0,-d+(dep-.06)/2,a1-a0,.1,dep-.06,PL);K.box((a0+a1)/2,.1,-d+dep/2,a1-a0,h-.14,dep,FR);
        K.box(L+(dep-.06)/2,0,(fzA+b1)/2,dep-.06,.1,b1-fzA,PL);K.box(L+dep/2,.1,(fzA+b1)/2,dep,h-.14,b1-fzA,FR);
        K.box((a0+a1)/2,h-.04,-d+dep/2+.01,a1-a0,.04,dep+.02,0xFFFFFF,{uv:"oakw"});K.box(L+dep/2+.01,h-.04,(fzA+b1)/2,dep+.02,.04,b1-fzA,0xFFFFFF,{uv:"oakw"});
        /* швы фасадов: нога A */
        const segA=[fxB,fxB+.6,o.sink-.3,o.sink+.3,a1];segA.forEach(xx=>K.box(xx,.1,fzA+.003,.006,h-.14,.004,SEAM,{x:1}));
        [[.42,.64],[.42,.64]].slice(0,1).forEach(([y1,y2])=>{[y1,y2].forEach(y=>K.box((o.sink+.3+a1)/2,y,fzA+.003,a1-o.sink-.32,.006,.004,SEAM,{x:1}))});
        K.box((fxB+.6+o.sink-.3)/2,.5,fzA+.003,o.sink-.3-fxB-.62,.006,.004,SEAM,{x:1});
        /* нога B: дверца у угла, духовка под варочной панелью, ящики */
        const oz0=o.hob-.3,oz1=o.hob+.3;[fzA,oz0,oz1,b1].forEach(zz=>K.box(fxB+.003,.1,zz,.004,h-.14,.006,SEAM,{x:1}));
        [.3,.5,.7].forEach(y=>K.box(fxB+.003,y,(oz1+b1)/2,.004,.006,b1-oz1-.02,SEAM,{x:1}));K.box(fxB+.003,.2,o.hob,.004,.006,.58,SEAM,{x:1});
        K.pic(fxB+.004,.5,o.hob,.58,.56,"ovenB",{ry:Math.PI/2,em:.4});K.box(fxB+.03,.74,o.hob,.03,.025,.48,0xC9CED2);[-1,1].forEach(e=>K.box(fxB+.015,.735,o.hob+e*.22,.03,.02,.02,0xB0B5BA));
        K.box(L+dep/2,h,o.hob,.52,.006,.58,0x0A0A0B);[[-.12,-.14],[.12,.14],[-.12,.14],[.12,-.14]].forEach(([a,b])=>K.cyl(L+dep/2+a,h+.006,o.hob+b,.07,.001,0x1E1F22,{x:1}));
        /* фартук: зелёное крашеное стекло между столешницей и верхними шкафами, по обеим ногам; светодиодная лента под шкафами */
        K.pic((a0+a1)/2,(h+uy0)/2,-d+.008,a1-a0,uy0-h,"glassG",{em:.85});K.pic(L+.008,(h+uy0)/2,(-d+b1)/2,b1+d,uy0-h,"glassG",{ry:Math.PI/2,em:.85});
        /* верхние шкафы: группа A (дальняя стена) и группа B (левая стена); швы дверец; стена над ними остаётся зелёной */
        const uA0=o.upA[0],uA1=o.upA[1],uB0=o.upB[0],uB1=o.upB[1],ud=.34;
        K.box((uA0+uA1)/2,uy0,-d+ud/2,uA1-uA0,uy1-uy0,ud,FR);const nA=Math.max(1,Math.round((uA1-uA0)/.5));for(let i=1;i<nA;i++)K.box(uA0+(uA1-uA0)*i/nA,uy0,-d+ud+.002,.006,uy1-uy0,.004,SEAM,{x:1});
        K.box(L+ud/2,uy0,(uB0+uB1)/2,ud,uy1-uy0,uB1-uB0,FR);const nB=Math.max(1,Math.round((uB1-uB0)/.58));for(let i=1;i<nB;i++)K.box(L+ud+.002,uy0,uB0+(uB1-uB0)*i/nB,.004,uy1-uy0,.006,SEAM,{x:1});
        K.box((uA0+uA1)/2,uy0-.012,-d+.06,uA1-uA0-.04,.01,.03,0xFFF2DA,{em:1.6});K.box(L+.06,uy0-.012,(uB0+uB1)/2,.03,.01,uB1-uB0-.04,0xFFF2DA,{em:1.6});
        sol(K,R_,"верхние шкафы у дальней стены (висят)",uA0,uA1,-d,-d+ud,uy1,1,uy0);sol(K,R_,"верхние шкафы у левой стены (висят)",L,L+ud,uB0,uB1,uy1,1,uy0);
        /* колонна (холодильник) до верха шкафов */
        const c0=o.col[0],c1=o.col[1],cH=o.col[2];K.box((c0+c1)/2,0,-d+.32,c1-c0,cH,.64,FR);K.box((c0+c1)/2,.1,-d+.643,c1-c0-.02,.006,.004,SEAM,{x:1});K.box((c0+c1)/2,1.0,-d+.643,c1-c0-.02,.006,.004,SEAM,{x:1});
        K.box(c0+.004,.1,-d+.643,.006,cH-.1,.004,SEAM,{x:1});sol(K,R_,"колонна-холодильник",c0,c1,-d,-d+.64,cH,1);
        /* мойка (белый композит) и высокий белый смеситель */
        const sx=o.sink,sz=-d+.32;K.box(sx,h,sz,.56,.012,.46,0xE6E3DC);K.box(sx-.04,h+.002,sz+.01,.4,.012,.34,0xC9C5BC);K.cyl(sx+.25,h,-d+.09,.024,.34,0xF4F3EF);K.rod(sx+.25,h+.33,-d+.09,sx+.2,h+.3,-d+.26,.018,0xF4F3EF);
        sol(K,R_,"кухня: столешница у дальней стены",a0,a1,-d,fzA,h);sol(K,R_,"кухня: столешница у левой стены",L,fxB,fzA,b1,h);
        /* мелочи на столешнице */
        (o.items||[]).forEach(([t,x,z])=>{const y=h;
          if(t==="kettle"){K.cyl(x,y,z,.075,.03,0x1A1A1A);K.cyl(x,y+.03,z,.07,.2,0xB9BEC3);K.box(x+.08,y+.08,z,.03,.13,.03,0x1A1A1A)}
          else if(t==="knives"){K.box(x,y,z,.11,.2,.13,0x141414);for(let i=0;i<4;i++)K.box(x-.03+i*.02,y+.2,z,.012,.08,.03,0x2A2A2A,{x:1})}
          else if(t==="jug")K.cyl(x,y,z,.06,.2,0xDCE8EC,{glass:1});
          else if(t==="soap")K.cyl(x,y,z,.03,.13,0xF2F2EE,{x:1});
          else if(t==="fruit"){K.cyl(x,y,z,.13,.015,0xF4F2EE,{x:1});[[0,0],[.05,.04],[-.05,.03]].forEach(([a,b],i)=>K.sph(x+a,y+.05,z+b,.04,i?0xF0A030:0xE8D24A,{x:1}))}
          else if(t==="plant"){K.cyl(x,y,z,.09,.12,0x8E9296);for(let i=0;i<9;i++)leaf(K,x+Math.sin(i*2.4)*.06,y+.18+(i%3)*.05,z+Math.cos(i*2.4)*.06,.7,[0x4E8A3E,0x5E9A48,0x3E7A34][i%3],i*2.4,.5)}
          else if(t==="tray")K.geo(PROPS.G.cyl,x,y+.2,z,.4,.012,.4,0xFFFFFF,{uv:"tray",rz:Math.PI/2-.2});
          else if(t==="trivet")K.box(x,y,z,.18,.008,.18,0xC0302A,{x:1});
          else if(t==="teapot"){K.sph(x,y+.08,z,.08,0xDCE8EC,{glass:1});K.cyl(x,y+.15,z,.02,.03,0x8A8E92,{x:1})}})},
      /* открытый дубовый стеллаж у стены: боковины, полки, книги, сложенный плед внизу, диффузор с палочками наверху */
      bookcase(K,R_,x,z,o){const w=R_.r.w,l=o.l||.6,d=o.d||.34,h=o.h||1.9,L=-w/2,cx=L+d/2,OK_=0xFFFFFF,sh=[.04,.42,.8,1.18,1.54];
        [-1,1].forEach(e=>K.box(cx,0,z+e*(l/2-.012),d,h,.024,OK_,{uv:"oakw"}));K.box(cx,h-.025,z,d,.025,l,OK_,{uv:"oakw"});K.box(L+.006,0,z,.012,h,l-.04,0x8E6A44);
        sh.forEach((y,i)=>{K.box(cx,y,z,d,.022,l-.04,OK_,{uv:"oakw"});if(i>0&&i!==2)K.pic(L+d*.55,y+.022+.13,z,l-.07,.26,"books",{ry:Math.PI/2,sub:[i%4,4]})});
        K.box(cx+.02,.062,z,d-.08,.18,l-.12,0x7A5A40,{uv:"fab",tint:0x9A7458});K.box(cx,.8+.022,z+.12,.12,.08,.1,0x2A2A2A,{x:1});
        K.cyl(cx,h,z+.12,.035,.1,0xD8D2C8,{x:1});for(let i=0;i<5;i++)K.rod(cx,h+.08,z+.12,cx+(i-2)*.025,h+.32,z+.12+((i*3)%5-2)*.02,.004,0x5A4630,{x:1});
        sol(K,R_,"стеллаж с книгами",L,L+d,z-l/2,z+l/2,h,1)},
      /* окно с ночным видом: стекло — холст атласа (ночное небо, огни домов), белые рамы, фрамуга сверху; rv — откос (ниша в стене) */
      window(K,R_,x,z,o){const w=R_.r.w,sg=o.wall==="l"?1:-1,X=sg>0?-w/2:w/2,ww=o.w||1,h=o.h||1.3,y0=o.y0||.9,tr=o.tr||0,rv=o.rv||0,ry=sg>0?Math.PI/2:-Math.PI/2,top=y0+h+(tr?tr+.05:0),fw=.065,WH=0xF2F2EF;
        K.pic(X+sg*.006,(y0+top)/2,z,ww,top-y0,"night",{ry,em:.95});panoWin(K.pm(X+sg*.006,(y0+top)/2,z,ww,top-y0,{ry}),"night",R_.hi);
        const fb=(y,hh,zz,ln)=>K.box(X+sg*.03,y,zz,.05,hh,ln,WH);fb(y0-fw/2,fw,z,ww+fw*2);fb(top-fw/2,fw,z,ww+fw*2);[-1,1].forEach(e=>fb(y0-fw/2,top-y0+fw,z+e*(ww/2+fw/2),fw));
        if(tr)fb(y0+h,.06,z,ww);K.box(X+sg*.035,y0+.05,z+ww*.18,.04,h-.08,.04,WH,{x:1});
        if(rv){const wc=hx(R_.r.wall);[-1,1].forEach(e=>K.box(X+sg*rv/2,0,z+e*(ww/2+fw+.06),rv,R_.r.H||2.8,.12,wc));sol(K,R_,"откос окна",Math.min(X,X+sg*rv),Math.max(X,X+sg*rv),z-ww/2-fw-.12,z-ww/2-fw,R_.r.H||2.8,1);sol(K,R_,"откос окна",Math.min(X,X+sg*rv),Math.max(X,X+sg*rv),z+ww/2+fw,z+ww/2+fw+.12,R_.r.H||2.8,1)}
        K.box(X+sg*(rv+.06),y0-.035,z,.12+rv,.03,ww+.1,WH);
        R_.list.push(["окно с ночным видом",+top.toFixed(2),+y0.toFixed(2),"в стене"])},
      /* длинная полка-подоконник светлого дуба на кронштейнах над белой батареей; на ней горшки (round — тёмный круглый с растением, bowl — серая чаша с суккулентами) */
      sill(K,R_,x_,z_,o){const w=R_.r.w,sg=o.wall==="l"?1:-1,X=sg>0?-w/2:w/2,a0=o.a0,a1=o.a1,y=o.y||.84,dd=o.d||.25,cx=X+sg*dd/2;
        K.box(cx,y-.04,(a0+a1)/2,dd,.04,a1-a0,0xFFFFFF,{uv:"oakw"});for(let zz=a0+.2;zz<a1;zz+=.6)K.box(X+sg*.08,y-.2,zz,.14,.16,.03,0x2A2A2A,{x:1});
        if(o.rad){const r0=o.rad[0],r1=o.rad[1];K.box(X+sg*.07,.16,(r0+r1)/2,.08,y-.34,r1-r0,0xEDEDEA);for(let zz=r0+.05;zz<r1;zz+=.1)K.box(X+sg*.115,.17,zz,.01,y-.36,.015,0xD9D9D5,{x:1})}
        sol(K,R_,"полка-подоконник",Math.min(X,X+sg*dd),Math.max(X,X+sg*dd),a0,a1,y);
        (o.pots||[]).forEach(([zz,t])=>{const px=X+sg*.13;if(t==="round"){K.sph(px,y+.1,zz,.11,0x2A2B2D);for(let i=0;i<10;i++)leaf(K,px+Math.sin(i*2.4)*.05,y+.26+(i%4)*.06,zz+Math.cos(i*2.4)*.05,.75,[0x3E7E3A,0x4E8E42,0x2E6A30][i%3],i*2.4,.4);sol(K,R_,"горшок с растением",px-.12,px+.12,zz-.12,zz+.12,y+.45,1)}
          else{K.cyl(px,y,zz,.15,.09,0x8F9396);for(let i=0;i<9;i++)K.cone(px+Math.sin(i*2.1)*.07,y+.09,zz+Math.cos(i*2.1)*.07,.03,.1+(i%3)*.03,[0x5E8E5A,0x7AA06A,0x4A7A4A][i%3]);sol(K,R_,"чаша с суккулентами",px-.15,px+.15,zz-.15,zz+.15,y+.2,1)}})},
      /* этап 48: мебель из примитивов, собранная по фотографиям (данные готовит сборщик планов): list — [тип, …] в координатах комнаты:
         b — x,y(низ),z,w,h,d,цвет,опции; c — цилиндр x,y,z,r,h,цвет; s — шар x,y(центр),z,r,цвет; k — конус x,y,z,r,h,цвет; p — картинка атласа x,y(центр),z,w,h,ячейка,опции;
         f — плоскость с повторяющейся текстурой (ковёр, плитка) x,y,z,w,d,текстура,цвет,шаг,rx; o — препятствие x0,x1,z0,z1,верх,ns,низ,подпись */
      prims(K,R_,x_,z_,o){(o.list||[]).forEach(q=>{const t=q[0];
        if(t==="b")K.box(q[1],q[2],q[3],q[4],q[5],q[6],q[7],q[8]||undefined);else if(t==="pil")K.geo(pilGeo(),q[1],q[2]+q[5]/2,q[3],q[4],q[5],q[6],q[7],q[8]||undefined);else if(t==="c")K.cyl(q[1],q[2],q[3],q[4],q[5],q[6],q[7]||undefined);
        else if(t==="s")K.sph(q[1],q[2],q[3],q[4],q[5],q[6]||undefined);else if(t==="k")K.cone(q[1],q[2],q[3],q[4],q[5],q[6],q[7]||undefined);
        else if(t==="p"){K.pic(q[1],q[2],q[3],q[4],q[5],q[6],q[7]||{});if(q[6]==="night"||q[6]==="dayB")panoWin(K.pm(q[1],q[2],q[3],q[4],q[5],q[7]||{}),q[6]==="night"?"night":"day",R_.hi)}
        else if(t==="f"){const g=new T.PlaneGeometry(q[4],q[5],Math.max(1,Math.ceil(q[4]/.5)),Math.max(1,Math.ceil(q[5]/.5))),uv=g.attributes.uv,st=q[8]||1;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*q[4]/st,uv.getY(i)*q[5]/st);
          const wp=K.tp(q[1],q[3]),me=new T.Mesh(g,bmat({map:tex(q[6],q[7]||"#FFFFFF",[1,1])}));me.rotation.set(-Math.PI/2,R_.F.rot+(q[9]||0),0,"YXZ");me.position.set(wp[0],q[2],wp[1]);S.add(me);bake(me);surf.push(me);BR.surf.push({hi:R_.hi,m:me})}
        else if(t==="o"){sol(K,R_,q[8]||"мебель",q[1],q[2],q[3],q[4],q[5],!!q[6],q[7]||0);if(typeof q[9]==="number"){const c_=K.tp((q[1]+q[2])/2,(q[3]+q[4])/2);SEATF.push({x:c_[0],z:c_[1],ry:R_.F.rot+q[9],one:q[8]!=="диван"})}}})},
      /* этап 48: настоящая модель (Poly Haven, CC0) в координатах комнаты: [ "real", x, z, {key, ry, y} ] */
      real(K,R_,x,z,o){if(!REALD[o.key])return;const p=K.tp(x,z),g=new T.Group();g.position.set(p[0],o.y||0,p[1]);g.rotation.y=R_.F.rot+(o.ry||0);g.visible=false;S.add(g);REAL.items.push({key:o.key,hi:R_.hi,g,loaded:false})},
      /* простая коробка: [ "box", x, z, {w,h,d,y,c,top} ] — для будущих комнат */
      box(K,R_,x,z,o){const w=o.w||.5,h=o.h||.5,d=o.d||.5,y=o.y||0;K.box(x,y,z,w,h,d,o.c||0x888888);if(o.solid!==false)sol(K,R_,o.lab||"коробка",x-w/2,x+w/2,z-d/2,z+d/2,y+h,!!o.ns,y>0?y:0)}}})();
    /* — этап 9: ветка — стены с проёмами, двери, обстановка коридора и комнат квартир (по данным CORR / FLATS). Всё слито по материалу, как в залах;
       стены — частая сетка вершин, чтобы «запечённые» гребешки света спотов легли на зелёные стены. Сборщики предметов комнаты — ROOMB — */
    const tmpGeo=[];
    BOOK&&(function(){const G=PROPS.G;
      const proxy=(K,x,y,z,sx,sy,sz)=>{const p=K.tp(x,z),sw=K.xf&&Math.abs(Math.round(Math.sin(K.xf.rot)))===1,me=new T.Mesh(G.box,PROPS.M.plain);me.visible=false;me.scale.set(sw?sz:sx,sy,sw?sx:sz);me.position.set(p[0],y,p[1]);me.updateMatrixWorld(true);camBlock.push(me);PROPS.propProxy.push(me)};
      /* стена: s0 — начало (x,z), t — вдоль, n — внутрь помещения; holes [{a,b,h}] — проёмы по длине от s0; step — шаг сетки вершин */
      function wall(K,s0,t,n,len,H,holes,col,step,skirt){const ry=Math.atan2(n[0],n[1]),hs=(holes||[]).slice().sort((p,q)=>p.a-q.a),pcs=[];let a=0;
        hs.forEach(h=>{if(h.a>a)pcs.push([a,h.a,0,H]);pcs.push([h.a,h.b,h.h,H]);a=Math.max(a,h.b)});if(a<len)pcs.push([a,len,0,H]);
        pcs.forEach(([a,b,y0,y1])=>{const L=b-a,hh=y1-y0;if(L<.01||hh<.01)return;const g=new T.PlaneGeometry(L,hh,Math.max(1,Math.ceil(L/step)),Math.max(1,Math.ceil(hh/step)));tmpGeo.push(g);
          const m=(a+b)/2,cx=s0[0]+t[0]*m,cz=s0[1]+t[1]*m;K.geo(g,cx,(y0+y1)/2,cz,1,1,1,col,{ry});
          proxy(K,cx-n[0]*.07,(y0+y1)/2,cz-n[1]*.07,Math.abs(t[0])*L+Math.abs(n[0])*.12,hh,Math.abs(t[1])*L+Math.abs(n[1])*.12);
          if(skirt&&y0===0)K.box(cx+n[0]*.008,0,cz+n[1]*.008,Math.abs(t[0])*L+Math.abs(n[0])*.016,.085,Math.abs(t[1])*L+Math.abs(n[1])*.016,skirt);
          /* этап 56: половина толщины стены за плоскостью — две соседние комнаты вместе заполняют толщу, щелей между стенами нет */
          {const hw=.076,e0=a<=.001?hw:0,e1=b>=len-.001?hw:0,L2=L+e0+e1,m2=(a-e0+b+e1)/2,bx=s0[0]+t[0]*m2-n[0]*(hw/2+.003),bz=s0[1]+t[1]*m2-n[1]*(hw/2+.003),dk=new T.Color(col).multiplyScalar(.8).getHex();
            K.box(bx,y0,bz,Math.abs(t[0])*L2+Math.abs(n[0])*hw,hh,Math.abs(t[1])*L2+Math.abs(n[1])*hw,dk)}})}
      const ceil=(K,cx,cz,w,d,H,col,step)=>{const g=new T.PlaneGeometry(w,d,Math.max(1,Math.ceil(w/step)),Math.max(1,Math.ceil(d/step)));tmpGeo.push(g);K.geo(g,cx,H,cz,1,1,1,col,{rx:Math.PI/2})};
      const hx=c=>new T.Color(c).getHex();
      /* ---- коридор: светлые стены, плитка и ковровая дорожка, плафоны, коврики у дверей, растения в кадках, окно в торце ---- */
      {const C=CORR,K=PROPS.kit(C.k),H=C.H,wc=hx(C.wall),zc=(C.z0+C.z1)/2,W=C.x1-C.x0,D=C.z0-C.z1,sk=0xB9B4AA;
        const hN=[],hS=[];FL.forEach(f=>{if(!f.__open)return;const r=f.__open,dw=r.dw||.9,dh=r.dh||2.1;if(f.side==="n")hN.push({a:C.x1-(f.dx+dw/2),b:C.x1-(f.dx-dw/2),h:dh});else hS.push({a:f.dx-dw/2-C.x0,b:f.dx+dw/2-C.x0,h:dh})});
        wall(K,[C.x1,C.z0],[-1,0],[0,-1],W,H,hN,wc,.6,sk);wall(K,[C.x0,C.z1],[1,0],[0,1],W,H,hS,wc,.6,sk);
        wall(K,[C.x1,C.z1],[0,1],[-1,0],D,H,[{a:C.DZ-C.DW-C.z1,b:C.DZ+C.DW-C.z1,h:C.DH}],wc,.6,sk);wall(K,[C.x0,C.z0],[0,-1],[1,0],D,H,[],wc,.6,sk);
        ceil(K,(C.x0+C.x1)/2,zc,W,D,H,hx(C.ceil),.8);
        /* дорожка с каймой */
        K.box((C.x0+C.x1)/2-.2,0,zc,W-1.4,.008,1.15,0x4C5A66);[-1,1].forEach(e=>K.box((C.x0+C.x1)/2-.2,.008,zc+e*.5,W-1.5,.002,.05,0xC9C2B0));
        /* плафоны */
        HALLZ[IC].pools.slice(0,CORR.lamps.length).forEach(p=>{K.cyl(p.x,H-.04,p.z,.24,.04,0xE9E9E6);K.cyl(p.x,H-.055,p.z,.2,.016,0xFFFFFF,{em:1.35})});
        /* окно в торце, батарея, подоконник */
        K.pic(C.x0+.012,1.6,zc,1.1,1.25,"winDay",{ry:Math.PI/2,em:.95});panoWin(K.pm(C.x0+.012,1.6,zc,1.1,1.25,{ry:Math.PI/2}),"day",IC);[[0,1.6+.66],[0,1.6-.66]].forEach(([_,y])=>K.box(C.x0+.03,y-.03,zc,.05,.06,1.22,0xF1F0EC));[-1,0,1].forEach(e=>K.box(C.x0+.03,1.6-.63,zc+e*.58,.05,1.26,.05,0xF1F0EC));
        K.box(C.x0+.1,.95,zc,.2,.04,1.4,0xEDEBE6);for(let i=0;i<9;i++)K.box(C.x0+.06,.2,zc-.56+i*.14,.08,.55,.07,0xECECE8);
        /* кадки с растениями у окна */
        [[C.x0+.48,C.z0-.45],[C.x0+.48,C.z1+.45]].forEach(([x,z],i)=>{K.cyl(x,0,z,.22,.46,0x5B6670);K.cyl(x,.46,z,.2,.02,0x3A2A1A);
          for(let k=0;k<6;k++){const a=k*1.05+i;K.cone(x+Math.sin(a)*.1,.5+k*.13,z+Math.cos(a)*.1,.26-k*.03,.55,[0x3F6E3A,0x4E7E44,0x355F31][k%3],{rx:Math.sin(a)*.25,rz:Math.cos(a)*.25})}
          K.solid(x-.25,x+.25,z-.25,z+.25,1.45,"ns")});
        /* выключатели у проёма, щиток на южной стене */
        K.box(C.x1-.03,1.05,C.DZ+C.DW+.25,.02,.09,.09,0xF4F4F2);K.box(-15.0,1.45,C.z1+.025,.5,.62,.05,0xD7D5CF);K.box(-15.0,1.45,C.z1+.052,.46,.004,.004,0xA8A59E,{x:1});
        /* табличка «Квартиры» над проёмом изнутри */
        K.box(C.x1-.02,2.62,C.DZ,.03,.16,1.0,0x141619);K.pic(C.x1-.04,2.7,C.DZ,.9,.14,"kvsign",{ry:-Math.PI/2,em:1});
        /* двери квартир: рама, полотно, ручка, глазок, номер; у закрытых — табличка «скоро»; перед каждой — коврик */
        const DC=[0x4E4741,0x5A4838,0x3F4752,0x56514B,0x66574A,0x4A4E46];
        FL.forEach((f,i)=>{const n=f.side==="n",zw=n?C.z0:C.z1,sg=n?-1:1,ry=n?Math.PI:0,x=f.dx,r=f.__open,dw=r?(r.dw||.9):.9,dh=r?(r.dh||2.1):2.08,num=Math.max(1,Math.min(6,+f.number||i+1));
          [-1,1].forEach(e=>K.box(x+e*(dw/2+.035),0,zw+sg*.025,.07,dh+.07,.05,0x2E2B28));K.box(x,dh,zw+sg*.025,dw+.14,.07,.05,0x2E2B28);
          K.pic(x,.014,zw+sg*.42,.86,.5,"mat",{rx:-Math.PI/2,ry:ry,x:0});
          if(!r){K.box(x,0,zw+sg*.03,dw,dh,.05,DC[i%DC.length]);const fz=zw+sg*.057;
            K.box(x+.32*(n?-1:1),1.0,fz+sg*.02,.13,.025,.04,0xC9C3B8);K.cyl(x+.32*(n?-1:1),1.0,fz+sg*.004,.03,.01,0xC9C3B8,{rx:Math.PI/2});K.cyl(x,1.55,fz,.012,.01,0x111111,{rx:Math.PI/2,x:1});
            K.pic(x,1.78,fz+sg*.002,.14,.14,"aptn",{ry,sub:[num-1,6]});K.pic(x,1.36,fz+sg*.002,.24,.12,"soon",{ry});
            K.solid(x-dw/2,x+dw/2,zw,zw+sg*.06,dh,"ns")}
          else{const xp=x+(dw/2+.32)*(n?-1:1);K.pic(xp,1.62,zw+sg*.012,.14,.14,"aptn",{ry,sub:[num-1,6]});const ti=FL.filter(q=>q.title&&(q.rooms||[]).length).indexOf(f);if(f.title&&ti>=0&&ti<4)K.pic(x,dh+.27,zw+sg*.012,.66,.22,"ftitles",{ry,sub:[ti%2,2,Math.floor(ti/2),2]})}})}
      /* ---- комнаты квартир ---- */
      BR.rooms.forEach(R_=>{const r=R_.r,K=PROPS.kit(r.k,R_.F),w=r.w,d=r.d,H=r.H||2.8,wc=hx(r.wall||"#BBB"),sk=hx(r.skirt||r.wall||"#999");R_.list=[];
        const ho=k=>R_.holes[k].map(h=>k==="l"||k==="r"?{a:-h.b,b:-h.a,h:h.h}:{a:h.a+w/2,b:h.b+w/2,h:h.h});
        wall(K,[-w/2,0],[1,0],[0,-1],w,H,ho("d"),wc,.25,sk);wall(K,[-w/2,-d],[1,0],[0,1],w,H,ho("b"),wc,.25,sk);
        wall(K,[-w/2,0],[0,-1],[1,0],d,H,ho("l"),wc,.25,sk);wall(K,[w/2,0],[0,-1],[-1,0],d,H,ho("r"),wc,.25,sk);
        ceil(K,0,-d/2,w,d,H,hx(r.ceil||"#EEE"),.5);
        /* этап 48: обои и плитка поверх стен (wt: {all|d|b|l|r: [текстура, цвет, размер плитки в м, высота до (необязательно)]}) — куски между проёмами, с «запечённым» светом */
        /* этап 61: стена без обоев и плитки — фактура штукатурки по фото (рельеф и неровности краски), в цвет стены комнаты; на телефонах не добавляется */
        const PL_=!matchMedia("(pointer:coarse)").matches?(()=>{const t=wallRelTex(),m=bmat({map:t});const c=new T.Color(wc);m.color.setRGB(Math.min(1.4,c.r/.86),Math.min(1.4,c.g/.86),Math.min(1.4,c.b/.86));m.visible=!!t.image;t.__ms.push(m);return m})():null;
        if(r.wt||PL_){const WD={d:[[-w/2,0],[1,0],[0,-1],w],b:[[-w/2,-d],[1,0],[0,1],w],l:[[-w/2,0],[0,-1],[1,0],d],r:[[w/2,0],[0,-1],[-1,0],d]};
          Object.keys(WD).forEach(k=>{const spec=(r.wt&&(r.wt[k]||r.wt.all))||(PL_?["plaster","",1.7,H-.004,PL_]:null);if(!spec)return;const [s0,t,n,len]=WD[k],top=spec[3]||H,ts=spec[2]||1,hs=ho(k).slice().sort((p,q)=>p.a-q.a),pcs=[];let a=0;
            hs.forEach(h=>{if(h.a>a)pcs.push([a,h.a,0,top]);if(h.h<top)pcs.push([h.a,h.b,h.h,top]);a=Math.max(a,h.b)});if(a<len)pcs.push([a,len,0,top]);
            pcs.forEach(([a,b,y0,y1])=>{const L=b-a,hh=y1-y0;if(L<.02||hh<.02)return;const g=new T.PlaneGeometry(L,hh,Math.max(1,Math.ceil(L/.5)),Math.max(1,Math.ceil(hh/.5))),uv=g.attributes.uv;
              for(let q=0;q<uv.count;q++)uv.setXY(q,(a+uv.getX(q)*L)/ts,(y0+uv.getY(q)*hh)/ts);
              const m_=(a+b)/2,lx=s0[0]+t[0]*m_+n[0]*.006,lz=s0[1]+t[1]*m_+n[1]*.006,wp=K.tp(lx,lz),me=new T.Mesh(g,spec[4]||bmat({map:tex(spec[0],spec[1]||"#FFFFFF",[1,1])}));
              me.position.set(wp[0],(y0+y1)/2,wp[1]);me.rotation.y=R_.F.rot+Math.atan2(n[0],n[1]);S.add(me);bake(me);surf.push(me);BR.surf.push({hi:R_.hi,m:me})})})}
        /* входная дверь: открытое полотно вдоль петель (внутрь комнаты, вправо), наличник */
        const dox=r.dox||0,dw=r.dw||.9,dh=r.dh||2.1,lg=r.lfl?-1:1,hz=dox+lg*dw/2,cc=r.casec?hx(r.casec):0x3E4630;
        /* этап 10: проход без полотна (из прихожей в комнату) — только наличник */
        if(!r.nolf){K.box(hz-lg*.025,0,-dw/2-.01,.045,dh-.02,dw,r.doorc?hx(r.doorc):0x4E4741);K.box(hz-lg*.06,1.0,-dw+.1,.03,.025,.12,r.doorc?0xC9CDD1:0x1A1A1A);K.solid(Math.min(hz,hz-lg*.06),Math.max(hz,hz-lg*.06),-dw-.02,0,dh,"ns")}
        [-1,1].forEach(e=>K.box(dox+e*(dw/2+.02),0,-.012,.04,dh+.04,.025,cc));K.box(dox,dh,-.012,dw+.08,.04,.025,cc);
        /* этап 10: порог в толще стены — без него между полами двух пространств виден фон */
        K.box(dox,0,.075,dw,.006,.17,0xC9A273);
        /* этап 56: откосы проёма в толще стены — сквозь щель между стенами соседних комнат больше ничего не видно */
        {const wt=CORR.wallT||.15,rv=new T.Color(wc).lerp(new T.Color(0xFFFFFF),.15).getHex();[-1,1].forEach(e=>K.box(dox+e*(dw/2+.012),0,wt/2-.01,.024,dh+.02,wt+.06,rv));K.box(dox,dh,wt/2-.01,dw+.05,.024,wt+.06,rv)}
        /* скрытые двери в цвет стены: тонкий контур и чёрная ручка; to:null — закрыты (будущие комнаты) */
        R_.closed.forEach(dr=>{const dw2=dr.w||.86,dh2=dr.h||2.1,dk=new T.Color(wc).multiplyScalar(.72).getHex(),hc=0x151515;
          const onW=(u,y,ww,hh,c,o,t)=>{t=t||.012;if(dr.wall==="l")K.box(-w/2+t/2,y,dr.at+u,t,hh,ww,c,o);else if(dr.wall==="r")K.box(w/2-t/2,y,dr.at-u,t,hh,ww,c,o);else if(dr.wall==="d")K.box(dr.at-u,y,-t/2,ww,hh,t,c,o);else K.box(dr.at+u,y,-d+t/2,ww,hh,t,c,o)};
          /* этап 10: белая филёнчатая дверь с наличником и серебристой ручкой-нажимом */
          /* этап 48: старая коричневая деревянная дверь с наличником и латунной ручкой */
          if(dr.style==="mirror"){[-1,1].forEach(e=>onW(e*(dw2/2+.03),0,.06,dh2+.05,0x6A3A1E,null,.03));onW(0,dh2+.025,dw2+.12,.05,0x6A3A1E,null,.03);onW(-dw2/4,.04,dw2/2-.02,dh2-.08,0xBFD0DA,{em:.12},.025);onW(dw2/4,.04,dw2/2-.02,dh2-.08,0xC9D8E2,{em:.12},.04);onW(0,0,dw2,.05,0x6A3A1E,null,.03);R_.list.push(["встроенный шкаф-купе",dr.wall,0]);return}
          if(dr.style==="wood"){const WD=0x7A4A2A;[-1,1].forEach(e=>onW(e*(dw2/2+.035),0,.07,dh2+.07,0x6A3A1E,null,.02));onW(0,dh2+.035,dw2+.14,.07,0x6A3A1E,null,.02);onW(0,0,dw2,dh2,WD,null,.035);onW(0,1.12,dw2-.2,.8,0x86543A,null,.045);onW(0,.14,dw2-.2,.82,0x86543A,null,.045);onW(dw2/2-.12,1.0,.12,.03,0xC9A24A,null,.07);R_.list.push(["деревянная дверь (закрыта)",dr.wall,0]);return}
          if(dr.style==="panel"){const WD=0xF1EFEA,PN=0xF7F6F2,SL=0xC9CDD1;[-1,1].forEach(e=>onW(e*(dw2/2+.035),0,.07,dh2+.07,0xF4F3EF,null,.02));onW(0,dh2+.035,dw2+.14,.07,0xF4F3EF,null,.02);
            onW(0,0,dw2,dh2,WD,null,.035);onW(0,1.12,dw2-.2,.8,PN,null,.045);onW(0,.14,dw2-.2,.82,PN,null,.045);
            onW(dw2/2-.09,1.0,.05,.05,SL,null,.06);onW(dw2/2-.15,1.0,.12,.022,SL,null,.085);R_.list.push(["белая филёнчатая дверь (закрыта)",dr.wall,0]);return}
          [-1,1].forEach(e=>onW(e*dw2/2,0,.012,dh2,dk));onW(0,dh2,dw2,.012,dk);onW(.33,1.0,.12,.022,hc);onW(.33,.94,.03,.03,hc);
          R_.list.push(["скрытая дверь (закрыта)",dr.wall,0])});
        const L=ROOMB;(r.props||[]).forEach(p=>{const f=L[p[0]];if(f)f(K,R_,p[1],p[2],p[3]||{})})});
    })();
    if(WORLD&&!LB&&!MKW&&!CLW)wDecor();if(MKW)mkDecor();if(CLW)clDecor();if(BOOK){if(EZ){embDecor(EZ.mk,mkDecor);embDecor(EZ.cl,clDecor);fzDecor();tpDecor();{const sv=HALLZ.find(h=>h.k==="sv");if(sv)TOP.lifts.unshift(skyLift(-HW+.5,sv.z0-2.6,Math.PI/2,"Святилище","top"))}pmDecor();libEmbDecor()}baseExtra();try{bgDecor()}catch(e){console.error("bg",e)}bookPill();bookClubDoor()}
    const PR=PROPS.finish();
    if(BOOK)bookLate();
    /* этап 9: фотографии владельца — ленивая загрузка, крупный просмотр (просмотрщик сайта, если он доступен как window.__lightbox(src, подпись, opener); иначе — свой) */
    function stepPhotos(hi){PHOTOS.forEach(ph=>{if(ph.state!=="wait"||!seen(ph.hi,hi))return;ph.state="loading";
      new T.TextureLoader().load(ph.src,tx=>{if(stopped){tx.dispose();return}ph.tex=tx;ph.mat.map=tx;ph.mat.color.set(0xF7EFE6);ph.mat.needsUpdate=true;ph.state="ok"},undefined,()=>{ph.state="fail"})})}
    let pvEl=null;
    function pvClose(){if(!pvEl)return;pvEl.remove();pvEl=null;try{canvas.focus({preventScroll:true})}catch(e){}}
    function openPhoto(ph){let used=false;const before=document.querySelector(".lbx");
      try{if(typeof window.__lightbox==="function"){window.__lightbox(ph.src,ph.caption,canvas);const now=document.querySelector(".lbx");used=!!now&&now!==before}}catch(e){used=false}
      if(used)return;pvClose();const el=document.createElement("div");el.className="mz-pv";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Изображение: "+ph.caption);
      el.innerHTML='<figure><img alt=""><figcaption></figcaption></figure><button type="button" class="mz-pvx" aria-label="Закрыть">✕</button>';const im=el.querySelector("img");im.src=ph.src;im.alt=ph.caption;el.querySelector("figcaption").textContent=ph.caption;
      el.addEventListener("click",ev=>{if(ev.target===el||ev.target.closest(".mz-pvx"))pvClose()});el.addEventListener("keydown",ev=>{if(ev.key==="Escape"||ev.key==="Tab"){ev.preventDefault();if(ev.key==="Escape")pvClose()}ev.stopPropagation()});el.addEventListener("keyup",ev=>ev.stopPropagation());
      (FS&&FS.mode?wrap:document.body).appendChild(el);pvEl=el;try{el.querySelector(".mz-pvx").focus({preventScroll:true})}catch(e){}}
    stopFns.push(()=>{pvClose();PHOTOS.forEach(ph=>{if(ph.tex)ph.tex.dispose();ph.mat.dispose();ph.mesh.geometry.dispose()})});
    tmpGeo.forEach(g=>g.dispose());
    stopFns.push(()=>{PR.forEach(p=>[...p.core,...p.extra].forEach(m=>m.geometry.dispose()));Object.values(PROPS.M).forEach(m=>m.dispose());Object.values(PROPS.CM).forEach(m=>m.dispose());Object.values(PROPS.G).forEach(g=>g.dispose());PROPS.atlasTex.dispose()});
    /* видимость: текущий зал и соседние (дальше обстановку прячет туман); в облегчённом режиме — только текущий зал и без мелочей. Мигание индикаторов и огоньков свечей */
    let propHall=-9,propLite=null;
    function stepProps(hi,t,dt){if(hi!==propHall||lite!==propLite){propHall=hi;propLite=lite;PR.forEach(p=>{const near_=seen(p.hi,hi),same=p.hi===hi;p.core.forEach(m=>m.visible=lite?(same||LINKS.has(p.hi+"-"+hi)||(near_&&(HALLZ[p.hi].branch==="r"||p.hi===IC))):near_);p.extra.forEach(m=>m.visible=near_&&!lite)});
        /* «База»: её стены и пол рисуются, только когда посетитель в ней или в «Квартирах» */
        const bv=hi===BASE_HALL||hi===IB||hi===IB2;baseSurf.forEach(m=>m.visible=bv);
        /* этап 10: «База Б» — только из «А» и «Б» */
        const bv2=hi===IB||hi===IB2;base2Surf.forEach(m=>m.visible=bv2);EMB.forEach(e=>e.mesh.visible=e.hi===BASE_HALL||(e.hi===IB2?bv2:bv));
        /* этап 9: пол коридора — из «Квартир», коридора и квартир; пол комнаты — из неё, коридора и соседних комнат */
        BR.surf.forEach(e=>e.m.visible=seen(e.hi,hi))}
      if(reduce)return;stepProps.acc=(stepProps.acc||0)+dt;if(stepProps.acc<(lite?.5:.12))return;stepProps.acc=0;
      PR.forEach(p=>{if(!p.blink||!seen(p.hi,hi))return;const ca=p.blink.mesh.geometry.attributes.color;let ch=false;
        p.blink.items.forEach(it=>{const fl=it.blink==="flame";if(!fl&&Math.random()>.18)return;const k=fl?.72+Math.random()*.38:(Math.random()<.7?it.em:it.em*.18);
          for(let i=0;i<it.vn;i++){const j=(it.v0+i)*3;ca.array[j]=it.c.r*k;ca.array[j+1]=it.c.g*k;ca.array[j+2]=it.c.b*k}ch=true});if(ch)ca.needsUpdate=true})}

    /* этап 6: ниша с мишенями — цвета групп перетекают по кругу (зелёный → красный → синий → белый); при «меньше движения» и в облегчённом режиме — неподвижно */
    const NPAL=[0x37F07A,0xFF3B5C,0x3A6BFF,0xF2F5FF].map(c=>new T.Color(c)),NOFF={nT:0,nC:3,nM:1,nW:0},NSTAT={nT:0x37F07A,nC:0xF2F5FF,nM:0x37F07A,nW:0x37F07A};
    let nicheStatic=null;
    function stepNiche(t,hi){if(hi!==BASE_HALL&&hi!==IB)return;const st=reduce||lite;
      if(st){if(nicheStatic!==true){nicheStatic=true;Object.keys(NOFF).forEach(n=>PROPS.CM[n].color.setHex(NSTAT[n]))}return}nicheStatic=false;
      const ph=t/1.8;Object.keys(NOFF).forEach(n=>{const f=ph+NOFF[n]*.5,i=Math.floor(f),a=ss(.7,1,f-i);PROPS.CM[n].color.copy(NPAL[(i+NOFF[n])%4]).lerp(NPAL[(i+1+NOFF[n])%4],a)})}

    /* этап 10: огоньки башен «А» и «Б» мигают поочерёдно двумя группами; при «меньше движения» и в облегчённом режиме — горят ровно */
    let towerStatic=null;const TW=new T.Color(1,1,1),TD=new T.Color(.16,.16,.18);
    function stepTower(t,hi){if(hi!==IB&&hi!==IB2)return;const st=reduce||lite;
      if(st){if(towerStatic!==true){towerStatic=true;["tA1","tA2","tB1","tB2"].forEach(n=>PROPS.CM[n].color.copy(TW))}return}towerStatic=false;
      const k=.5+.5*Math.sin(t*4.2);PROPS.CM.tA1.color.copy(TD).lerp(TW,k);PROPS.CM.tA2.color.copy(TD).lerp(TW,1-k);PROPS.CM.tB1.color.copy(TD).lerp(TW,1-k);PROPS.CM.tB2.color.copy(TD).lerp(TW,k)}

    /* стоят и дышат; ближе нескольких метров — поворачивают голову (и, если нужно, корпус) к посетителю.
       Видимы только в своём и соседних залах; в облегчённом режиме следят взглядом только вблизи */
    /* этап 50: у двойников — свои привычки. Маршрут — точки (смещения от своего места) и что делать на месте:
       look — смотреть на стену/витрину, think — опустить голову, talk — говорить (рядом с другим двойником — к нему лицом), wave — помахать.
       Ходят шагом; если посетитель ближе 2,2 м — останавливаются и смотрят на него; упёрлись — идут к следующей точке */
    function dblBeh(k,x,z){const DBEH_={v1:[[0,0,"look",6],[0,-2.4,"talk",4],["c",1.5,-1.2,"wave",3]],v2:[[0,0,"think",7],[0,2.2,"look",5],["c",1.2,1,"look",3]],
      team:[[0,0,"talk",6],["c",1.5,-1.5,"look",5],["c",.8,1.6,"wave",3]],vm:[[0,0,"look",6],[0,-2.5,"look",5],[0,2,"think",5]],
      father:[[0,0,"think",7],["c",1.4,0,"look",6],["c",1,-2,"look",5]],vv:[[0,0,"look",7],[0,-2.9,"talk",9],["c",.8,-1.2,"wave",2]],
      vl:[[0,0,"think",7],[0,2.9,"talk",9],["c",.8,1.2,"look",3]],ncopy:[[0,0,"look",5],["c",1.2,1.4,"look",4],[0,2.4,"think",5]],vn:[[0,0,"think",6],[0,-2.2,"look",6]],mcopy:[[0,0,"look",6],["c",1.3,1.2,"think",5],[0,-1.6,"look",5]]};const r=DBEH_[k];if(!r)return null;const sx=x>0?-1:1;
      return{pts:r.map(p=>p[0]==="c"?[x+sx*p[1],z+p[2],p[3],p[4]]:[x+p[0],z+p[1],p[2],p[3]]),i:0,t:2+Math.random()*3,mv:false,stuck:0,sp:0}}
    canvas.__mz.npcs=()=>NPC.map(n=>[n.k,+n.x.toFixed(2),+n.z.toFixed(2),n.beh?(n.beh.mv?"mv":n.beh.act):null,+n.g.rotation.y.toFixed(2),n.g.userData.av?n.g.userData.av.cur:"-",n.hi,n.g.visible]);
    const STOOP=.12;/* этап 52: отец сутулится и ходит медленнее */
    function dblWalk(n,dt,pd){const B=n.beh;if(!B)return 0;if(pd<2.2){B.sp=0;return 0}
      const p=B.pts[B.i];if(!B.mv){B.t-=dt;if(B.t<=0){B.i=(B.i+1)%B.pts.length;B.mv=true;B.stuck=0}return 0}
      const dx=p[0]-n.x,dz=p[1]-n.z,d=Math.hypot(dx,dz);if(d<.08){B.mv=false;B.t=p[3]*(.8+Math.random()*.5);B.act=p[2];return 0}
      const v=n.k==="father"?.55:.85;/* этап 58: сначала развернуться к цели, потом идти — без хода боком и спиной вперёд */const wa=Math.atan2(-dx,-dz),ad=angDiff(n.g.rotation.y,wa);if(Math.abs(ad)>.45){n.g.rotation.y+=ad*(1-Math.exp(-dt*5));n.rest=n.g.rotation.y;B.act=null;return .35}const st=Math.min(d,v*dt),nx=n.x+dx/d*st,nz=n.z+dz/d*st;const b=typeof FIGHT!=="undefined"&&FIGHT.dblBlk?FIGHT.dblBlk(n):null;const sv=b?b[4]:0;if(b)b[4]=-1;
      const ok=canStand(nx,nz)&&Math.hypot(P.x-nx,P.z-nz)>.8;if(b)b[4]=sv;
      if(ok){n.x=nx;n.z=nz;if(b){b[0]=n.x-.3;b[1]=n.x+.3;b[2]=n.z-.3;b[3]=n.z+.3;if(n.blk0)n.blk0=b.slice()}n.g.position.set(n.x,0,n.z);if(n.g.userData.hb){n.g.userData.hb.x=n.x;n.g.userData.hb.z=n.z}
        n.g.rotation.y+=angDiff(n.g.rotation.y,Math.atan2(-dx,-dz))*(1-Math.exp(-dt*6));n.rest=n.g.rotation.y;B.act=null;return v}
      B.stuck+=dt;if(B.stuck>1.5){B.mv=false;B.t=.5}return 0}
    function stepDbl(dt,t,hi){const trackR=lite?3:6,kh=1-Math.exp(-dt*5);
      NPC.forEach(n=>{const dx=P.x-n.x,dz=P.z-n.z,d=Math.hypot(dx,dz),vis=adj(n.hi,hi)&&d<26;n.g.visible=vis;if(!vis)return;
        const same=n.hi===hi;
        if(!reduce){const b=Math.sin(t*1.5+n.ph);n.body.position.y=b*.01;n.body.scale.set(1+b*.006,1,1+b*.006);n.mk.position.y=1.92+Math.sin(t*2+n.ph)*.04;n.mk.rotation.y=t*1.1+n.ph}
        let hy=0;if(typeof FIGHT!=="undefined"&&FIGHT.dblBusy(n)){n.head.rotation.y*=.9;return}
        const sp=reduce?0:dblWalk(n,dt,same?d:99),B=n.beh,act=B&&!B.mv?B.act:null;
        if(sp>0){if(!n.g.userData.av){const w=Math.sin(t*8+n.ph);n.body.rotation.z=w*.05;n.body.position.y=Math.abs(w)*.03}}else if(n.body.rotation.z)n.body.rotation.z*=.8;
        if(sp>0){}else if(same&&d<trackR&&d>.2){const want=Math.atan2(-dx,-dz),rel=angDiff(n.g.rotation.y,want);hy=Math.max(-.9,Math.min(.9,rel));
          if(Math.abs(rel)>.75||d<2.2)n.g.rotation.y+=angDiff(n.g.rotation.y,want)*(1-Math.exp(-dt*1.6))}
        else{let r=n.rest;if(act==="talk"){const o=NPC.find(q=>q!==n&&q.hi===n.hi&&Math.hypot(q.x-n.x,q.z-n.z)<3.2);if(o)r=Math.atan2(-(o.x-n.x),-(o.z-n.z))}else if(act==="look"&&B)r=n.x>0?-Math.PI/2:Math.PI/2;n.g.rotation.y+=angDiff(n.g.rotation.y,r)*(1-Math.exp(-dt*1.5))}
        if(act==="think"&&!(same&&d<2.2))n.head.rotation.x+=(.45-n.head.rotation.x)*kh;else n.head.rotation.x*=.9;
        n.head.rotation.y+=(hy-n.head.rotation.y)*kh;avStep(n.g,dt,sp,false,act==="wave"&&B.t>.5?"wave":null,false,(same&&d<4.5)||act==="talk",n.head.rotation.y);
        
        const lv=same&&d<7;n.lab.visible=lv;if(lv)n.lab.material.opacity=Math.max(0,Math.min(1,(7-d)/2))})}

    /* ---------- этап 2: воздух залов, лампы, найденное, подсветка, карта, название зала ---------- */
    /* воздух: полусферный и рассеянный свет и туман плавно перетекают у проёмов (±2,5 м) и после телепорта */
    const ATG=HALLZ.map(h=>{const A=AIR[h.k];return{sky:new T.Color(A.sky),gnd:new T.Color(A.gnd),hi:A.hi,amb:new T.Color(A.amb),ai:A.ai,fog:new T.Color(A.fog),fn:A.fn,ff:A.ff}});
    const cloneAir=a=>({sky:a.sky.clone(),gnd:a.gnd.clone(),hi:a.hi,amb:a.amb.clone(),ai:a.ai,fog:a.fog.clone(),fn:a.fn,ff:a.ff});
    const AC=cloneAir(ATG[0]),TG=cloneAir(ATG[0]);let airSnap=true;
    /* переход у проёма: i — где посетитель, j — соседнее пространство, t — доля соседнего (0…0,5). Боковой проём в «Базу» — по x, затухает вдоль стены */
    function blendAt(xx,zz){const i=hallAt(zz,xx),h=HALLZ[i];let j=i,t=0;const B=2.5,bz=1-ss(BASE.DW,BASE.DW+1.6,Math.abs(zz-BASE.DZ));
      if(WORLD){}else if(i===IB){const d=xx-BASE.xm;if(d<B&&bz>0){j=BASE_HALL;t=.5*(1-d/B)*bz}}
      else if(i<NH){if(i<NH-1&&zz-h.z1<B){j=i+1;t=.5*(1-(zz-h.z1)/B)}else if(i>0&&h.z0-zz<B){j=i-1;t=.5*(1-(h.z0-zz)/B)}
        if(i===BASE_HALL&&bz>0){const d=BASE.xm-xx;if(d<B){const tb=.5*(1-d/B)*bz;if(tb>t){j=IB;t=tb}}}}
      /* этап 9: проёмы ветки (коридор у «Квартир», двери квартир) — тот же переход, затухает вдоль стены */
      for(let q=0;q<PORT.length;q++){const p=PORT[q];if(p.a!==i&&p.b!==i)continue;const d=Math.abs((p.ax==="x"?xx:zz)-p.at),al=Math.abs((p.ax==="x"?zz:xx)-p.c);
        if(d<B){const tb=.5*(1-d/B)*(1-ss(p.w,p.w+1.6,al));if(tb>t){j=p.a===i?p.b:p.a;t=tb}}}
      blendAt.r={i,j,t:Math.max(0,Math.min(1,t))};return blendAt.r}
    function airTarget(xx,zz){const {i,j,t}=blendAt(xx,zz);
      const a=ATG[i],b=ATG[j];["sky","gnd","amb","fog"].forEach(c=>TG[c].copy(a[c]).lerp(b[c],t));["hi","ai","fn","ff"].forEach(c=>TG[c]=a[c]+(b[c]-a[c])*t);
      /* этап 7: в «Красоте» за галереей — холодный яркий воздух супермаркета */
      if(false&&i===KRI){const u=ss(HALLZ[i].z0-29,HALLZ[i].z0-37,zz);if(u>0){["sky","gnd","amb","fog"].forEach(c=>TG[c].lerp(MKT[c],u));["hi","ai","fn","ff"].forEach(c=>TG[c]+=(MKT[c]-TG[c])*u)}}}
    const KRI=HALLZ.findIndex(h=>h.k==="kr"),MKT={sky:new T.Color(0xF4F8FF),gnd:new T.Color(0x8A9098),hi:.9,amb:new T.Color(0xEEF4FF),ai:.28,fog:new T.Color(0xDFE6EC),fn:16,ff:95};
    function stepAir(dt){airTarget(P.x,P.z);const k=airSnap?1:1-Math.exp(-dt*3);airSnap=false;
      ["sky","gnd","amb","fog"].forEach(c=>AC[c].lerp(TG[c],k));["hi","ai","fn","ff"].forEach(c=>AC[c]+=(TG[c]-AC[c])*k);
      hemi.color.copy(AC.sky);hemi.groundColor.copy(AC.gnd);hemi.intensity=AC.hi;amb.color.copy(AC.amb);amb.intensity=AC.ai;
      S.fog.color.copy(AC.fog);S.fog.near=AC.fn;S.fog.far=AC.ff;S.background.copy(AC.fog)}
    /* три лампы для экспонатов и фигур: у ближайших светильников; третья гаснет, пока её не сменит четвёртая — без скачков */
    const FX=[];HALLZ.forEach(h=>h.pools.forEach(p=>FX.push({x:p.x,z:p.z,y:h.H-.6,c:new T.Color(p.lc||AIR[h.k].lc),li:AIR[h.k].li*Math.min(1,p.w),dist:h.tall?20:14})));
    const fxd=FX.map((f,i)=>[0,i]);
    function stepLights(){fxd.forEach(e=>{const f=FX[e[1]];e[0]=Math.hypot(f.x-P.x,f.z-P.z)});fxd.sort((a,b)=>a[0]-b[0]);const d4=fxd[3]?fxd[3][0]:fxd[fxd.length-1][0]+5;
      lights.forEach((l,k)=>{const e=fxd[k];if(!e){l.intensity=0;return}const f=FX[e[1]];l.position.set(f.x,f.y,f.z);l.color.copy(f.c);l.distance=f.dist;l.intensity=f.li*Math.max(0,Math.min(1,(d4-e[0])/2.5))})}

    /* найденное: счётчик, отметки на табличках, бледные кольца у просмотренных предметов */
    const foundEl=hud.querySelector(".mz-found"),fc={n:0,h:{}};
    function countFound(){fc.n=foundS.size;fc.h={};foundS.forEach(id=>{const k=OBJ_H[id];fc.h[k]=(fc.h[k]||0)+1})}
    function updFound(){if(WORLD){foundEl.hidden=true;return}countFound();const k=HALLZ[Math.max(0,lastHall)].k;
      foundEl.title="Счётчик — предметы, которые стоят в 3D-залах. Полный каталог записей больше: он на странице этажа.";foundEl.innerHTML=`<b>Найдено ${fc.n} из ${opt.objs.length} в 3D</b>`+(HALLZ[Math.max(0,lastHall)].side?"":`<span class="mz-fh"> · в зале ${fc.h[k]||0} из ${TOT[k]||0}</span>`)}
    const bb=new T.Box3(),bc=new T.Vector3(),bs=new T.Vector3();
    function hb(o){if(!o.userData.hb){bb.setFromObject(o);bb.getCenter(bc);bb.getSize(bs);const b={x:bc.x,z:bc.z,top:bb.max.y,r:Math.max(.42,Math.min(1.1,Math.max(bs.x,bs.z)/2+.12))};
        if(bs.z<.15&&bs.x>.3){b.z+=.55;b.r=Math.min(b.r,.7)}else if(bs.x<.15&&bs.z>.3){b.x+=b.x>0?-.55:.55;b.r=Math.min(b.r,.7)}o.userData.hb=b}return o.userData.hb}
    const seenIM=new T.InstancedMesh(new T.RingGeometry(.5,.54,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xFFFFFF,transparent:true,opacity:.34,depthWrite:false}),Math.max(1,clickable.length)+64);
    seenIM.count=0;seenIM.frustumCulled=false;seenIM.renderOrder=1;S.add(seenIM);
    const m4=new T.Matrix4();
    function updSeen(){let n=0;const done=new Set();clickable.forEach(o=>{const id=o.userData.id;if(!id||o.userData.go||!foundS.has(id)||done.has(id))return;done.add(id);const b=hb(o);m4.makeScale(b.r/.52,1,b.r/.52).setPosition(b.x,.018,b.z);seenIM.setMatrixAt(n++,m4)});
      seenIM.count=n;seenIM.instanceMatrix.needsUpdate=true}
    function markFound(id){if(!OBJ_IDS.has(id)||foundS.has(id))return false;foundS.add(id);
      try{localStorage.setItem("cv2_mz_found",JSON.stringify([...foundS]))}catch(e){}
      const pq=plaques[id];if(pq){drawPlaque(pq.c,pq.name,pq.sub,true);pq.t.needsUpdate=true}
      updFound();updSeen();mapDirty=true;return true}

    /* подсветка ближайшего предмета: красное кольцо на полу и маркер над предметом — всегда один */
    const hlRing=new T.Mesh(new T.RingGeometry(.6,.7,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:ACC,transparent:true,opacity:.9,depthWrite:false,fog:false}));
    const hlMark=new T.Mesh(new T.ConeGeometry(.075,.17,4),new T.MeshBasicMaterial({color:ACC,fog:false}));hlMark.rotation.x=Math.PI;
    hlRing.visible=hlMark.visible=false;hlRing.renderOrder=2;S.add(hlRing,hlMark);
    const HLP={t:0,p:null};
    function stepHL(t){const o=nearObj;if(!o){const nw=performance.now();if(HOLD.on||LB){HLP.p=null}else if(nw-HLP.t>160){HLP.t=nw;let p_=null;const it=looseNear();if(it){const b_=new T.Box3().setFromObject(it.g);p_={x:it.g.position.x,y:b_.min.y,z:it.g.position.z}}else{try{p_=propTake(true)||meshTake(true)}catch(e){p_=null}}HLP.p=p_}
        const p_=HLP.p;if(!p_){hlRing.visible=hlMark.visible=false;return}const ps=!reduce&&!lite?1+.06*Math.sin(t*4.2):1,gy=groundAt(p_.x,p_.z,p_.y+.05,0);hlRing.visible=hlMark.visible=true;hlRing.position.set(p_.x,gy+.02,p_.z);hlRing.scale.set(.55*ps,1,.55*ps);hlRing.material.opacity=.9;
        hlMark.position.set(p_.x,p_.y+.55+(reduce?0:Math.sin(t*3)*.05),p_.z);hlMark.rotation.y=reduce?0:t*1.5;return}const b=hb(o),pulse=!reduce&&!lite;
      const ps=pulse?1+.06*Math.sin(t*4.2):1;hlRing.visible=true;hlMark.visible=!o.userData.dbl;hlRing.position.set(b.x,.022,b.z);hlRing.scale.set(b.r/.6*ps,1,b.r/.6*ps);
      hlRing.material.opacity=pulse?.65+.3*(.5+.5*Math.sin(t*4.2)):.9;hlMark.position.set(b.x,Math.min(HALLZ[hallAt(b.z,b.x)].H-.3,b.top+.3+(pulse?Math.sin(t*3)*.05:0)),b.z);hlMark.rotation.y=pulse?t*1.5:0}

    /* название зала при входе: крупно и ненадолго; при «меньше движения» — без анимации */
    const titleEl=hud.querySelector(".mz-title");let titleT=0;stopFns.push(()=>clearTimeout(titleT));
    function showTitle(i){const h=HALLZ[i];titleEl.textContent="";const b=document.createElement("b"),sm=document.createElement("small");b.textContent=TN(h.k);
      if(WORLD){sm.textContent=h.world==="r"?(isHallRow(h.space)?"зал автора сайта"+(h.space.descr?" · "+String(h.space.descr).slice(0,120):""):"пространство посетителя · автор: "+(h.space.author||"посетитель")+(h.space.status!=="approved"?" · "+(W_ST[h.space.status]||h.space.status):"")):(MKW?"всё лежит так, как ты хотел":CLW?"вход для своих · до среды":WR.length?"пространства посетителей: "+WR.length:"здесь пока нет пространств");titleEl.append(b,sm);titleEl.classList.add("on");clearTimeout(titleT);titleT=setTimeout(()=>titleEl.classList.remove("on"),2600);return}
      sm.textContent=h.abr?"Зал автора сайта · вход из зала «"+HN(SPEC[h.par].k)+"»":h.branch?"Боковая ветка у «Квартир»":h.k==="wmk"?"за «Красотой» · всё лежит так, как ты хотел":h.k==="wcl"?"крыло клуба · вход для своих · до среды":h.k==="wbch"?"берег за крылом клуба · проект «Океан»":h.k==="wfight"?"из супермаркета · F — удар · R — блок · Q — бросок":h.k==="wtop"?"лифт из «Святилища» · над облаками":h.k==="wlc"?"из крыла клуба · впереди — первый зал":h.k==="wlib"?"шестигранные залы без конца · выход — кнопка «к выходу»":h.k==="wgh"?"у «Предметов» · за западной стеной — анфилада из 384 дней":h.k==="wgc"?"белые кубы дней · N — положить вещь":h.k==="wpal"?"комнаты близких · лифт — в южной стене":/^wpr\d+$/.test(h.k)?"портрет, вещи, голос, слова, альбом, свеча":h.side?"Боковой зал у «Предметов» · бегать, лазать, прыгать":`Зал ${i+1} из ${NH} · найдено ${fc.h[h.k]||0} из ${TOT[h.k]||0}`;titleEl.append(b,sm);
      /* этап 12: подпись автора из оформления зала */{const nt_=h.Q?(h.Q.s.hall&&h.Q.s.hall.note)||h.Q.s.descr:HS[h.k]&&HS[h.k].note;if(nt_){const nt=document.createElement("small");nt.className="mz-hsnote";nt.textContent=String(nt_).slice(0,300);titleEl.append(nt)}}titleEl.classList.add("on");clearTimeout(titleT);titleT=setTimeout(()=>titleEl.classList.remove("on"),2600)}

    /* мини-карта: сверху — окрестность в масштабе (вперёд по анфиладе — вправо), снизу — все девять залов; нажатие на зал переносит туда */
    const mapEl=hud.querySelector(".mz-map"),mapC=mapEl.querySelector("canvas"),mapT=mapEl.querySelector(".mz-map-t"),mg=mapC.getContext("2d");
    const MLH=64,MGAP=4,MSH=26,MSC=4,MBR=34,MTOT=MLH+MGAP+MSH+MBR;/* MBR — ряды ответвлений: «База Героев» под «Предметами», ветка квартир под «Квартирами» */let mapOpen=true,mapDirty=true,mapT0=0;
    const setMap=v=>{mapOpen=v;mapEl.dataset.mzOpen=v?"1":"0";mapT.setAttribute("aria-expanded",String(v));mapDirty=true};
    setMap(!coarse.matches&&lsGet("cv2_mz_map")!=="0");
    on(mapT,"click",()=>{setMap(!mapOpen);if(!coarse.matches)lsSet("cv2_mz_map",mapOpen?"1":"0")});
    const MAPC=HALLZ.map(h=>{const c=new T.Color(AIR[h.k].fog);return `rgba(${c.r*255|0},${c.g*255|0},${c.b*255|0},.38)`});
    let MP=null;const MP_={mcx:0,br:[0,0,0,0],bb:[]};
    function libMap(){const W=mapC.clientWidth||232,dpr=Math.min(2,window.devicePixelRatio||1),Hh=MTOT,g=mg,G=LB.G;if(!W)return;if(mapC.width!==Math.round(W*dpr)||mapC.height!==Math.round(Hh*dpr)){mapC.width=Math.round(W*dpr);mapC.height=Math.round(Hh*dpr);mapC.style.height=Hh+"px"}
      /* этап 22: карта библиотеки — только пройденные залы этого яруса и двери из них; непройденное за дверью — пунктир */
      g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle="#15110D";g.fillRect(0,0,W,Hh);const SC=4.8,MH=Hh-18,ox=W/2,oy=MH/2,mx=z=>ox+(P.z-LOZ-z)*SC,my=x=>oy+(x-(P.x-LOX))*SC,tn=Math.tan(Math.PI/6);
      g.save();g.beginPath();g.rect(0,0,W,MH);g.clip();
      const hexP=(cx,cz)=>{g.beginPath();for(let i=0;i<6;i++){const ex=cx+G.NX[i]*G.A,ez=cz+G.NZ[i]*G.A,ux=-G.NZ[i]*G.A*tn,uz=G.NX[i]*G.A*tn;if(!i)g.moveTo(mx(ez-uz),my(ex-ux));g.lineTo(mx(ez+uz),my(ex+ux))}g.closePath()};
      const todo=[];
      for(let dq=-4;dq<=4;dq++)for(let dr=-4;dr<=4;dr++){const q=LB.q+dq,r=LB.r+dr;if(!LB.seen.has(q+","+r+","+LB.L))continue;const cx=dq*G.E0[0]+dr*G.E1[0],cz=dq*G.E0[1]+dr*G.E1[1];if(Math.abs(mx(cz)-ox)>W/2+30||Math.abs(my(cx)-oy)>MH/2+30)continue;
        const cur=!dq&&!dr;hexP(cx,cz);g.fillStyle=cur?"rgba(224,58,30,.24)":G.dark(q,r,LB.L)?"rgba(255,255,255,.05)":"rgba(214,190,140,.16)";g.fill();
        for(let i=0;i<6;i++){const ex=cx+G.NX[i]*G.A,ez=cz+G.NZ[i]*G.A,ux=-G.NZ[i],uz=G.NX[i],hl=G.A*tn,door=G.isDoor(q,r,LB.L,i);g.strokeStyle=cur?"#E8A08E":"rgba(255,255,255,.5)";g.lineWidth=cur?1.5:1;
          const seg=(s0,s1)=>{g.beginPath();g.moveTo(mx(ez+uz*s0),my(ex+ux*s0));g.lineTo(mx(ez+uz*s1),my(ex+ux*s1));g.stroke()};
          if(door){seg(-hl,-G.DW/2-.25);seg(G.DW/2+.25,hl);const q2=q+G.DQ[i][0],r2=r+G.DQ[i][1];if(!LB.seen.has(q2+","+r2+","+LB.L))todo.push([cx+G.NX[i]*2*G.A,cz+G.NZ[i]*2*G.A])}else seg(-hl,hl)}
        g.fillStyle="#9A7A42";g.beginPath();g.arc(mx(cz+G.SZ),my(cx+G.SX),2.6,0,7);g.fill();g.fillStyle="rgba(0,0,0,.5)";g.beginPath();g.arc(mx(cz),my(cx),G.SH*SC*.8,0,7);g.fill()}
      g.setLineDash([3,3]);g.strokeStyle="rgba(255,255,255,.22)";g.lineWidth=1;todo.forEach(([cx,cz])=>{hexP(cx,cz);g.stroke()});g.setLineDash([]);
      PEERS.forEach(p=>{const x=mx(p.z),y=my(p.x);g.fillStyle=p.color||"#8AB";g.beginPath();g.arc(x,y,3,0,7);g.fill()});
      {const x=ox,y=oy,c=Math.cos(P.yaw),sn=-Math.sin(P.yaw),px=-sn,py=c;g.fillStyle="#FFFFFF";g.strokeStyle="#0E1013";g.lineWidth=1.2;g.beginPath();g.moveTo(x+c*6.5,y+sn*6.5);g.lineTo(x-c*4+px*4,y-sn*4+py*4);g.lineTo(x-c*2,y-sn*2);g.lineTo(x-c*4-px*4,y-sn*4-py*4);g.closePath();g.fill();g.stroke()}
      g.restore();
      g.fillStyle="#0E0B08";g.fillRect(0,MH,W,18);g.fillStyle="#CFC6B4";g.font="11px ui-monospace,Menlo,monospace";g.textBaseline="middle";g.textAlign="left";g.fillText("ярус "+LB.L+" · зал "+LB.q+", "+LB.r,8,MH+9);g.textAlign="left";g.textBaseline="alphabetic";mapDirty=false}
    function drawMap(){if(LB){libMap();return}const hk_=EZ?(HALLZ[hallAt(P.z,P.x)]||{}).k:"";if(MKW||hk_==="wmk"){mkMap();return}if(CLW||hk_==="wcl"||hk_==="wbch"){clMap();return}if(WORLD){drawMapW();return}if(MPX!==drawMap.mpx){drawMap.mpx=MPX;MP=null}const W=mapC.clientWidth||232,dpr=Math.min(2,window.devicePixelRatio||1),g=mg;if(!W)return;
      if(mapC.width!==Math.round(W*dpr)||mapC.height!==Math.round(MTOT*dpr)){mapC.width=Math.round(W*dpr);mapC.height=Math.round(MTOT*dpr)}
      if(!MP)MP=clickable.filter(o=>o.userData.id&&!o.userData.go).map(o=>({o,b:hb(o),id:o.userData.id}));
      /* в «Базе» окрестность сдвигается поперёк, чтобы зал был виден целиком */
      const mcx=lastHall===IB||lastHall===IB2?Math.max(15,Math.min(40,P.x)):HALLZ[Math.max(0,lastHall)].abr?HALLZ[lastHall].cx:HALLZ[Math.max(0,lastHall)].branch?(CORR.x0+CORR.x1)/2:0;MP_.mcx=mcx;
      g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,MTOT);const ox=W*.42,mx=zz=>ox+(P.z-zz)*MSC,my=x=>MLH/2+(x-mcx)*MSC;
      g.save();g.beginPath();g.rect(0,0,W,MLH);g.clip();
      HALLZ.forEach((h,i)=>{if(h.side)return;const x0=mx(h.z0),x1=mx(h.z1);if(x1<-2||x0>W+2)return;const cur=i===lastHall,ya=my(-HW),yb=my(HW);g.fillStyle=cur?"rgba(224,58,30,.26)":MAPC[i];g.fillRect(x0,ya,x1-x0,yb-ya);
        g.strokeStyle=cur?"#E03A1E":"rgba(255,255,255,.4)";g.lineWidth=cur?1.6:1;g.beginPath();
        if(i===0){const c0=mx(CORR.DZ+CORR.DW),c1=mx(CORR.DZ-CORR.DW);g.moveTo(x0,ya+.5);g.lineTo(c0,ya+.5);g.moveTo(c1,ya+.5);g.lineTo(x1,ya+.5)}else{g.moveTo(x0,ya+.5);g.lineTo(x1,ya+.5)}
        if(i===BASE_HALL){const d0=mx(BASE.DZ+BASE.DW),d1=mx(BASE.DZ-BASE.DW);g.moveTo(x0,yb-.5);g.lineTo(d0,yb-.5);g.moveTo(d1,yb-.5);g.lineTo(x1,yb-.5)}else{g.moveTo(x0,yb-.5);g.lineTo(x1,yb-.5)}
        [x0,x1].forEach(xx=>{g.moveTo(xx,ya);g.lineTo(xx,my(-1.5));g.moveTo(xx,my(1.5));g.lineTo(xx,yb)});g.stroke()});
      {const h=HALLZ[IB],x0=mx(h.z0),x1=mx(h.z1),ya=my(h.x0),yb=my(h.x1),cur=lastHall===IB;g.fillStyle=cur?"rgba(224,58,30,.26)":MAPC[IB];g.fillRect(x0,ya,x1-x0,yb-ya);
        g.strokeStyle=cur?"#E03A1E":"rgba(255,255,255,.4)";g.lineWidth=cur?1.6:1;g.strokeRect(x0+.5,ya+.5,x1-x0-1,yb-ya-1);
        const d0=mx(BASE.DZ+BASE.DW),d1=mx(BASE.DZ-BASE.DW);g.fillStyle=cur?"rgba(224,58,30,.5)":"rgba(255,255,255,.55)";g.fillRect(d0,my(HW)-1,d1-d0,my(h.x0)-my(HW)+2);
        if(!cur&&yb>MLH){g.fillStyle="#FFFFFF";g.beginPath();const cx_=(d0+d1)/2;g.moveTo(cx_-4,MLH-7);g.lineTo(cx_+4,MLH-7);g.lineTo(cx_,MLH-2);g.closePath();g.fill()}}
      /* этап 10: «База Б» за восточной стеной «А», проём между ними */
      {const h=HALLZ[IB2],x0=mx(h.z0),x1=mx(h.z1),ya=my(h.x0),yb=my(h.x1),cur=lastHall===IB2;if(ya<MLH+2){g.fillStyle=cur?"rgba(224,58,30,.26)":MAPC[IB2];g.fillRect(x0,ya,x1-x0,yb-ya);
        g.strokeStyle=cur?"#E03A1E":"rgba(255,255,255,.4)";g.lineWidth=cur?1.6:1;g.strokeRect(x0+.5,ya+.5,x1-x0-1,yb-ya-1);
        const d0=mx(BASE2.DZ+BASE2.DW),d1=mx(BASE2.DZ-BASE2.DW);g.fillStyle=cur?"rgba(224,58,30,.5)":"rgba(255,255,255,.55)";g.fillRect(d0,my(BASE.x1)-1,d1-d0,my(h.x0)-my(BASE.x1)+2)}}
      /* этап 9: ветка — коридор и комнаты квартир (видна, когда окрестность до неё дотягивается) */
      HALLZ.forEach((h,i)=>{if(!h.branch)return;const xa=mx(h.z0),xb=mx(h.z1),ya=my(h.x0),yb=my(h.x1);if(yb<-2||ya>MLH+2||xb<-2||xa>W+2)return;const cur=i===lastHall;
        g.fillStyle=cur?"rgba(224,58,30,.26)":MAPC[i];g.fillRect(xa,ya,xb-xa,yb-ya);g.strokeStyle=cur?"#E03A1E":"rgba(255,255,255,.4)";g.lineWidth=cur?1.6:1;g.strokeRect(xa+.5,ya+.5,xb-xa-1,yb-ya-1)});
      MP.forEach(m=>{const x=mx(m.b.z),y=my(m.b.x);if(x<-3||x>W+3)return;g.fillStyle=m.o===nearObj?"#E03A1E":foundS.has(m.id)?"#FFFFFF":"rgba(255,255,255,.4)";g.fillRect(x-1.6,y-1.6,3.2,3.2)});
      const dia=(x,y,s,fill)=>{g.fillStyle=fill;g.strokeStyle="#0E1013";g.lineWidth=1;g.beginPath();g.moveTo(x,y-s);g.lineTo(x+s,y);g.lineTo(x,y+s);g.lineTo(x-s,y);g.closePath();g.fill();g.stroke()};
      NPC.forEach(n=>{const x=mx(n.z),y=my(n.x);if(x<-5||x>W+5)return;dia(x,y,4,n.g===nearObj?"#E03A1E":"#7FE3CC")});
      const others=PEERS;
      others.forEach(p=>{const x=mx(p.z),y=my(p.x);if(x<-3||x>W+3)return;g.fillStyle=p.color||"#8AB";g.beginPath();g.arc(x,y,3,0,7);g.fill();g.strokeStyle="rgba(0,0,0,.6)";g.lineWidth=1;g.stroke()});
      {const x=mx(P.z),y=my(P.x),c=Math.cos(P.yaw),sn=-Math.sin(P.yaw),px=-sn,py=c;g.fillStyle="#FFFFFF";g.strokeStyle="#0E1013";g.lineWidth=1.2;g.beginPath();
        g.moveTo(x+c*6.5,y+sn*6.5);g.lineTo(x-c*4+px*4,y-sn*4+py*4);g.lineTo(x-c*2,y-sn*2);g.lineTo(x-c*4-px*4,y-sn*4-py*4);g.closePath();g.fill();g.stroke()}
      g.restore();
      const y0=MLH+MGAP,cw=W/NH;g.font="600 10px ui-monospace, monospace";g.textAlign="center";g.textBaseline="middle";
      HALLZ.forEach((h,i)=>{if(h.side)return;const x=i*cw,cur=i===lastHall;g.fillStyle=cur?"#E03A1E":MAPC[i];g.fillRect(x+1,y0,cw-2,MSH);g.fillStyle=cur?"#FFFFFF":"rgba(255,255,255,.85)";g.fillText(String(i+1),x+cw/2,y0+MSH/2-3);
        const fr=(fc.h[h.k]||0)/Math.max(1,TOT[h.k]||1);g.fillStyle="rgba(255,255,255,.22)";g.fillRect(x+3,y0+MSH-5,cw-6,2.5);g.fillStyle=cur?"#FFFFFF":"#E9EDF0";g.fillRect(x+3,y0+MSH-5,(cw-6)*fr,2.5)});
      /* ряд ответвлений: «База Героев» — плашки под «Предметами» (этап 11), соединены с её клеткой; ветка «Квартир» — второй ряд под «Квартирами» */
      {const by=y0+MSH+3,by2=by+16,cur=lastHall===IB,bx0=Math.min(W-90,BASE_HALL*cw+1),lx=BASE_HALL*cw+cw*.5;g.strokeStyle="rgba(255,255,255,.55)";g.lineWidth=1;g.beginPath();if(!NOBASE){g.moveTo(lx,y0+MSH);g.lineTo(lx,by)}g.moveTo(cw*.5,y0+MSH);g.lineTo(cw*.5,by2);g.stroke();
        g.font="600 9.5px ui-monospace, monospace";g.textAlign="left";
        if(NOBASE){MP_.br=[0,0,0,0];MP_.br2=[-3,by,0,12]}else{const bw1=Math.min(W-2,g.measureText("↳ База А").width+16);g.fillStyle=cur?"#E03A1E":MAPC[IB];g.fillRect(bx0,by,bw1,12);g.fillStyle=cur?"#FFFFFF":"rgba(255,255,255,.9)";g.fillText("↳ База А",bx0+4,by+6.5);MP_.br=[bx0,by,bw1,12];
        {const c2=lastHall===IB2,bx2=bx0+bw1+4,bw2=Math.min(W-bx2-1,g.measureText("↳ База Б").width+12);g.fillStyle=c2?"#E03A1E":MAPC[IB2];g.fillRect(bx2,by,bw2,12);g.fillStyle=c2?"#FFFFFF":"rgba(255,255,255,.9)";g.fillText("↳ База Б",bx2+5,by+6.5);MP_.br2=[bx2,by,bw2,12]}}
        /* этап 9/10/11: плашки ветки — «↳ Коридор», «↳ Кв. N» — потоком во втором ряду; не поместились — в первом, после «Базы» */
        MP_.bb=[];let bx=1,ry=by2;BRI.forEach(i=>{const h=HALLZ[i];let lb="↳ "+(i===IC?"Коридор":h.short),tw=Math.min(W-2,g.measureText(lb).width+10);
          /* не помещается целиком — подпись с многоточием, если остаётся хотя бы 44 px; иначе — в первый ряд после «Базы» */
          const fit=()=>{const av=W-1-bx;if(bx+tw>W&&av>=44){while(lb.length>3&&g.measureText(lb+"…").width+10>av)lb=lb.slice(0,-1);lb+="…";tw=g.measureText(lb).width+10}};fit();
          if(bx+tw>W&&ry===by2){bx=MP_.br2[0]+MP_.br2[2]+3;ry=by;lb="↳ "+(i===IC?"Коридор":h.short);tw=Math.min(W-2,g.measureText(lb).width+10);fit()}if(bx+tw>W)return;const cu=i===lastHall;
          g.fillStyle=cu?"#E03A1E":MAPC[i];g.fillRect(bx,ry,tw,12);g.fillStyle=cu?"#FFFFFF":"rgba(255,255,255,.9)";g.fillText(lb,bx+5,ry+6.5);MP_.bb.push([bx,ry,tw,12,i]);bx+=tw+3})}
      const cell=(zz,xx)=>{const i=hallAt(zz,xx),h=HALLZ[i];const bq=h.branch&&MP_.bb.find(q=>q[4]===i);if(bq)return[bq[0]+bq[2]*(.2+.6*Math.max(0,Math.min(1,(xx-h.x0)/(h.x1-h.x0)))),bq[1]+bq[3]*.5];if(i===IB||i===IB2){const b=i===IB?MP_.br:MP_.br2;return[b[0]+b[2]*(.55+.42*Math.max(0,Math.min(1,(xx-h.x0)/(h.x1-h.x0)))),b[1]+(b[3])*Math.max(.15,Math.min(.85,(h.z0-zz)/h.D))]}return[i*cw+1+(cw-2)*Math.max(0,Math.min(1,(h.z0-zz)/h.D)),y0+MSH/2+((xx+HW)/(2*HW)-.5)*(MSH-8)]};
      NPC.forEach(n=>{const[x,y]=cell(n.z,n.x);dia(x,y,2.4,"#7FE3CC")});
      others.forEach(p=>{const[x,y]=cell(p.z,p.x);g.fillStyle=p.color||"#8AB";g.beginPath();g.arc(x,y,2.2,0,7);g.fill()});
      {const[x,y]=cell(P.z,P.x);g.fillStyle="#FFFFFF";g.strokeStyle="#0E1013";g.beginPath();g.arc(x,y,2.8,0,7);g.fill();g.stroke()}
      mapDirty=false}
    on(mapC,"pointerdown",ev=>ev.stopPropagation());
    on(mapC,"click",ev=>{if(LB||MKW||CLW)return;if(WORLD){mapClickW(ev);return}const rc=mapC.getBoundingClientRect();if(!rc.width)return;const x=(ev.clientX-rc.left)*(mapC.clientWidth/rc.width),y=(ev.clientY-rc.top)*(MTOT/rc.height),W=mapC.clientWidth;let i=-1;
      if(y>=MLH+MGAP+MSH+1){const row1=y<MP_.br[1]+MP_.br[3]+2;if(row1&&x>=MP_.br[0]-1&&x<=MP_.br[0]+MP_.br[2]+1)i=IB;else if(row1&&MP_.br2&&x>=MP_.br2[0]-1&&x<=MP_.br2[0]+MP_.br2[2]+1)i=IB2;else{const q=(MP_.bb||[]).find(q=>x>=q[0]-1&&x<=q[0]+q[2]+1&&(row1?q[1]===MP_.br[1]:q[1]!==MP_.br[1]));if(q)i=q[4]}}
      else if(y>=MLH+MGAP/2)i=Math.floor(x/(W/NH));else{const zz=P.z-(x-W*.42)/MSC,xx=(y-MLH/2)/MSC+MP_.mcx,ab=BRQ.find(Q=>{const b=HALLZ[Q.hi].hit;return xx>=b[0]&&xx<=b[1]&&zz>=b[2]&&zz<=b[3]});i=ab?ab.hi:xx>BASE.xm&&zz<=BASE.z0&&zz>=BASE.z1&&xx<=BASE.x1+.2?IB:xx>BASE2.xm&&zz<=BASE2.z0&&zz>=BASE2.z1&&xx<=BASE2.x1?IB2:xx<CORR.xm?(k=>{const h=HALLZ[k];return xx>=h.x0-.3&&xx<=h.x1+.3&&zz<=h.z0+.3&&zz>=h.z1-.3?k:-1})(hallAt(zz,xx)):HALLZ.findIndex(h=>!h.side&&zz<=h.z0&&zz>=h.z1)}
      if(i>=0&&i<HALLZ.length)goHall(i)});

    /* облегчённый режим для слабых устройств: без пульсации, без теней под постаментами, карта реже, пиксели крупнее */
    const forceLite=typeof window.__MZ_LITE==="boolean"?window.__MZ_LITE:null;let lite=false,fpsN=0,fpsT=performance.now(),fpsV=0,lowS=0;const bootT=performance.now();
    function setLite(v){lite=!!v;R.setPixelRatio(lite?1:Math.min(1.6,devicePixelRatio));contacts.forEach(m=>m.visible=!lite);wrap.classList.toggle("mz-lite",lite);snd.setLite(lite)}
    setLite(forceLite!=null?forceLite:((navigator.hardwareConcurrency||8)<=4||(coarse.matches&&navigator.deviceMemory&&navigator.deviceMemory<=4)));
    function stepFps(now){fpsN++;if(now-fpsT<1000)return;fpsV=fpsN*1000/(now-fpsT);fpsN=0;fpsT=now;if(forceLite!=null||lite)return;if(now-bootT>2500&&fpsV<24)lowS++;else lowS=0;if(lowS>=3)setLite(true)}
    let calls=0;
    Object.defineProperties(canvas.__mz,Object.getOwnPropertyDescriptors({hallZ:HALLZ.map(h=>({k:h.k,z0:h.z0,z1:h.z1,H:h.H})),goHall,
      get air(){return{hemi:+hemi.intensity.toFixed(3),hemiSky:"#"+hemi.color.getHexString(),amb:+amb.intensity.toFixed(3),ambColor:"#"+amb.color.getHexString(),fog:"#"+S.fog.color.getHexString(),fogNear:+S.fog.near.toFixed(2),fogFar:+S.fog.far.toFixed(2)}},
      get hall(){return lastHall},get found(){return{n:foundS.size,ids:[...foundS]}},get lite(){return lite},get fps(){return fpsV},get calls(){return calls},get tris(){return R.info.render.triangles},
      get hl(){return{visible:hlRing.visible&&hlMark.visible,id:nearObj?nearObj.userData.id||nearObj.userData.go:null,x:hlRing.position.x,z:hlRing.position.z,n:[hlRing,hlMark].filter(m=>m.visible).length}},
      get seenRings(){return seenIM.count},get bubbles(){return Object.keys(BUB).map(id=>{const b=BUB[id],m=b.spr.material;return{id,text:b.text,lines:b.lines,at:b.at,opacity:+m.opacity.toFixed(3),fog:m.fog,depthTest:m.depthTest,visible:b.spr.visible,y:+b.spr.position.y.toFixed(3),sw:+b.spr.scale.x.toFixed(3),sh:+b.spr.scale.y.toFixed(3),tex:m.map.uuid,img:[m.map.image.width,m.map.image.height]}})},get map(){return{open:mapOpen}},AIR,
      get doubles(){return NPC.map(n=>({k:n.k,name:n.name,hall:n.h,x:+n.x.toFixed(2),z:+n.z.toFixed(2),yaw:+n.g.rotation.y.toFixed(3),headYaw:+n.head.rotation.y.toFixed(3),visible:n.g.visible,label:n.lab.visible}))},
      get pose(){const f=me.userData.fig;return{g:gestNow(),sit:+(f.gs||0).toFixed(3),wave:+(f.gw||0).toFixed(3),armRz:+f.armR.rotation.z.toFixed(3),legLx:+f.legL.rotation.x.toFixed(3),bodyY:+f.body.position.y.toFixed(3)}},
      get look(){const f=me.userData.fig;return{look:f.look,top:"#"+f.M.top.color.getHexString(),bot:"#"+f.M.bot.color.getHexString(),hair:f.parts.hair.length,skirt:!!f.parts.skirt,tail:!!f.parts.tail,cap:f.parts.cap.length,k:P.k}},
      peerLook(id){const a=AV[id];if(!a)return null;const f=a.userData.fig;return{k:a.userData.k,look:f.look,top:"#"+f.M.top.color.getHexString(),hair:f.parts.hair.length,skirt:!!f.parts.skirt,cap:f.parts.cap.length}},
      peerPose(id){const a=AV[id];if(!a)return null;const f=a.userData.fig;return{g:a.userData.g,sit:+(f.gs||0).toFixed(3),wave:+(f.gw||0).toFixed(3),armRz:+f.armR.rotation.z.toFixed(3),legLx:+f.legL.rotation.x.toFixed(3),bodyY:+f.body.position.y.toFixed(3)}},
      get audio(){return snd.dbg()},get niche(){return Object.fromEntries(Object.keys(PROPS.CM).map(n=>[n,"#"+PROPS.CM[n].color.getHexString()]))},BASE,BASE2,IB,IB2,adj,seen,hallAt,
      get emblem(){return{state:embState,n:EMB.length,vis:EMB.filter(e=>e.mesh.visible).length,mapped:EMB.filter(e=>!!e.mat.map).length}},get base2Vis(){return{surf:base2Surf.filter(m=>m.visible).length,props:PR.filter(p=>p.k==="hb2").reduce((a,p)=>a+[...p.core,...p.extra].filter(m=>m.visible).length,0)}},
      get mapHit(){return {bb:MP_.bb,br:MP_.br,br2:MP_.br2,H:MTOT}},get bar(){return [...bar.querySelectorAll("button")].map(b=>({h:+b.dataset.h,t:b.textContent}))},get title(){return titleEl.textContent},get where(){return whereEl.textContent},
      get baseVis(){return{surf:baseSurf.filter(m=>m.visible).length,props:PR.filter(p=>p.k==="hb").reduce((a,p)=>a+[...p.core,...p.extra].filter(m=>m.visible).length,0)}},get props(){return PR.map(p=>({k:p.k,hi:p.hi,meshes:p.core.length+p.extra.length,core:p.core.length,extra:p.extra.length,parts:p.parts,nx:p.nx,vis:[...p.core,...p.extra].filter(m=>m.visible).length,tris:[...p.core,...p.extra].reduce((a,m)=>a+m.geometry.index.count/3,0)}))},canStand,groundAt,get colliders(){return blockers},get walkRects(){return walk},LOW_TOP,JUMP:{v:JUMP_V,g:GRAV,step:STEP,airStep:AIR_STEP,head:HEAD,r},
      get branch(){return{IC,spaces:HALLZ.map((h,i)=>h.branch?{i,k:h.k,name:HN(h.k),short:h.short,x0:+h.x0.toFixed(2),x1:+h.x1.toFixed(2),z0:+h.z0.toFixed(2),z1:+h.z1.toFixed(2),H:h.H,spawn:h.spawn}:null).filter(Boolean),
        rooms:BR.rooms.map(R_=>({k:R_.r.k,hi:R_.hi,flat:R_.f.id,tree:!!R_.tree,F:R_.F,list:R_.list})),closed:BR.closed.map(f=>({id:f.id,number:f.number,side:f.side,dx:f.dx})),
        surf:BR.surf.map(e=>({hi:e.hi,vis:e.m.visible})),links:[...LINKS],ports:PORT,layers:{far:farOff,near:nearOff}}},ceilAt,
      get clickPts(){return clickable.map(o=>{o.getWorldPosition(tmpV);return {id:o.userData.id||o.userData.go||'',dbl:!!o.userData.dbl,x:+tmpV.x.toFixed(3),z:+tmpV.z.toFixed(3)}})}}));
    updSeen();
    /* этап 6: из «Базы» залы дальше «Предметов» не видны (их закрывают стены «Квартир»), но в усечённую пирамиду камеры попадают —
       такие объекты переносятся на слой 1, который камера в «Базе» не рисует. Лампы не трогаем (иначе пересборка шейдеров); лучи видят все слои */
    const FAR=1,NEAR=2,MID=3;/* этап 11: MID — зал сразу за «Предметами»: из «Базы» его видно сквозь «Предметы», из ветки квартир — нет */
    if(BOOK)S.children.forEach(o=>{if(o.isLight||o===me||o===hlRing||o===hlMark||o===seenIM)return;let h_=-1;
      if(o.userData.prop)h_=HALLZ.findIndex(h=>h.k===o.userData.prop);
      else if(o.geometry){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();o.updateMatrixWorld(true);const c=o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);h_=hallAt(c.z,c.x)}
      else{o.updateMatrixWorld(true);const c=new T.Vector3().setFromMatrixPosition(o.matrixWorld);h_=hallAt(c.z,c.x)}
      if(h_===BASE_HALL+1)o.traverse(c=>c.layers.set(MID));else if(h_>=2&&h_<NH)o.traverse(c=>c.layers.set(FAR));else if(h_===0||h_===1)o.traverse(c=>c.layers.set(NEAR))});
    /* этап 9: из коридора залы дальше «Предметов» тоже не видны (слой FAR); из комнат квартир не видны и «Квартиры» с «Предметами» (слой NEAR) */
    cam.layers.enable(FAR);cam.layers.enable(NEAR);cam.layers.enable(MID);ray.layers.enableAll();cray.layers.enableAll();let farOff=false,nearOff=false,midOff=false;
    const tmpV=new T.Vector3(),fwd=new T.Vector3();
    /* ---------- этап 39: «высокая графика» — обработка кадра: мягкие тени в углах (SSAO), свечение ламп, цвет и виньетка, сглаживание. На телефоне по умолчанию выключена ---------- */
    const HQ={on:false,comp:null,ssao:null,bloom:null,grade:null,fxaa:null,loading:false,w:0,h:0,btn:null,t0:performance.now()};
    function hqPref(){let v="";try{v=localStorage.getItem("mz_gfx")||""}catch(e){}if(v)return v==="hi";return !coarse.matches&&!lite&&!(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<4)}
    function hqLoad(cb){if(window.THREE&&THREE.EffectComposer&&THREE.SSAOPass){cb();return}if(HQ.loading)return;HQ.loading=true;const sc=document.createElement("script");sc.src="vendor/post.js?v=1";sc.onload=()=>{HQ.loading=false;cb()};sc.onerror=()=>{HQ.loading=false;HQ.on=false;hqBtn()};document.head.appendChild(sc)}
    const HQ_GRADE={uniforms:{tDiffuse:{value:null},uT:{value:0},uExp:{value:1},uCon:{value:1.07},uSat:{value:1.1},uWarm:{value:.018},uVig:{value:.42},uGrain:{value:.028}},
      vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:"uniform sampler2D tDiffuse;uniform float uT,uExp,uCon,uSat,uWarm,uVig,uGrain;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}"+
        "void main(){vec4 c=texture2D(tDiffuse,vUv);vec3 col=c.rgb*uExp;col=(col-.5)*uCon+.5;float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,uSat);col.r+=uWarm;col.b-=uWarm*.7;"+
        "float d=distance(vUv,vec2(.5));col*=1.0-uVig*smoothstep(.32,.85,d);col+=(h(vUv*vec2(1731.,977.)+uT)-.5)*uGrain;gl_FragColor=vec4(clamp(col,0.,1.),c.a);}"};
    function hqBuild(){const TH=window.THREE;if(!TH||!TH.EffectComposer)return;const W=canvas.clientWidth||800,H_=canvas.clientHeight||500,pr=R.getPixelRatio();
      const comp=new TH.EffectComposer(R);comp.setPixelRatio(pr);comp.setSize(W,H_);comp.addPass(new TH.RenderPass(S,cam));
      const ao=new TH.SSAOPass(S,cam,W,H_);/* этап 42: люди не участвуют в проходе нормалей SSAO — у общего материала нормалей программа без скелета, и человек попадал туда в исходной «Т»-позе (тень раскинутых рук) */const aoRO=ao.renderOverride.bind(ao);ao.renderOverride=function(r,m,t,c,a){if(m!==ao.normalMaterial)return aoRO(r,m,t,c,a);const hid=[];HUM.list.forEach(A=>{if(A.inst)A.inst.traverse(o=>{if(o.isSkinnedMesh&&o.visible){o.visible=false;hid.push(o)}})});try{return aoRO(r,m,t,c,a)}finally{hid.forEach(o=>o.visible=true)}};ao.kernelRadius=2;ao.minDistance=.0005;ao.maxDistance=.03;comp.addPass(ao);
      const bl=new TH.UnrealBloomPass(new T.Vector2(W,H_),.22,.4,.97);comp.addPass(bl);
      const gr=new TH.ShaderPass(HQ_GRADE);comp.addPass(gr);const fx=new TH.ShaderPass(TH.FXAAShader);fx.uniforms.resolution.value.set(1/(W*pr),1/(H_*pr));comp.addPass(fx);
      Object.assign(HQ,{comp,ssao:ao,bloom:bl,grade:gr,fxaa:fx,w:W,h:H_});try{zoneHook(HALLZ[lastHall])}catch(e){}}
    function hqSize(){const W=canvas.clientWidth,H_=canvas.clientHeight;if(!W||!H_||(W===HQ.w&&H_===HQ.h))return;HQ.w=W;HQ.h=H_;const pr=R.getPixelRatio();HQ.comp.setPixelRatio(pr);HQ.comp.setSize(W,H_);HQ.fxaa.uniforms.resolution.value.set(1/(W*pr),1/(H_*pr))}
    /* этап 57 (аудит): у каждой зоны свой свет высокой графики; верхняя панель сайта знает, где человек; в Галерее года карта сворачивается */
    const ZONE_OF=k=>/^w(mk)$/.test(k)?"mk":/^w(cl|bch)$/.test(k)?"cl":/^w(lib|lc)$/.test(k)?"lib":k==="wfight"?"fz":/^w(gh|gc)$/.test(k)?"gy":/^w(pal|pr\d+)$/.test(k)?"pr":k==="wtop"?"top":"museum";
    let zoneCur="";
    function zoneHook(hz){if(!hz)return;const z=ZONE_OF(hz.k);
      if(HQ.comp){const white=z==="gy"||/^f\d/.test(hz.k),bright=z==="mk";HQ.ssao.enabled=!white&&cam.far<=400;HQ.bloom.strength=bright?.05:.22;HQ.grade.uniforms.uCon.value=bright?1.0:1.07;HQ.grade.uniforms.uExp.value=bright?.84:1}
      if(z===zoneCur)return;zoneCur=z;
      try{window.dispatchEvent(new CustomEvent("mz:zone",{detail:{zone:z}}))}catch(e){}
      if(z==="gy"){const m=hud.querySelector(".mz-map");if(m&&m.dataset.mzOpen==="1"){const t=m.querySelector(".mz-map-t");if(t)t.click()}}
      if(z!=="gy"&&/^#floor-m1\/day\//.test(location.hash))try{history.replaceState(null,"","#floor-m1")}catch(e){}}
    function hqSet(v,save){HQ.on=!!v;if(save)try{localStorage.setItem("mz_gfx",v?"hi":"lo")}catch(e){}if(HQ.on&&!HQ.comp)hqLoad(()=>{hqBuild();hqBtn()});hqBtn()}

    /* этап 46: переключатель «люди: живые / схемы» — как показывать всех людей в музее (себя, посетителей, двойников).
       Выбор хранится в браузере; собственный облик (человек или фигура) он не меняет, только способ показа */
    function visBtn(){if(!HQ.btn)return;if(!HQ.vbtn){const b=document.createElement("button");b.type="button";b.className="mz-gfx mz-vis";b.onclick=()=>{visSet(!HUM.on);try{canvas.focus({preventScroll:true})}catch(e){}};wrap.appendChild(b);HQ.vbtn=b;stopFns.push(()=>b.remove())}
      const b=HQ.vbtn;b.textContent=HUM.on?"люди: живые":"люди: схемы";b.setAttribute("aria-pressed",String(HUM.on));b.title=HUM.on?"Сейчас люди показаны реалистично. Нажмите — будут схематичные фигуры (легче для слабых устройств).":"Сейчас люди показаны схематичными фигурами. Нажмите — будут реалистичные люди.";
      requestAnimationFrame(()=>{if(HQ.btn&&HQ.btn.offsetWidth)b.style.left=(HQ.btn.offsetLeft+HQ.btn.offsetWidth+8)+"px"})}
    function visSet(on){if(/[?&]av=0/.test(location.search))on=false;HUM.on=!!on;try{localStorage.setItem("cv2_mz_vis",on?"real":"cube")}catch(e){}
      if(on){P.av=myAv();if(P.av)avAttach(me,{key:P.av});Object.values(AV).forEach(a=>{if(a&&a.userData.avk)avAttach(a,{key:a.userData.avk})});NPC.forEach(n=>{if(DBL_AV[n.k])avAttach(n.g,{key:DBL_AV[n.k],npc:true,body:n.body,tint:0x0B3A33})})}
      else{avDetach(me);Object.values(AV).forEach(a=>a&&avDetach(a));NPC.forEach(n=>avDetach(n.g))}
      visBtn()}
    function hqBtn(){if(!HQ.btn){const b=document.createElement("button");b.type="button";b.className="mz-gfx";b.onclick=()=>{HQ.forced=true;hqSet(!HQ.on,true);try{canvas.focus({preventScroll:true})}catch(e){}};wrap.appendChild(b);HQ.btn=b;
        const st=document.createElement("style");st.textContent=".hallwrap .mz-gfx{position:absolute;left:12px;top:calc(122px + var(--mz-top,0px));z-index:6;min-height:30px;padding:4px 11px;border-radius:15px;border:1px solid rgba(255,255,255,.4);background:rgba(16,18,21,.6);color:#F4EFE6;font:500 12px \"Golos Text\",sans-serif;cursor:pointer}.hallwrap .mz-gfx[aria-pressed=\"true\"]{border-color:#E0B98A;color:#E0B98A}@media (pointer:coarse){.hallwrap .mz-gfx{top:calc(188px + var(--mz-top,0px))}}.hallwrap .mz-libui{top:calc(164px + var(--mz-top,0px))!important}";document.head.appendChild(st);stopFns.push(()=>{b.remove();st.remove()})}
      visBtn();HQ.btn.textContent=HQ.on?(HQ.comp?"✦ графика: высокая":"✦ графика: загружаем…"):"графика: обычная";HQ.btn.setAttribute("aria-pressed",String(HQ.on));HQ.btn.title="Мягкие тени, свечение ламп, цвет и сглаживание. На слабом устройстве лучше обычная."}

    /* ---------- этап 45: высокая графика — рельеф и блики полов, тени людей и предметов ----------
       Полы: тот же «запечённый» свет, но поверх — рельеф по карте нормалей (Poly Haven) и отражение зала (кубическая камера в центре зала,
       перерисовывается при смене зала) с силой по карте глянца. Тени: направленный свет над игроком рисует тени людей и настоящих предметов
       на прозрачной «тенелове» под ногами; обычная графика — без этого всего */
    const HQX={on:false,floors:{parquet:.14,planks:.09,darkwood:.12,concrete:.05,concreteLight:.05,concreteDark:.07,stone:.2,tiles:.18,smtiles:.22},mats:new Map(),tx:{},cube:null,cubeCam:null,hall:-1,t:0,sun:null,catcher:null};
    function hqxTex(n,s){const k=n+s;if(!HQX.tx[k]){const t=new T.TextureLoader().load("img/tx_"+n+"_"+s+".webp?v=1");t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;HQX.tx[k]=t}return HQX.tx[k]}
    function hqxFloorMats(){const out=new Set();S.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material))return;const m=o.material,t=m.map;if(!m.isMeshBasicMaterial||!t||!HQX.floors[t.__name])return;
      o.updateMatrixWorld();const ny=new T.Vector3(0,0,1).transformDirection(o.matrixWorld).y;if(ny>.9)out.add(m)});return out}
    function hqxApply(on){
      if(on){if(!HQX.cube){HQX.cube=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});HQX.cubeCam=new T.CubeCamera(.1,60,HQX.cube);S.add(HQX.cubeCam)}
        hqxFloorMats().forEach(m=>{if(HQX.mats.has(m))return;const n=m.map.__name,t=m.map;const nm=hqxTex(n,"n"),gm=hqxTex(n,"g");nm.repeat.copy(t.repeat);gm.repeat.copy(t.repeat);
          HQX.mats.set(m,{env:m.envMap,spec:m.specularMap,refl:m.reflectivity,comb:m.combine,obc:m.onBeforeCompile,key:m.customProgramCacheKey});
          m.envMap=HQX.cube.texture;m.combine=T.MixOperation;m.reflectivity=HQX.floors[n];m.specularMap=gm;
          m.onBeforeCompile=sh=>{sh.uniforms.hqN={value:nm};sh.uniforms.hqK={value:.55};sh.fragmentShader="uniform sampler2D hqN;uniform float hqK;\n"+sh.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\n#ifdef USE_MAP\n vec3 hqn=texture2D(hqN,vUv).xyz*2.0-1.0;diffuseColor.rgb*=clamp(1.0+hqK*(hqn.x*.55+hqn.y*.65),.55,1.45);\n#endif")};
          m.customProgramCacheKey=()=>"hqfloor";m.needsUpdate=true});HQX.hall=-1}
      else{HQX.mats.forEach((o,m)=>{m.envMap=o.env;m.specularMap=o.spec;m.reflectivity=o.refl;m.combine=o.comb;m.onBeforeCompile=o.obc||function(){};m.customProgramCacheKey=o.key||T.Material.prototype.customProgramCacheKey;m.needsUpdate=true});HQX.mats.clear()}
      /* тени */
      if(on&&!HQX.sun){R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;const L=new T.DirectionalLight(0xffffff,0);L.castShadow=true;L.shadow.mapSize.set(1024,1024);const c=L.shadow.camera;c.left=c.bottom=-5;c.right=c.top=5;c.near=.5;c.far=20;L.shadow.bias=-.0006;L.shadow.radius=4;
        S.add(L);S.add(L.target);HQX.sun=L;const pl=new T.Mesh(new T.PlaneGeometry(12,12),new T.ShadowMaterial({opacity:.3,depthWrite:false}));pl.rotation.x=-Math.PI/2;pl.receiveShadow=true;pl.renderOrder=1;S.add(pl);HQX.catcher=pl}
      if(HQX.sun){HQX.sun.castShadow=on;HQX.catcher.visible=on}
      HUM.list.forEach(A=>A.inst&&A.inst.traverse(o=>{if(o.isMesh)o.castShadow=on}));REAL.items.forEach(it=>{if(!it.inst)it.g.traverse(o=>{if(o.isMesh)o.castShadow=on})});HQX.on=on}
    function hqxStep(now,hi){if(canvas.__mz&&!canvas.__mz.HQX){canvas.__mz.HQX=HQX;canvas.__mz.HQ=HQ}const on=HQ.on&&!!HQ.comp;if(on!==HQX.on)hqxApply(on);if(!on)return;
      if(now-HQX.t>2500){HQX.t=now;HUM.list.forEach(A=>A.inst&&A.inst.traverse(o=>{if(o.isMesh&&!o.castShadow)o.castShadow=true}));REAL.items.forEach(it=>{if(it.loaded&&!it.sh&&!it.inst){it.sh=1;it.g.traverse(o=>{if(o.isMesh)o.castShadow=true})}});if(HQX.mats.size===0||now-HQX.t0>15000){HQX.t0=now;hqxApply(true)}}
      /* отражение зала — один раз на зал (и через секунду ещё раз, когда догрузятся предметы) */
      if(hi!==HQX.hall||(HQX.again&&now>HQX.again)){const first=hi!==HQX.hall;HQX.hall=hi;HQX.again=first?now+1500:0;const h=HALLZ[hi];if(h){const cz=h.cz!=null?h.cz:(h.z0+h.z1)/2,cx=h.cx!=null?h.cx:0;HQX.cubeCam.position.set(cx,1.4,cz)}
        const ms=[...HQX.mats.keys()];ms.forEach(m=>m.envMap=null);if(HQX.catcher)HQX.catcher.visible=false;HQX.cubeCam.update(R,S);ms.forEach(m=>m.envMap=HQX.cube.texture);if(HQX.catcher)HQX.catcher.visible=true}
      const gy=(typeof V!=="undefined"&&V.gy!=null)?V.gy:0;HQX.sun.position.set(P.x+2.2,gy+7,P.z+1.6);HQX.sun.target.position.set(P.x,gy,P.z);HQX.catcher.position.set(P.x,gy+.012,P.z)}
    stopFns.push(()=>{if(HQX.cube)HQX.cube.dispose();Object.values(HQX.tx).forEach(t=>t.dispose());if(HQX.catcher){HQX.catcher.geometry.dispose();HQX.catcher.material.dispose()}});


    /* этап 48: «База Героев» по схеме автора — кресло из бластеров у входа (вывеска, тир, арсенал, стойка и комната праздников уже собраны по фото) */
    function baseExtra(){return;const K=PROPS.kit("hb");
      /* кресло: оранжевые мягкие кирпичи, за спиной — белая перфопанель с веером бластеров */
      const tx=9.0,tz=-14.6;K.box(tx-.25,0,tz,.08,2.1,1.9,0xF2F2F0);
      for(let i=0;i<28;i++){const a=-Math.PI*.45+i/27*Math.PI*.9,L=.55+(i%3)*.12,cy=1.05,cz=tz;K.box(tx-.18,cy+Math.cos(a)*L*.5,cz+Math.sin(a)*L*.5,.06,.07,L,[0xE2452C,0x2E6AD8,0x7AC93A,0xF2B21E,0x1E1E1E][i%5],{rx:-a+Math.PI/2})}
      for(let r=0;r<3;r++)for(let c=0;c<4;c++)K.box(tx+.25,r*.16,tz-.6+c*.4+(r%2)*.2-.1,.5,.15,.38,0xF06A1E);
      K.box(tx+.05,.48,tz,.3,.5,1.2,0xF06A1E);[-1,1].forEach(e=>K.box(tx+.35,.48,tz+e*.55,.5,.25,.2,0xF06A1E));K.solid(tx-.3,tx+.6,tz-.8,tz+.8,.5);
      }
    /* этап 49: «База Героев» — отдельный зал анфилады (между «Клубом» и «Красотой») по схеме автора:
       перед фасадом — площадка торгового центра (столики, флаги, кресло из бластеров снаружи), за фасадом — холл с арсеналом и тиром,
       подиум «СТАРТ», коридор со стойкой, комната праздников, две игровые площадки. Схема: px→м (k=.023), ось плана y → x зала */
    /* этап 50: зал «База Героев» в анфиладе — оформлен как её логотип: синие стены, оранжевый пояс, белые звёзды в шестиугольниках,
       шестиугольные плитки на полу и светильники на потолке; сама база — вбок, за фасадом в правой стене */
    function bgHall(h,OZ){const K=PROPS.kit("bg"),D=h.z0-h.z1,HH=h.H,ORG=0xF06A1E,BLU=0x1F4FB8,hexG=new T.CylinderGeometry(1,1,1,6,1);
      walk.push([HW-.8,8+(1460-573)*BGK,OZ+(355-690)*BGK,OZ+(880-690)*BGK]);
      const star=(g,cx,cy,r,col)=>{g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.42:r;g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}g.closePath();g.fillStyle=col;g.fill()};
      const hexp=(g,cx,cy,r)=>{g.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}g.closePath()};
      const embC=(bg)=>cnv(256,256,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);hexp(g,W/2,H/2,120);g.fillStyle="#F2F4F8";g.fill();hexp(g,W/2,H/2,98);g.fillStyle="#1F4FB8";g.fill();star(g,W/2,H/2,64,"#FFFFFF")});
      /* оранжевый пояс с белой полосой по обеим стенам */
      [-1,1].forEach(e=>{K.box(e*(HW-.03),2.55,-D/2,.04,.42,D,ORG);K.box(e*(HW-.03),2.48,-D/2,.045,.06,D,0xFFFFFF);K.box(e*(HW-.03),0,-D/2,.045,.12,D,ORG)});
      /* большие эмблемы на левой стене и у торцов правой */
      const eC=embC("#1F4FB8");[-6,-13.5,-21].forEach(dz=>textPlane(eC,1.7,1.7,-HW+.06,1.35,h.z0+dz,Math.PI/2,false));
      [-3.5,-23.5].forEach(dz=>textPlane(eC,1.4,1.4,HW-.06,1.45,h.z0+dz,-Math.PI/2,false));
      /* надпись по левой стене */
      textPlane(cnv(1024,128,(g,W,H)=>{g.fillStyle="#1F4FB8";g.fillRect(0,0,W,H);g.fillStyle="#FFFFFF";g.font='800 74px "Golos Text", sans-serif';g.textAlign="center";g.textBaseline="middle";g.fillText("БАЗА ГЕРОЕВ  ★  ИГРЫ  ★  ТИР",W/2,H/2+3)}),6.4,.8,-HW+.06,3.3,h.z0-13.5,Math.PI/2,false);
      /* шестиугольники на полу вдоль прохода и звёзды в них */
      const fC=cnv(256,256,(g,W,H)=>{g.clearRect(0,0,W,H);hexp(g,W/2,H/2,124);g.fillStyle="#F06A1E";g.fill();hexp(g,W/2,H/2,104);g.fillStyle="#1F4FB8";g.fill();star(g,W/2,H/2,62,"#FFFFFF")});
      const ft=new T.CanvasTexture(fC),fm=new T.MeshLambertMaterial({map:ft,transparent:true});
      for(let dz=-3;dz>-D+2;dz-=4.2){const m=new T.Mesh(new T.PlaneGeometry(1.6,1.6),fm);m.rotation.x=-Math.PI/2;m.position.set(0,.006,h.z0+dz);S.add(m)}
      [[-4.2,-8],[-4.2,-17],[-5.6,-12.5],[-2.8,-12.5]].forEach(([x,dz],i)=>K.geo(hexG,x,.003,dz,.55,.006,.55,i%2?0xFFFFFF:ORG,{}));
      /* шестиугольные светильники на потолке */
      for(let dz=-3.5;dz>-D+2;dz-=4.5)[-4,0,4].forEach(x=>{K.geo(hexG,x,HH-.04,dz,.6,.05,.6,0xFFFFFF,{em:1.4});K.geo(hexG,x,HH-.02,dz,.68,.03,.68,ORG,{})});
      /* синие шестигранные колонны с оранжевыми кольцами у левой стены */
      [-8.5,-18.5].forEach(dz=>{K.geo(hexG,-5.6,HH/2,dz,.38,HH,.38,BLU,{});[.9,2.55].forEach(y=>K.geo(hexG,-5.6,y,dz,.42,.14,.42,ORG,{}));K.solid(-6.0,-5.2,dz-.4,dz+.4,HH)});
      /* указатель над проходом */
      textPlane(cnv(512,128,(g,W,H)=>{g.fillStyle="#F06A1E";g.fillRect(0,0,W,H);g.fillStyle="#fff";g.font='800 56px "Golos Text", sans-serif';g.textAlign="center";g.textBaseline="middle";g.fillText("БАЗА ГЕРОЕВ →",W/2,H/2+2)}),1.8,.45,0,3.25,h.z0-6.0,0,false);
    }
    function bgDecor(){const h=H_.bg;if(!h)return;const OZ=h.z0-13.5,ROT=-Math.PI/2,XF={ox:1.5,oz:OZ,rot:ROT},WP=(x,zr)=>[1.5-zr,OZ+x];bgHall(h,OZ);
      const K=PROPS.kit("bg",XF),HH=h.H,kk=BGK,cc=690,X=py=>(py-cc)*kk,Zr=px=>-6.5-(px-573)*kk,Zw=px=>h.z0+Zr(px);
      const TW=.12,GRY=0xC9CDD1,ORG=0xF06A1E,BLU=0x1F4FB8;
      const sol=(x0,x1,z0,z1,t,st,b)=>K.solid(Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1),t,st,b);
      /* стена по плану: вдоль px (py=const) или вдоль py (px=const); проёмы — в тех же единицах плана */
      const wall=(a0,a1,fix,alongPx,col,holes)=>{holes=(holes||[]).slice().sort((p,q)=>p[0]-q[0]);let a=a0;const seg=(p,q,y0,y1)=>{if(q-p<.5)return;
          if(alongPx){const x=X(fix),z0=Zr(p),z1=Zr(q);K.box(x,y0,(z0+z1)/2,TW,y1-y0,Math.abs(z1-z0),col);if(y0<1)sol(x-TW/2,x+TW/2,z0,z1,y1)}
          else{const z=Zr(fix),x0=X(p),x1=X(q);K.box((x0+x1)/2,y0,z,Math.abs(x1-x0),y1-y0,TW,col);if(y0<1)sol(x0,x1,z-TW/2,z+TW/2,y1)}};
        holes.forEach(([p,q])=>{seg(a,p,0,HH);seg(p,q,2.3,HH);a=q});seg(a,a1,0,HH)};
      const flo=(px0,px1,py0,py1,col)=>{const x0=X(py0),x1=X(py1),z0=Zr(px0),z1=Zr(px1);K.box((x0+x1)/2,0,(z0+z1)/2,Math.abs(x1-x0),.012,Math.abs(z1-z0),col)};
      const tp=(c,w,hh,x,y,zr,ry,basic)=>{const p=WP(x,zr);return textPlane(c,w,hh,p[0],y,p[1],(ry||0)+ROT,basic!==false)};const rP=(key,x,zr,ry,y)=>{const p=WP(x,zr);realPlace(key,"bg",p[0],p[1]-h.z0,(ry||0)+ROT,y)};
      const flat=(c,w,d,x,y,zr,rz)=>{const t=new T.CanvasTexture(c);const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshLambertMaterial({map:t}));m.rotation.x=-Math.PI/2;m.rotation.z=(rz||0)+ROT;const p=WP(x,zr);m.position.set(p[0],y,p[1]);S.add(m);return m};
      /* эмблема: белая звезда в шестиугольнике */
      const star=(g,cx,cy,r,col)=>{g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.42:r;g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}g.closePath();g.fillStyle=col;g.fill()};
      const hexp=(g,cx,cy,r)=>{g.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}g.closePath()};
      const emb=(g,cx,cy,r)=>{hexp(g,cx,cy,r);g.fillStyle="#F2F4F8";g.fill();hexp(g,cx,cy,r*.82);g.fillStyle="#1F4FB8";g.fill();star(g,cx,cy,r*.55,"#FFFFFF")};
      const signC=(t,w,hh,bg,fg,ts)=>cnv(w,hh,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.font=`700 ${ts}px "Golos Text", sans-serif`;g.textAlign="center";g.textBaseline="middle";g.fillText(t,W/2,H/2+2)});
      /* бластеры на стенде: силуэты (корпус, ствол, рукоять, магазин) */
      const blasters=(g,W,H,n,cols,seed)=>{let r=seed||7;const rnd=()=>(r=(r*9301+49297)%233280)/233280;for(let i=0;i<n;i++){const cw=W/Math.ceil(Math.sqrt(n*W/H)),rows=Math.ceil(n/Math.floor(W/cw)),ch=H/rows,cx=(i%Math.floor(W/cw))*cw+cw*.1,cy=Math.floor(i/Math.floor(W/cw))*ch+ch*.25,L=cw*.78,T_=ch*.28;
        g.fillStyle=cols[i%cols.length];g.fillRect(cx,cy,L*.7,T_);g.fillRect(cx+L*.6,cy+T_*.25,L*.4,T_*.45);g.fillStyle=cols[(i+2)%cols.length];g.fillRect(cx+L*.15,cy+T_,T_*.55,T_*1.3);g.fillRect(cx+L*.42,cy+T_,T_*.5,T_*.9);g.fillStyle="#222";g.fillRect(cx+L*.05,cy+T_*.3,L*.2,T_*.15)}};
      const BCOL=["#F06A1E","#2E6AD8","#7AC93A","#F2B21E","#8A3CC8","#E2452C","#1E1E1E","#3FB4E8"];

      /* ---- площадка перед фасадом (z 0…−6,5): столики, белые стулья, флаги, ролл-апы ---- */
      const fz=Zr(573);
      /* линия витрин: слева — стена с плакатами, справа — стекло соседнего магазина; посередине — фасад «Базы» */
      const xL=X(545),xR=X(728);
      const posterC=cnv(256,512,(g,W,H)=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,"#F2F4F8");gr.addColorStop(1,"#DCE4F2");g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle="#1F4FB8";g.fillRect(0,0,W,120);emb(g,W/2,60,44);
        g.fillStyle="#F06A1E";g.font='700 30px "Golos Text", sans-serif';g.textAlign="center";g.fillText("БАЗА",W/2,170);g.fillText("ГЕРОЕВ",W/2,206);g.fillStyle="#16191D";g.font='500 20px "Golos Text", sans-serif';
        ["игры","дни рождения","турниры","тир"].forEach((t,i)=>g.fillText(t,W/2,262+i*34));g.fillStyle="#F06A1E";g.fillRect(0,H-60,W,60)});
      [[-11.8,0],[-10.3,0]].forEach(([x])=>{tp(posterC,1.0,2.0,x,1.15,fz+.12,0,false);K.box(x,0,fz+.25,1.05,.08,.3,0x7A7F86);K.box(x,0,fz+.12,1.04,.02,.02,0x7A7F86)});
      /* флаги-«перья» */
      [[xL-.6,-3.2],[2.4,-1.4]].forEach(([x,zr])=>{K.cyl(x,0,zr,.25,.04,0x3A3D42);K.cyl(x,0,zr,.02,3.2,0x8A9096);K.box(x+.32,1.0,zr,.62,2.1,.02,0x1F3F8A);K.box(x+.32,1.0,zr+.012,.5,.06,.005,0xF06A1E);sol(x-.25,x+.25,zr-.25,zr+.25,1.0)});
      /* столики с белыми стульями */
      /* белые столики и белые пластиковые стулья (стулья — модель Poly Haven) */
      [[-1.7,-2.6],[1.6,-3.6],[-0.2,-4.4],[3.6,-2.2]].forEach(([x,zr],i)=>{K.cyl(x,0,zr,.24,.03,0xF2F2F2);K.cyl(x,0,zr,.035,.72,0xF2F2F2);K.cyl(x,.72,zr,.38,.03,0xF8F8F8);K.cyl(x,.705,zr,.36,.015,0xD8DADC);sol(x-.38,x+.38,zr-.38,zr+.38,.75);
        [0,1.6,3.2,4.7].forEach((a,j)=>{if(i===2&&j>1)return;const aa=a+i,cx=x+Math.sin(aa)*1.0,cz=zr+Math.cos(aa)*1.0;rP("monob",cx,cz,aa+Math.PI);
          /* этап 58: стул отставлен от стола (между ними ~35 см), у него своё сиденье — садиться на стул, а не на столик */
          sol(cx-.2,cx+.2,cz-.2,cz+.2,.44);{const p=WP(cx,cz);SEATF.push({x:p[0],z:p[1],ry:aa+Math.PI+ROT,one:true})}})});
      [[-12.6,-.8],[12.6,-.8],[-12.6,-5.6],[12.6,-5.6]].forEach(([x,zr])=>{rP("plant4",x,zr,0);sol(x-.3,x+.3,zr-.3,zr+.3,1)});

      /* ---- фасад: оранжевый портал, синяя вывеска «БАЗА ГЕРОЕВ», вход посередине, по бокам стекло ---- */
      const oL=X(560),oR=X(700);
      K.box((xL+xR)/2,2.6,fz,xR-xL+.3,.85,.3,ORG);
      [xL,xR].forEach(x=>{K.box(x,0,fz,.3,2.6,.3,ORG);sol(x-.15,x+.15,fz-.15,fz+.15,2.6)});
      K.box((xL+oL)/2,0,fz,oL-xL-.3,2.6,.03,0xBFD9E8,{glass:true});sol(xL,oL,fz-.05,fz+.05,2.6);
      K.box((oR+xR)/2,0,fz,xR-oR-.3,2.6,.03,0xBFD9E8,{glass:true});sol(oR,xR,fz-.05,fz+.05,2.6);
      const signCv=cnv(1024,200,(g,W,H)=>{g.fillStyle="#F06A1E";g.fillRect(0,0,W,H);g.fillStyle="#1F4FB8";const r=40,x0=150,y0=30,w=W-300,hh=H-60;g.beginPath();g.moveTo(x0+r,y0);g.arcTo(x0+w,y0,x0+w,y0+hh,r);g.arcTo(x0+w,y0+hh,x0,y0+hh,r);g.arcTo(x0,y0+hh,x0,y0,r);g.arcTo(x0,y0,x0+w,y0,r);g.fill();
        emb(g,x0+80,H/2,52);g.fillStyle="#FFFFFF";g.font='800 78px "Golos Text", sans-serif';g.textBaseline="middle";g.fillText("БАЗА ГЕРОЕВ",x0+160,H/2+4)});
      tp(signCv,3.4,.66,(xL+xR)/2,3.02,fz+.16);
      /* кресло из бластеров — снаружи, слева от входа, лицом к площадке */
      {const cx=(X(556)+X(600))/2,cz=Zr(560);K.box(cx,0,cz-.05,1.7,.12,.6,0xF2F2F0);K.box(cx,0,cz-.32,1.7,2.15,.06,0xF2F2F0);
        for(let i=0;i<30;i++){const a=-Math.PI*.46+i/29*Math.PI*.92,L=.55+(i%3)*.13;K.box(cx+Math.sin(a)*L*.5,1.12+Math.cos(a)*L*.5,cz-.26,.07,L,.06,[0xE2452C,0x2E6AD8,0x7AC93A,0xF2B21E,0x1E1E1E,0xF06A1E][i%6],{rz:-a})}
        for(let r=0;r<3;r++)for(let c=0;c<4;c++)K.box(cx-.6+c*.4+(r%2)*.2-.1,.12+r*.16,cz+.1,.38,.15,.5,ORG);
        K.box(cx,.6,cz-.08,1.2,.55,.3,ORG);[-1,1].forEach(e=>K.box(cx+e*.55,.6,cz+.1,.2,.3,.5,ORG));sol(cx-.85,cx+.85,cz-.35,cz+.35,.62)}

      /* ---- полы внутри ---- */
      flo(573,865,545,728,0x22324F);flo(865,1257,545,618,0x1E1F26);flo(865,1023,618,728,0x2A2C30);flo(1257,1460,355,618,0x1C1D20);flo(1023,1460,618,728,0x1C1D20);flo(1070,1460,728,880,0x1C1D20);
      /* ---- стены по схеме ---- */
      wall(573,1257,545,true,GRY);wall(355,618,1257,false,GRY,[[564,588]]);wall(1257,1460,355,true,GRY);wall(865,1460,618,true,GRY,[[1313,1404]]);
      wall(618,728,865,false,GRY,[[624,648]]);wall(618,728,1023,false,GRY,[[628,652]]);wall(573,1070,728,true,GRY);wall(728,880,1070,false,GRY);wall(1070,1460,880,true,GRY);wall(355,880,1460,false,GRY);
      /* синий пояс по верху стен площадок и тёмный потолок с трубами */
      K.box(X(355)+.07,3.1,Zr(1358),.02,.5,Zr(1257)-Zr(1460),BLU);K.box(X(880)-.07,3.1,Zr(1265),.02,.5,Zr(1070)-Zr(1460),BLU);
      K.box(0,HH-.04,(Zr(573)+Zr(1460))/2,2*HW,.04,Zr(573)-Zr(1460),0x3A3E44);
      [[X(450),1257,1460],[X(760),1023,1460],[X(580),600,1250]].forEach(([x,p0,p1])=>{K.cyl(x,3.55,(Zr(p0)+Zr(p1))/2,.18,Zr(p0)-Zr(p1),0xC9CDD1,{rx:Math.PI/2})});

      /* ---- холл: арсенал на левой стене, шкаф, тир-шестигранник, подиум «СТАРТ», стойка у входа ---- */
      const xN=X(545)+.07;
      /* светящиеся витрины с бластерами */
      [[585,618],[630,663],[760,793],[805,838]].forEach(([p0,p1])=>{const z0=Zr(p0),z1=Zr(p1),zc=(z0+z1)/2,L=z0-z1;K.box(xN+.05,.6,zc,.1,2.0,L,0x2A2A35);K.box(xN+.11,.6,zc,.01,2.0,L,0x9A4DFF,{em:1.2});
        tp(cnv(256,512,(g,W,H)=>{g.fillStyle="#111";g.fillRect(0,0,W,H);blasters(g,W,H,10,BCOL,3)}),L-.16,1.84,xN+.12,1.6,zc,Math.PI/2)});
      /* «[АРСЕНАЛ]» и перфопанель */
      tp(signC("[ АРСЕНАЛ ]",512,96,"#C9CDD1","#F06A1E",56),1.6,.3,xN+.01,2.75,Zr(705),Math.PI/2,false);
      tp(cnv(256,256,(g,W,H)=>{g.fillStyle="#1A1A1A";g.fillRect(0,0,W,H);blasters(g,W,H,4,["#F2B21E","#E2452C","#F06A1E","#7AC93A"],11)}),.95,1.0,xN+.02,1.8,Zr(690),Math.PI/2,false);
      /* шкаф-«арсенал»: оранжевый, ячейки со стеклом */
      {const x0=X(545)+.07,x1=x0+.62,z0=Zr(700)+.7,z1=Zr(700)-.7,xc=(x0+x1)/2,zc=(z0+z1)/2;K.box(xc,0,zc,x1-x0,2.3,z0-z1,ORG);
        for(let r=0;r<2;r++)for(let c=0;c<2;c++)K.box(x1+.005,1.25+r*.5,zc-.32+c*.64,.01,.42,.56,0x2A2A30,{em:.3});
        K.box(x1+.005,.15,zc+.3,.01,1.0,.5,0xF4F4F2);sol(x0,x1,z1,z0,2.3)}
      /* стойка администратора справа от входа: белая, синяя передняя панель с эмблемой */
      {const x1=X(728)-.1,x0=x1-.7,z0=Zr(615)+.9,z1=Zr(615)-.9,zc=(z0+z1)/2;K.box((x0+x1)/2,0,zc,x1-x0,1.0,z0-z1,0xF4F4F2);K.box((x0+x1)/2,1.0,zc,x1-x0+.06,.04,z0-z1+.06,0xFFFFFF);
        tp(cnv(512,192,(g,W,H)=>{g.fillStyle="#1F3F8A";g.fillRect(0,0,W,H);emb(g,90,H/2,50);g.fillStyle="#fff";g.font='700 44px "Golos Text", sans-serif';g.textBaseline="middle";g.fillText("БАЗА ГЕРОЕВ",160,H/2)}),z0-z1-.1,.7,x0-.01,.5,zc,-Math.PI/2);
        sol(x0,x1,z1,z0,1.04)}
      /* тир: тёмная будка 1,6 × 1,6 м; шестиугольное окно с мишенями смотрит ко входу (этап 51: развёрнут на 90°) */
      {const xc=X(690),zc=Zr(671),hw=.8,zf=zc+hw+.01;K.box(xc,0,zc,hw*2,2.5,hw*2,0x3A3D42);sol(xc-hw,xc+hw,zc-hw,zc+hw,2.5);
        const R=.66,yc=1.35,hexG=new T.CylinderGeometry(1,1,1,6,1);
        K.geo(hexG,xc,yc,zf+.05,R,.1,R,ORG,{rx:Math.PI/2});K.geo(hexG,xc,yc,zf+.06,R*.8,.1,R*.8,0x111317,{rx:Math.PI/2});
        [[0,0],[.2,0],[-.2,0],[.1,.17],[-.1,.17],[.1,-.17],[-.1,-.17]].forEach(([dx,dy])=>{K.cyl(xc+dx,yc+dy,zf+.115,.06,.012,0x9AA0A6,{rx:Math.PI/2});K.cyl(xc+dx,yc+dy,zf+.12,.03,.012,0xF2F4F6,{rx:Math.PI/2})});
        const st=cnv(128,128,(g,W,H)=>{g.fillStyle="#111317";g.fillRect(0,0,W,H);hexp(g,W/2,H/2,52);g.strokeStyle="#fff";g.lineWidth=6;g.stroke();star(g,W/2,H/2,30,"#fff")});
        [[.34,.24],[-.34,.24],[0,-.42]].forEach(([dx,dy])=>tp(st,.17,.17,xc+dx,yc+dy,zf+.125,0));
        K.box(xc+.45,2.0,zf+.04,.5,.32,.06,0x101215);K.box(xc+.45,2.03,zf+.075,.44,.26,.01,0x3A4A5A,{em:.5});}
      /* подиум «СТАРТ»: ступени к площадке, оранжевые щиты-перила */
      {const x0=X(657)+.1,x1=X(728)-.1,zs=Zr(705),zp=Zr(745),ze=Zr(863)+.1,xc=(x0+x1)/2,w=x1-x0;
        for(let i=0;i<5;i++){const y=(i+1)*.18,za=zs-i*(zs-zp)/5,zb=zs-(i+1)*(zs-zp)/5;K.box(xc,0,(za+zb)/2,w*.6,y,za-zb,0xB9BEC4);sol(xc-w*.3,xc+w*.3,zb,za,y)}
        K.box(xc,0,(zp+ze)/2,w,.9,zp-ze,0x2A2C30);sol(x0,x1,ze,zp,.9);
        [[x0,1],[x0+w*.2,1]].slice(0,1).forEach(([x])=>{K.box(x+.03,.9,(zp+ze)/2,.06,.95,zp-ze,ORG)});K.box(xc,.9,ze+.03,w,.95,.06,ORG);
        K.rod(xc-w*.3,.2,zs,xc-w*.3,1.3,zp,.04,0xC9CDD1);flat(signC("СТАРТ",256,64,"#22324F","#F06A1E",44),.9,.22,xc,.014,zs+.45,Math.PI/2);
        K.box(xc+.3,.9,ze+.4,.3,.9,.3,0xF2B21E)}
      /* оранжевые кубы-пуфы в холле */
      [[X(600),Zr(800)],[X(612),Zr(820)]].forEach(([x,zr])=>{K.box(x,0,zr,.45,.45,.45,ORG);sol(x-.23,x+.23,zr-.23,zr+.23,.45)});

      /* ---- коридор: тёмный, фиолетовая подсветка, стойка, двери в жёлто-чёрной окантовке ---- */
      {const z0=Zr(865),z1=Zr(1257),zc=(z0+z1)/2,L=z0-z1,xa=X(545)+.07,xb=X(618)-.07;K.box(xa+.01,0,zc,.01,HH,L,0x2E2A3A);K.box(xb-.01,0,zc,.01,HH,L,0x2E2A3A);
        K.box((xa+xb)/2,HH-.25,zc,.1,.04,L,0x9A4DFF,{em:1.6});K.box(xa+.03,HH-.5,zc,.02,.06,L,0x6A3CFF,{em:1.4});
        /* стойка */
        const s0=X(545)+.07,s1=s0+.55,q0=Zr(955)+.8,q1=Zr(955)-.8;K.box((s0+s1)/2,0,(q0+q1)/2,s1-s0,1.05,q0-q1,0xF4F4F2);K.box(s1+.005,.15,(q0+q1)/2,.01,.75,q0-q1-.1,0x1F3F8A);sol(s0,s1,q1,q0,1.05);
        /* стопка оранжевых кирпичей и экран у двери на площадку */
        for(let i=0;i<3;i++)K.box(X(600),i*.3,Zr(1225),.45,.28,.6,ORG);sol(X(590),X(610),Zr(1238),Zr(1212),.9);
        /* жёлто-чёрная окантовка двери на вторую площадку */
        const dz=Zr(1257)+.08;for(let i=0;i<8;i++)[X(564),X(588)].forEach(x=>K.box(x,i*.29,dz,.08,.28,.06,i%2?0xF2C21E:0x1A1A1A));
        }

      /* ---- комната праздников: стол с ярко-синей скатертью, жёлтые пуфы, шары, шкаф с бластерами, зелёная подсветка ---- */
      {const x0=X(618)+.07,x1=X(728)-.07,z0=Zr(865)-.07,z1=Zr(1023)+.07,xc=(x0+x1)/2,zc=(z0+z1)/2;
        [[x0,z0,x1,z0],[x0,z1,x1,z1]].forEach(([a,zz,b])=>K.box((a+b)/2,HH-.15,zz,b-a,.04,.04,0x2AE88A,{em:1.6}));[x0,x1].forEach(xx=>K.box(xx,HH-.15,zc,.04,.04,z0-z1,0x2AE88A,{em:1.6}));
        [-2.4,2.4].forEach(oz_=>{const tx=xc+.15,tz=zc+oz_;K.box(tx,0,tz,.8,.74,2.0,0xD8DCE0);
        flat(cnv(256,512,(g,W,H)=>{g.fillStyle="#1E5FD0";g.fillRect(0,0,W,H);for(let i=0;i<90;i++){g.fillStyle=BCOL[i%BCOL.length];const x=(i*53)%W,y=(i*97)%H;g.beginPath();g.arc(x,y,6+(i%4)*3,0,7);g.fill()}}),.95,2.15,tx,.745,tz,0);
        sol(tx-.45,tx+.45,tz-1.05,tz+1.05,.76);
        [[-.62,-.6],[-.62,.1],[-.62,.75],[.62,-.6],[.62,.1],[.62,.75]].forEach(([dx,dz])=>{K.cyl(tx+dx,0,tz+dz,.19,.44,0xF2C21E);sol(tx+dx-.19,tx+dx+.19,tz+dz-.19,tz+dz+.19,.44)});
        for(let i=0;i<6;i++){const x=tx-.25+(i%2)*.5,zz=tz-.8+Math.floor(i/2)*.75;K.box(x,.76,zz,.08,.1,.08,0xF4F4F4);K.cyl(x,.86,zz,.04,.01,0xF4F4F4)}});
        [[x0+.35,z1+.6,0x2E6AD8,1.9],[x1-.3,z0-.5,0xF2A01E,1.7],[x1-.4,z1+.5,0xF06A1E,2.0],[x0+.5,z0-.7,0xE8C238,1.8]].forEach(([x,zz,c,y])=>{K.sph(x,y,zz,.17,c);K.rod(x,y-.17,zz,x+.05,.75,zz+.05,.008,0xDDDDDD)});
        K.box((x1-.5),0,z1+.3,.9,2.3,.6,ORG);tp(cnv(256,512,(g,W,H)=>{g.fillStyle="#141418";g.fillRect(0,0,W,H);blasters(g,W,H,8,BCOL,5)}),.7,1.5,(x1-.5),1.25,z1+.61,0);sol((x1-.5)-.45,(x1-.5)+.45,z1,z1+.6,2.3);
        [[x1-.3,z0-.45],[x1-.3,z0-1.0]].forEach(([x,zz])=>{K.box(x,0,zz,.42,.45,.42,0x1A1A1A);K.box(x+.19,.45,zz,.04,.45,.42,0x1A1A1A);sol(x-.21,x+.21,zz-.21,zz+.21,.45)});
        K.box(x0+.05,.006,zc,.05,.004,z0-z1,0xF2C21E)}

      /* ---- площадки: оранжевые стенки из «кирпичей» с шипами, надувные пирамиды, стена бластеров, роспись, ставни, экраны ---- */
      const brick=(x,zr,len,hh,alongZ)=>{const n=Math.max(1,Math.round(len/.4)),rows=Math.max(1,Math.round(hh/.25));for(let r=0;r<rows;r++)for(let i=0;i<n;i++){const off=(r%2)*.2,u=-len/2+.2+i*.4+off;if(u>len/2-.1)continue;
          const px=alongZ?x:x+u,pz=alongZ?zr+u:zr;K.box(px,r*.25,pz,alongZ?.3:.39,.24,alongZ?.39:.3,r%3===2?0xE05A14:ORG)}
        for(let i=0;i<n;i++){const u=-len/2+.2+i*.4;[-.09,.09].forEach(e=>K.cyl(alongZ?x+e:x+u+e,rows*.25,alongZ?zr+u:zr,.05,.05,ORG))}
        sol(alongZ?x-.16:x-len/2,alongZ?x+.16:x+len/2,alongZ?zr-len/2:zr-.16,alongZ?zr+len/2:zr+.16,rows*.25)};
      const col=(x,zr,hh)=>{K.box(x,0,zr,.42,hh,.42,ORG);[-.1,.1].forEach(a=>[-.1,.1].forEach(b=>K.cyl(x+a,hh,zr+b,.05,.05,ORG)));sol(x-.21,x+.21,zr-.21,zr+.21,hh)};
      const pyr=new T.ConeGeometry(.5,1,4,1);const pyramid=(x,zr,s)=>{K.geo(pyr,x,s*.5,zr,s*1.5,s,s*1.5,0xF4F6FA,{ry:Math.PI/4});K.geo(pyr,x,s*.5+.002,zr,s*1.53,s*.35,s*1.53,0x1F4FB8,{ry:Math.PI/4});
        tp(cnv(128,128,(g,W,H)=>{g.clearRect(0,0,W,H);emb(g,W/2,H/2,50)}),.36,.36,x,s*.45,zr+s*.52,0);sol(x-s*.6,x+s*.6,zr-s*.6,zr+s*.6,s*.8)};
      /* площадка 2 — положения долями площадки (u — поперёк, v — от входа вглубь) */
      {const xa=X(355)+.07,xb=X(618)-.07,za=Zr(1257)-.07,zb=Zr(1460)+.07,A=(u,v)=>[xa+u*(xb-xa),za+v*(zb-za)];
        const bw=cnv(1024,512,(g,W,H)=>{g.fillStyle="#F06A1E";g.fillRect(0,0,W,H);g.fillStyle="#F2F2F0";g.fillRect(40,40,W-80,H-80);blasters(g,W-120,H-120,40,BCOL,9);g.strokeStyle="#2E6AFF";g.lineWidth=12;g.strokeRect(40,40,W-80,H-80);emb(g,W/2,H/2,40)});
        tp(bw,5.2,2.4,xa+.03,1.7,(za+zb)/2,Math.PI/2);K.box(xa+.02,.45,(za+zb)/2,.02,2.55,5.4,0x2E6AFF,{em:1.4});
        [[.25,.25,1.2],[.6,.7,1.1],[.8,.3,.9],[.35,.8,1.0]].forEach(([u,v,s])=>{const p=A(u,v);pyramid(p[0],p[1],s)});
        [[.15,.45,1.1],[.45,.15,.7],[.5,.45,1.2],[.7,.55,.9],[.9,.75,1.0],[.2,.9,.8],[.6,.92,1.2],[.85,.12,.6],[.4,.62,.7]].forEach(([u,v,h])=>{const p=A(u,v);col(p[0],p[1],h)});
        [[.3,.55,1.6,.75,false],[.7,.15,1.2,1.0,true],[.55,.3,2.0,.75,false],[.82,.5,1.6,1.0,true],[.45,.8,2.4,1.0,false]].forEach(([u,v,l,h,a])=>{const p=A(u,v);brick(p[0],p[1],l,h,a)});
        [[.08,.92],[.92,.92]].forEach(([u,v])=>{const p=A(u,v);K.box(p[0],0,p[1],.8,.8,.8,ORG);[-.2,.2].forEach(a=>[-.2,.2].forEach(b=>K.cyl(p[0]+a,.8,p[1]+b,.12,.1,ORG)));sol(p[0]-.4,p[0]+.4,p[1]-.4,p[1]+.4,.8)});
        [[.75,.85],[.12,.2]].forEach(([u,v])=>{const p=A(u,v);K.cyl(p[0],0,p[1],.06,1.4,0x2A2A2A);K.cyl(p[0],1.4,p[1],.42,.75,0x2E7A3A,{seg6:true});sol(p[0]-.1,p[0]+.1,p[1]-.1,p[1]+.1,1.4)});
        {const z=za+(zb-za)*.75;[-.45,.45].forEach(e=>K.box(xa+.03,0,z+e,.04,2.15,.06,0xF2C21E));K.box(xa+.03,2.12,z,.04,.06,.96,0xF2C21E)}
        K.box(xb-.05,2.0,(za+zb)/2,.06,.6,1.0,0x101215);K.box(xb-.085,2.04,(za+zb)/2,.01,.52,.92,0x3A4A5A,{em:.5});
        for(let i=0;i<4;i++)K.box((xa+xb)/2,HH-.1,za+(zb-za)*(.15+i*.23),xb-xa-2,.03,.08,0xF4F8FF,{em:1.6});rP("extg",xa+.25,zb+.4,Math.PI/2,0)}
      /* площадка 1 */
      {const xa=X(618)+.07,xb=X(880)-.07,za=Zr(1023)-.07,zb=Zr(1460)+.07,zm=Zr(1070),A=(u,v)=>[xa+u*(xb-xa),za+v*(zb-za)];
        const mural=()=>cnv(1024,256,(g,W,H)=>{g.fillStyle="#E8ECF2";g.fillRect(0,0,W,H);g.fillStyle="#1F4FB8";g.beginPath();g.moveTo(0,H);let x=0;while(x<W){g.lineTo(x+60,H*.25);g.lineTo(x+120,H*.7);g.lineTo(x+200,H*.15);g.lineTo(x+260,H*.6);x+=260}g.lineTo(W,H);g.fill();
          g.strokeStyle="#FFFFFF";g.lineWidth=10;g.beginPath();g.moveTo(0,H*.8);for(let x=0;x<W;x+=130)g.lineTo(x+65,x%260?H*.45:H*.85);g.stroke();g.fillStyle="#F06A1E";g.fillRect(0,0,W,10)});
        tp(mural(),Math.abs(zm-zb)-.2,2.2,xb-.02,1.75,(zm+zb)/2,-Math.PI/2,false);tp(mural(),xb-xa-.2,2.2,(xa+xb)/2,1.75,zb+.03,0,false);
        rP("shutter",xa+.17,za-3.0,Math.PI/2);rP("shutter",xa+.17,za-6.5,Math.PI/2);K.box(xa+.05,0,(za+zb)/2,.02,.03,za-zb,0x9A4DFF,{em:1.8});K.box(xb-.05,0,(zm+zb)/2,.02,.03,zm-zb,0x9A4DFF,{em:1.8});
        [.35,.7].forEach(v=>{const z=za+(zb-za)*v;K.box(xb-.05,2.0,z,.06,.6,1.0,0x101215);K.box(xb-.085,2.04,z,.01,.52,.92,0x3A4A5A,{em:.5})});
        const hx_=cnv(128,128,(g,W,H)=>{g.fillStyle="#E8ECF2";g.fillRect(0,0,W,H);hexp(g,W/2,H/2,50);g.fillStyle="#1A1A1A";g.fill();star(g,W/2,H/2,28,"#fff")});[.2,.45,.7].forEach(v=>tp(hx_,.3,.3,xa+.03,2.6,za+(zb-za)*v,Math.PI/2));
        /* крепость у дальней стены, вокруг — укрытия, колонны, бочки */
        {const p=A(.5,.85);brick(p[0],p[1],2.8,1.25,false);col(p[0]-1.6,p[1],1.6);col(p[0]+1.6,p[1],1.6)}
        [[.2,.3,1.6,1.0,true],[.75,.25,2.0,.75,false],[.4,.45,1.2,1.0,true],[.65,.55,2.4,1.0,false],[.15,.65,1.6,.75,false],[.85,.7,1.2,1.0,true],[.35,.72,2.0,.75,false],[.55,.15,1.6,1.0,true]].forEach(([u,v,l,h,a])=>{const p=A(u,v);brick(p[0],p[1],l,h,a)});
        [[.1,.1,1.2],[.9,.45,1.0],[.3,.9,1.3],[.75,.9,1.1],[.5,.35,.8],[.25,.55,1.0]].forEach(([u,v,h])=>{const p=A(u,v);col(p[0],p[1],h)});
        [[.62,.72],[.58,.75],[.12,.42]].forEach(([u,v],i)=>{const p=A(u,v);rP("barrel",p[0],p[1],i);sol(p[0]-.3,p[0]+.3,p[1]-.3,p[1]+.3,.88)});
        for(let i=0;i<8;i++)K.box((xa+xb)/2,HH-.1,za+(zb-za)*(.08+i*.12),xb-xa-2,.03,.08,0xF4F8FF,{em:1.6});rP("scam",xb-.2,za-.3,-Math.PI*.75,3.3);rP("extg",xb-.2,zb+4.4,-Math.PI/2,.0)}
      rP("extg",X(728)-.25,Zr(600),-Math.PI/2,0);rP("scam",X(545)+.25,Zr(580),Math.PI*.75,3.4);
    }
    function hqRender(now){if(HQ.on&&lite&&!HQ.forced){hqSet(false,false)}if(HQ.on&&HQ.comp){hqSize();HQ.grade.uniforms.uT.value=(now-HQ.t0)%10000/1000;HQ.comp.render()}else R.render(S,cam)}
    function frame(now){
      if(stopped)return;{const raw=now-last,Z=PZ,hk=(HALLZ[lastHall]&&HALLZ[lastHall].k)||"?";if(last&&raw>50&&!document.hidden){const q=Z.h[hk]||(Z.h[hk]={n50:0,n100:0,n250:0,max:0});q.n50++;if(raw>100)q.n100++;if(raw>250)q.n250++;if(raw>q.max)q.max=Math.round(raw)}Z.f++}
      if(stopped)return;const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;PZ.gt+=dt;
      /* этап 59: дальние мелкие вещи не рисуем — вдоль анфилады видно 200 м, и каждая чашка вдали была отдельным вызовом отрисовки.
         Мелкое (до 0,6 м) прячем дальше 28 м, среднее (до 2 м) — дальше 55 м; стены, полы и крупная мебель остаются. Слои объекта сохраняются и возвращаются как были */
      {const DC=frame.dc||(frame.dc={t:0,scan:-1e9,L:[],v:new T.Vector3()});DC.t+=dt;if(DC.t>.3){DC.t=0;
        if(now-DC.scan>3000){DC.scan=now;DC.L=[];S.traverse(o=>{if(!(o.isMesh)||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingSphere)return;const sc=o.getWorldScale(DC.v);const r=g.boundingSphere.radius*Math.max(sc.x,sc.y,sc.z);if(r<2&&isFinite(r))DC.L.push([o,r<.6?28*28:55*55])})}
        const px=P.x,pz=P.z,e=o=>{o.updateWorldMatrix(true,false);return DC.v.setFromMatrixPosition(o.matrixWorld)};
        for(let i=0;i<DC.L.length;i++){const [o,d2]=DC.L[i];const w=e(o),dx=w.x-px,dz=w.z-pz,far=dx*dx+dz*dz>d2*(lite?.45:1);
          if(far){if(o.layers.mask!==0){o.userData._lm=o.layers.mask;o.layers.mask=0}}else if(o.layers.mask===0&&o.userData._lm){o.layers.mask=o.userData._lm;o.userData._lm=0}}
        /* этап 81: пачки одинаковых вещей (фрукты, круассаны) и встроенная библиотека — не рисуем издалека, их всё равно не видно */
        REAL.items.forEach(it=>{if(!it.inst||!it.loaded||!it.g.visible)return;const R2=lite?20*20:38*38;it.g.children.forEach(im=>{const c=im.userData.ic;if(!c)return;const dx=it.g.position.x+c[0]-px,dz=it.g.position.z+c[1]-pz;im.visible=dx*dx+dz*dz<R2})});
        if(LBX&&LBEMB){const v=!!LB||((px-LOX)*(px-LOX)+(pz-LOZ)*(pz-LOZ)<(lite?26*26:45*45));LBX.cells.forEach(g=>{if(g.visible!==v)g.visible=v})}
        if(MKG&&MKG.g.visible)MKG.ch.forEach(im=>{const c=im.userData.mkc,w=DC.v.set(c[0],0,c[1]).applyMatrix4(im.matrixWorld),dx=w.x-px,dz=w.z-pz;im.visible=dx*dx+dz*dz<(lite?24*24:34*34)})}}
      /* этап 59: замер скорости у посетителя — средние кадры/с за 25 с и за 3 мин в журнал (server/schema15.sql) */
      if(!document.hidden){const PF=frame.pf||(frame.pf={t:0,n:0,slow:0,sent:0,hall:{}});const rd=(now-(PF.prev||now))/1000;PF.prev=now;if(rd>0&&rd<1){PF.t+=rd;PF.n++;if(rd>.05)PF.slow++;const hk=(HALLZ[lastHall]||{}).k||"";if(hk){const h=PF.hall[hk]||(PF.hall[hk]=[0,0]);h[0]+=rd;h[1]++}}
        if((PF.sent===0&&PF.t>25)||(PF.sent===1&&PF.t>180)){PF.sent++;try{const ri=R.info.render,hl={};Object.keys(PF.hall).forEach(k=>{const h=PF.hall[k];if(h[0]>2)hl[k]=Math.round(h[1]/h[0])});window.Backend&&Backend.clog&&Backend.clog("perf",{fps:+(PF.n/PF.t).toFixed(1),hall:(HALLZ[lastHall]||{}).k||"",q:HQ.on?"high":(lite?"lite":"norm"),data:{slow:+(PF.slow/PF.n).toFixed(3),sec:Math.round(PF.t),calls:ri.calls,tri:ri.triangles,px:+R.getPixelRatio().toFixed(2),w:canvas.width,h:canvas.height,halls:hl}})}catch(e){}}}
      else frame.pf&&(frame.pf.prev=0);
      const W=canvas.clientWidth,H=canvas.clientHeight;if(canvas.width!==Math.floor(W*R.getPixelRatio())||canvas.height!==Math.floor(H*R.getPixelRatio())){R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
      libZone();if(PM.well&&PM.well.on){pmWellStep(dt);R.render(PM.well.S,PM.well.cam);raf=requestAnimationFrame(frame);return}
      const fp=fpMode();
      /* ввод → желаемая скорость относительно камеры */
      let f=0,s=0,turn=0;if(keys.KeyW||keys.ArrowUp)f+=1;if(keys.KeyS||keys.ArrowDown)f-=1;if(keys.KeyA)s-=1;if(keys.KeyD)s+=1;
      /* ←/→ поворачивают камеру в обоих видах (≈2 рад/с, с плавным разгоном); A/D — шаг вбок */
      if(keys.ArrowLeft)turn+=1;if(keys.ArrowRight)turn-=1;
      if(joy){f-=joy.dy;s+=joy.dx}
      C.tv=(C.tv||0)+(turn*2-(C.tv||0))*(1-Math.exp(-dt*10));if(Math.abs(C.tv)<1e-3)C.tv=0;C.yaw+=C.tv*dt;if(turn)lastLook=now;
      const sy=Math.sin(C.yaw),cy=Math.cos(C.yaw);let ix=-sy*f+cy*s,iz=-cy*f-sy*s,m=Math.hypot(ix,iz);if(m>1){ix/=m;iz/=m;m=1}
      const spd=((keys.ShiftLeft||keys.ShiftRight||keys.RunTap)?RUN:WALK)*(1-.35*DREAM.k)*(FIGHT.blk?.45:1);let tx=ix*spd,tz=iz*spd;
      const rail_=LB?libRail(dt,ix,iz,m,spd,f):false;
      if(m>.05)target=null;else if(target){const dx=target.x-P.x,dz=target.z-P.z,d=Math.hypot(dx,dz);if(d<.15){target=null;tx=tz=0}else{const v=WALK*Math.min(1,d/.6);tx=dx/d*v;tz=dz/d*v}}
      if(GS.sit&&(m>.05||target||jumpQ))toggleSit(false);if(GS.waveT>0){GS.waveT-=dt;if(GS.waveT<=0){GS.waveT=0;syncG()}}
      const kk=(1-Math.exp(-dt*((m>.05||target)?9:7)))*(V.ground?1:.35);if(!rail_){V.x+=(tx-V.x)*kk;V.z+=(tz-V.z)*kk}
      if(Math.abs(V.x)<.004)V.x=0;if(Math.abs(V.z)<.004)V.z=0;
      if(!rail_&&(V.x||V.z)){if(!moveBy(V.x*dt,V.z*dt)&&target)target=null}
      /* прыжок и гравитация (этап 4): опора — пол или верх низкого препятствия под фигурой */
      if(jumpQ){jumpQ=false;if(V.ground&&!rail_){V.vy=JUMP_V;V.ground=false}}
      if(!rail_&&!SEAT)stepVert(dt);
      const sp=Math.hypot(V.x,V.z);
      /* куда смотрит фигура */
      if(fp)P.yaw=C.yaw;else if(sp>.25)P.yaw+=angDiff(P.yaw,Math.atan2(-V.x,-V.z))*(1-Math.exp(-dt*12));
      /* с джойстиком камера понемногу заходит за спину идущей фигуры */
      if(!fp&&joy&&sp>.3&&now-lastLook>900){const d=angDiff(C.yaw,P.yaw);if(Math.abs(d)<2.2)C.yaw+=d*(1-Math.exp(-dt*1.1))*Math.min(1,sp/WALK)}
      const hi=hallAt(P.z,P.x);
      /* камера */
      if(fp){C.cur=C.d=0;if(V.ground&&sp>.3)bob+=dt*9*sp/WALK;cam.position.set(P.x,P.y+1.55+(reduce?0:Math.sin(bob)*.022),P.z)}
      else{pivT.set(P.x,P.y+1.55,P.z);if(pivT.distanceTo(piv)>3)piv.copy(pivT);else piv.lerp(pivT,1-Math.exp(-dt*(reduce?30:14)));
        C.cur+=(C.want-C.cur)*(1-Math.exp(-dt*8));
        back.set(Math.sin(C.yaw)*Math.cos(C.pitch),-Math.sin(C.pitch),Math.cos(C.yaw)*Math.cos(C.pitch));
        cray.set(piv,back);cray.near=0;cray.far=C.cur+.3;const hit=cray.intersectObjects(camBlock,false)[0];
        const want=hit?Math.max(.3,hit.distance-.3):C.cur;if(want<C.d)C.d=want;else C.d+=(want-C.d)*(1-Math.exp(-dt*5));
        cam.position.copy(piv).addScaledVector(back,C.d);cam.position.y=Math.max(.25,Math.min(HALLZ[hi].H-.15,cam.position.y))}
      cam.rotation.set(C.pitch,C.yaw,0);
      if(SEAT){/* этап 55: садится с пола — ноги стоят, таз опускается на сиденье; встаёт — тоже с сиденья, а не с пола */
        const A_=me.userData.av,live=!!(A_&&A_.ready&&HUM.on);let k=live?Math.max(0,Math.min(1,A_.sw||0)):(GS.sit?1:0);if(GS.sit&&live&&A_.cur==="sit")k=1;
        if(SEAT.ax===undefined){const dx=SEAT.fx-SEAT.x,dz=SEAT.fz-SEAT.z,dl=Math.hypot(dx,dz)||1,r=Math.min(.32,dl);SEAT.ax=SEAT.x+dx/dl*r;SEAT.az=SEAT.z+dz/dl*r}
        if(GS.sit||k>.04){const e=k*k*(3-2*k);P.x=SEAT.ax+(SEAT.x-SEAT.ax)*e;P.z=SEAT.az+(SEAT.z-SEAT.az)*e;P.y=live?SEAT.fy+(SEAT.y-.46-SEAT.fy)*k:SEAT.y;P.sy=GS.sit?SEAT.y:0;P.yaw=SEAT.yaw;V.x=V.z=V.vy=0;V.ground=true}
        else{P.x=SEAT.ax;P.z=SEAT.az;P.y=SEAT.fy;P.sy=0;V.x=V.z=V.vy=0;V.ground=true;SEAT=null}}
        me.position.set(P.x,P.y,P.z);me.rotation.y=P.yaw;me.visible=!fp&&C.d>.75;animFig(me,dt,SEAT?0:sp,!V.ground,t);P.g=gestNow();poseFig(me,dt,P.g,t);if(HOLD.on){const f_=me.userData.fig;if(HOLD.g.parent!==(f_.hand||f_.armR))holdAttach(f_,HOLD.g);f_.armR.rotation.x=1.15;f_.armR.rotation.z=0}
      FIGHT.step(dt,now,t);/* этап 60: разворот на месте — фигура переступает ногами, а не крутится на месте как статуя */{const ry=me.rotation.y,pr=me.userData._ry==null?ry:me.userData._ry;me.userData._ry=ry;const yr=dt>0?Math.abs(angDiff(pr,ry))/dt:0;me.userData._tt=yr>1.4?.28:Math.max(0,(me.userData._tt||0)-dt)}
      avStep(me,dt,SEAT?0:(sp<.15&&V.ground&&me.userData._tt>0?.5:sp),!V.ground,P.g,!!SEAT,false,0);
      /* шаги по фазе походки: каждый полупериод — шаг (бег — чаще и громче) */
      {const ss_=Math.sin(me.userData.fig.ph)>=0;if(V.ground&&sp>.6){if(ss_!==frame._ss)snd.step(sp>WALK+.6,V.gy>.05?"furn":HALLZ[hi].floor)}frame._ss=ss_}
      {const gy=groundAt(P.x,P.z,P.y,0);me.userData.fig.blob.position.y=gy+.013-P.y;me.userData.fig.blob.scale.setScalar(Math.max(.5,1-(P.y-gy)*.6))}
      if(hi!==lastHall){lastHall=hi;const hz=HALLZ[hi];if(MKG&&MKG.hi>=0)MKG.g.visible=adj(MKG.hi,hi);window.__MZ_HALL=hz&&hz.k||"";try{zoneHook(hz)}catch(e){}try{if(window.Backend&&Backend.track&&hz)Backend.track("hall",String(hz.space&&hz.space.title||hz.k||"").slice(0,80))}catch(e){}if(window.MuseumEditor)MuseumEditor.enter({key:hz.k,floor:WORLD?String(WF.floor):"-1",hall:hz.space&&hz.space.kind==="hall"?hz.space.id:"",visitor:!!(hz.space&&hz.space.kind!=="hall"),label:TN(hz.k),mount:wrap});whereEl.textContent=TN(hz.k);whereSm.textContent=WORLD?(hz.world==="r"?(isHallRow(hz.space)?"ЗАЛ АВТОРА":"ПРОСТРАНСТВО ПОСЕТИТЕЛЯ"):(WF.floor==="mk"?"СУПЕРМАРКЕТ · ЭТАЖ М":WF.floor==="cl"?"КЛУБ ЭНТУЗИАСТОВ · КРЫЛО":"ЭТАЖ "+wLab(WF.floor))):hz.abr?"ЗАЛ АВТОРА":hz.branch?"БОКОВАЯ ВЕТКА":hz.side?"БОКОВОЙ ЗАЛ":`ЗАЛ КНИГИ ${hi+1} ИЗ ${NH}`;
        bar.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.h===hi)));updFound();showTitle(hi);mapDirty=true}
      /* этап 13: из ветки зала автора видны её зал и соседи — дальние слои не отключаются */
      const ab_=!!HALLZ[hi].abr||!!HALLZ[hi].emb||/^w(fight|top|gh|gc|pal|pr\d+)$/.test(HALLZ[hi].k);if(BOOK&&(hi>=IB&&!ab_)!==farOff){farOff=hi>=IB&&!ab_;if(farOff)cam.layers.disable(FAR);else cam.layers.enable(FAR)}
      {const mo=BOOK&&hi>=IB&&hi!==IB&&!ab_;if(mo!==midOff){midOff=mo;if(mo)cam.layers.disable(MID);else cam.layers.enable(MID)}}
      {const no=HALLZ[hi].branch==="r"||hi===IB2;if(no!==nearOff){nearOff=no;if(no)cam.layers.disable(NEAR);else cam.layers.enable(NEAR)}}
      stepAir(dt);if(window.__GAPM){S.background=new T.Color(0xff00ff);if(S.fog){S.fog.near=900;S.fog.far=1000}}stepLights();stepDbl(dt,t,hi);realStep(now,hi);hqxStep(now,hi);natStep(now,hi);stepProps(hi,t,dt);if(BOOK){stepNiche(t,hi);stepTower(t,hi);stepEmb(hi)}stepPhotos(hi);if(BOOK)hsStep(hi);if(LB)libStep(dt,now);else if(MKW)mkStep(now);else if(CLW)clStep(now);if(EZ){clStep(now);fzStep(dt,now);teleStep(dt);pmStep(dt,now)}else if(WORLD)stepWorld(hi,now);else stepBranch(hi,now);dreamStep(now);if(LB&&!LBEMB)dnoStep(dt,now);if(BOOK){krDoorStep(now);klDoorStep()}if(hi!==arrSync.h){arrSync.h=hi;arrSync(hi)}if(!(typeof PM!=="undefined"&&PM.trackOn))mus.want(HALLZ[hi].room&&HALLZ[hi].room.mus||HALLZ[hi].k);
      /* звуковые постели: тот же переход у проёмов, что и у воздуха залов (±2,5 м) */
      if(now-(frame._am||0)>120){const ddt=(now-(frame._am||now))/1000;frame._am=now;const {i,j,t:tt}=blendAt(P.x,P.z),W={};
        W[HALLZ[i].k]=1-tt;if(j!==i)W[HALLZ[j].k]=tt;snd.mix(W,ddt)}
      /* стрелка идёт только под взглядом */
      if(clockHand){cam.getWorldDirection(fwd);tmpV.copy(clockPos).sub(cam.position);const d=tmpV.length();tmpV.normalize();if(fwd.dot(tmpV)>.93&&d<8+C.d)clockHand.rotation.z-=dt*Math.PI*2/60}
      if(leds.length&&Math.random()<.2)leds[Math.floor(Math.random()*leds.length)].visible=Math.random()>.3;
      anim.forEach(a=>a(t));if(screens.length&&Math.floor(now/700)!==frame._s){frame._s=Math.floor(now/700);drawScreens(t)}
      /* ближайший предмет: рядом с фигурой и в стороне взгляда камеры */
      const fx=-sy,fz=-cy;let best=null,bd=2.6;clickable.forEach(o=>{o.getWorldPosition(tmpV);const dx=tmpV.x-P.x,dz=tmpV.z-P.z,d=Math.hypot(dx,dz);if(d<bd&&(d<.9||(dx*fx+dz*fz)/d>.5)){bd=d;best=o}});
      const touch=coarse.matches;
      if(!INS.on&&(best!==nearObj||touch!==frame._t)){nearObj=best;frame._t=touch;if(bAct)bAct.dataset.on=best?"1":"0";const dbl=!!(best&&best.userData.dbl);setAct(dbl?"talk":"look",dbl?best.userData.label:"");
        if(best){nearEl.hidden=false;nearEl.textContent=dbl?best.userData.label+" · двойник — "+(touch?"кнопка «говорить»":"E, чтобы поговорить"):(best.userData.label||"Предмет")+(best.userData.n?" · запись "+best.userData.n:"")+(touch?" — кнопка «смотреть»":best.userData.id&&!WORLD&&OBJM[best.userData.id]?" — E: карточка · T: взять":" — E или клик")}else nearEl.hidden=true}
      if(opt.multi){peersStep(dt,hi,t);stepBubbles(fp);voiceStep(now,hi)}
      stepHL(t);if(now-(frame._lh||0)>350){frame._lh=now;layHud()}if(mapOpen&&(mapDirty||now-mapT0>(lite?250:66))){mapT0=now;drawMap()}stepFps(now);
      stepLOD();if(INS.on)insStep();hqRender(now);calls=R.info.render.calls;if(INS.on&&INS.hold){const ac=R.autoClear;R.autoClear=false;R.clearDepth();R.render(INS.S,INS.cam);R.autoClear=ac}
      else if(HOLD.on&&HOLD.fp&&fp){holdFpAnim(now);if(HOLD.cam.aspect!==cam.aspect){HOLD.cam.aspect=cam.aspect;HOLD.cam.updateProjectionMatrix()}const ac=R.autoClear;R.autoClear=false;R.clearDepth();R.render(HOLD.S,HOLD.cam);R.autoClear=ac}raf=requestAnimationFrame(frame);
    }

    /* этап 9: раскладка HUD без наложений: «сейчас играет» поднимается над рядом кнопок, если они встретились (узкий вид ~800 px);
       блок подсказок не выше карты — иначе прокручивается */
    function layHud(){if(stopped)return;const np=hud.querySelector(".mz-np"),ctl=hud.querySelector(".mz-ctl"),keys=hud.querySelector(".keys"),map=hud.querySelector(".mz-map");if(!ctl||!np)return;
      const W=wrap.getBoundingClientRect(),ph=coarse.matches;np.style.bottom="";
      if(!ph&&!np.hidden){const a=np.getBoundingClientRect(),c=ctl.getBoundingClientRect();if(a.width&&a.right>c.left-8&&a.bottom>c.top-4)np.style.bottom=Math.round(W.bottom-c.top+8)+"px"}
      if(keys&&map&&!ph){const c=ctl.getBoundingClientRect(),m=map.getBoundingClientRect(),avail=Math.round((W.bottom-100)-(m.bottom+8));keys.style.maxHeight=Math.max(60,avail)+"px"}}
    stopFns.push(()=>{const k=hud.querySelector(".keys"),n=hud.querySelector(".mz-np");if(k)k.style.maxHeight="";if(n)n.style.bottom=""});
    /* чат зала в полноэкранном виде: последние реплики зала и поле ввода; пишет через тот же канал Live (room.emit("hallchat")) */
    const chat=(function(){
      const M=opt.multi,ok=!!(M&&M.chat&&M.say);const el=document.createElement("div");el.className="mz-chat";el.hidden=true;
      el.innerHTML=`<button type="button" class="mz-chatt" aria-expanded="true" aria-controls="mz-chatb">Чат зала<i aria-hidden="true">▾</i></button><div class="mz-chatb" id="mz-chatb"><div class="mz-chatl" role="log" aria-live="polite"></div><form class="mz-chatf"><input maxlength="300" placeholder="Сказать тем, кто в этом зале" aria-label="Сообщение в чат зала" enterkeyhint="send"><button type="submit">Сказать</button></form><p class="mz-chatm" role="status"></p></div>`;
      if(ok)hud.appendChild(el);
      const tg=el.querySelector(".mz-chatt"),lg=el.querySelector(".mz-chatl"),fm=el.querySelector("form"),inp=el.querySelector("input"),msg=el.querySelector(".mz-chatm");
      let open_=!coarse.matches,iv=0,off_=null,noteT=0,lastH="";
      const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
      const setOpen=v=>{open_=v;el.dataset.mzc=v?"1":"0";tg.setAttribute("aria-expanded",String(v))};setOpen(open_);
      const note=t=>{msg.textContent=t||"";clearTimeout(noteT);if(t)noteT=setTimeout(()=>{msg.textContent=""},6000)};
      function draw(){if(el.hidden||!ok)return;const h=window.__curHall||"";const c=M.chat(h,5);const k=h+"|"+c.msgs.map(m=>m.at+m.text).join("|");if(k===lastH)return;lastH=k;
        tg.firstChild.textContent=h?"Чат зала «"+(window.__curHallName||h)+"»":"Чат музея";
        lg.innerHTML=c.msgs.map(m=>`<div class="mz-chm${m.me?" me":""}"><b>${esc(m.who)}</b> ${esc(m.text)}</div>`).join("")||`<div class="mz-chm mz-che">Тишина.</div>`;lg.scrollTop=lg.scrollHeight}
      on(tg,"click",()=>{setOpen(!open_);if(open_)draw()});
      on(fm,"submit",async ev=>{ev.preventDefault();const t=inp.value.trim();if(!t)return;const r=await M.say(window.__curHall||"",t);if(r&&r.ok){inp.value="";note("")}else note(r&&r.note||"Сообщение не ушло.")});
      on(inp,"focus",()=>{const c=M.chat(window.__curHall||"",1);if(!c.room)note(c.note||"")});
      /* клавиши в поле не управляют фигурой (kd пропускает input); Esc — вернуть управление сцене */
      on(inp,"keydown",ev=>{if(ev.key==="Escape"){ev.preventDefault();inp.blur();try{canvas.focus({preventScroll:true})}catch(e){}}ev.stopPropagation()});
      on(inp,"keyup",ev=>ev.stopPropagation());
      return {show(v){if(!ok)return;el.hidden=!v;clearInterval(iv);if(off_){off_();off_=null}if(v){lastH="";draw();iv=setInterval(draw,1500);if(M.sub)off_=M.sub(draw)}else{note("");if(document.activeElement===inp)inp.blur()}},
        dispose(){clearInterval(iv);clearTimeout(noteT);if(off_)off_();el.remove()},el}
    })();

    /* ---------- этап 7: «на весь экран». Fullscreen API на .hallwrap; где его нет или он отклонён (iPhone) — заливка окна средствами CSS.
       Всё, что сайт и музей кладут в body поверх музея (карточка предмета .overlay, просмотр .lbx, лупа, панели «персонаж» и «музыка залов»),
       на время полноэкранного вида переносится внутрь .hallwrap и возвращается обратно. Чат зала — компактная панель внутри музея ---------- */
    const FS=(function(){
      const btn=hud.querySelector(".mz-fsb"),d=document,B=d.body;
      const fsEl=()=>d.fullscreenElement||d.webkitFullscreenElement||null;
      const api=!!((wrap.requestFullscreen||wrap.webkitRequestFullscreen)&&(d.fullscreenEnabled||d.webkitFullscreenEnabled));
      const SEL=".overlay,.lbx,.loupe,.mz-cust,.mz-pv";
      let mode="",scrollY0=0,bodySt=null,mo=null,pendT=0;
      const move=(n,to)=>{const a=d.activeElement,had=a&&n.contains(a);to.appendChild(n);if(had)try{a.focus({preventScroll:true})}catch(e){}};
      const adopt=n=>{if(n&&n.nodeType===1&&n.parentNode===B&&n.matches(SEL))move(n,wrap)};
      /* этап 9: кнопка наверху; в полноэкранном виде — «свернуть» и значок выхода */
      const IC_IN='<path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" stroke-width="1.6"/>',IC_OUT='<path d="M6 2v4H2M14 6h-4V2M10 14v-4h4M2 10h4v4" fill="none" stroke="currentColor" stroke-width="1.6"/>';
      const ui=v=>{btn.setAttribute("aria-pressed",String(v));btn.setAttribute("aria-label",v?"Свернуть: выйти из полноэкранного вида":"На весь экран");btn.title=v?"Свернуть (P)":"На весь экран (P)";
        btn.querySelector("svg").innerHTML=v?IC_OUT:IC_IN;btn.querySelector(".mz-lf").textContent=v?"свернуть":"на весь экран";btn.querySelector(".mz-ls").textContent=v?"свернуть":"экран"};
      function on_(m){mode=m;wrap.classList.add("mz-full");wrap.classList.toggle("mz-fill",m==="fill");ui(true);
        [...B.children].forEach(adopt);B.appendChild=function(n){return n&&n.nodeType===1&&n.matches(SEL)?wrap.appendChild(n):Node.prototype.appendChild.call(B,n)};mo=new MutationObserver(rs=>rs.forEach(r=>r.addedNodes.forEach(adopt)));mo.observe(B,{childList:true});
        chat.show(true);qTop();try{canvas.focus({preventScroll:true})}catch(e){}{const c=d.getElementById("mzCarry");if(c)setTimeout(()=>c.remove(),120)}}
      function off(){if(!mode)return;const m=mode;mode="";clearTimeout(pendT);if(mo){mo.disconnect();mo=null}if(Object.prototype.hasOwnProperty.call(B,"appendChild"))delete B.appendChild;
        [...wrap.children].filter(n=>n.matches(SEL)).forEach(n=>move(n,B));
        wrap.classList.remove("mz-full","mz-fill");ui(false);chat.show(false);
        if(m==="fill"&&bodySt){Object.assign(B.style,bodySt);bodySt=null}
        if(m!=="pending")try{window.scrollTo(0,scrollY0)}catch(e){}qTop()}
      function fill(){bodySt={position:B.style.position,top:B.style.top,left:B.style.left,right:B.style.right,overflow:B.style.overflow};
        Object.assign(B.style,{position:"fixed",top:-scrollY0+"px",left:"0",right:"0",overflow:"hidden"});on_("fill")}
      /* этап 22: настоящий полноэкранный режим берётся на корне страницы, а окно музея растягивается поверх (mz-fill). Корень переживает смену мира в лифте — экран не мигает */
      const ROOT=d.documentElement;let nat=false;
      function enter(){if(mode||stopped)return;scrollY0=window.scrollY||0;
        if(api){if(fsEl()===ROOT){nat=true;fill();return}mode="pending";let r;try{r=(ROOT.requestFullscreen||ROOT.webkitRequestFullscreen).call(ROOT,{navigationUI:"hide"})}catch(e){mode="";fill();return}
          if(r&&r.catch)r.catch(()=>{if(mode==="pending"){mode="";fill()}});
          pendT=setTimeout(()=>{if(mode==="pending"&&fsEl()!==ROOT){mode="";fill()}},1500);return}
        fill()}
      function exit(){if(mode==="fill"){if(nat&&fsEl()===ROOT){nat=false;try{const r=(d.exitFullscreen||d.webkitExitFullscreen).call(d);if(r&&r.catch)r.catch(()=>{})}catch(e){}}off();return}if(mode)off()}
      const onChange=()=>{const f=fsEl();if(f===ROOT){if(mode==="pending"){clearTimeout(pendT);mode="";nat=true;const y=scrollY0;fill();scrollY0=y}}else if(mode==="pending"||(mode==="fill"&&nat)){nat=false;off()}};
      on(d,"fullscreenchange",onChange);on(d,"webkitfullscreenchange",onChange);
      on(btn,"click",()=>{mode?exit():enter()});
      stopFns.push(()=>{const b=hud.querySelector(".mz-fstop");if(b)b.remove()});
      stopFns.push(()=>{const keep=CARRY&&CARRY.fs&&Date.now()-CARRY.at<10000;if(nat&&fsEl()===ROOT&&!keep)try{(d.exitFullscreen||d.webkitExitFullscreen).call(d)}catch(e){}off();chat.dispose()});
      return {toggle(){mode?exit():enter()},exit,get mode(){return mode},get api(){return api}};
    })();
    canvas.__mz.fs=FS;canvas.__mz.chat=chat;
    /* этап 8, часть 2: предметы комнат посетителей, кнопка расстановки, старт мира, отладка; уход — освободить всё своё */
    if(WORLD){WR.forEach(wPlaceAll);goHall(W_START)}
    /* этап 13: ветки залов автора — предметы и картины; адрес зала (#space-<id>) — сразу в него */
    BRQ.forEach(wPlaceAll);if(BOOK&&opt.enterBranch){const Q=BRQ.find(q=>q.s.id===opt.enterBranch);if(Q)goHall(Q.hi)}
    /* этап 12: после «Применить без перезагрузки» — туда же, где стоял посетитель */
    if(BOOK&&opt.resume&&isFinite(+opt.resume.x)&&isFinite(+opt.resume.z)&&inWalk(+opt.resume.x,+opt.resume.z)){P.x=+opt.resume.x;P.z=+opt.resume.z;P.yaw=C.yaw=+opt.resume.yaw||0;piv.set(P.x,1.55,P.z)}
    canvas.__mz.hs=()=>({styles:Object.keys(HS),light:Object.assign({},HS_T),surf:Object.values(HSG).map(G=>({k:G.k,part:G.part,state:G.state,map:!!G.mat.map,color:G.def.color,slots:G.slots.length,applied:G.slots.filter(sl=>{const m=sl.mesh.material;return (Array.isArray(m)?m[sl.face===4?1:2]:m)===G.mat}).length,px:G.px||null})),
      paint:HSP.map(P=>({k:P.k,j:P.j,title:P.p.title,on:P.on,vis:P.g.visible,state:P.state,map:!!P.tex,size:P.size,x:+P.g.position.x.toFixed(2),y:+P.g.position.y.toFixed(2),z:+P.g.position.z.toFixed(2),click:clickable.indexOf(P.im)>=0}))});
    arrInit();
    if(carry&&carry.fs)setTimeout(()=>{if(!stopped&&!FS.mode)FS.toggle()},60);
    stopFns.push(()=>{WTEX.forEach(t=>t.dispose());WTEX.clear();Object.values(WG).forEach(g=>g&&g.dispose());Object.values(WMT).forEach(m=>m.dispose());WR.concat(BRQ).forEach(Q=>{Object.values(Q.surf).forEach(G=>G.mat.dispose());Q.objs.forEach(Wo=>{if(Wo.imat)Wo.imat.dispose();if(Wo.pmat)Wo.pmat.dispose()});Q.meshes.forEach(m=>m.geometry.dispose());if(Q.plate.mesh){Q.plate.mesh.geometry.dispose();Q.plate.mesh.material.dispose()}});WAIR.forEach(k=>{delete AIR[k];delete SNDK[k]});window.__curHallName=""});
    Object.defineProperty(canvas.__mz,"world",{get(){return WORLD?{floor:WF.floor,id:WID,lc:W_LC,rooms:WR.map(Q=>({id:Q.s.id,title:Q.s.title,status:Q.s.status,hi:Q.hi,side:Q.side,zc:Q.zc,door:Q.door,on:Q.on,F:Q.F,w:+Q.r.w,d:+Q.r.d,h:+Q.r.h,canEdit:!!Q.s.canEdit,plate:!!Q.plate.tex,
      surf:Object.values(Q.surf).map(G=>({key:G.key,state:G.state,img:G.def.img||"",fit:G.fit||G.def.fit,tile:G.tile||null,map:!!G.mat.map,wrap:G.mat.map?G.mat.map.wrapS:null,color:"#"+G.mat.color.getHexString(),px:G.mat.map&&G.mat.map.__px||null,meshes:G.meshes.length,vis:G.meshes.filter(m=>m.visible).length})),
      objs:Q.objs.map(Wo=>({id:Wo.o.id,name:Wo.o.name,kind:Wo.kind,pl:Wo.pl,state:Wo.state||"",map:!!(Wo.imat&&Wo.imat.map),size:Wo.size,x:+Wo.grp.position.x.toFixed(3),z:+Wo.grp.position.z.toFixed(3),y:+Wo.grp.position.y.toFixed(3),vis:Wo.grp.visible,blk:Wo.blk?Wo.blk.slice(0,4):null}))})),lift:LIFT&&{x:LIFT.x,z:LIFT.z},start:W_START}:{lift:LIFT&&{x:LIFT.x,z:LIFT.z},late:LATE,bookPed:Object.keys(BOOKPED).length}}});
    /* этап 13: ветки залов автора (для проверок) */
    Object.defineProperty(canvas.__mz,"abr",{get(){return BRQ.map(Q=>({id:Q.s.id,title:Q.s.title,hi:Q.hi,k:Q.k,par:Q.br.i,parK:Q.br.k,wall:Q.br.wall,at:Q.br.at,c:Q.br.c,F:Q.F,door:Q.door,on:Q.on,plate:!!Q.plate.tex,
      hit:HALLZ[Q.hi].hit,spawn:HALLZ[Q.hi].spawn,meshes:Q.meshes.length,vis:Q.meshes.filter(m=>m.visible).length,light:HS_T[Q.k]||null,
      objs:Q.objs.map(Wo=>({id:Wo.o.id,name:Wo.o.name,p:!!Wo.o._p,kind:Wo.kind,state:Wo.state,vis:!!(Wo.grp&&Wo.grp.visible),pl:Wo.pl,size:Wo.size,x:Wo.grp?+Wo.grp.position.x.toFixed(2):null,z:Wo.grp?+Wo.grp.position.z.toFixed(2):null})),
      surf:Object.values(Q.surf).map(G=>({key:G.key,state:G.state,color:G.def.color,fit:G.fit||null}))}))}});
    Object.defineProperty(canvas.__mz,"arr",{get(){return {can:ARR.can,open:ARR.open,hi:ARR.hi,sel:ARR.sel,btn:ARR.btn?!ARR.btn.hidden:false,msg:ARR.el?ARR.el.querySelector(".mz-arrs").textContent:""}}});
    canvas.__mz.act=o=>activate(o);Object.defineProperty(canvas.__mz,"voice",{get(){return VO?Object.assign(VO.dbg(),{btn:micB?micB.getAttribute("aria-pressed"):null,note:vNote&&!vNote.hidden?vNote.textContent:""}):null}});canvas.__mz.mic=()=>micToggle();Object.defineProperty(canvas.__mz,"essays",{get(){return {on:ESH.on,n:ESH.n,books:ESH.books.map(b=>({go:b.userData.go,label:b.userData.label,x:+b.position.x.toFixed(2),y:+b.position.y.toFixed(2),z:+b.position.z.toFixed(2)}))}}});canvas.__mz.clickables=()=>clickable;Object.defineProperty(canvas.__mz,"mem",{get(){return {geo:R.info.memory.geometries,tex:R.info.memory.textures,prog:(R.info.programs||[]).length}}});canvas.__mz.arrAct=arrAct;canvas.__mz.arrOpen=arrOpen;canvas.__mz.arrSel=id=>{ARR.sel=id;arrDraw("")};canvas.__mz.liftOpen=liftOpen;canvas.__mz.bookPed=id=>{const g=BOOKPED[id];return g?{x:g.position.x,z:g.position.z,r:g.userData.r||0,manual:!!g.userData.manual,hall:hallAt(g.position.z,g.position.x)}:null};canvas.__mz.peers=()=>PEERS.map(p=>({id:p.id,hall:p.hall}));canvas.__mz.avatars=()=>Object.keys(AV);
    /* ---------- этап 33: драка. Здоровье — пять сердец (100). X — удар рукой (с вещью в руке — удар вещью), Q — бросить вещь (без вещи — схватить ближайшую мелочь и бросить).
       Противники: спарринг-двойники на ринге у океана (дают сдачи) и груша; другие посетители — если есть связь (Live). Нокаут — очнуться у входа зала ---------- */
    const FIGHT=(function(){const F={hp:100,max:100,lastHurt:-1e9,lastAct:-1e9,ko:0,cd:0,npcs:[],proj:[],shake:0,hud:null,vig:null,koEl:null,used:false};
      const css=document.createElement("style");css.textContent=`.mz-hp{position:absolute;left:12px;bottom:112px;max-width:calc(100% - 24px);flex-wrap:wrap;display:flex;align-items:center;gap:6px;padding:5px 9px;border-radius:9px;background:rgba(16,18,21,.62);color:#F4EFE6;font:600 12px "Golos Text",sans-serif;pointer-events:none;z-index:6;transition:opacity .4s}
        @media (pointer:coarse){.mz-hp{left:12px;bottom:auto;top:118px}.mz-hp small{display:none}}
        .mz-hp i{font-style:normal;font-size:15px;letter-spacing:1px}.mz-hp small{font-weight:400;opacity:.7;margin-left:4px}.mz-hp.hit{animation:mzhp .35s}@keyframes mzhp{0%{transform:translateX(-4px)}50%{transform:translateX(4px)}}
        .mz-vig{position:absolute;inset:0;pointer-events:none;z-index:5;box-shadow:inset 0 0 120px 40px rgba(200,20,10,.0);transition:box-shadow .25s}
        .mz-ko{position:absolute;inset:0;z-index:7;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(8,9,11,.82);color:#F4EFE6;font:600 28px "Golos Text",sans-serif;pointer-events:none;opacity:0;transition:opacity .5s}.mz-ko small{font:400 14px "Golos Text",sans-serif;opacity:.75;margin-top:8px}`;document.head.appendChild(css);
      F.hud=document.createElement("div");F.hud.className="mz-hp";wrap.appendChild(F.hud);F.vig=document.createElement("div");F.vig.className="mz-vig";wrap.appendChild(F.vig);
      F.koEl=document.createElement("div");F.koEl.className="mz-ko";F.koEl.innerHTML="Нокаут<small>вы очнётесь у входа в зал</small>";wrap.appendChild(F.koEl);
      stopFns.push(()=>{css.remove();F.hud.remove();F.vig.remove();F.koEl.remove()});
      function hud(){const n=F.hp/20;let h="";for(let i=0;i<5;i++)h+=n>=i+1?"♥":n>=i+.5?"❥":"♡";F.hud.innerHTML=`<i>${h}</i>${Math.ceil(F.hp)}<small>F — удар · R — блок · Q — бросок · T — взять</small>`}
      hud();
      const fwd=y=>[-Math.sin(y),-Math.cos(y)];
      /* цели: двойники-спарринг и чужие фигуры */
      function targets(){const L=F.npcs.filter(n=>n.hp>0).map(n=>({kind:"npc",n,x:n.g.position.x,z:n.g.position.z,y:n.g.position.y}));
        NPC.forEach(n=>{if(n.g.visible&&!(n.fx&&n.fx.down>0))L.push({kind:"dbl",n,x:n.x,z:n.z,y:0})});
        if(opt.multi&&opt.multi.hit)PEERS.forEach(p=>{const a=AV[p.id];if(a&&a.visible!==false)L.push({kind:"peer",id:p.id,x:a.position.x,z:a.position.z,y:a.position.y,a})});return L}
      function hitTarget(tg,dmg,fromX,fromZ,how){const dx=tg.x-fromX,dz=tg.z-fromZ,d=Math.hypot(dx,dz)||1;
        if(tg.kind==="npc")npcHurt(tg.n,dmg,dx/d,dz/d,how);else if(tg.kind==="dbl")dblHurt(tg.n,dmg,dx/d,dz/d);else{try{opt.multi.hit(tg.id,dmg,{x:fromX,z:fromZ,how})}catch(e){}tg.a.userData.fig&&(tg.a.userData.fig.hurt=.3,tg.a.userData.fig.hitN=(tg.a.userData.fig.hitN||0)+1)}
        pop(tg.x,(tg.y||0)+1.9,tg.z,"−"+dmg);try{snd.cue("chat")}catch(e){}}
      /* всплывающая цифра урона */
      function pop(x,y,z,txt){const c=document.createElement("canvas");c.width=128;c.height=64;const g=c.getContext("2d");g.font="bold 40px Golos Text, sans-serif";g.textAlign="center";g.lineWidth=6;g.strokeStyle="#16191D";g.strokeText(txt,64,46);g.fillStyle="#FF5A4A";g.fillText(txt,64,46);
        const tx=new T.CanvasTexture(c),sp=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false,transparent:true}));sp.scale.set(.6,.3,1);sp.position.set(x,y,z);S.add(sp);F.proj.push({pop:sp,t:0,tx})}
      function punch(){if(F.ko||F.cd>0||F.blk)return;P.yaw=C.yaw;F.used=true;F.cd=HOLD.on?.55:.34;F.lastAct=performance.now();const f=me.userData.fig;F.side=!F.side;f.pA=HOLD.on||F.side?"R":"L";f.pT=.3;GS.sit=false;
        const [fx,fz]=fwd(P.yaw);let best=null,bd=HOLD.on?2.1:1.75;
        targets().forEach(tg=>{const dx=tg.x-P.x,dz=tg.z-P.z,d=Math.hypot(dx,dz);if(d>bd||Math.abs((tg.y||0)-(P.y||0))>1.2)return;if(d>.25&&(dx*fx+dz*fz)/d<.45)return;bd=d;best=tg});
        if(best)setTimeout(()=>{if(F.ko)return;hitTarget(best,HOLD.on?13+(Math.random()*5|0):8+(Math.random()*5|0),P.x,P.z,HOLD.on?"вещью":"рукой")},120)}
      /* этап 61: бросок в три фазы — замах (рука назад и вверх, корпус разворачивается), выброс (вещь вылетает из ладони в середине движения), доводка рукой вниз */
      function throw_(){if(F.ko||F.cd>0||F.blk||F.thr)return;if(!HOLD.on){holdToggle();if(!HOLD.on)return;F.cd=.25;return}F.used=true;F.cd=HUM.THROW+.1;F.lastAct=performance.now();const f0=me.userData.fig;f0.thT=HUM.THROW;f0.pT=0;P.yaw=C.yaw;HOLD.thr=performance.now();
        const id0=HOLD.id;F.thr=setTimeout(()=>{F.thr=0;HOLD.thr=0;if(stopped||F.ko||!HOLD.on||HOLD.id!==id0)return;throwGo()},HUM.THROW*500)}
      function throwGo(){const hp=new T.Vector3();let fromHand=false;if(HOLD.g&&HOLD.g.parent&&me.visible!==false&&!fpMode()){HOLD.g.getWorldPosition(hp);fromHand=isFinite(hp.y)&&hp.y>.3}
        const id=HOLD.id,it=holdRelease(),g=it.g;g.scale.setScalar(g.userData.ws||1);const bb=new T.Box3().setFromObject(g).getSize(new T.Vector3()),sz=Math.max(bb.x,bb.y,bb.z)||.2;
        const fpv=fpMode();P.yaw=C.yaw;const [fx,fz]=fwd(C.yaw),up=fpv?-Math.sin(C.pitch||0):.18,sp=Math.max(7,12-sz*4),cu=Math.cos(Math.asin(Math.max(-.9,Math.min(.9,up))));S.add(g);g.rotation.set(0,C.yaw,0);if(fromHand)g.position.copy(hp);else{const rx=Math.cos(C.yaw)*.22,rz=-Math.sin(C.yaw)*.22;g.position.set(P.x+rx+fx*.3,(P.y||0)+1.5,P.z+rz+fz*.3)}
        F.proj.push({own:true,it,g,vx:fx*sp*cu,vz:fz*sp*cu,vy:3+up*sp,t:0,land:0,dmg:Math.round(Math.min(18,7+sz*14)),spin:new T.Vector3(Math.random()*9,Math.random()*9,Math.random()*9)})}
      function blkK(fromX,fromZ){if(!F.blk||fromX==null)return 1;const dx=fromX-P.x,dz=fromZ-P.z,dd=Math.hypot(dx,dz)||1,[fx,fz]=fwd(P.yaw);return (dx*fx+dz*fz)/dd>-.2?.15:.6}
      function hurt(d,fromX,fromZ,who){if(F.ko)return;const bk=blkK(fromX,fromZ);if(bk<1){d=Math.max(1,Math.round(d*bk));pop(P.x,(P.y||0)+2.1,P.z,"блок");if(bk<.5)fromX=null}F.hp=Math.max(0,F.hp-d);F.lastHurt=performance.now();F.shake=.25;{const mf=me.userData.fig;if(mf)mf.hitN=(mf.hitN||0)+1}hud();F.hud.classList.remove("hit");void F.hud.offsetWidth;F.hud.classList.add("hit");
        F.vig.style.boxShadow="inset 0 0 120px 40px rgba(200,20,10,.45)";setTimeout(()=>F.vig.style.boxShadow="inset 0 0 120px 40px rgba(200,20,10,0)",260);
        if(fromX!=null){const dx=P.x-fromX,dz=P.z-fromZ,dd=Math.hypot(dx,dz)||1;try{moveBy(dx/dd*.5,dz/dd*.5)}catch(e){}}
        if(F.hp<=0)knockout(who)}
      function knockout(){F.ko=performance.now()+2600;F.koEl.style.opacity="1";if(HOLD.on)holdPut();V.x=V.z=0;F.npcs.forEach(n=>n.aggro=0)}
      function wake(){const hi=hallAt(P.z,P.x),h=HALLZ[hi]||HALLZ[0],sp=h&&h.spawn;if(sp){P.x=sp.x;P.z=sp.z;P.yaw=sp.yaw||0}else{P.x=0;P.z=-2.2}P.y=0;V.x=V.z=V.vy=0;V.ground=true;F.hp=F.max;hud();F.koEl.style.opacity="0";F.ko=0;mapDirty=true}
      /* спарринг-двойники: стоят на ринге; ударишь — дают сдачи, пока не отойдёшь или не упадёт кто-то из вас */
      function npcTex(n){const c=n.lc||(n.lc=document.createElement("canvas"));c.width=320;c.height=84;const g=c.getContext("2d");g.clearRect(0,0,320,84);g.fillStyle="rgba(20,22,25,.85)";g.fillRect(0,0,320,84);
        g.fillStyle="#F4EFE6";g.font="600 30px Golos Text, sans-serif";g.textAlign="center";g.fillText(n.name,160,34);if(n.bag)return;g.fillStyle="#3A3D42";g.fillRect(20,52,280,16);g.fillStyle=n.hp>30?"#7FE3CC":"#E0473A";g.fillRect(20,52,280*Math.max(0,n.hp)/n.max,16);
        if(n.lab)n.lab.material.map.needsUpdate=true}
      function npc(name,x,z,col,bag){const g=bag?new T.Group():figure(col,null);if(bag){const m=new T.Mesh(new T.CylinderGeometry(.28,.26,1.1,16),new T.MeshLambertMaterial({color:0x8A2A22}));m.position.y=1.05;g.add(m);const r=new T.Mesh(new T.CylinderGeometry(.012,.012,1.2,6),new T.MeshLambertMaterial({color:0x333333}));r.position.y=2.2;g.add(r);g.userData.bagM=m}
        g.position.set(x,0,z);S.add(g);const n={name,g,x0:x,z0:z,hp:bag?999:60,max:bag?999:60,bag:!!bag,aggro:0,cd:1,wind:0,down:0,spd:0};npcTex(n);
        const tx=new T.CanvasTexture(n.lc);n.lab=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false}));n.lab.scale.set(1,.26,1);n.lab.position.y=bag?2.0:2.05;g.add(n.lab);F.npcs.push(n);return n}
      function npcHurt(n,d,nx,nz){if(n.hp<=0)return;if(n.bag){n.sw=(n.sw||0)+.5;n.swd=[nx,nz];n.hits=(n.hits||0)+1;if(FIGHT_HOOK.bag)FIGHT_HOOK.bag(n,d);return}
        if(n.guard>0||Math.random()<(n.blocky||0)){n.guard=.6;d=Math.max(1,Math.round(d*.2));pop(n.g.position.x,2.2,n.g.position.z,"блок")}n.hp=Math.max(0,n.hp-d);n.aggro=12;n.g.position.x+=nx*.45;n.g.position.z+=nz*.45;npcTex(n);
        if(n.g.userData.fig){n.g.userData.fig.hurt=.3;n.g.userData.fig.hitN=(n.g.userData.fig.hitN||0)+1}if(n.hp<=0){n.down=n.temp?3:12;n.name0=n.name0||n.name;n.name=n.temp?"…":"сдаюсь";npcTex(n);if(!n.temp&&FIGHT_HOOK.ko)FIGHT_HOOK.ko()}}
      /* двойники залов (Viktor-1 и другие): ударишь — ответят; драка, пока кто-то не сдастся или ты не уйдёшь */
      const SAY1=["Это не по протоколу.","Ладно. Раз так.","Я это запомню.","Ты уверен?","Копии не обижаются. Почти."],SAY0=["Хватит. Сдаюсь.","Ладно, ты сильнее.","До среды."];
      function say(g,txt,y){const c=document.createElement("canvas");c.width=640;c.height=110;const x=c.getContext("2d");x.fillStyle="rgba(16,18,21,.88)";x.fillRect(0,0,640,110);x.fillStyle="#F4EFE6";x.font="500 40px Golos Text, sans-serif";x.textAlign="center";x.fillText(txt,320,68);
        const tx=new T.CanvasTexture(c),sp=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false,transparent:true}));sp.scale.set(1.5,.26,1);sp.position.set(0,y||2.55,0);sp.renderOrder=4;g.add(sp);setTimeout(()=>{g.remove(sp);tx.dispose();sp.material.dispose()},2600)}
      function dblBlk(n){if(n.blk!==undefined)return n.blk;n.blk=blockers.find(b=>Math.abs(b[0]-(n.x-.3))<1e-3&&Math.abs(b[1]-(n.x+.3))<1e-3&&Math.abs(b[2]-(n.z-.3))<1e-3)||null;if(n.blk)n.blk0=n.blk.slice();return n.blk}
      function dblHurt(n,d,nx,nz){const f=n.fx||(n.fx={hp:80,max:80,aggro:0,cd:.9,wind:0,down:0,hx:n.x,hz:n.z,sideL:false});if(f.down>0)return;const b=dblBlk(n);if(b){b[4]=-1;if(b.length>6)b[6]=-1}
        if(f.aggro>0&&Math.random()<.22){d=Math.max(1,Math.round(d*.25));pop(n.x,2.3,n.z,"блок")}if(!(f.aggro>0))say(n.g,SAY1[Math.random()*SAY1.length|0]);f.aggro=14;f.hp=Math.max(0,f.hp-d);const kx=n.x+nx*.4,kz=n.z+nz*.4;if(canStand(kx,kz)){n.x=kx;n.z=kz}
        if(f.hp<=0){f.down=14;f.aggro=0;say(n.g,SAY0[Math.random()*SAY0.length|0],2.0)}}
      function dblStep(dt,now,t){NPC.forEach(n=>{const f=n.fx;if(!f)return;const g=n.g;
        if(f.down>0){f.down-=dt;g.rotation.x+=(1.35-g.rotation.x)*Math.min(1,dt*5);if(f.down<=0){g.rotation.x=0;f.hp=f.max;f.ret=true}}
        else{const dx=P.x-n.x,dz=P.z-n.z,d=Math.hypot(dx,dz);if(f.aggro>0){f.aggro-=dt;if(d>14||F.ko){f.aggro=0;f.ret=true}}
          if(f.aggro>0){g.rotation.y=Math.atan2(-dx,-dz);if(d>1.15){const nx=n.x+dx/d*2.2*dt,nz=n.z+dz/d*2.2*dt;if(canStand(nx,nz)){n.x=nx;n.z=nz}}
            f.cd-=dt;let wk=0;if(f.wind>0){f.wind-=dt;wk=Math.sin((1-Math.max(0,f.wind)/.45)*Math.PI);if(f.wind<=0&&d<1.7)hurt(6+(Math.random()*5|0),n.x,n.z,n.name)}else if(d<1.5&&f.cd<=0){f.wind=.45;f.sideL=!f.sideL;f.cd=1.2+Math.random()*.5}
            n.body.rotation.x=-.35*wk;n.body.rotation.y=(f.sideL?-.3:.3)*wk;n.body.position.z=-.25*wk}
          else if(f.ret){const hx=f.hx-n.x,hz=f.hz-n.z,hd=Math.hypot(hx,hz);n.body.rotation.x=n.body.rotation.y=0;n.body.position.z=0;
            if(hd>.08){const st=Math.min(hd,1.6*dt);n.x+=hx/hd*st;n.z+=hz/hd*st;g.rotation.y=Math.atan2(-hx,-hz)}else{n.x=f.hx;n.z=f.hz;f.ret=false;const b=dblBlk(n);if(b&&n.blk0)for(let i=0;i<b.length;i++)b[i]=n.blk0[i];n.fx=null}}}
        g.position.set(n.x,0,n.z);if(g.userData.hb){g.userData.hb.x=n.x;g.userData.hb.z=n.z}})}
      const dblBusy=n=>!!(n.fx&&(n.fx.aggro>0||n.fx.down>0||n.fx.ret));
      if(FIGHT_HOOK.spawn)FIGHT_HOOK.spawn(npc,F);window.__mzFightG=F.npcs;stopFns.push(()=>{window.__mzFightG=null});
      function step(dt,now,t){if(F.cd>0)F.cd-=dt;const wb=!LB&&!F.ko&&(keys.KeyR||F.rmb);if(wb&&!F.blk){F.blk=true;P.yaw=C.yaw}else if(!wb&&F.blk)F.blk=false;
        if(F.ko){V.x=V.z=0;if(now>=F.ko)wake()}
        else if(F.hp<F.max&&now-F.lastHurt>5000){F.hp=Math.min(F.max,F.hp+1.2*dt);if((F.hp|0)!==(F.hpS|0)){F.hpS=F.hp;hud()}}
        /* своя рука: удар — выпад вперёд */
        const f=me.userData.fig;f.gb=F.blk?1:0;if(F.blk){f.armL.rotation.x=f.armR.rotation.x=1.75;f.armL.rotation.z=.38;f.armR.rotation.z=-.38;f.body.rotation.y=0;if(V.x||V.z)P.yaw+=angDiff(P.yaw,C.yaw)*Math.min(1,dt*8)}else if(f.thT>0){f.thT=Math.max(0,f.thT-dt);const p=1-f.thT/HUM.THROW,ph=thPh(p);f.armR.rotation.x=2.9*ph.w+1.25*ph.s*(1-ph.w)+.5*ph.f;f.armR.rotation.z=.04;f.armL.rotation.x=1.2*ph.w;f.body.rotation.y=-.42*ph.w+.36*ph.s}
        else if(f.pT>0){f.pT-=dt;const k=Math.sin(Math.max(0,f.pT)/.3*Math.PI),L=f.pA==="L",arm=L?f.armL:f.armR;arm.rotation.x=1.65*k+(HOLD.on&&!L?1.15*(1-k):0);arm.rotation.z=L?-.04:.04;f.body.rotation.y=(L?-.32:.32)*k}else if(f.body.rotation.y)f.body.rotation.y=0;
        if(F.shake>0){F.shake-=dt;cam.position.x+=(Math.random()-.5)*.06*F.shake/.25;cam.position.y+=(Math.random()-.5)*.06*F.shake/.25}
        /* снаряды и цифры */
        for(let i=F.proj.length-1;i>=0;i--){const p=F.proj[i];p.t+=dt;
          if(p.pop){p.pop.position.y+=dt*.8;p.pop.material.opacity=Math.max(0,1-p.t/.9);if(p.t>.9){S.remove(p.pop);p.tx.dispose();p.pop.material.dispose();F.proj.splice(i,1)}continue}
          if(!p.land){p.vy-=9.8*dt;const nx=p.g.position.x+p.vx*dt,ny=p.g.position.y+p.vy*dt,nz=p.g.position.z+p.vz*dt;p.g.rotation.x+=p.spin.x*dt;p.g.rotation.y+=p.spin.y*dt;
            let wall=false;for(let j=0;j<blockers.length;j++){const b=blockers[j];if(b[4]>ny&&(b[5]||0)<ny&&over(b,nx,nz)){wall=true;break}}
            const gr=groundAt(p.g.position.x,p.g.position.z,ny,0);if(wall){p.vx=p.vz=0}else{p.g.position.x=nx;p.g.position.z=nz}p.g.position.y=ny;
            if(p.own){for(const tg of targets()){if(Math.hypot(tg.x-p.g.position.x,tg.z-p.g.position.z)<.55&&p.g.position.y>(tg.y||0)+.2&&p.g.position.y<(tg.y||0)+2.1){hitTarget(tg,p.dmg,p.g.position.x-p.vx*.05,p.g.position.z-p.vz*.05,"брошенной вещью");p.vx*=.15;p.vz*=.15;p.vy=Math.min(p.vy,1);p.own=false;break}}if(p.own&&FIGHT_HOOK.proj)FIGHT_HOOK.proj(p)}
            if(ny<=gr+.04&&p.vy<0){p.g.position.y=gr+.04;p.land=1;p.own=false}
            if(p.t>4)p.land=1}
          else{F.proj.splice(i,1);p.g.rotation.x=p.g.rotation.z=0;looseAdd(p.it,p.g.position.x,p.g.position.y+.04,p.g.position.z,p.g.rotation.y)}}
        looseStep(now);dblStep(dt,now,t);
        /* двойники */
        F.npcs.forEach(n=>{const g=n.g;if(n.bag){n.sw=(n.sw||0)*Math.exp(-dt*2);const a=Math.sin(t*6)*n.sw*.6;g.userData.bagM.rotation.x=a*(n.swd?n.swd[1]:0);g.userData.bagM.rotation.z=-a*(n.swd?n.swd[0]:0);return}
          const fg=g.userData.fig;if(fg.hurt>0){fg.hurt-=dt;g.scale.setScalar(1+.06*Math.sin(fg.hurt*30))}else g.scale.setScalar(1);
          if(n.down>0){n.down-=dt;g.rotation.x+=(-1.45-g.rotation.x)*Math.min(1,dt*6);g.position.y=(n.y0||0)+.15;if(n.down<=0){if(n.temp){g.visible=false;return}n.hp=n.max;n.name=n.name0;n.aggro=0;g.rotation.x=0;g.position.set(n.x0,n.y0||0,n.z0);npcTex(n)}return}if(n.temp&&!g.visible)return;
          const dx=P.x-g.position.x,dz=P.z-g.position.z,d=Math.hypot(dx,dz);if(n.aggro>0){n.aggro-=dt;if((d>15&&!n.temp)||F.ko)n.aggro=0}
          let sp=0;if(n.aggro>0&&!F.ko){g.rotation.y=Math.atan2(-dx,-dz);if(d>1.15){sp=2.3*(n.spdK||1);const nx_=g.position.x+dx/d*sp*dt,nz_=g.position.z+dz/d*sp*dt;if(inWalk(nx_,nz_)){g.position.x=nx_;g.position.z=nz_}}
              n.cd-=dt;if(n.guard>0)n.guard-=dt;n.wk=0;if(n.wind>0){n.wind-=dt;n.wk=Math.sin((1-Math.max(0,n.wind)/.4)*Math.PI);if(n.wind<=0&&d<1.7){const dm=n.dmg||[5,9];hurt(dm[0]+(Math.random()*(dm[1]-dm[0]+1)|0),g.position.x,g.position.z,n.name)}}
              else if(d<1.45&&n.cd<=0){n.wind=.4;n.sideL=!n.sideL;n.cd=1.0+Math.random()*.5}}
            else{const hx=n.x0-g.position.x,hz=n.z0-g.position.z,hd=Math.hypot(hx,hz);if(hd>.2){sp=1.4;g.position.x+=hx/hd*sp*dt;g.position.z+=hz/hd*sp*dt;g.rotation.y=Math.atan2(-hx,-hz)}else if(d<7)g.rotation.y+=angDiff(g.rotation.y,Math.atan2(-dx,-dz))*Math.min(1,dt*3)}
          if(!(n.down>0))g.position.y=groundAt(g.position.x,g.position.z,(g.position.y||0)+.4,0);n.spd+=(sp-n.spd)*Math.min(1,dt*8);animFig(g,dt,n.spd,false,t);if(n.aggro>0){const gd=n.guard>0?1.75:.9;fg.armL.rotation.x=gd;fg.armR.rotation.x=gd}if(n.wk>0){(n.sideL?fg.armL:fg.armR).rotation.x=.9+1.0*n.wk;fg.body.rotation.y=(n.sideL?-.3:.3)*n.wk}else fg.body.rotation.y=0})}
      /* удар от другого посетителя (Live) */
      if(opt.multi&&opt.multi.onHit){const off=opt.multi.onHit(m=>{if(!m||!isFinite(m.dmg))return;hurt(Math.max(1,Math.min(20,+m.dmg)),m.x,m.z,m.name)});if(typeof off==="function")stopFns.push(off)}
      on(canvas,"mousedown",e=>{if(e.button===2&&locked()){F.rmb=true;e.preventDefault()}});on(window,"mouseup",e=>{if(e.button===2)F.rmb=false});on(canvas,"contextmenu",e=>{if(locked())e.preventDefault()});
      return {punch,throw_,step,hurt,dblBusy,dblBlk,hud,get blk(){return F.blk},get hp(){return F.hp},state:F}})();
    canvas.__mz.fight=FIGHT;
    canvas.__mz.probe=()=>{let a=null,b=null,e="";try{a=propTake(true)}catch(x){e+="p:"+x.message}try{b=meshTake(true)}catch(x){e+=" m:"+x.message}return {a,b,e,near:!!nearObj}};
    canvas.__mz.pm=PM;canvas.__mz.hq=HQ;canvas.__mz.vest=(x,z)=>VEST.map((v,i)=>[i,v]).filter(([i,v])=>x>=v[0]&&x<=v[1]&&z>=v[2]&&z<=v[3]);canvas.__mz.hat=(x,z)=>{const i=hallAt(z,x);return [i,HALLZ[i]&&HALLZ[i].k,TN(HALLZ[i]&&HALLZ[i].k)]};canvas.__mz.seatf=()=>SEATF;canvas.__mz.gap=()=>{window.__GAPM=true};canvas.__mz.fing=()=>{const A=me.userData.av;if(!A)return null;const w=n=>{const b=A.inst.getObjectByName(n);return b?b.getWorldPosition(new T.Vector3()):null};const t=w("Bip01_R_Finger02"),f=w("Bip01_R_Finger22"),h=w("Bip01_R_Hand"),u=w("Bip01_MUpperLip"),l=w("Bip01_MBottomLip");return t&&f?{lip:u&&l?+u.distanceTo(l).toFixed(4):null,tf:+t.distanceTo(f).toFixed(3),hf:+h.distanceTo(f).toFixed(3),gr:+(A.gr||0).toFixed(2)}:null};canvas.__mz.avf=o=>{const A=me.userData.av;if(!A)return null;if(o&&o.speak){me.userData.fig.speak=o.speak;delete o.speak}if(o&&o.thT!=null){me.userData.fig.thT=o.thT;delete o.thT}if(o)Object.assign(A,o);return {ready:A.ready,cur:A.cur,bk:A.bk,gr:A.gr}};canvas.__mz.cam=o=>{Object.assign(C,o);return {yaw:C.yaw,pitch:C.pitch,want:C.want}};canvas.__mz.bones=()=>{const A=HUM.list[0];if(!A)return null;const o=[];A.inst.traverse(b=>{if(b.isBone&&/Finger|Jaw|Eye|Lid|Head|Neck/.test(b.name))o.push(b.name)});return o};canvas.__mz.nat=()=>({vis:NAT.vis,cam:[cam.position.x,cam.position.y,cam.position.z,cam.far].map(v=>+v.toFixed(1)),it:NAT.items.map(([t,m])=>t+":"+m.visible+":"+(m.material.uniforms&&m.material.uniforms.uSea?"cl":"")+":"+m.position.y.toFixed(0))});canvas.__mz.seenK=(a,b)=>{const i=HALLZ.findIndex(h=>h.k===a),j=HALLZ.findIndex(h=>h.k===b);return {i,j,seen:seen(i,j),adj:adj(i,j),fa:flatOf(i),fb:flatOf(j),ba:HALLZ[i].branch,bb:HALLZ[j].branch,lite,cur:lastHall,curk:HALLZ[lastHall]&&HALLZ[lastHall].k,ph:propHall,pv:PR.filter(p=>p.hi===i).map(p=>p.core.map(m=>m.visible?1:0).join(""))}};canvas.__mz.ray=(x,y,z,yaw,n,spread)=>{const rc=new T.Raycaster();rc.layers.enableAll();const out=[];for(let i=0;i<n;i++){const a=yaw+(i/(n-1)-.5)*spread;const d=new T.Vector3(-Math.sin(a),0,-Math.cos(a));rc.set(new T.Vector3(x,y,z),d);const ms=[];S.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh)ms.push(o)});const h=rc.intersectObjects(ms,false).slice(0,3).map(h=>{let o=h.object,v=true,chain=[];while(o){if(!o.visible)v=false;chain.push(o.name||o.type);o=o.parent}const m=Array.isArray(h.object.material)?h.object.material[0]:h.object.material;return {d:+h.distance.toFixed(2),v,L:h.object.layers.mask,side:m&&m.side,face:h.face&&+h.face.normal.clone().transformDirection(h.object.matrixWorld).dot(d).toFixed(2),nm:chain.slice(0,3).join("<"),pr:(()=>{const q=PR.find(p=>p.core.includes(h.object)||p.extra.includes(h.object));const r=BR.surf.find(e=>e.m===h.object);return q?("PR "+(HALLZ[q.hi]&&HALLZ[q.hi].k)+(q.core.includes(h.object)?" core":" extra")):r?("SURF "+HALLZ[r.hi].k):"?"})()}});out.push([+a.toFixed(2),h])}return out};canvas.__mz.realTry=k=>realSrc(k).then(t=>{const b=new T.Box3().setFromObject(t),s=b.getSize(new T.Vector3());return "ok "+[s.x,s.y,s.z].map(v=>v.toFixed(2)).join("x")},e=>"ERR "+String(e&&e.message||e));canvas.__mz.realRT=k=>realSrc(k).then(t=>{const sc=new T.Scene();sc.add(new T.AmbientLight(0xffffff,1));const c=t.clone();sc.add(c);let bad=[];c.traverse(m=>{if(m.isMesh){const g=m.geometry;Object.keys(g.attributes).forEach(a=>{if(!g.attributes[a])bad.push(m.name+":"+a)});if(g.index===undefined)bad.push("idx")}});try{R.render(sc,cam);return "ok "+bad.join(",")}catch(e){return "ERR "+e.message+" "+bad.join(",")}});canvas.__mz.thingGrid=(names,x0,z0)=>{(canvas.__mz._rg||[]).forEach(o=>S.remove(o));canvas.__mz._rg=[];names.forEach((nm,i)=>{const g=thing({name:nm,id:"t"+i});g.position.set(x0+(i%7)*.62,1,z0);const pd=new T.Mesh(new T.BoxGeometry(.5,1,.5),mat(0xF0EFEC));pd.position.set(g.position.x,.5,z0);S.add(pd);S.add(g);canvas.__mz._rg.push(pd,g)})};canvas.__mz.realGrid=(keys,x0,z0)=>{(canvas.__mz._rg||[]).forEach(o=>S.remove(o));canvas.__mz._rg=[];keys.forEach((k,i)=>{const g=new T.Group();g.position.set(x0+(i%7)*.62,1,z0-Math.floor(i/7)*.75);const pd=new T.Mesh(new T.BoxGeometry(.5,1,.5),mat(0xF0EFEC));pd.position.set(g.position.x,.5,g.position.z);S.add(pd);S.add(g);canvas.__mz._rg.push(pd,g);realSwapNow(g,k)})};canvas.__mz.mkg=()=>MKG;canvas.__mz.callsBy=()=>{const fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const B={},N={};const v=new T.Vector3();S.updateMatrixWorld();S.traverseVisible(o=>{if(!(o.isMesh||o.isSprite||o.isPoints||o.isLine)||(o.material&&o.material.visible===false))return;if(o.frustumCulled&&o.geometry){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();if(!fr.intersectsObject(o))return}o.getWorldPosition(v);const d=Math.round(Math.hypot(v.x-P.x,v.z-P.z)/10)*10;B[d]=(B[d]||0)+1;let nm=o.name,p=o.parent,k=0;while(!nm&&p&&k<6){nm=p.name;p=p.parent;k++}nm=(nm||"?").slice(0,24);N[nm]=(N[nm]||0)+1});return {byDist:B,byName:Object.entries(N).sort((a,b)=>b[1]-a[1]).slice(0,25)}};canvas.__mz.heavy=()=>{const fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const L=[];S.updateMatrixWorld();S.traverseVisible(o=>{if(!(o.isMesh||o.isInstancedMesh||o.isSkinnedMesh)||!o.geometry)return;const g=o.geometry;const n=(g.index?g.index.count:(g.attributes.position?g.attributes.position.count:0))/3*(o.isInstancedMesh?o.count:1);if(o.frustumCulled){if(!g.boundingSphere)g.computeBoundingSphere();if(!fr.intersectsObject(o))return}let nm=o.name||"",p=o.parent,d=0;while(p&&d<4){if(p.name)nm+="<"+p.name;p=p.parent;d++}L.push([Math.round(n),nm.slice(0,60),o.isSkinnedMesh?"skin":o.isInstancedMesh?"inst":"",+o.getWorldPosition(new T.Vector3()).z.toFixed(0),o.frustumCulled?1:0])});L.sort((a,b)=>b[0]-a[0]);return L.slice(0,25)};canvas.__mz.rinfo=()=>{const i=R.info;const t0=performance.now();R.render(S,cam);const ms=performance.now()-t0;let vis=0,all=0;S.traverse(o=>{if(o.isMesh||o.isInstancedMesh){all++;if(o.visible)vis++}});return {calls:i.render.calls,tri:i.render.triangles,geo:i.memory.geometries,tex:i.memory.textures,prog:(i.programs||[]).length,ms:+ms.toFixed(1),vis,all,far:cam.far}};canvas.__mz.seatNear=()=>seatNear();canvas.__mz.seat=()=>{const A=me&&me.userData.av;return JSON.stringify({S:SEAT,sit:GS.sit,sw:A&&A.sw,cur:A&&A.cur,wt:A&&A.wt,td:A&&A.act&&A.act.sitdown?[A.act.sitdown.time,A.act.sitdown.getClip().duration,A.act.sitdown.paused,A.act.sitdown.isRunning()]:null})};canvas.__mz.blk=(x,z,r)=>blockers.filter(b=>x>b[0]-r&&x<b[1]+r&&z>b[2]-r&&z<b[3]+r);canvas.__mz.wk=(x,z)=>walk.filter(w=>x>=w[0]&&x<=w[1]&&z>=w[2]&&z<=w[3]);canvas.__mz.halls=()=>HALLZ.map(h=>[h.k,h.hit?h.hit.map(v=>+(+v).toFixed(1)):[h.x0,h.x1,h.z1,h.z0]]);canvas.__mz.ez=()=>JSON.stringify({cl:EZ.cl,mk:EZ.mk});canvas.__mz.scene=S;canvas.__mz.pmEdit=on=>{if(on&&PM.edit)return;pmEditToggle()};canvas.__mz.goZone=k=>{if(!EZ)return false;if(k==='gy'||k==='pr')return pmGo(k,true);if(k==='inf'||k==='lib'){libGo();return true}if(k==="fz"||k==="top"){const h=HALLZ.find(q=>q.k===(k==="fz"?"wfight":"wtop"));if(!h)return false;P.x=h.spawn.x;P.z=h.spawn.z;P.y=0;P.yaw=C.yaw=h.spawn.yaw;V.x=V.z=V.vy=0;V.ground=true;airSnap=true;mapDirty=true;return true}const z=k==="cl"?EZ.cl:k==="mk"?EZ.mk:null;if(!z)return false;const w=ezW(z,0,-5);P.x=w[0];P.z=w[1];P.y=0;P.yaw=C.yaw=z.rot;V.x=V.z=V.vy=0;V.ground=true;mapDirty=true;return true};
    canvas.__mz.shot=(w)=>{try{R.render(S,cam);const src=R.domElement,k=Math.min(1,(w||640)/src.width),c=document.createElement("canvas");c.width=Math.round(src.width*k);c.height=Math.round(src.height*k);c.getContext("2d").drawImage(src,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.62)}catch(e){return ""}};
    canvas.__mz.loose=()=>LOOSE.map(it=>[it.id,+it.g.position.x.toFixed(2),+it.g.position.y.toFixed(2),+it.g.position.z.toFixed(2)]);canvas.__mz.hold=()=>HOLD.on?HOLD.id:"";
    /* этап 82: состояние персонажа для автоматической проверки анимаций (сценарии), и счётчик пауз кадра по залам */
    canvas.__mz.pz=PZ;canvas.__mz.pzReset=()=>{PZ.h={};PZ.f=0};
    canvas.__mz.st=()=>{const A=me.userData.av,r3=v=>v&&[+v.x.toFixed(3),+v.y.toFixed(3),+v.z.toFixed(3)];me.updateMatrixWorld(true);
      const bw=n=>{if(!A||!A.inst)return null;A.tb=A.tb||{};let b=A.tb[n];if(b===undefined){b=null;A.inst.traverse(o=>{if(!b&&o.isBone&&o.name===n)b=o});A.tb[n]=b}return b?r3(b.getWorldPosition(new T.Vector3())):null};
      const hp=HOLD.g&&HOLD.g.parent?r3(HOLD.g.getWorldPosition(new T.Vector3())):null,rh=bw("Bip01_R_Hand");
      return {p:[P.x,P.y,P.z,P.yaw].map(v=>+(+v).toFixed(3)),v:[V.x,V.z,V.vy].map(v=>+(+v).toFixed(3)),ground:!!V.ground,cur:A?A.cur:null,ready:!!(A&&A.ready),
        lf:bw("Bip01_L_Foot"),rf:bw("Bip01_R_Foot"),head:bw("Bip01_Head"),rh,hold:HOLD.on?HOLD.id:"",hp,hd:hp&&rh?+Math.hypot(hp[0]-rh[0],hp[1]-rh[1],hp[2]-rh[2]).toFixed(3):null,
        sit:!!GS.sit,seat:!!SEAT,wave:GS.waveT>0,fhp:FIGHT.hp,ko:!!FIGHT.ko,loose:LOOSE.length,fp:!!fpMode(),gt:+PZ.gt.toFixed(3),fx:(()=>{const f=me.userData.fig||{};return {pT:+(f.pT||0).toFixed(2),thT:+(f.thT||0).toFixed(2),air:A?+(A.air||0).toFixed(2):0,land:A?+(A.land||0).toFixed(2):0,put:A?+(A.put||0).toFixed(2):0,tk:A?+(A.tk||0).toFixed(2):0,hw:A?+(A.hw||0).toFixed(2):0}})(),hall:(HALLZ[lastHall]&&HALLZ[lastHall].k)||null,cam:r3(cam.position),near:nearObj?(nearObj.userData.id||nearObj.name||"obj"):null}};
    canvas.__mz.shotP=(w,ang,dist,hy)=>{try{const p0=cam.position.clone(),q0=cam.quaternion.clone(),a=P.yaw+(ang||Math.PI/2),d=dist||2.6;cam.position.set(P.x-Math.sin(a)*d,(P.y||0)+(hy||1.1),P.z-Math.cos(a)*d);cam.lookAt(P.x,(P.y||0)+.9,P.z);cam.updateMatrixWorld(true);R.render(S,cam);const src=R.domElement,k=Math.min(1,(w||360)/src.width),c=document.createElement("canvas");c.width=Math.round(src.width*k);c.height=Math.round(src.height*k);c.getContext("2d").drawImage(src,0,0,c.width,c.height);cam.position.copy(p0);cam.quaternion.copy(q0);return c.toDataURL("image/jpeg",.7)}catch(e){return ""}};
    canvas.__mz.key=(code,ms)=>{const o={code,key:code,bubbles:true,cancelable:true};window.dispatchEvent(new KeyboardEvent("keydown",o));setTimeout(()=>window.dispatchEvent(new KeyboardEvent("keyup",o)),ms||60)};
    hint0();syncView();try{hqSet(hqPref(),false)}catch(e){}raf=requestAnimationFrame(frame);
  }
  return function stop(){if(stopped)return;if(window.MuseumEditor)MuseumEditor.leave();if(opt.multi)opt.multi.leave();stopped=true;cancelAnimationFrame(raf);stopFns.splice(0).forEach(f=>{try{f()}catch(e){}});try{if(R){R.dispose();R.forceContextLoss&&R.forceContextLoss()}}catch(e){}};
}
/* этап 12: размеры залов для редактора оформления (метры): длины стен n/s/e/w, высота, исходные цвета, проёмы {стена:[ширина,высота,смещение]} */
function hallInfo(br){const o={};let z=0;SPEC.forEach((s,i)=>{const H=s.tall?8.5:(s.k==="pr"||s.k==="sv"||s.k==="dv"?4.6:4.2),d={},z0=z,z1=z-s.D;z=z1;if(i>0)d.s=[3,3,0];if(i<SPEC.length-1)d.n=[3,3,0];
    if(i===0)d.w=[CORR.DW*2,CORR.DH,+((z0-CORR.DZ)-s.D/2).toFixed(2)];if(i===BASE_HALL)d.e=[BASE.DW*2,BASE.DH,+((BASE.DZ-z1)-s.D/2).toFixed(2)];
    o[s.k]={L:{n:HW*2,s:HW*2,e:s.D,w:s.D},H,wall:s.wall,ceil:s.ceil,floor:"#8B6F55",doors:d,doorsAll:Object.fromEntries(Object.keys(d).map(w=>[w,[d[w]]]))}});
  /* этап 13: проёмы веток залов автора (br — строки залов; по умолчанию — из последнего запуска музея) */
  (br||LAST_BR).map(brGeo).filter(Boolean).forEach(g=>{const I=o[g.k],cz=(ZS[g.i][0]+ZS[g.i][1])/2,u=+(g.wall==="e"?g.c-cz:g.wall==="w"?cz-g.c:g.wall==="s"?-g.c:g.c).toFixed(2),dr=[BR_DW,BR_DH,u];
    (I.doorsAll[g.wall]=I.doorsAll[g.wall]||[]).push(dr);if(!I.doors[g.wall])I.doors[g.wall]=dr});
  const W=+(BASE.x1-BASE.x0).toFixed(2),D=+(BASE.z0-BASE.z1).toFixed(2);o.hb={L:{n:D,s:D,e:W,w:W},H:BASE.H,wall:"#B7BDC3",ceil:"#2B2E34",floor:"#3A3D42",doors:{s:[BASE.DW*2,BASE.DH,+((BASE.z0-BASE.DZ)-D/2).toFixed(2)],n:[BASE2.DW*2,BASE2.DH,+((BASE2.DZ-BASE.z1)-D/2).toFixed(2)]}};return o}
return {mount,HALLS_N:SPEC.length,FLATS,CORR,treeSeason,hallInfo,hallStyleValid:hsValid,hallPaintFit:hsFit,dockSpots,corrPlan,branchGeo:brGeo,dockOk:(s,rows)=>{const g=brGeo(s);if(!g)return false;const R=(DOCKF[g.k]||{})[g.wall]||[];return R.some(([a,b])=>g.at>=a-1e-6&&g.at<=b+1e-6)&&!brClash(g,(rows||[]).map(brGeo).filter(Boolean)).length},branchClash:(s,rows)=>{const g=brGeo(s);return g?brClash(g,(rows||[]).map(brGeo).filter(Boolean)):["место не задано"]},DOCKF,BR:{dw:BR_DW,dh:BR_DH,ls:BR_LS}};
})();

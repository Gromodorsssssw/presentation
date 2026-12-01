import { Stage } from './scene.js';

const $ = s => document.querySelector(s);
const PAL = ['#ffd23f', '#ff5d8f', '#3ec7f5', '#ff8a3d', '#7b5cff', '#5ddb7a'];
const fmt = v => String(v).replace('.', ',');

/* ---------- cartoon "photos" (animated SVG) ---------- */
const T = (x, y, k = 1, c = '#1b1340', w = 5) =>
  `<path d="M${x - 14 * k} ${y - 12 * k}H${x + 14 * k}M${x - 14 * k} ${y - 2 * k}H${x + 14 * k}M${x} ${y - 12 * k}V${y + 16 * k}" fill="none" style="stroke:${c};stroke-width:${w * k}px"/>`;
const svg = body => `<svg class="art" viewBox="0 0 200 150">${body}</svg>`;

const ART = {
  steppe: svg(`<rect class="ns" width="200" height="150" fill="#8fdcff"/>
    <circle class="sun" cx="150" cy="38" r="20" fill="#ffd23f"/>
    <g class="drift"><ellipse cx="48" cy="34" rx="26" ry="11" fill="#fff"/><ellipse cx="66" cy="40" rx="18" ry="8" fill="#fff"/></g>
    <path d="M0 100Q50 70 100 98T200 88V150H0Z" fill="#5ddb7a"/><path d="M0 128Q60 106 120 126T200 118V150H0Z" fill="#3fbf63"/>
    <path d="M58 122V104Q58 82 82 82Q106 82 106 104V122Z" fill="#fff"/><path d="M52 106Q82 62 112 106Z" fill="#ff5d8f"/>
    <path d="M74 122V106H90V122Z" fill="#7b5cff"/><path d="M82 66V58" fill="none"/><path class="bobs" d="M82 58L96 62L82 66Z" fill="#ffd23f"/>`),
  baiterek: svg(`<rect class="ns" width="200" height="150" fill="#ffc6e0"/>
    <g class="drift"><ellipse cx="40" cy="32" rx="24" ry="10" fill="#fff"/></g>
    <path d="M0 126Q100 108 200 126V150H0Z" fill="#7ee89a"/>
    <path d="M90 128L98 66H102L110 128Z" fill="#fff"/><path d="M80 128Q100 100 120 128Z" fill="#3ec7f5"/>
    <g class="bobs"><circle cx="100" cy="44" r="19" fill="#ffd23f"/><circle cx="94" cy="38" r="5" fill="#fff" class="ns"/></g>
    <path d="M100 25V14" fill="none"/><path class="sun" d="M100 6L103 12L110 12L104 16L106 23L100 19L94 23L96 16L90 12L97 12Z" fill="#ff5d8f"/>`),
  oil: svg(`<rect class="ns" width="200" height="150" fill="#ffb86b"/>
    <circle class="sun" cx="150" cy="86" r="26" fill="#ffe14d"/>
    <path d="M0 112Q80 98 200 114V150H0Z" fill="#c98a4b"/>
    <path d="M86 122L102 80L118 122Z" fill="#7b5cff"/><rect x="60" y="116" width="76" height="12" rx="5" fill="#4a3f86"/>
    <g class="wig" style="transform-origin:center"><rect x="52" y="70" width="104" height="11" rx="5" fill="#ff5d8f"/><path d="M48 66L74 66L74 84L52 84Z" fill="#ffd23f"/></g>
    <path d="M148 80V118" fill="none"/>`),
  cart: svg(`<rect class="ns" width="200" height="150" fill="#c3a6ff"/>
    <path d="M30 40H56L72 98H138L152 58H62" fill="#ffd23f"/><circle cx="82" cy="118" r="9" fill="#fff"/><circle cx="130" cy="118" r="9" fill="#fff"/>
    <g class="bobs"><rect x="76" y="22" width="46" height="26" rx="8" fill="#ff5d8f"/><text class="ns" x="99" y="41" text-anchor="middle" fill="#fff" font-size="17">+20%</text></g>
    <g class="bobs" style="animation-delay:-1s"><rect x="128" y="34" width="40" height="22" rx="8" fill="#5ddb7a"/><text class="ns" x="148" y="50" text-anchor="middle" fill="#1b1340" font-size="14">%</text></g>`),
  coin: svg(`<rect class="ns" width="200" height="150" fill="#6fe3d4"/>
    <circle cx="36" cy="30" r="9" fill="#fff"/><circle cx="168" cy="108" r="12" fill="#fff"/>
    <g class="spin"><circle cx="100" cy="72" r="44" fill="#ffd23f"/><circle cx="100" cy="72" r="33" fill="none" style="stroke:#ffb81f;stroke-width:6px"/>${T(100, 70, 1.5)}</g>
    <ellipse cx="100" cy="132" rx="38" ry="7" fill="rgba(27,19,64,.25)" class="ns"/>`),
  phone: svg(`<rect class="ns" width="200" height="150" fill="#ffd0e6"/>
    <g class="bobs"><rect x="66" y="12" width="68" height="126" rx="14" fill="#7b5cff"/><rect x="73" y="26" width="54" height="94" rx="6" fill="#3ec7f5"/>
    <circle cx="100" cy="70" r="20" fill="#ffd23f"/>${T(100, 69, .75)}<rect x="86" y="98" width="28" height="9" rx="4" fill="#fff"/></g>
    <path class="sun" d="M30 40L34 50L44 52L34 56L30 66L26 56L16 52L26 50Z" fill="#fff"/><path class="sun" d="M164 90L167 97L174 99L167 102L164 109L161 102L154 99L161 97Z" fill="#fff"/>`),
  shield: svg(`<rect class="ns" width="200" height="150" fill="#d6f8a8"/>
    <g class="bobs"><path d="M100 14L152 32V72Q152 114 100 136Q48 114 48 72V32Z" fill="#3ec7f5"/>
    <path d="M100 26L140 40V72Q140 104 100 123Q60 104 60 72V40Z" fill="#fff"/><text class="ns" x="100" y="92" text-anchor="middle" fill="#ff5d8f" font-size="56">%</text></g>`),
  chart: svg(`<rect class="ns" width="200" height="150" fill="#fff2a8"/>
    <path d="M26 20V124H178" fill="none"/>
    <rect x="42" y="92" width="22" height="32" fill="#3ec7f5"/><rect x="74" y="74" width="22" height="50" fill="#5ddb7a"/><rect x="106" y="56" width="22" height="68" fill="#ffd23f"/><rect x="138" y="36" width="22" height="88" fill="#ff5d8f"/>
    <g class="bobs"><path d="M40 70L84 50L112 56L160 22" fill="none" style="stroke:#7b5cff;stroke-width:6px"/><path d="M146 20L164 18L160 36Z" fill="#7b5cff"/></g>`)
};

const pola = (art, cap, r = -4) => `<figure class="pola" style="--r:${r}deg">${ART[art]}<figcaption>${cap}</figcaption></figure>`;
const corner = (art, cap, r) => `<div class="corner">${pola(art, cap, r)}</div>`;

const bars = (data, max, colorFn) => `<div class="chart">${data.map(([l, v], n) =>
  `<div class="bar" style="--k:${(v / max).toFixed(3)};--n:${n};--c:${colorFn(v, n)}"><em>${fmt(v)}</em><i></i><span>${l}</span></div>`).join('')}</div>`;

const list = (items, colors = PAL) => `<ul>${items.map((t, i) => `<li><b style="--c:${colors[i % colors.length]}">${i + 1}</b><span>${t}</span></li>`).join('')}</ul>`;
const chips = (items, cls = '') => `<div class="grid ${cls}">${items.map(([t, s], i) =>
  `<div class="chip"><i style="--c:${PAL[i % PAL.length]}">${i + 1}</i>${t}<small>${s}</small></div>`).join('')}</div>`;

/* pose: m model, a azimuth, e elevation, d distance, x/y screen shift */
const P = (m, a, e, d, x = 0, y = 0, ly = 0) => ({ m, a, e, d, x, y, ly });
const W = [['#ff5d8f', '#ffd23f', '#3ec7f5'], ['#7b5cff', '#ff5d8f', '#ffd23f'], ['#3ec7f5', '#5ddb7a', '#ffd23f'], ['#ff8a3d', '#ffd23f', '#ff5d8f']];

const S = [
  /* 1 */ { side: 'left', p: P(0, -0.5, 0.2, 25, 0.24), html: `
    <div class="panel plain"><div class="badge">Экономика Казахстана</div>
    <h1>Монетарная <span>политика</span> в РК</h1>
    <div class="sub">Как Нацбанк держит цены и тенге в форме</div>
    <div class="credit-slot" data-size="30"></div>
    <div class="hint">Листайте &rarr; или свайп</div></div>` },
  /* 2 */ { side: 'center', p: P(0, 0.2, 0.08, 34, 0, -0.3), html: `
    <div class="panel"><h2>О чём <u>поговорим</u></h2>
    ${chips([['Основы', 'Что это и зачем'], ['НБРК и история', 'Кто решает и как менялось'], ['Инструменты', 'Ставка, коридор, резервы'], ['Инфляция и ставка', 'Графики 2015–2024'], ['Курс тенге', 'Свободное плавание'], ['Вызовы и будущее', 'Цифровой тенге']])}</div>` },
  /* 3 */ { side: 'left', p: P(0, 0.6, 0.35, 22, 0.24), html: `
    <div class="panel">${corner('cart', 'Цены в магазине', 5)}
    <h2>Что такое <u>монетарная политика</u>?</h2>
    <p>Это действия центрального банка по управлению количеством денег и их «ценой» — процентными ставками, чтобы цены росли медленно и предсказуемо.</p>
    ${list(['<strong>Деньги</strong> — сколько их в экономике', '<strong>Ставки</strong> — цена кредитов и депозитов', '<strong>Курс</strong> — стабильность национальной валюты'])}</div>` },
  /* 4 */ { side: 'right', p: P(0, -0.7, 0.15, 22, -0.24), html: `
    <div class="panel">${corner('shield', 'Защита покупательной способности', -5)}
    <h2>Главная цель — <u>стабильные цены</u></h2>
    <p>По закону о Национальном Банке РК основная цель — обеспечение стабильности цен.</p>
    ${list(['Низкая и предсказуемая инфляция', 'Доверие людей к тенге', 'Условия для устойчивого роста'])}
    <div class="stats"><div class="stat"><span class="big">4–5%</span><small>ориентир по годовой инфляции</small></div><div class="stat"><span class="big">1</span><small>главная задача — цены</small></div></div></div>` },
  /* 5 */ { side: 'left', p: P(1, 0.35, 0.18, 26, 0.24), w: 0, html: `
    <div class="panel wide">${corner('baiterek', 'Астана — штаб-квартира власти', -6)}
    <h2>Национальный Банк <u>Казахстана</u></h2>
    ${list(['Центральный банк страны: эмиссия тенге и денежно-кредитная политика', 'Тенге введён <strong>15 ноября 1993</strong> года', 'Ставку определяет <strong>Комитет по денежно-кредитной политике</strong>', 'Решения по ставке — на плановых заседаниях несколько раз в год'])}</div>` },
  /* 6 */ { side: 'right', p: P(1, -0.55, 0.3, 24, -0.24), html: `
    <div class="panel">
    <h2>Короткая <u>история</u> тенге</h2>
    <ul class="tl">
      <li style="--c:#ffd23f"><em style="--c:#ffd23f">1993</em><span>Введён тенге</span></li>
      <li><em style="--c:#3ec7f5">1999</em><span>Отказ от жёсткого курса, плавающий курс</span></li>
      <li><em style="--c:#ff8a3d">2009</em><span>Девальвация на фоне мирового кризиса</span></li>
      <li><em style="--c:#ff5d8f">2014</em><span>Новая девальвация, падение нефти</span></li>
      <li><em style="--c:#7b5cff">2015</em><span>Свободное плавание и таргетирование инфляции</span></li>
      <li><em style="--c:#5ddb7a">2022</em><span>Рекордный скачок цен и ставок</span></li>
    </ul></div>` },
  /* 7 */ { side: 'left', p: P(1, 0.9, 0.12, 24, 0.24), html: `
    <div class="panel">
    <h2>2015: поворот к <u>инфляционному таргетированию</u></h2>
    <div class="vs"><div class="chip old">Раньше<small>Управляемый курс — главный ориентир</small></div><div class="arrow">&rarr;</div><div class="chip new">С 20 августа 2015<small>Курс плавает, ориентир — инфляция</small></div></div>
    ${list(['Курс определяет рынок', 'Базовая ставка — главный инструмент', 'Нацбанк объясняет решения рынку'])}
    <div class="stats"><div class="stat"><span class="big">188 &rarr; 340</span><small>₸ за доллар в 2015 году (≈)</small></div></div></div>` },
  /* 8 */ { side: 'center', p: P(1, -0.2, 0.1, 36, 0, -0.32), html: `
    <div class="panel"><h2>Арсенал <u>Нацбанка</u></h2>
    ${chips([['Базовая ставка', 'главный ориентир цены денег'], ['Коридор ставок', 'границы вокруг базовой ставки'], ['Постоянный доступ', 'репо и депозиты овернайт'], ['Операции на рынке', 'ноты НБРК, изъятие ликвидности'], ['Резервные требования', 'часть депозитов банки хранят в резерве'], ['Валютные операции', 'в исключительных случаях']])}</div>` },
  /* 9 */ { side: 'left', p: P(2, -0.4, 0.22, 24, 0.24), w: 1, html: `
    <div class="panel">
    <h2>Коридор <u>процентных ставок</u></h2>
    <div class="chain">
      <div class="chip"><i style="--c:#ff5d8f">&#8593;</i><span>Верхняя граница: ставка репо — банки берут деньги у НБРК</span></div>
      <div class="dn">&#9660;</div>
      <div class="chip"><i style="--c:#ffd23f">%</i><span><strong>Базовая ставка</strong> — центр коридора</span></div>
      <div class="dn">&#9660;</div>
      <div class="chip"><i style="--c:#3ec7f5">&#8595;</i><span>Нижняя граница: ставка депозита — банки размещают излишки</span></div>
    </div>
    <p class="note" style="margin-top:.8em">Ставка овернайт на рынке (TONIA) держится рядом с базовой.</p></div>` },
  /* 10 */ { side: 'right', p: P(2, 0.6, 0.18, 24, -0.24), html: `
    <div class="panel">${corner('chart', 'Эффект растёт со временем', 5)}
    <h2>Как ставка <u>доходит до цен</u></h2>
    <div class="chain">
      <div class="chip"><i style="--c:#ffd23f">1</i>Нацбанк меняет базовую ставку</div><div class="dn">&#9660;</div>
      <div class="chip"><i style="--c:#3ec7f5">2</i>Меняются ставки по кредитам и депозитам</div><div class="dn">&#9660;</div>
      <div class="chip"><i style="--c:#ff8a3d">3</i>Меняются спрос, инвестиции, ожидания</div><div class="dn">&#9660;</div>
      <div class="chip"><i style="--c:#5ddb7a">4</i>Меняется инфляция</div>
    </div>
    <p class="note" style="margin-top:.7em">Эффект приходит с лагом в несколько кварталов.</p></div>` },
  /* 11 */ { side: 'left', p: P(2, -0.8, 0.3, 24, 0.24), html: `
    <div class="panel wide">
    <h2>Инфляция: <u>горки</u> 2015–2024</h2>
    ${bars([['15', 13.6], ['16', 8.5], ['17', 7.1], ['18', 5.3], ['19', 5.4], ['20', 7.5], ['21', 8.4], ['22', 20.3], ['23', 9.8], ['24', 8.6]], 21, (v) => v > 20 ? '#ff5d8f' : v < 6 ? '#5ddb7a' : '#3ec7f5')}
    <p class="note">% к декабрю годом ранее, округлённо. Пик — 2022 год.</p></div>` },
  /* 12 */ { side: 'right', p: P(2, 0.9, 0.25, 24, -0.24), html: `
    <div class="panel wide">
    <h2>Базовая ставка: <u>вверх и вниз</u></h2>
    ${bars([['16', 12], ['17', 10.25], ['18', 9.25], ['19', 9.25], ['20', 9], ['21', 9.75], ['22', 16.75], ['23', 15.75], ['24', 15.25]], 18, (v) => v > 15 ? '#ff8a3d' : '#7b5cff')}
    <p class="note">% на конец года. Ставка выше — охлаждает цены, ниже — поддерживает рост.</p></div>` },
  /* 13 */ { side: 'left', p: P(0, 0.5, 0.3, 22, 0.24), w: 2, html: `
    <div class="panel">${corner('oil', 'Нефть влияет на курс', -5)}
    <h2>Свободно плавающий <u>курс тенге</u></h2>
    <p>С 2015 года курс формируется спросом и предложением на бирже. Нацбанк не защищает конкретный уровень.</p>
    ${list(['Цены на нефть и экспорт', 'Курсы валют торговых партнёров', 'Ожидания и приток капитала'])}
    <div class="stats"><div class="stat"><span class="big">340 &rarr; 520</span><small>₸ за доллар: конец 2015 → конец 2024 (≈)</small></div></div></div>` },
  /* 14 */ { side: 'right', p: P(0, -0.6, 0.25, 23, -0.24), html: `
    <div class="panel">${corner('coin', 'Валюта и золотовалютные резервы', 5)}
    <h2>Интервенции и <u>Нацфонд</u></h2>
    ${list(['Нацбанк вмешивается в курс лишь при угрозе финансовой стабильности', '<strong>Нацфонд</strong> (нефтяные доходы) — подушка безопасности и источник трансфертов в бюджет', 'Продажа валюты Нацфондом влияет на рынок, поэтому за ней следят', 'Золотовалютные резервы — страховка от внешних шоков'])}</div>` },
  /* 15 */ { side: 'left', p: P(0, 1.0, 0.18, 23, 0.24), html: `
    <div class="panel">${corner('shield', 'Доверие к тенге', -5)}
    <h2>Долларизация и <u>доверие к тенге</u></h2>
    <p>Часть сбережений остаётся в иностранной валюте — это ослабляет эффект ставки Нацбанка.</p>
    ${list(['Привлекательные ставки по тенговым депозитам', 'Стимулы для расчётов и сбережений в тенге', 'Предсказуемая инфляция — главный фактор доверия'])}
    <div class="stats"><div class="stat"><span class="big" style="font-size:1.3em">дедолларизация</span><small>долгосрочная задача</small></div></div></div>` },
  /* 16 */ { side: 'right', p: P(2, -0.2, 0.3, 21, -0.24), w: 3, html: `
    <div class="panel">${corner('cart', 'Цены побежали вверх', -5)}
    <h2>2022: <u>год шока</u></h2>
    ${list(['Геополитика и логистика ударили по ценам', 'Инфляция достигла около <strong>20%</strong>', 'Ставка выросла с <strong>9,75% до 16,75%</strong> за год', 'В 2023 году инфляция замедлилась примерно до <strong>9,8%</strong>'])}</div>` },
  /* 17 */ { side: 'left', p: P(1, -0.7, 0.3, 24, 0.24), w: 2, html: `
    <div class="panel">${corner('phone', 'Деньги в телефоне', -5)}
    <h2>Цифровой <u>тенге</u></h2>
    <p>Цифровая форма национальной валюты, которую выпускает Нацбанк. Пилотные проекты запущены в 2021 году.</p>
    ${list(['Прозрачные платежи и бюджетные программы', 'Быстрые и безопасные расчёты', 'Часть новой финансовой инфраструктуры'])}</div>` },
  /* 18 */ { side: 'center', p: P(2, 0.15, 0.1, 36, 0, -0.32), w: 3, html: `
    <div class="panel"><h2>Вызовы <u>денежной политики</u></h2>
    ${chips([['Инфляционные ожидания', 'люди ждут роста цен'], ['Регулируемые цены', 'тарифы и коммунальные услуги'], ['Импортная инфляция', 'зависимость от поставок'], ['Сырьевая экономика', 'нефть и внешние шоки'], ['Бюджетные расходы', 'влияют на спрос'], ['Долларизация', 'слабее эффект ставки']])}</div>` },
  /* 19 */ { side: 'right', p: P(1, 0.7, 0.2, 24, -0.24), html: `
    <div class="panel">${corner('chart', 'Курс на устойчивый рост', 5)}
    <h2>Что <u>дальше</u>?</h2>
    ${list(['Снижение инфляции к цели 4–5%', 'Постепенное смягчение ставки при устойчивых ценах', 'Развитие финансового рынка и цифровой инфраструктуры', 'Прозрачная коммуникация с рынком'])}</div>` },
  /* 20 */ { side: 'center', p: P(0, 0.1, 0.12, 36, 0, -0.34), w: 0, html: `
    <div class="panel"><h1>Спасибо!</h1>
    <div class="sub">Вопросы?</div>
    <div class="credit-slot center" data-size="34"></div>
    <div class="row">${pola('steppe', 'Великая степь', -5)}${pola('baiterek', 'Астана', 3)}${pola('coin', 'Тенге', -3)}</div>
    <p class="note" style="display:inline-block;margin-top:1em;font-size:.75em">Данные округлены; источники: НБРК, БНС РК.</p></div>` }
];
const N = S.length;

/* ---------- build DOM ---------- */
const root = $('#slides');
const els = S.map(s => {
  const el = document.createElement('section');
  el.className = 'slide ' + s.side;
  el.innerHTML = s.html;
  el.querySelectorAll('h1,h2,.badge,.sub,.panel > p,li,.chip,.stat,.vs,.note,.pola,.row').forEach((n, k) => {
    if (n.closest('.row') && n.classList.contains('row') === false) { /* keep polaroids */ }
    n.classList.add('a'); n.style.setProperty('--i', k);
  });
  el.querySelector('.panel')?.classList.add('a');
  root.appendChild(el);
  return el;
});

const wipeEl = $('#wipe');
for (let i = 0; i < 3; i++) wipeEl.appendChild(document.createElement('i'));

/* ---------- имена авторов: рисуем картинкой, в разметке текста нет ---------- */
const CRED = [
  '\u0423\u0447\u0438\u0442\u0435\u043B\u044C: \u0410\u0439\u0436\u0430\u043D\u0430 \u0410\u0431\u0438\u043B\u0430\u0445\u0430\u0442\u043A\u044B\u0437\u044B',
  '\u0423\u0447\u0435\u043D\u0438\u043A: \u0425\u0430\u043F\u0430\u0440\u043E\u0432 \u041C\u0443\u0445\u0430\u043C\u043C\u0430\u0434'
];

function drawCredit(slot) {
  const fs = Number(slot.dataset.size) || 30;
  const colors = ['#ffffff', '#ffd23f'];
  const font = s => '900 ' + s + 'px Rubik, "Trebuchet MS", sans-serif';
  const canvas = document.createElement('canvas');
  canvas.className = 'credit';
  const g = canvas.getContext('2d');
  slot.replaceChildren(canvas);

  const sizes = CRED.map((t, i) => fs * (i ? 0.82 : 1));
  let w = 0;
  sizes.forEach((s, i) => { g.font = font(s); w = Math.max(w, g.measureText(CRED[i]).width); });
  const lh = fs * 1.42, padX = fs * 0.55, padY = fs * 0.38;
  const W = Math.ceil(w + padX * 2), H = Math.ceil(lh * CRED.length + padY * 2);
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.width = W + 'px';

  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  CRED.forEach((t, i) => {
    g.font = font(sizes[i]);
    const y = padY + lh * i + lh / 2;
    g.lineWidth = sizes[i] * 0.26;
    g.strokeStyle = '#1b1340';
    g.strokeText(t, W / 2, y);
    g.fillStyle = colors[i];
    g.fillText(t, W / 2, y);
  });
}

function drawCredits() { document.querySelectorAll('.credit-slot').forEach(drawCredit); }
drawCredits();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawCredits);


/* ---------- 3D ---------- */
let stage = null;
try {
  stage = new Stage($('#gl'));
  stage.setPose(S[0].p, true);
  stage.start();
} catch (e) {
  console.warn('WebGL unavailable', e);
}

/* ---------- navigation ---------- */
let cur = -1, busy = false;
const count = $('#count'), prog = $('#prog i');

function ui(n) {
  count.textContent = String(n + 1).padStart(2, '0') + ' / ' + N;
  prog.style.width = ((n + 1) / N * 100) + '%';
  document.body.dataset.m = S[n].p.m;
  history.replaceState(null, '', '#' + (n + 1));
}

function wipe(dir, colors) {
  [...wipeEl.children].forEach((s, k) => {
    s.style.background = colors[k];
    s.animate([
      { transform: `translateX(${-dir * 115}%) skewX(-14deg)`, easing: 'cubic-bezier(.55,0,.25,1)' },
      { transform: 'translateX(0) skewX(-14deg)', offset: 0.5, easing: 'cubic-bezier(.75,0,.45,1)' },
      { transform: `translateX(${dir * 115}%) skewX(-14deg)` }
    ], { duration: 1000, delay: k * 110, easing: 'linear' });
  });
}

function go(n, dir) {
  if (busy || n < 0 || n >= N || n === cur) return;
  if (cur < 0) { cur = n; els[n].classList.add('on'); ui(n); return; }
  busy = true;
  dir = dir || (n > cur ? 1 : -1);
  const prev = els[cur], next = els[n];
  const far = S[n].p.m !== S[cur].p.m;
  if (stage) stage.setPose(S[n].p);
  ui(n);
  cur = n;
  if (far) {
    wipe(dir, W[(S[n].w ?? n) % W.length]);
    setTimeout(() => { prev.classList.remove('on'); next.classList.add('on'); }, 720);
    setTimeout(() => { busy = false; }, 1300);
  } else {
    prev.classList.remove('on'); prev.classList.add('out');
    setTimeout(() => { prev.classList.remove('out'); next.classList.add('on'); }, 420);
    setTimeout(() => { busy = false; }, 900);
  }
}
const next = () => go(cur + 1, 1);
const prev = () => go(cur - 1, -1);

$('#next').onclick = next;
$('#prev').onclick = prev;
addEventListener('keydown', e => {
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
  else if (e.key === 'Home') go(0, -1);
  else if (e.key === 'End') go(N - 1, 1);
  else if (e.key === 'f' || e.key === 'F') $('#fs').click();
});
let tx = 0, ty = 0;
addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) (dx < 0 ? next : prev)();
}, { passive: true });

const fs = $('#fs');
const de = document.documentElement;
if (!de.requestFullscreen) fs.style.display = 'none';
fs.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else de.requestFullscreen(); };

/* start */
const start = Math.min(N, Math.max(1, parseInt(location.hash.slice(1)) || 1)) - 1;
if (start > 0 && stage) stage.setPose(S[start].p, true);
go(start);

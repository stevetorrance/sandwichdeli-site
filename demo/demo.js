// A pretend shop for the website. Everything lives in this page: nothing is sent or saved, and a reload starts again.

const milks = [
  { name: 'Whole milk', extra: 0, has: 'Milk' },
  { name: 'Oat milk', extra: 40, has: 'Gluten' },
  { name: 'Soya milk', extra: 40, has: 'Soya' }
];
const shelves = [
  ['Sandwiches', [
    { name: 'BLT', price: 495, about: 'Streaky bacon, lettuce, tomato, mayo', has: ['Egg', 'Gluten', 'Mustard'], pic: 'blt', toast: true, steps: ['Grill the bacon', 'Toast the bread, if asked', 'Spread the mayo', 'Layer lettuce, tomato and bacon', 'Cut and wrap'] },
    { name: 'Chicken salad', price: 510, about: 'Roast chicken, lettuce, tomato, cucumber', has: ['Gluten', 'Milk'], pic: 'chicken-salad', toast: true, steps: ['Butter the bread', 'Layer the salad and chicken', 'Cut and wrap'] },
    { name: 'Falafel wrap', price: 475, about: 'Falafel, houmous, carrot, red cabbage, cucumber', has: ['Gluten', 'Sesame'], pic: 'falafel-wrap', diet: 'VG', steps: ['Warm the wrap', 'Spread the houmous', 'Add falafel and salad', 'Roll and cut'] },
    { name: 'Cheese and pickle', price: 450, about: 'Mature cheddar, sweet pickle', has: ['Gluten', 'Milk'], diet: 'V', toast: true, steps: ['Butter the bread', 'Add cheddar and pickle', 'Cut and wrap'] },
    { name: 'Tuna mayo', price: 475, about: 'Tuna, sweetcorn, mayo', has: ['Egg', 'Fish', 'Gluten', 'Mustard'], toast: true, steps: ['Slice the bread', 'Add one scoop of tuna mix', 'Cut and wrap'] },
    { name: 'Coronation chicken', price: 525, about: 'Roast chicken, mayo, apricot, almonds', has: ['Egg', 'Gluten', 'Mustard', 'Nuts'], steps: ['Add one scoop of coronation mix', 'Add the lettuce', 'Cut and wrap'] }
  ]],
  ['Sides', [
    { name: 'Coleslaw', price: 150, about: 'Made here this morning', has: ['Egg', 'Mustard'], diet: 'V' },
    { name: 'Soup of the day', price: 350, about: 'With a buttered roll', has: ['Celery', 'Gluten', 'Milk'] }
  ]],
  ['Hot drinks', [
    { name: 'Flat white', price: 295, about: 'With your choice of milk', has: [], milk: true },
    { name: 'Latte', price: 280, about: 'With your choice of milk', has: [], milk: true },
    { name: 'Hot chocolate', price: 310, about: 'With your choice of milk', has: [], milk: true }
  ]]
];
const dishes = shelves.flatMap(s => s[1]);
const dish = name => dishes.find(d => d.name === name);
const lanes = [['new', 'New', 'All quiet. Too quiet.'], ['making', 'Making', 'Nobody is making anything.'], ['ready', 'Ready', 'Nothing waiting to go out.']];
const next = { new: ['Start', 'making'], making: ['Ready', 'ready'], ready: ['Handed over', 'gone'] };

const $ = id => document.getElementById(id);
const money = p => '£' + (p / 100).toFixed(2);
const many = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
function el(tag, props, ...inside) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...inside.filter(Boolean));
  return e;
}
const say = text => { $('said').textContent = text; };

let orders, basket, number, soldOut;
const line = (name, qty, extras = [], each = dish(name).price) => ({ name, qty, extras, each, done: new Set() });
function openShop() {
  const now = Date.now();
  soldOut = new Set(['Tuna mayo']);
  basket = [];
  orders = [
    { id: 1, at: now - 4 * 60000, how: 'Eat in', state: 'making', paid: 'card', note: '', lines: [line('Falafel wrap', 1), line('Flat white', 1, ['Oat milk'], 335)] },
    { id: 2, at: now - 60000, how: 'Take away', state: 'new', paid: '', note: 'Cut into four, please', lines: [line('Cheese and pickle', 2)] }
  ];
  number = 2;
  paint();
}

// ---- menu board
function paintMenu() {
  $('menu').replaceChildren(...shelves.map(([title, list], i) => el('section', { className: 'shelf', id: 'shelf-' + i },
    el('h2', {}, title),
    el('div', { className: 'dishes' }, ...list.map(d => {
      const out = soldOut.has(d.name);
      return el('button', { type: 'button', className: 'item', disabled: out, onclick: () => showDish(d) },
        d.pic && el('img', { src: `/images/${d.pic}.webp`, alt: '' }),
        el('span', {}, el('b', {}, d.name), d.diet && el('span', { className: 'badge', title: d.diet === 'VG' ? 'Vegan' : 'Vegetarian' }, d.diet)),
        el('span', { className: 'price' }, out ? 'Sold out' : money(d.price)),
        el('small', {}, d.about));
    })))));
  const n = basket.reduce((t, l) => t + l.qty, 0);
  $('basket-bar').hidden = !n;
  $('basket-sum').textContent = many(n, 'item') + ', ' + money(total(basket));
}
const total = lines => lines.reduce((t, l) => t + l.qty * l.each, 0);

function showCard(...inside) {
  const card = $('card');
  card.replaceChildren(...inside.filter(Boolean));
  if (!card.open) card.showModal();
  card.scrollTop = 0;
}
const shut = (text = 'Close') => el('button', { type: 'button', className: 'quiet', onclick: () => $('card').close() }, text);

function showDish(d) {
  let qty = 1, milk = milks[0], toasted = false;
  const price = el('b'), contains = el('p'), amount = el('output', {}, '1'), add = el('button', { type: 'button', className: 'button' });
  const refresh = () => {
    const has = [...d.has, ...(d.milk ? [milk.has] : [])].sort();
    price.textContent = money(d.price + (d.milk ? milk.extra : 0));
    contains.replaceChildren(el('b', {}, 'Contains: '), has.join(', ') + '.');
    amount.textContent = qty;
    add.textContent = 'Add to order, ' + money(qty * (d.price + (d.milk ? milk.extra : 0)));
  };
  const step = by => { qty = Math.min(9, Math.max(1, qty + by)); refresh(); };
  add.addEventListener('click', () => {
    const extras = [d.milk && milk.name, toasted && 'Toasted'].filter(Boolean), each = d.price + (d.milk ? milk.extra : 0);
    const same = basket.find(l => l.name === d.name && l.extras.join() === extras.join());
    if (same) same.qty += qty; else basket.push(line(d.name, qty, extras, each));
    $('card').close(); paintMenu(); say(d.name + ' added to your order.');
    $('open-basket').focus({ preventScroll: true });
  });
  refresh();
  showCard(
    d.pic && el('img', { src: `/images/${d.pic}.webp`, alt: '' }),
    el('div', { className: 'top' }, el('h2', { id: 'card-title' }, d.name), price),
    el('p', {}, d.about), contains,
    el('p', { className: 'allergy' }, 'Sample data. Do not use as allergen information.'),
    d.milk && el('fieldset', {}, el('legend', {}, 'Milk'), ...milks.map(m => el('label', {},
      el('input', { type: 'radio', name: 'milk', checked: m === milk, onchange: () => { milk = m; refresh(); } }), m.name + (m.extra ? ', ' + money(m.extra) + ' extra' : '')))),
    d.toast && el('fieldset', {}, el('legend', {}, 'How would you like it?'), el('label', {},
      el('input', { type: 'checkbox', onchange: e => { toasted = e.target.checked; } }), 'Toasted')),
    el('div', { className: 'card-foot' },
      el('div', { className: 'amount' },
        el('button', { type: 'button', className: 'round', 'aria-label': 'One fewer', onclick: () => step(-1) }, '−'), amount,
        el('button', { type: 'button', className: 'round', 'aria-label': 'One more', onclick: () => step(1) }, '+')),
      add, shut()));
}

let how = 'Take away', note = '';
function showBasket() {
  if (!basket.length) { $('card').close(); return; }
  showCard(
    el('h2', { id: 'card-title' }, 'Your order'),
    ...basket.map(l => el('div', { className: 'basket-line' },
      el('span', {}, `${l.qty} × ${l.name}`, l.extras.length && el('small', {}, l.extras.join(', '))),
      el('b', {}, money(l.qty * l.each)),
      el('button', { type: 'button', className: 'quiet', 'aria-label': 'Remove ' + l.name, onclick: () => { basket = basket.filter(x => x !== l); paintMenu(); showBasket(); } }, 'Remove'))),
    el('div', { className: 'top', style: 'margin-top:12px' }, el('b', {}, 'Total'), el('b', {}, money(total(basket)))),
    el('fieldset', {}, el('legend', {}, 'Eating in?'), ...['Take away', 'Eat in'].map(h => el('label', {},
      el('input', { type: 'radio', name: 'how', checked: h === how, onchange: () => { how = h; } }), h))),
    el('label', { className: 'note-label' }, 'A note for the kitchen',
      el('textarea', { rows: 2, maxLength: 80, value: note, placeholder: 'No tomato, please', oninput: e => { note = e.target.value; } })),
    el('p', { className: 'allergy' }, 'What you type stays on this page.'),
    el('div', { className: 'card-foot' }, el('button', { type: 'button', className: 'button', onclick: placeOrder }, 'Place order'), shut('Keep looking')));
}

function placeOrder() {
  const o = { id: ++number, at: Date.now(), how, state: 'new', paid: '', note: note.trim(), lines: basket, fresh: true };
  orders.push(o); basket = []; note = ''; how = 'Take away';
  paint(); say(`Order ${o.id} sent to the kitchen.`);
  const beside = $('stage').dataset.view === 'both';
  showCard(
    el('h2', { id: 'card-title' }, 'Order sent to the kitchen'),
    el('p', { className: 'number' }, '#' + o.id),
    el('p', {}, 'Alas, you can’t eat it.'),
    el('p', {}, 'In a real shop, you’d pay at the counter and listen out for your number.'),
    el('div', { className: 'card-foot' },
      el('button', { type: 'button', className: 'button', onclick: () => { $('card').close(); if (!beside) show('kitchen'); $('order-' + o.id).scrollIntoView({ block: 'center' }); $('order-' + o.id).querySelector('.moves button').focus({ preventScroll: true }); } }, 'See it in the kitchen'),
      shut()));
}

// ---- kitchen
const minutes = o => Math.floor((Date.now() - o.at) / 60000) + ' min';
function ticket(o) {
  const steps = (l, i) => {
    const todo = dish(l.name).steps;
    if (!todo || o.state === 'ready') return null;
    const sum = el('summary'), count = () => { sum.textContent = `Steps: ${l.done.size} of ${todo.length} done`; };
    count();
    return el('details', { open: Boolean(l.open), ontoggle: e => { l.open = e.target.open; } }, sum, ...todo.map(s => el('label', {},
      el('input', { type: 'checkbox', checked: l.done.has(s), onchange: e => { e.target.checked ? l.done.add(s) : l.done.delete(s); count(); } }), s)));
  };
  const [label, to] = next[o.state];
  return el('article', { className: 'order' + (o.fresh ? ' fresh' : ''), id: 'order-' + o.id, 'aria-label': 'Order ' + o.id },
    el('header', {}, el('h3', {}, '#' + o.id), el('span', { className: 'how' }, o.how), el('span', { className: 'age' }, minutes(o))),
    el('ul', {}, ...o.lines.map((l, i) => el('li', {}, el('b', {}, l.qty + ' × '), l.name, l.extras.length && el('small', {}, l.extras.join(', ')), steps(l, i)))),
    o.note && el('p', { className: 'note' }, 'Customer note: ' + o.note),
    el('div', { className: 'pay' }, ...(o.paid ? ['Paid by ' + o.paid] : [
      'Not paid, ' + money(total(o.lines)),
      ...['cash', 'card'].map(m => el('button', { type: 'button', className: 'quiet', onclick: () => { o.paid = m; o.fresh = false; paintKitchen(o.id); say(`Order ${o.id} paid by ${m}.`); } }, 'Paid ' + m))])),
    el('div', { className: 'moves' }, el('button', { type: 'button', className: 'button', onclick: () => {
      o.state = to; o.fresh = false;
      if (to === 'gone') orders = orders.filter(x => x !== o);
      paintKitchen(o.id); say(to === 'gone' ? `Order ${o.id} handed over.` : `Order ${o.id} is now ${to}.`);
    } }, label)));
}
function paintKitchen(keepOn) {
  $('lanes').replaceChildren(...lanes.map(([state, title, empty]) => {
    const here = orders.filter(o => o.state === state);
    return el('section', { className: 'lane' }, el('h2', {}, el('span', {}, title), el('span', {}, String(here.length))),
      ...(here.length ? here.map(ticket) : [el('p', {}, empty)]));
  }));
  $('open-count').textContent = orders.length || '';
  if (keepOn && $('order-' + keepOn)) $('order-' + keepOn).querySelector('.moves button').focus({ preventScroll: true });
}
function paintSoldOut() {
  $('sold-out').replaceChildren(...dishes.map(d => el('label', {}, el('input', { type: 'checkbox', checked: soldOut.has(d.name), onchange: e => {
    e.target.checked ? soldOut.add(d.name) : soldOut.delete(d.name);
    if (e.target.checked) basket = basket.filter(l => l.name !== d.name);
    paintMenu(); say(d.name + (e.target.checked ? ' is sold out.' : ' is back on the menu.'));
  } }), d.name)));
}
function paint() { paintMenu(); paintKitchen(); paintSoldOut(); }

// ---- the page around it
const wide = matchMedia('(min-width: 1100px)');
function show(view) {
  if (view === 'both' && !wide.matches) view = 'board';
  $('stage').dataset.view = view;
  document.querySelectorAll('.views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
}
document.querySelectorAll('.views button').forEach(b => b.addEventListener('click', () => { show(b.dataset.view); scrollTo(0, 0); }));
wide.addEventListener('change', () => show(wide.matches ? 'both' : 'board'));
$('sections').append(...shelves.map(([title], i) => el('button', { type: 'button', onclick: () => $('shelf-' + i).scrollIntoView() }, title)));
$('flavour').append(...flavours.map(([name]) => el('option', { selected: name === flavourNow }, name)));
$('flavour').addEventListener('change', e => wearFlavour(e.target.value));
$('open-basket').addEventListener('click', showBasket);
$('again').addEventListener('click', () => { openShop(); say('The demo has started again.'); });
$('card').addEventListener('click', e => { if (e.target === $('card')) $('card').close(); });
setInterval(() => orders.forEach(o => { const t = $('order-' + o.id); if (t) t.querySelector('.age').textContent = minutes(o); }), 20000);
openShop();
show('both');

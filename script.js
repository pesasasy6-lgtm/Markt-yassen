// ===== بيانات الأصناف =====
const DATA = [
  { id: 'fridge', name: 'الثلاجة', icon: '🧊', subs: [
    { name: 'المشروبات', items: [
      'فيوري (مشروب غازي)', 'ستينج (مشروب غازي)', 'كوكاكولا كانز', 'كوكاكولا زجاج',
      'عصير جهينة جوافة', 'عصير جهينة مانجا', 'عصير فرجلو كوكتيل'
    ]},
    { name: 'الألبان', items: [
      'بيض', 'جبنة رودس رومي', 'جبنة رودس فيتا', 'جبنة عبور لاند فيتا',
      'جبنة عبور لاند رومي', 'لبن بحيرة', 'لبن صباحو'
    ]}
  ]},
  { id: 'shelf', name: 'الرف', icon: '🗄️', subs: [
    { name: 'البقالة', items: [
      'أرز الوطنية', 'مكرونة فرن الملكة', 'مكرونة اسباجيتي الملكة', 'مكرونة مرمرية الملكة',
      'لسان عصفور الملكة', 'مكرونة هلالية الملكة', 'شعرية الملكة', 'مكرونة خواتم الملكة',
      'كيس بسبوسة', 'كيس سكر', 'باكو شاي صغير ٤٠ جم', 'باكو شاي ١٠٠ جم', 'باكو شاي ٢٥٠ جم',
      'كيس ملح بونو', 'كيس بيكنج بودر', 'كيس فانيليا', 'كيس خميرة'
    ]},
    { name: 'البقوليات', items: ['فول', 'عدس أصفر', 'عدس أسود', 'حمص'] }
  ]},
  { id: 'freezer', name: 'المجمدات', icon: '❄️', subs: [] },
  { id: 'feed',    name: 'الأعلاف',  icon: '🌾', subs: [] }
];

// ===== الحالة =====
const cart = {};
let cur = 'fridge';

const nav  = document.getElementById('nav');
const main = document.getElementById('main');
const bar  = document.getElementById('bar');
const cnt  = document.getElementById('cnt');

// ===== دوال مساعدة =====
function esc(s) { return s.replace(/'/g, '&#39;'); }

function show(id) { cur = id; render(); }

function chg(name, d) {
  cart[name] = Math.max(0, (cart[name] || 0) + d);
  if (!cart[name]) delete cart[name];
  render(true);
}

function lines() {
  return Object.entries(cart).map(([n, q]) => '• ' + n + ' × ' + q).join('\n');
}

// ===== رقم الموبايل (مصري فقط) =====
function fixPh(el) {
  el.value = el.value
    .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632) // أرقام عربي -> عادي
    .replace(/\D/g, '')
    .slice(0, 11);
}

function okPh() {
  const err = document.getElementById('er');
  const v = document.getElementById('ph').value;
  const good = /^01[0125]\d{8}$/.test(v);
  err.textContent = good ? '' : 'اكتب رقم موبايل مصري صحيح (11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015)';
  return good;
}

// ===== الرسم =====
function render(keepScroll) {
  const y = scrollY;

  nav.innerHTML =
    DATA.map(s => `<button class="${cur === s.id ? 'on' : ''}" onclick="show('${s.id}')">${s.icon} ${s.name}</button>`).join('') +
    `<button class="${cur === 'delivery' ? 'on' : ''}" onclick="show('delivery')">🛵 التوصيل</button>`;

  if (cur === 'delivery') {
    const L = lines();
    main.innerHTML = `
      <h2>🛵 قسم التوصيل</h2>
      <div class="del">
        <label>الاسم</label>
        <input id="nm">
        <label>رقم الموبايل (مصري)</label>
        <input id="ph" type="tel" inputmode="numeric" maxlength="11" placeholder="01xxxxxxxxx" oninput="fixPh(this)">
        <div id="er" class="err"></div>
        <label>العنوان بالتفصيل</label>
        <textarea id="ad" rows="2"></textarea>
        <label>ملاحظات</label>
        <textarea id="nt" rows="2"></textarea>
        <div class="sum">${L ? 'طلبك:\n' + L : 'السلة فاضية، اختار أصناف من الأقسام.'}</div>
        <div class="btns">
          <a href="#" onclick="return sendWa()">إرسال عبر واتساب</a>
          <button class="alt" onclick="copyOrder()">نسخ الطلب</button>
        </div>
      </div>`;
  } else {
    const s = DATA.find(x => x.id === cur);
    let h = `<h2>${s.icon} ${s.name}</h2>`;
    if (!s.subs.length) h += `<div class="empty">الأصناف هتتضاف قريبًا</div>`;
    s.subs.forEach(b => {
      h += `<h3>${b.name}</h3>` + b.items.map(n => `
        <div class="item">
          <span>${n}</span>
          <div class="q">
            ${cart[n] ? `<button class="m" onclick="chg('${esc(n)}',-1)">−</button><b>${cart[n]}</b>` : ''}
            <button onclick="chg('${esc(n)}',1)">+</button>
          </div>
        </div>`).join('');
    });
    main.innerHTML = h;
  }

  const total = Object.values(cart).reduce((a, b) => a + b, 0);
  bar.style.display = total && cur !== 'delivery' ? 'flex' : 'none';
  cnt.textContent = '🛒 ' + total + ' صنف في السلة';

  scrollTo(0, keepScroll ? y : 0);
}

// ===== إرسال الطلب =====
function orderText() {
  const v = id => (document.getElementById(id) || {}).value || '';
  return 'طلب جديد من ماركت عبد الرسول\n\n' + lines() +
    '\n\nالاسم: ' + v('nm') +
    '\nالموبايل: ' + v('ph') +
    '\nالعنوان: ' + v('ad') +
    (v('nt') ? '\nملاحظات: ' + v('nt') : '');
}

function sendWa() {
  if (!Object.keys(cart).length || !okPh()) return false;
  window.open('https://wa.me/?text=' + encodeURIComponent(orderText()), '_blank');
  return false;
}

function copyOrder() {
  if (!okPh()) return;
  try { navigator.clipboard.writeText(orderText()); } catch (e) {}
  const b = document.querySelector('.btns .alt');
  b.textContent = 'تم النسخ ✓';
  setTimeout(() => b.textContent = 'نسخ الطلب', 1500);
}

render();

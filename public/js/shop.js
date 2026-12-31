
const norm = s => String(s).replace(/ي/g, 'ی').replace(/ك/g, 'ک').trim();

const S = {
  q: '',
  cat: new URLSearchParams(location.search).get('cat') || 'all',
  sort: 'newest'
};

let all = [];
let categories = [];

const $ = id => document.getElementById(id);

const SORTS = {
  newest: (a, b) => b.created_at - a.created_at,
  cheap: (a, b) => a.price - b.price,
  pricey: (a, b) => b.price - a.price
};


// ساخت دکمه‌های دسته‌بندی از اطلاعات API
function renderCategories() {

  const container = $('chips');

  container.replaceChildren();

  // دکمه همه محصولات
  const allButton = document.createElement('button');

  allButton.className = 'chip';
  allButton.dataset.cat = 'all';
  allButton.textContent = 'همه';

  container.appendChild(allButton);

  // ساخت دکمه برای هر دسته‌بندی فعال
  categories.forEach(category => {

    const button = document.createElement('button');

    button.className = 'chip';
    button.dataset.cat = category.slug;
    button.textContent = category.name;

    container.appendChild(button);

  });

}


// نمایش محصولات
function render() {

  const l = all
    .filter(p =>
      (S.cat === 'all' || p.category === S.cat) &&
      norm(p.name).includes(norm(S.q))
    )
    .sort(SORTS[S.sort]);

  $('grid').innerHTML = l.map(card).join('');

  $('empty').hidden = !!l.length;

  $('total').textContent = fa(l.length) + ' محصول';

  // مشخص کردن دسته‌بندی انتخاب‌شده
  document.querySelectorAll('.chip').forEach(button => {

    button.classList.toggle(
      'on',
      button.dataset.cat === S.cat
    );

  });

}


// انتخاب دسته‌بندی
$('chips').onclick = event => {

  const button = event.target.closest('.chip');

  if (!button) return;

  S.cat = button.dataset.cat;

  history.replaceState(
    null,
    '',
    S.cat === 'all'
      ? 'shop.html'
      : '?cat=' + encodeURIComponent(S.cat)
  );

  render();

};


// جستجوی محصولات
$('q').oninput = event => {

  S.q = event.target.value;

  render();

};


// مرتب‌سازی محصولات
$('sort').onchange = event => {

  S.sort = event.target.value;

  render();

};


// پاک کردن فیلترها
$('reset').onclick = () => {

  S.q = '';
  S.cat = 'all';

  $('q').value = '';

  history.replaceState(null, '', 'shop.html');

  render();

};


// دریافت دسته‌بندی‌ها و محصولات
async function loadShop() {

  try {

    const [categoriesResponse, productsResponse] = await Promise.all([

      fetch('/api/categories'),

      fetch('/api/products')

    ]);

    if (!categoriesResponse.ok || !productsResponse.ok) {
      throw new Error('خطا در دریافت اطلاعات فروشگاه');
    }

    const categoriesResult = await categoriesResponse.json();

    const productsResult = await productsResponse.json();

    if (
      !categoriesResult.success ||
      !Array.isArray(categoriesResult.data) ||
      !productsResult.success ||
      !Array.isArray(productsResult.data)
    ) {
      throw new Error('اطلاعات دریافتی معتبر نیست');
    }

    categories = categoriesResult.data;

    all = productsResult.data;

    // اگر دسته انتخاب‌شده دیگر فعال نیست، همه محصولات نمایش داده شوند
    const isValidCategory =
      S.cat === 'all' ||
      categories.some(category => category.slug === S.cat);

    if (!isValidCategory) {
      S.cat = 'all';
    }

    renderCategories();

    render();

  } catch (error) {

    console.error('Shop Error:', error);

    $('grid').innerHTML = `
      <p class="col-span-full py-10 text-center text-[var(--muted)]">
        دریافت اطلاعات فروشگاه با مشکل مواجه شد. صفحه را دوباره باز کن.
      </p>
    `;

  }

}


// شروع فروشگاه
loadShop();

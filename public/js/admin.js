
// =========================
// 1. منوی موبایل
// =========================

const sidebar = document.getElementById('sidebar');
const menuBtn = document.getElementById('menuBtn');
const overlay = document.getElementById('sidebarOverlay');

function toggleSidebar() {
  sidebar.classList.toggle('open');
  overlay.classList.toggle('show');
}

function closeSidebar() {
  sidebar.classList.remove('open');
  overlay.classList.remove('show');
}

menuBtn.addEventListener('click', toggleSidebar);
overlay.addEventListener('click', closeSidebar);

// با کلیک روی گزینه‌های منو، سایدبار موبایل بسته می‌شود
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', closeSidebar);
});


// =========================
// 2. تغییر تم روشن و تیره
// =========================

const themeBtn = document.getElementById('themeBtn');
const root = document.documentElement;

themeBtn.addEventListener('click', () => {
  const currentTheme = root.dataset.theme;

  const newTheme = currentTheme === 'light'
    ? 'dark'
    : 'light';

  root.dataset.theme = newTheme;

  try {
    localStorage.setItem('admin-theme', newTheme);
  } catch (error) {
    console.log('ذخیره تم امکان‌پذیر نبود.');
  }
});


// =========================
// 3. نمایش تاریخ امروز
// =========================

const dateElement = document.getElementById('currentDate');

const today = new Intl.DateTimeFormat('fa-IR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric'
}).format(new Date());

dateElement.textContent = today;


// =========================
// 4. جستجو در سفارش‌ها
// =========================

const searchInput = document.getElementById('orderSearch');
const orderRows = document.querySelectorAll('#ordersTable tbody tr');
const emptyMessage = document.getElementById('emptyMessage');

searchInput.addEventListener('input', () => {
  const searchValue = searchInput.value.trim().toLowerCase();

  let visibleRows = 0;

  orderRows.forEach(row => {
    const rowText = row.textContent.toLowerCase();

    const isMatch = rowText.includes(searchValue);

    row.hidden = !isMatch;

    if (isMatch) {
      visibleRows++;
    }
  });

  emptyMessage.hidden = visibleRows !== 0;
});

// =========================
// 5. دریافت محصولات از API
// =========================

const productsTableBody = document.getElementById('productsTableBody');
const productsCount = document.getElementById('productsCount');
const productsEmptyMessage = document.getElementById('productsEmptyMessage');

// نام فارسی دسته‌بندی‌ها
const categoryNames = {
  disposable: 'لوازم یکبارمصرف',
  birthday: 'تم تولد',
  kitchen: 'لوازم آشپزخانه',
  hygiene: 'لوازم بهداشتی'
};

// فرمت اعداد به فارسی
const formatNumber = number => {
  return new Intl.NumberFormat('fa-IR').format(number);
};

// دریافت و نمایش محصولات
async function loadProducts() {
  try {
    const response = await fetch('/api/products');

    if (!response.ok) {
      throw new Error('دریافت محصولات ناموفق بود');
    }

    const result = await response.json();

    if (!result.success || !Array.isArray(result.data)) {
      throw new Error('اطلاعات دریافتی معتبر نیست');
    }

    const products = result.data;

    // پاک کردن محتوای قبلی جدول
    productsTableBody.innerHTML = '';

    // نمایش تعداد محصولات
    productsCount.textContent =
      `${formatNumber(products.length)} محصول`;

    // اگر محصولی وجود نداشت
    if (products.length === 0) {
      productsEmptyMessage.hidden = false;
      return;
    }

    productsEmptyMessage.hidden = true;

    // ساخت ردیف‌های جدول
    products.forEach(product => {
      const row = document.createElement('tr');

      const values = [
        formatNumber(product.id),
        product.name,
        categoryNames[product.category] || product.category,
        `${formatNumber(product.price)} تومان`,
        formatNumber(product.stock)
      ];

      values.forEach(value => {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.appendChild(cell);
      });

      productsTableBody.appendChild(row);
    });

  } catch (error) {
    console.error('Load products error:', error);

    productsCount.textContent = 'خطا در دریافت اطلاعات';

    productsTableBody.innerHTML = `
      <tr>
        <td colspan="5">بارگذاری محصولات ناموفق بود.</td>
      </tr>
    `;
  }
}

// اجرای تابع هنگام بارگذاری صفحه
loadProducts();
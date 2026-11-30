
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

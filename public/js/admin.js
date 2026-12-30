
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

  // ساخت ستون عملیات
  const actionsCell = document.createElement('td');

  const editButton = document.createElement('button');
  editButton.type = 'button';
  editButton.innerHTML = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
  </svg>
  <span>ویرایش</span>
`;
  editButton.className = 'product-action-btn edit-product-btn';
  editButton.dataset.editId = product.id;

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.innerHTML = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 6h18" />
    <path d="M8 6V4h8v2" />
    <path d="m19 6-1 14H6L5 6" />
    <path d="M10 11v5M14 11v5" />
  </svg>
  <span>حذف</span>
`;
  deleteButton.className = 'product-action-btn delete-product-btn';
  deleteButton.dataset.deleteId = product.id;

  actionsCell.append(editButton, deleteButton);

  row.appendChild(actionsCell);

  productsTableBody.appendChild(row);
});

  } catch (error) {
    console.error('Load products error:', error);

    productsCount.textContent = 'خطا در دریافت اطلاعات';

    productsTableBody.innerHTML = `
      <tr>
        <td colspan="6">بارگذاری محصولات ناموفق بود.</td>
      </tr>
    `;
  }
}

// اجرای تابع هنگام بارگذاری صفحه
loadProducts();

// =========================
// 6. حذف محصول
// =========================

productsTableBody.addEventListener('click', async (event) => {
  const deleteButton = event.target.closest('.delete-product-btn');

  if (!deleteButton) return;

  const productId = deleteButton.dataset.deleteId;

  const confirmed = confirm('آیا از حذف این محصول مطمئن هستی؟');

  if (!confirmed) return;

  try {
    const response = await fetch(`/api/products/${productId}`, {
      method: 'DELETE'
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'حذف محصول ناموفق بود');
    }

    alert('محصول با موفقیت حذف شد');

    loadProducts();

  } catch (error) {
    console.error('Delete product error:', error);
    alert(error.message || 'خطا در حذف محصول');
  }
});


// =========================
// 7. دریافت اطلاعات و باز کردن فرم ویرایش
// =========================

// دسترسی به عناصر Modal
const editProductModal = document.getElementById('editProductModal');
const editProductForm = document.getElementById('editProductForm');

// دسترسی به فیلدهای فرم
const editName = document.getElementById('editName');
const editSlug = document.getElementById('editSlug');
const editCategory = document.getElementById('editCategory');
const editPrice = document.getElementById('editPrice');
const editStock = document.getElementById('editStock');
const editDescription = document.getElementById('editDescription');
const editImage = document.getElementById('editImage');

// شناسه محصولی که در حال ویرایش آن هستیم
let editingProductId = null;


// کلیک روی دکمه‌های جدول محصولات
productsTableBody.addEventListener('click', async (event) => {

  const editButton = event.target.closest('.edit-product-btn');

  if (!editButton) return;

  const productId = editButton.dataset.editId;
  console.log('Product ID:', productId);

  try {

    // دریافت اطلاعات محصول از Backend
    const response = await fetch(`/api/products/${productId}`);

    const result = await response.json();
    console.log('API Response:', response.status, result);

    if (!response.ok || !result.success || !result.data) {
      console.log('Product data:', result.data);
      console.log('Modal before:', editProductModal.className);
      throw new Error(result.message || 'دریافت اطلاعات محصول ناموفق بود');
    }

    const product = result.data;

    // ذخیره شناسه محصول برای مرحله ثبت تغییرات
    editingProductId = product.id;

    // قرار دادن اطلاعات محصول در فیلدهای فرم
    editName.value = product.name;
    editSlug.value = product.slug;
    editCategory.value = product.category_id;
    editPrice.value = product.price;
    editStock.value = product.stock;
    editDescription.value = product.description ?? '';
    editImage.value = product.image ?? '';

    // نمایش Modal
    editProductModal.classList.remove('hidden');
    editProductModal.classList.add('flex');

    console.log('Modal after:', editProductModal.className);

  } catch (error) {

    console.error('Edit product error:', error);
    alert(error.message || 'خطا در دریافت اطلاعات محصول');

  }

});


// بستن Modal
function closeEditModal() {
  editProductModal.classList.add('hidden');
  editProductModal.classList.remove('flex');

  editingProductId = null;
}

// دکمه ضربدر
document.getElementById('closeEditModal')
  .addEventListener('click', closeEditModal);

// دکمه انصراف
document.getElementById('cancelEditModal')
  .addEventListener('click', closeEditModal);


// =========================
// 8. ثبت تغییرات محصول
// =========================

editProductForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  // بررسی اینکه محصولی برای ویرایش انتخاب شده باشد
  if (!editingProductId) return;

  // دریافت اطلاعات از فرم
  const updatedProduct = {
    name: editName.value.trim(),
    slug: editSlug.value.trim(),
    category_id: Number(editCategory.value),
    price: Number(editPrice.value),
    stock: Number(editStock.value),
    description: editDescription.value.trim(),
    image: editImage.value.trim()
  };

  try {
    const response = await fetch(`/api/products/${editingProductId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updatedProduct)
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'ویرایش محصول ناموفق بود');
    }

    alert('محصول با موفقیت ویرایش شد');

    // بستن پنجره و دریافت مجدد محصولات
    closeEditModal();
    loadProducts();

  } catch (error) {
    console.error('Update product error:', error);
    alert(error.message || 'خطا در ویرایش محصول');
  }
});

// =========================
// 9. باز و بسته کردن فرم افزودن محصول
// =========================

// دسترسی به عناصر
const addProductBtn = document.getElementById('addProductBtn');
const addProductModal = document.getElementById('addProductModal');

const closeAddModalBtn = document.getElementById('closeAddModal');
const cancelAddModalBtn = document.getElementById('cancelAddModal');

// باز کردن پنجره
function openAddModal() {
  addProductModal.classList.remove('hidden');
  addProductModal.classList.add('flex');
}

// بستن پنجره
function closeAddModal() {
  addProductModal.classList.add('hidden');
  addProductModal.classList.remove('flex');
}

// رویدادهای دکمه‌ها
addProductBtn.addEventListener('click', openAddModal);

closeAddModalBtn.addEventListener('click', closeAddModal);

cancelAddModalBtn.addEventListener('click', closeAddModal);




// =========================
// 9. ثبت محصول جدید
// =========================

// دسترسی به فرم افزودن محصول
const addProductForm = document.getElementById('addProductForm');

// دسترسی به فیلدهای فرم
const addName = document.getElementById('addName');
const addSlug = document.getElementById('addSlug');
const addCategory = document.getElementById('addCategory');
const addPrice = document.getElementById('addPrice');
const addStock = document.getElementById('addStock');
const addDescription = document.getElementById('addDescription');
const addImage = document.getElementById('addImage');

// هنگام ثبت فرم
addProductForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  // جمع‌آوری اطلاعات محصول
  const newProduct = {
    name: addName.value.trim(),
    slug: addSlug.value.trim(),
    category_id: Number(addCategory.value),
    price: Number(addPrice.value),
    stock: Number(addStock.value),
    description: addDescription.value.trim(),
    image: addImage.value.trim()
  };

  try {
    // ارسال اطلاعات به Backend
    const response = await fetch('/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newProduct)
    });

    const result = await response.json();

    // بررسی نتیجه درخواست
    if (!response.ok || !result.success) {
      throw new Error(result.message || 'ثبت محصول ناموفق بود');
    }

    alert('محصول با موفقیت ثبت شد');

    // پاک کردن فرم
    addProductForm.reset();

    // بستن پنجره
    closeAddModal();

    // دریافت مجدد محصولات
    loadProducts();

  } catch (error) {
    console.error('Create product error:', error);
    alert(error.message || 'خطا در ثبت محصول');
  }
});

// =========================
// خروج مدیر از حساب کاربری
// =========================

const adminLogoutButton = document.getElementById('adminLogoutButton');
const adminLogoutText = document.getElementById('adminLogoutText');

adminLogoutButton.addEventListener('click', async () => {
  adminLogoutButton.disabled = true;
  adminLogoutText.textContent = 'در حال خروج...';

  try {
    const response = await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include'
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'خروج از حساب ناموفق بود');
    }

    window.location.replace('./login.html');

  } catch (error) {
    console.error('Admin logout error:', error);

    alert(error.message || 'خطا در خروج از حساب');

    adminLogoutButton.disabled = false;
    adminLogoutText.textContent = 'خروج از حساب کاربری';
  }
});
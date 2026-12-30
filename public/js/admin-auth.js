// بررسی دسترسی به داشبورد مدیریت

async function checkAdminAccess() {
  try {
    // دریافت اطلاعات کاربر واردشده
    const response = await fetch('/api/auth/me', {
      credentials: 'include'
    });

    // اگر کاربر وارد حساب نشده یا نشست منقضی شده باشد
    if (response.status === 401) {
      window.location.replace('./login.html');
      return;
    }

    if (!response.ok) {
      throw new Error('بررسی دسترسی ناموفق بود.');
    }

    const result = await response.json();

    if (!result.success || !result.user) {
      throw new Error('اطلاعات کاربر معتبر نیست.');
    }

    // جلوگیری از ورود مشتری عادی به داشبورد
    if (result.user.role !== 'admin') {
      window.location.replace('./account.html');
      return;
    }

    // فقط بعد از تأیید مدیر بودن، فایل داشبورد اجرا شود
    const adminScript = document.createElement('script');

    adminScript.src = './js/admin.js';

    adminScript.onload = () => {
      document.body.style.visibility = 'visible';
    };

    adminScript.onerror = () => {
      showAuthError('بارگذاری فایل داشبورد ناموفق بود.');
    };

    document.body.appendChild(adminScript);

  } catch (error) {
    console.error('Admin authentication error:', error);

    showAuthError(
      'ارتباط با سرور برقرار نشد یا بررسی دسترسی با خطا مواجه شد. لطفاً دوباره تلاش کنید.'
    );
  }
}

// نمایش خطا در صورت بروز مشکل در بررسی دسترسی
function showAuthError(message) {
  document.body.innerHTML = '';

  const container = document.createElement('div');
  container.style.cssText = `
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    gap: 16px;
    padding: 24px;
    text-align: center;
    font-family: Vazirmatn, sans-serif;
  `;

  const heading = document.createElement('h2');
  heading.textContent = 'خطا در بررسی دسترسی';

  const description = document.createElement('p');
  description.textContent = message;

  const retryButton = document.createElement('button');
  retryButton.textContent = 'تلاش مجدد';
  retryButton.style.cssText = `
    padding: 10px 24px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    background: #7d1420;
    color: white;
    font-family: inherit;
  `;

  retryButton.addEventListener('click', () => {
    window.location.reload();
  });

  container.append(heading, description, retryButton);
  document.body.appendChild(container);

  document.body.style.visibility = 'visible';
}

// شروع بررسی دسترسی
checkAdminAccess();
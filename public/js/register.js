
(() => {
  const form = document.getElementById('regForm');
  const pass = document.getElementById('pass');
  const msg = document.getElementById('formMsg');
  const btn = document.getElementById('submitBtn');
  const eye = document.getElementById('eye');

  // نمایش و مخفی کردن رمز عبور
  eye.addEventListener('click', () => {
    const show = pass.type === 'password';

    pass.type = show ? 'text' : 'password';

    document.getElementById('eyeOn').classList.toggle('hidden', !show);
    document.getElementById('eyeOff').classList.toggle('hidden', show);
  });

  // تبدیل ارقام فارسی و عربی به انگلیسی
  const toEn = (value) => {
    return value
      .replace(/[۰-۹]/g, digit => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))
      .replace(/[٠-٩]/g, digit => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit));
  };

  // نمایش پیام به کاربر
  const say = (text, success = false) => {
    msg.hidden = !text;
    msg.textContent = text;
    msg.style.color = success ? '#2BB3A6' : 'var(--k-red)';
  };

  // ارسال فرم ثبت‌نام
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = form.elements.namedItem('fullname').value.trim();
    const phone = toEn(form.elements.namedItem('phone').value.trim());
    const password = form.elements.namedItem('password').value;
    const terms = form.elements.namedItem('terms');

    // اعتبارسنجی اطلاعات
    if (name.length < 3) {
      return say('نام و نام خانوادگی را وارد کنید.');
    }

    if (!/^09\d{9}$/.test(phone)) {
      return say('شماره موبایل معتبر نیست.');
    }

    if (password.length < 8) {
      return say('رمز عبور باید حداقل ۸ کاراکتر باشد.');
    }

    if (!terms.checked) {
      return say('لطفاً قوانین و مقررات را بپذیرید.');
    }

    say('');
    btn.disabled = true;

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          phone,
          password
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'ثبت‌نام انجام نشد.');
      }

      say('ثبت‌نام با موفقیت انجام شد.', true);

      setTimeout(() => {
        window.location.href = './login.html';
      }, 1000);

    } catch (error) {
      say(error.message || 'مشکلی پیش آمد. دوباره تلاش کنید.');
      btn.disabled = false;
    }
  });
})();

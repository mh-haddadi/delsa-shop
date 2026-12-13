const registerForm = document.getElementById("registerForm");
const formMessage = document.getElementById("formMessage");
const submitButton = document.getElementById("submitButton");
const passwordInput = document.getElementById("password");
const passwordToggle = document.getElementById("passwordToggle");
const themeToggle = document.getElementById("themeToggle");

// تبدیل ارقام فارسی و عربی به انگلیسی؛ API فعلی شماره 09xxxxxxxxx می‌خواهد.
function toEnglishDigits(value) {
  const persian = "۰۱۲۳۴۵۶۷۸۹";
  const arabic = "٠١٢٣٤٥٦٧٨٩";

  return value
    .replace(/[۰-۹]/g, digit => persian.indexOf(digit))
    .replace(/[٠-٩]/g, digit => arabic.indexOf(digit));
}

function showMessage(message, type = "error") {
  formMessage.textContent = message;
  formMessage.classList.toggle("success", type === "success");
}

// نمایش / مخفی کردن رمز عبور
passwordToggle.addEventListener("click", () => {
  const isPassword = passwordInput.type === "password";
  passwordInput.type = isPassword ? "text" : "password";
  passwordToggle.setAttribute(
    "aria-label",
    isPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"
  );
});

// تغییر پوسته با همان کلید theme که صفحه اصلی استفاده می‌کند.
themeToggle.addEventListener("click", () => {
  const nextTheme =
    document.documentElement.dataset.theme === "light" ? "dark" : "light";

  document.documentElement.dataset.theme = nextTheme;

  try {
    localStorage.setItem("theme", nextTheme);
  } catch (error) {
    // اگر localStorage در دسترس نبود، پوسته همین صفحه همچنان تغییر می‌کند.
  }

  themeToggle.setAttribute(
    "aria-label",
    nextTheme === "light" ? "تغییر به حالت تیره" : "تغییر به حالت روشن"
  );
});

registerForm.addEventListener("submit", async event => {
  event.preventDefault();
  showMessage("");

  const name = document.getElementById("name").value.trim();
  const phone = toEnglishDigits(
    document.getElementById("phone").value.trim()
  ).replace(/[^\d]/g, "");
  const password = passwordInput.value;
  const termsAccepted = document.getElementById("terms").checked;

  if (name.length < 3 || name.length > 100) {
    showMessage("نام و نام خانوادگی باید بین ۳ تا ۱۰۰ کاراکتر باشد.");
    return;
  }

  if (!/^09\d{9}$/.test(phone)) {
    showMessage("شماره موبایل را به شکل 09123456789 وارد کنید.");
    return;
  }

  if (password.length < 8) {
    showMessage("رمز عبور باید حداقل ۸ کاراکتر باشد.");
    return;
  }

  if (!termsAccepted) {
    showMessage("برای ادامه، باید با قوانین و مقررات موافقت کنید.");
    return;
  }

  submitButton.disabled = true;
  submitButton.querySelector("span").textContent = "در حال ثبت‌نام...";

  try {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, password })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      showMessage(result.message || "ثبت‌نام انجام نشد. دوباره تلاش کنید.");
      return;
    }

    showMessage("ثبت‌نام با موفقیت انجام شد. حالا می‌توانید وارد حساب شوید.", "success");
    registerForm.reset();
  } catch (error) {
    showMessage("ارتباط با سرور برقرار نشد. مطمئن شوید سرور Node.js اجراست.");
  } finally {
    submitButton.disabled = false;
    submitButton.querySelector("span").textContent = "ثبت‌نام";
  }
});

(() => {
  const form = document.getElementById("loginForm");
  const pass = document.getElementById("pass");
  const msg = document.getElementById("formMsg");
  const btn = document.getElementById("submitBtn");
  const eye = document.getElementById("eye");

  // نمایش و مخفی کردن رمز عبور
  eye.addEventListener("click", () => {
    const show = pass.type === "password";

    pass.type = show ? "text" : "password";

    document.getElementById("eyeOn").classList.toggle("hidden", !show);
    document.getElementById("eyeOff").classList.toggle("hidden", show);
  });

  // تبدیل ارقام فارسی و عربی به انگلیسی
  const toEn = (value) => {
    return value
      .replace(/[۰-۹]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
      .replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit));
  };

  // نمایش پیام به کاربر
  const say = (text, success = false) => {
    msg.hidden = !text;
    msg.textContent = text;
    msg.style.color = success ? "#2BB3A6" : "var(--k-red)";
  };

  // ارسال درخواست ورود به بک‌اند
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const phone = toEn(form.elements.namedItem("phone").value.trim());

    const password = form.elements.namedItem("password").value;

    // اعتبارسنجی اولیه
    if (!/^09\d{9}$/.test(phone)) {
      return say("شماره موبایل معتبر نیست.");
    }

    if (!password) {
      return say("لطفاً رمز عبور را وارد کنید.");
    }

    say("");
    btn.disabled = true;

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phone, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        throw new Error(data.message || "ورود انجام نشد.");
      }

      say("ورود با موفقیت انجام شد.", true);

      setTimeout(() => {
        if (data.user.role === "admin") {
          window.location.replace("./dashboard.html");
        } else {
          window.location.replace("./account.html");
        }
      }, 800);
    } catch (error) {
      say(error.message || "مشکلی پیش آمد. دوباره تلاش کنید.");
      btn.disabled = false;
    }
  });
})();

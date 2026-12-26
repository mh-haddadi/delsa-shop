(async () => {
  // بررسی وضعیت ورود کاربر
  try {
    const response = await fetch("/api/auth/me", {
      method: "GET",
      credentials: "include",
    });

    // اگر کاربر وارد نشده باشد
    if (response.status === 401) {
      window.location.replace("./login.html");
      return;
    }

    // بررسی خطاهای دیگر سرور
    if (!response.ok) {
      throw new Error("خطا در بررسی وضعیت ورود");
    }

    const data = await response.json();

    if (!data.success || !data.user) {
      window.location.replace("./login.html");
      return;
    }

    // دریافت اطلاعات کاربر
    const user = data.user;

    // نمایش نام در منوی کناری
    document.getElementById("accountUserName").textContent =
      `سلام، ${user.name}`;

    // نمایش نام در بخش اطلاعات حساب
    document.getElementById("profileName").textContent = user.name;

    // نمایش شماره موبایل
    document.getElementById("profilePhone").textContent = user.phone;
    // دریافت و نمایش آدرس‌های کاربر
    async function loadCustomerAddresses() {
      const addressCount = document.getElementById("accountAddressCount");
      const addressesList = document.getElementById("accountAddressesList");

      if (!addressCount || !addressesList) return;

      try {
        const response = await fetch("/api/customer/addresses", {
          method: "GET",
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("خطا در دریافت آدرس‌ها");
        }

        const result = await response.json();

        if (!result.success || !Array.isArray(result.data)) {
          throw new Error("اطلاعات آدرس‌ها معتبر نیست");
        }

        const addresses = result.data;

        // به‌روزرسانی تعداد آدرس‌ها
        addressCount.textContent = addresses.length.toLocaleString("fa-IR");

        // اگر آدرسی وجود نداشت، همان پیام خالی باقی بماند
        if (addresses.length === 0) return;

        // پاک کردن محتوای قبلی
        addressesList.replaceChildren();

        addresses.forEach((address) => {
          const card = document.createElement("article");
          card.className = "account-address-card";

          // عنوان آدرس
          const header = document.createElement("div");
          header.className = "account-address-card-header";

          const title = document.createElement("h3");
          title.className = "account-address-title";
          title.textContent = address.title;

          header.appendChild(title);

          // برچسب آدرس پیش‌فرض
          if (Number(address.is_default) === 1) {
            const badge = document.createElement("span");
            badge.className = "account-address-default";
            badge.textContent = "آدرس پیش‌فرض";
            header.appendChild(badge);
          }

          // شهر و استان
          const location = document.createElement("p");
          location.className = "account-address-location";
          location.textContent = `${address.province}، ${address.city}`;

          // نشانی کامل
          const addressLine = document.createElement("p");
          addressLine.className = "account-address-line";
          addressLine.textContent = address.address_line;

          // کد پستی
          const postalCode = document.createElement("p");
          postalCode.className = "account-address-postal";
          postalCode.textContent = `کد پستی: ${address.postal_code}`;

          card.append(header, location, addressLine, postalCode);
          addressesList.appendChild(card);
        });
      } catch (error) {
        console.error("Customer addresses error:", error);

        addressCount.textContent = "۰";

        const errorMessage = document.createElement("p");
        errorMessage.className = "account-address-error";
        errorMessage.textContent = "دریافت آدرس‌ها با مشکل مواجه شد.";

        addressesList.replaceChildren(errorMessage);
      }
    }

    // اجرای دریافت آدرس‌ها
    await loadCustomerAddresses();

    // نمایش داشبورد پس از دریافت اطلاعات
    document.body.style.visibility = "visible";
  } catch (error) {
    console.error("Authentication check error:", error);
    window.location.replace("./login.html");
    return;
  }

  // کدهای فعلی منوی حساب کاربری
  const sidebar = document.getElementById("accountSidebar");
  const overlay = document.getElementById("accountOverlay");
  const menuButton = document.getElementById("accountMenuButton");
  const closeButton = document.getElementById("accountSidebarClose");

  if (!sidebar || !overlay || !menuButton) return;

  const mobileScreen = window.matchMedia("(max-width: 768px)");

  const setMenu = (isOpen) => {
    // در دسکتاپ سایدبار همیشه در جای خودش دیده می‌شود.
    if (!mobileScreen.matches) {
      sidebar.classList.remove("open");
      overlay.classList.remove("show");
      menuButton.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      return;
    }

    sidebar.classList.toggle("open", isOpen);
    overlay.classList.toggle("show", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  };

  menuButton.addEventListener("click", () => setMenu(true));
  closeButton?.addEventListener("click", () => setMenu(false));
  overlay.addEventListener("click", () => setMenu(false));

  sidebar.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  // هنگام عبور از breakpoint، منو و قفل اسکرول پاک‌سازی می‌شوند.
  mobileScreen.addEventListener("change", () => setMenu(false));

  const navLinks = [
    ...sidebar.querySelectorAll('.account-nav-link[href^="#"]'),
  ];

  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          navLinks.forEach((link) => {
            const active = link.getAttribute("href") === `#${entry.target.id}`;
            link.classList.toggle("active", active);
          });
        });
      },
      {
        rootMargin: "-20% 0px -65% 0px",
      },
    );

    sections.forEach((section) => observer.observe(section));
  }
})();

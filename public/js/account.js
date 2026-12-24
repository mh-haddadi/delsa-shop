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

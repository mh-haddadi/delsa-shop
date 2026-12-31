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

    // خروج از حساب کاربری
    const logoutButton = document.getElementById("accountLogoutButton");
    const logoutButtonText = document.getElementById("accountLogoutText");

    logoutButton.addEventListener("click", async () => {
      logoutButton.disabled = true;
      logoutButtonText.textContent = "در حال خروج...";

      try {
        const response = await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "include",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "خروج از حساب انجام نشد.");
        }

        window.location.replace("./login.html");
      } catch (error) {
        console.error("Logout error:", error);

        alert(error.message || "خطا در ارتباط با سرور");

        logoutButton.disabled = false;
        logoutButtonText.textContent = "خروج از حساب";
      }
    });

    // نمایش نام در منوی کناری
    document.getElementById("accountUserName").textContent =
      `سلام، ${user.name}`;

    // نمایش نام در بخش اطلاعات حساب
    document.getElementById("profileName").textContent = user.name;

    // نمایش شماره موبایل
    document.getElementById("profilePhone").textContent = user.phone;

    // عناصر فرم ویرایش پروفایل
    const profileDialog = document.getElementById("profileDialog");
    const profileForm = document.getElementById("profileForm");

    const editProfileButton = document.getElementById("editProfileButton");
    const closeProfileDialogButton =
      document.getElementById("closeProfileDialog");
    const cancelProfileForm = document.getElementById("cancelProfileForm");

    const profileNameInput = document.getElementById("profileNameInput");
    const profileFormError = document.getElementById("profileFormError");

    // پاک کردن خطای فرم
    function clearProfileFormError() {
      profileFormError.textContent = "";
      profileFormError.hidden = true;
    }

    // باز کردن پنجره ویرایش پروفایل
    function openProfileDialog() {
      clearProfileFormError();

      // قرار دادن نام فعلی کاربر داخل ورودی
      profileNameInput.value = user.name;

      profileDialog.showModal();
      profileNameInput.focus();
    }

    // بستن پنجره و پاک کردن اطلاعات فرم
    function closeProfileDialog() {
      profileDialog.close();
    }

    // رویدادهای باز و بسته شدن پنجره
    editProfileButton.addEventListener("click", openProfileDialog);

    closeProfileDialogButton.addEventListener("click", closeProfileDialog);

    cancelProfileForm.addEventListener("click", closeProfileDialog);

    // پاک‌سازی فرم هنگام بسته شدن پنجره
    profileDialog.addEventListener("close", () => {
      profileForm.reset();
      clearProfileFormError();
    });

    // ارسال فرم ویرایش پروفایل
    profileForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const cleanName = profileNameInput.value.trim();

      // اعتبارسنجی اولیه نام
      if (cleanName.length < 3 || cleanName.length > 100) {
        profileFormError.textContent = "نام باید بین ۳ تا ۱۰۰ کاراکتر باشد.";

        profileFormError.hidden = false;
        return;
      }

      const submitButton = document.getElementById("submitProfileForm");

      try {
        // نمایش وضعیت در حال ذخیره
        submitButton.disabled = true;
        submitButton.textContent = "در حال ذخیره...";

        const response = await fetch("/api/auth/profile", {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: cleanName,
          }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "ویرایش اطلاعات انجام نشد.");
        }

        // به‌روزرسانی اطلاعات کاربر در صفحه
        user.name = data.user.name;

        document.getElementById("profileName").textContent = user.name;
        document.getElementById("accountUserName").textContent = user.name;

        // بستن پنجره ویرایش
        closeProfileDialog();
      } catch (error) {
        profileFormError.textContent =
          error.message || "خطایی در ارتباط با سرور رخ داد.";

        profileFormError.hidden = false;
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = "ذخیره تغییرات";
      }
    });

    // دریافت و نمایش آدرس‌های کاربر
    // دریافت و نمایش آدرس‌های کاربر
    async function loadCustomerAddresses() {
      const addressCount = document.getElementById("accountAddressCount");
      const addressesList = document.getElementById("accountAddressesList");

      if (!addressCount || !addressesList) return false;

      try {
        const response = await fetch("/api/customer/addresses", {
          method: "GET",
          credentials: "include",
        });

        const result = await response.json();

        if (!response.ok || !result.success || !Array.isArray(result.data)) {
          throw new Error(result.message || "خطا در دریافت آدرس‌ها");
        }

        const addresses = result.data;

        addressCount.textContent = addresses.length.toLocaleString("fa-IR");
        addressesList.replaceChildren();

        // مدیریت محدودیت حداکثر سه آدرس
        const addressLimitMessage = document.getElementById(
          "addressLimitMessage",
        );

        const addressLimitReached = addresses.length >= 3;

        addAddressButton.disabled = addressLimitReached;

        if (addressLimitMessage) {
          addressLimitMessage.hidden = !addressLimitReached;
        }

        // اگر آدرسی وجود نداشت، پیام خالی نمایش داده شود
        if (addresses.length === 0) {
          const emptyState = document.createElement("div");
          emptyState.className = "account-address-empty";

          const icon = document.createElement("span");
          icon.textContent = "📍";
          icon.setAttribute("aria-hidden", "true");

          const message = document.createElement("p");
          message.textContent = "هنوز آدرسی ثبت نکرده‌ای.";

          emptyState.append(icon, message);
          addressesList.appendChild(emptyState);

          return true;
        }

        addresses.forEach((address) => {
          const card = document.createElement("article");
          card.className = "account-address-card";

          const header = document.createElement("div");
          header.className = "account-address-card-header";

          const title = document.createElement("h3");
          title.className = "account-address-title";
          title.textContent = address.title;

          const isDefault = Number(address.is_default) === 1;

          const badge = document.createElement(isDefault ? "span" : "button");

          badge.className = isDefault
            ? "account-address-default"
            : "account-address-default account-address-set-default";

          if (isDefault) {
            badge.textContent = "آدرس پیش‌فرض";
          } else {
            badge.type = "button";
            badge.textContent = "انتخاب به‌عنوان پیش‌فرض";

            badge.addEventListener("click", async () => {
              badge.disabled = true;
              badge.textContent = "در حال تغییر...";

              try {
                const response = await fetch(
                  `/api/customer/addresses/${address.id}`,
                  {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                      title: address.title,
                      province: address.province,
                      city: address.city,
                      addressLine: address.address_line,
                      postalCode: address.postal_code,
                      isDefault: true,
                    }),
                  },
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                  throw new Error(
                    result.message || "تغییر آدرس پیش‌فرض ناموفق بود.",
                  );
                }

                await loadCustomerAddresses();

                alert("آدرس پیش‌فرض با موفقیت تغییر کرد.");
              } catch (error) {
                console.error("Change default address error:", error);

                alert(error.message);

                badge.disabled = false;
                badge.textContent = "انتخاب به‌عنوان پیش‌فرض";
              }
            });
          }
          header.appendChild(title);
          header.appendChild(badge);

          const location = document.createElement("p");
          location.className = "account-address-location";
          location.textContent = `${address.province}، ${address.city}`;

          const addressLine = document.createElement("p");
          addressLine.className = "account-address-line";
          addressLine.textContent = address.address_line;

          const postalCode = document.createElement("p");
          postalCode.className = "account-address-postal";
          postalCode.textContent = `کد پستی: ${address.postal_code}`;

          // دکمه ویرایش آدرس
          const actions = document.createElement("div");
          actions.className = "account-address-actions";

          const editButton = document.createElement("button");
          editButton.type = "button";
          editButton.className = "account-address-edit-button";
          editButton.textContent = "ویرایش";

          editButton.addEventListener("click", () => {
            openEditAddressDialog(address);
          });

          actions.appendChild(editButton);

          // دکمه حذف آدرس
          const deleteButton = document.createElement("button");
          deleteButton.type = "button";
          deleteButton.className = "account-address-delete-button";
          deleteButton.textContent = "حذف";

          deleteButton.addEventListener("click", async () => {
            const confirmed = window.confirm(
              `آیا واقعاً می‌خواهی آدرس «${address.title}» را حذف کنی؟`,
            );

            // اگر کاربر انصراف داد، عملیات متوقف شود
            if (!confirmed) return;

            deleteButton.disabled = true;
            deleteButton.textContent = "در حال حذف...";

            try {
              const response = await fetch(
                `/api/customer/addresses/${address.id}`,
                {
                  method: "DELETE",
                  credentials: "include",
                },
              );

              const result = await response.json();

              if (!response.ok || !result.success) {
                throw new Error(result.message || "حذف آدرس ناموفق بود.");
              }

              // دریافت دوباره فهرست آدرس‌ها
              await loadCustomerAddresses();
            } catch (error) {
              console.error("Delete customer address error:", error);

              alert(error.message);
              deleteButton.disabled = false;
              deleteButton.textContent = "حذف";
            }
          });

          actions.appendChild(deleteButton);

          card.append(header, location, addressLine, postalCode, actions);
          addressesList.appendChild(card);
        });

        return true;
      } catch (error) {
        console.error("Customer addresses error:", error);

        addressCount.textContent = "۰";

        const errorMessage = document.createElement("p");
        errorMessage.className = "account-address-error";
        errorMessage.textContent = "دریافت آدرس‌ها با مشکل مواجه شد.";

        addressesList.replaceChildren(errorMessage);

        return false;
      }
    }
    // عناصر فرم مدیریت آدرس
    const addressDialog = document.getElementById("addressDialog");
    const addressForm = document.getElementById("addressForm");

    const addAddressButton = document.getElementById("addAddressButton");
    const closeAddressDialog = document.getElementById("closeAddressDialog");
    const cancelAddressForm = document.getElementById("cancelAddressForm");

    const addressId = document.getElementById("addressId");
    const addressTitle = document.getElementById("addressTitle");
    const addressProvince = document.getElementById("addressProvince");
    const addressCity = document.getElementById("addressCity");
    const addressPostalCode = document.getElementById("addressPostalCode");
    const addressLine = document.getElementById("addressLine");
    const addressIsDefault = document.getElementById("addressIsDefault");

    const addressFormError = document.getElementById("addressFormError");
    const submitAddressForm = document.getElementById("submitAddressForm");

    // نمایش خطای فرم
    function showAddressFormError(message) {
      addressFormError.textContent = message;
      addressFormError.hidden = false;
    }

    // پاک کردن خطای فرم
    function clearAddressFormError() {
      addressFormError.textContent = "";
      addressFormError.hidden = true;
    }

    // باز کردن فرم برای ثبت آدرس جدید
    function openNewAddressDialog() {
      addressForm.reset();
      addressId.value = "";

      clearAddressFormError();

      document.getElementById("addressDialogTitle").textContent =
        "ثبت آدرس جدید";

      submitAddressForm.textContent = "ذخیره آدرس";

      addressDialog.showModal();
      addressTitle.focus();
    }

    // باز کردن فرم برای ویرایش آدرس
    function openEditAddressDialog(address) {
      addressForm.reset();
      clearAddressFormError();

      addressId.value = address.id;
      addressTitle.value = address.title;
      addressProvince.value = address.province;
      addressCity.value = address.city;
      addressPostalCode.value = address.postal_code;
      addressLine.value = address.address_line;
      addressIsDefault.checked = Number(address.is_default) === 1;

      document.getElementById("addressDialogTitle").textContent = "ویرایش آدرس";

      submitAddressForm.textContent = "ذخیره تغییرات";

      addressDialog.showModal();
      addressTitle.focus();
    }

    // بستن فرم و پاک کردن اطلاعات آن
    function closeAddressForm() {
      addressDialog.close();
      addressForm.reset();
      addressId.value = "";

      clearAddressFormError();

      submitAddressForm.textContent = "ذخیره آدرس";
    }

    // رویدادهای باز و بسته شدن فرم
    addAddressButton.addEventListener("click", openNewAddressDialog);

    closeAddressDialog.addEventListener("click", closeAddressForm);

    cancelAddressForm.addEventListener("click", closeAddressForm);

    // ثبت یا ویرایش آدرس
    addressForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      clearAddressFormError();

      const editingAddress = Boolean(addressId.value);

      const payload = {
        title: addressTitle.value.trim(),
        province: addressProvince.value.trim(),
        city: addressCity.value.trim(),
        addressLine: addressLine.value.trim(),
        postalCode: addressPostalCode.value.trim(),
        isDefault: addressIsDefault.checked,
      };

      const url = editingAddress
        ? `/api/customer/addresses/${addressId.value}`
        : "/api/customer/addresses";

      const method = editingAddress ? "PUT" : "POST";

      submitAddressForm.disabled = true;
      submitAddressForm.textContent = "در حال ذخیره...";

      try {
        const response = await fetch(url, {
          method,
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "ذخیره آدرس با مشکل مواجه شد.");
        }

        // بستن فرم پس از موفقیت
        closeAddressForm();

        // دریافت دوباره آدرس‌ها برای نمایش اطلاعات جدید
        await loadCustomerAddresses();
      } catch (error) {
        console.error("Save customer address error:", error);
        showAddressFormError(error.message);
      } finally {
        submitAddressForm.disabled = false;

        submitAddressForm.textContent = addressId.value
          ? "ذخیره تغییرات"
          : "ذخیره آدرس";
      }
    });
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

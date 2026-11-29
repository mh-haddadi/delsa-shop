/* ===== Landing Page Scripts ===== */

(() => {

  function initLanding() {

    /* ===== 1) Search ===== */

    const searchBtn = document.getElementById('sBtn');
    const searchForm = document.getElementById('sForm');
    const searchInput = document.getElementById('sInput');

    let scrolled = false;

    if (searchBtn && searchForm && searchInput) {

      searchBtn.onclick = () => {

        const willShow = searchForm.hidden;

        searchForm.hidden = !willShow;

        searchBtn.setAttribute('aria-expanded', willShow);

        if (willShow) {
          searchInput.focus();
        }
      };

      searchForm.onsubmit = event => {
        event.preventDefault();
      };

      searchInput.oninput = () => {

        const query = searchInput.value.trim();

        document.querySelectorAll('#best article').forEach(card => {

          const title = card.querySelector('h3');

          if (!title) return;

          card.hidden =
            !!query &&
            !title.textContent.includes(query);
        });

        if (query && !scrolled) {

          scrolled = true;

          document.getElementById('best')?.scrollIntoView({
            behavior: 'smooth'
          });
        }

        if (!query) {
          scrolled = false;
        }
      };
    }


    /* ===== 2) Load Products from API ===== */

    const productsContainer =
      document.getElementById('bestProducts') ||
      document.querySelector('#best .grid');

    async function loadProducts() {

      if (!productsContainer) return;

      try {

        const response = await fetch('/api/products');

        if (!response.ok) {
          throw new Error('خطا در ارتباط با سرور');
        }

        const result = await response.json();

        if (!result.success || !Array.isArray(result.data)) {
          throw new Error('ساختار اطلاعات دریافتی معتبر نیست');
        }

        const products = result.data;

        productsContainer.replaceChildren();

        if (products.length === 0) {

          productsContainer.textContent =
            'محصولی برای نمایش وجود ندارد.';

          return;
        }

        products.forEach(product => {

          const article = document.createElement('article');

          article.className = 'card flex w-56 shrink-0 snap-start flex-col overflow-hidden rounded-[1.25rem] p-3 md:w-64';

          /* Product Image */

          const imageBox = document.createElement('div');

          imageBox.className =
            'relative mb-3 grid h-36 shrink-0 place-items-center overflow-hidden rounded-xl bg-[var(--bg)] md:h-56';

          if (product.image) {

            const img = document.createElement('img');

            img.src = product.image;
            img.alt = product.name;

            img.className = 'absolute inset-0 h-full w-full object-contain p-2';

            img.addEventListener('error', () => {
              imageBox.textContent = 'بدون تصویر';
            });

            imageBox.appendChild(img);

          } else {

            imageBox.textContent = 'بدون تصویر';
          }


          /* Product Name */

          const title = document.createElement('h3');

          title.className = 'font-bold text-base';

          title.textContent = product.name;


          /* Product Price */

          const price = document.createElement('p');

          price.className =
            'mt-3 mb-3 font-bold text-[var(--red)]';

          price.textContent =
            Number(product.price).toLocaleString('fa-IR') +
            ' تومان';


          /* Add to Cart Button */

          let button;

          if (Number(product.stock) > 0) {

            button = document.createElement('button');

            button.className =
              'btn sun mt-auto w-full !py-2 text-sm';

            button.textContent = 'افزودن به سبد';

            button.dataset.add = product.id;

          } else {

            button = document.createElement('p');

            button.className =
              'mt-auto text-center text-sm text-[var(--muted)]';

            button.textContent = 'ناموجود';
          }


          /* Put Elements Together */

          article.append(
            imageBox,
            title,
            price,
            button
          );


          /* Apply Current Search */

          if (searchInput) {

            const query = searchInput.value.trim();

            article.hidden =
              !!query &&
              !product.name.includes(query);
          }

          productsContainer.appendChild(article);

        });

      } catch (error) {

        console.error('Products Error:', error);

        productsContainer.textContent =
          'دریافت محصولات با مشکل مواجه شد. لطفاً دوباره تلاش کنید.';
      }
    }

    loadProducts();


    /* ===== 3) Falling Disposable Items ===== */

    const rain = document.querySelector('.rain');

    if (rain) {

      const kinds = [
        'cup',
        'plate',
        'fork',
        'spoon'
      ];

      const viewBoxes = {
        cup: '0 0 60 80',
        plate: '0 0 100 100',
        fork: '0 0 30 100',
        spoon: '0 0 30 100'
      };

      const colors = [
        '#FFC83D',
        '#FF5C8A',
        '#2BB3A6',
        '#FFFFFF',
        '#FF8A5C'
      ];

      for (let i = 0; i < 20; i++) {

        const kind = kinds[i % 4];

        const size = 28 + Math.random() * 52;

        const isNear = size > 56;

        const color = colors[i % 5];

        const height =
          kind === 'plate'
            ? size
            : size * 1.3;

        const width =
          kind === 'plate'
            ? size
            : height * (kind === 'cup' ? 0.75 : 0.3);

        const element = document.createElementNS(
          'http://www.w3.org/2000/svg',
          'svg'
        );

        element.setAttribute('viewBox', viewBoxes[kind]);

        element.setAttribute('class', 'fx');

        element.innerHTML = `<use href="#${kind}"/>`;

        element.style.cssText = `
          left:${Math.random() * 96}%;
          width:${width}px;
          height:${height}px;
          color:${color};
          opacity:${color === '#FFFFFF' ? 0.22 : isNear ? 0.3 : 0.55};
          filter:blur(${isNear ? 2.5 : 0}px);
          --r:${Math.random() * 360}deg;
          --sw:${(Math.random() * 2 - 1) * 60}px;
          --t:${Math.random() * 85}%;
          animation-duration:${isNear ? 22 + Math.random() * 8 : 11 + Math.random() * 7}s;
          animation-delay:-${Math.random() * 20}s;
        `;

        rain.appendChild(element);
      }
    }

  }


  /* ===== Start Landing Page ===== */

  if (document.readyState === 'loading') {

    document.addEventListener(
      'DOMContentLoaded',
      initLanding,
      { once: true }
    );

  } else {

    initLanding();

  }

})();
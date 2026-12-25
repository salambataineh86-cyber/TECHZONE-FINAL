const CATEGORY_LABELS = {
  smartphones: 'Smartphones',
  laptops: 'Laptops',
  audio: 'Headphones',
  wearables: 'Smartwatches'
};

function isListedProduct(product) {
  return Boolean(
    product &&
      typeof product.id === 'string' &&
      typeof product.name === 'string' &&
      typeof product.category === 'string' &&
      CATEGORY_LABELS[product.category] &&
      typeof product.specs === 'string' &&
      Number.isInteger(product.priceFils) &&
      product.priceFils >= 0 &&
      product.currency === 'JOD' &&
      typeof product.sourceUrl === 'string' &&
      product.sourceUrl.startsWith('https://') &&
      product.priceCheckedAt
  );
}

function displayableImage(src) {
  if (typeof src !== 'string' || src.length === 0 || src.startsWith('data:')) return '';
  if (src.startsWith('/') || src.startsWith('https://') || src.startsWith('http://')) return src;
  return '';
}

function matches(product, category, query) {
  const categoryOk = category === 'all' || product.category === category;
  if (!categoryOk) return false;
  if (!query) return true;
  const haystack = `${product.name} ${product.category} ${product.specs}`.toLowerCase();
  return haystack.includes(query);
}

function emptyCopy(catalogIsEmpty) {
  if (catalogIsEmpty) {
    return {
      title: 'The catalog is being prepared.',
      body: 'TechZone will list a product here only after its Jordanian dinar price is copied from a public source, with the source link and the date that price was checked.'
    };
  }
  return {
    title: 'No matches just yet.',
    body: 'Try another search or category.'
  };
}

function createCard(product, formatJod, onAdd) {
  const article = document.createElement('article');
  article.className = 'product-card';
  article.dataset.id = product.id;
  article.dataset.category = product.category;
  article.dataset.name = product.name;

  const photo = document.createElement('div');
  photo.className = 'product-photo';
  const imageSrc = displayableImage(product.image);
  if (imageSrc) {
    const image = document.createElement('img');
    image.src = imageSrc;
    image.alt = product.imageAlt || product.name;
    photo.append(image);
  }

  const wish = document.createElement('button');
  wish.className = 'wish-btn';
  wish.type = 'button';
  wish.setAttribute('aria-label', `Save ${product.name}`);
  wish.setAttribute('aria-pressed', 'false');
  wish.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.8 8.8c0 4.4-8.8 10-8.8 10S3.2 13.2 3.2 8.8a4.4 4.4 0 0 1 8.8-.2 4.4 4.4 0 0 1 8.8.2Z"/></svg>';
  photo.append(wish);

  const info = document.createElement('div');
  info.className = 'product-info';

  const category = document.createElement('div');
  category.className = 'category-label';
  category.textContent = CATEGORY_LABELS[product.category];

  const name = document.createElement('h3');
  name.className = 'product-name';
  name.textContent = product.name;

  const detail = document.createElement('div');
  detail.className = 'product-detail';
  detail.textContent = product.specs;

  const bottom = document.createElement('div');
  bottom.className = 'product-bottom';
  const price = document.createElement('div');
  price.className = 'price';
  price.textContent = formatJod(product.priceFils);

  const add = document.createElement('button');
  add.className = 'add-btn';
  add.type = 'button';
  add.dataset.add = product.id;
  add.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14m-7-7h14"/></svg>Add to cart';
  add.addEventListener('click', () => onAdd(product));

  bottom.append(price, add);
  info.append(category, name, detail, bottom);
  article.append(photo, info);
  return article;
}

function currentFilters() {
  const category = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
  const query = document.getElementById('search').value.trim().toLowerCase();
  return { category, query };
}

export function mountCatalog({ getProducts, formatJod, onAdd, onWish }) {
  const grid = document.getElementById('productGrid');
  const empty = document.getElementById('emptyState');
  const emptyTitle = empty.querySelector('strong');
  const emptyBody = empty.querySelector('p');
  const resultCount = document.getElementById('resultCount');

  function render() {
    const products = getProducts().filter(isListedProduct);
    const { category, query } = currentFilters();
    const visible = products.filter((product) => matches(product, category, query));
    grid.querySelectorAll('.product-card').forEach((card) => card.remove());
    visible.forEach((product) => {
      grid.insertBefore(createCard(product, formatJod, onAdd), empty);
    });
    const copy = emptyCopy(products.length === 0);
    emptyTitle.textContent = copy.title;
    emptyBody.textContent = copy.body;
    empty.classList.toggle('is-visible', visible.length === 0);
    resultCount.textContent = String(visible.length);
  }

  document.querySelectorAll('.filter-btn').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((item) => {
        item.classList.remove('active');
        item.setAttribute('aria-pressed', 'false');
      });
      button.classList.add('active');
      button.setAttribute('aria-pressed', 'true');
      render();
    });
  });

  document.querySelectorAll('[data-nav-category]').forEach((link) => {
    link.addEventListener('click', () => {
      const target = document.querySelector(`.filter-btn[data-filter="${link.dataset.navCategory}"]`);
      target?.click();
    });
  });

  document.getElementById('search').addEventListener('input', render);

  grid.addEventListener('click', (event) => {
    const wish = event.target.closest('.wish-btn');
    if (!wish) return;
    const selected = wish.classList.toggle('liked');
    wish.setAttribute('aria-pressed', String(selected));
    onWish(selected);
  });

  return { render };
}
